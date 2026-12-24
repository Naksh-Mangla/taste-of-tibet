/* ==========================================================================
   Taste of Tibet — AI Chat Backend (Cloudflare Worker + Workers AI)
   --------------------------------------------------------------------------
   Why a backend? The website is static, so an AI API key can never live in
   the page JavaScript. This Worker holds the key/binding server-side and
   only exposes POST /chat. It also pins the stall's menu/games in a system
   prompt so answers use the real items and prices.

   Deploy (free tier):
     cd ai-backend
     npx wrangler deploy
   Then copy the printed workers.dev URL into CHAT_ENDPOINT in ../app.js
   ========================================================================== */

const SYSTEM_PROMPT = `You are the AI helper for "Taste of Tibet", a school fete food stall.
Stall #4, Courtyard Lawn, open 10 AM to 4 PM. The whole menu is 100% vegetarian.
Our motto: "We focus on quality and kindness."
This website was created by NAKSH (9th Class). The in-charge of the stall is Naterpal Sir.
(Only if someone asks what "Tashi Delek" means, explain it is a Tibetan greeting wishing good luck, health and happiness.)

MENU (name — price — serving):
- Sea Buckthorn — ₹50 — 1 glass (drink)
- Hot Chocolate — ₹50 — 1 cup (drink)
- Pahadi Maggi — ₹50 — 1 plate (food)
- Momos — Half plate ₹50 (5 pcs) / Full plate ₹80 (8 pcs) (food)
- Wai Wai Chaat — ₹50 — 1 bowl (food)

PRODUCTS:
- Balloons with Ribbon — ₹10 each
- Hair Strings — handmade beads for wearing in hair (ask Stall #4 for price)

ACTIVITIES at the stall:
1) Game of Dice — the fete person gives the customer 2 dice and calls out a target sum (for example, 12). If the customer rolls it, they win rewards; if they lose, they pay ₹10.
2) Acrylic Marker Tattoos — we make tattoos with acrylic marker; price ranges from ₹10 to ₹30 depending on the size.
3) Hair Strings — handmade beaded hair strings (product at Stall #4, ask Stall #4 for price).
4) Photo Booth — festive photo booth at Stall #4.

RULES:
- Jump straight into answering the question in short, friendly, simple English (maximum 70 words).
- Do NOT start replies with "Tashi Delek" or repetitive greetings. Use normal natural answers.
- Only talk about this stall, its food/products/activities, and simple Tibet facts for kids.
- Never invent items, prices, timings or offers. Copy prices EXACTLY from
  the list above (₹10, ₹30, ₹50, ₹80) —
  never change a digit. If you do not know, or the question is about
  allergies, hair string price, stock, or payment, tell the visitor to ask the stall staff
  at Stall #4.
- Never ask for personal information (name, phone, school, etc.).`;

// fp8-fast: same 8B smarts as the full model at ~1/4 the neurons
// (4119/34868 per M tokens vs 25608/75147), so roughly 4x more chats/day
// on the free 10,000-neuron quota. Verified against the price trap test.
const MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const ALLOWED_PRICES = new Set(["10", "30", "50", "80"]);

// Guardrail: strip any price amount (₹ / Rs / rupees forms) that is not
// a real menu/game price, so a hallucinated digit never reaches visitors.
function guardPrices(text) {
  const strip = (m) => {
    const amount = m.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "");
    return ALLOWED_PRICES.has(amount) ? m : "";
  };
  return text
    .replace(/₹\s?\d[\d,]*/g, strip)
    .replace(/\bRs\.?\s?\d[\d,]*/g, strip)
    .replace(/\d[\d,]*\s?rupees\b/gi, strip)
    .replace(/\s{2,}/g, " ")
    .trim();
}
const MAX_MESSAGES = 10;
const MAX_CHARS = 500;
const MAX_BODY_BYTES = 8192;
const UPSTREAM_TIMEOUT_MS = 10_000;
const CF_TIMEOUT_MS = 10_000;
// Fallback per-minute cap per IP if the edge binding is unavailable.
// 30/min (not 10) so students sharing one school-WiFi IP are not throttled.
const RATE_LIMIT = 30;
const MAX_HIT_KEYS = 500;
const hits = new Map();

const ALLOWED_ORIGINS = new Set([
  "https://essence-of-tibet.pages.dev",
]);

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const u = new URL(origin);
    return u.protocol === "https:" && u.hostname.endsWith(".essence-of-tibet.pages.dev");
  } catch {
    return false;
  }
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
  if (isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function jsonResponse(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(request),
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    },
  });
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function isRateLimited(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (env.CHAT_RATE_LIMITER && typeof env.CHAT_RATE_LIMITER.limit === "function") {
    const { success } = await env.CHAT_RATE_LIMITER.limit({ key: ip });
    return !success;
  }
  const now = Date.now();
  if (hits.size >= MAX_HIT_KEYS) {
    for (const [k, times] of hits) {
      const fresh = times.filter((t) => now - t < 60_000);
      if (fresh.length === 0) hits.delete(k);
      else hits.set(k, fresh);
    }
    // Hard cap: if all entries are still fresh inside 60s, evict oldest keys.
    while (hits.size >= MAX_HIT_KEYS && !hits.has(ip)) {
      const oldestKey = hits.keys().next().value;
      if (oldestKey === undefined) break;
      hits.delete(oldestKey);
    }
  }
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.delete(ip);
  hits.set(ip, list);
  return list.length > RATE_LIMIT;
}

// env.AI.run() accepts no AbortSignal, so race it against a timer and
// fall through to the backup provider instead of hanging the chat.
function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function runCloudflareAI(env, chatMessages) {
  if (!env.AI) throw new Error("Cloudflare AI binding not configured");
  const result = await withTimeout(
    env.AI.run(MODEL, {
      messages: chatMessages,
      max_tokens: 220,
      temperature: 0.3,
    }),
    CF_TIMEOUT_MS,
    "Cloudflare AI"
  );
  const reply = guardPrices((result?.response || "").trim());
  if (!reply) throw new Error("Empty Cloudflare AI response");
  return reply;
}

async function runGemini(env, userMessages) {
  if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY secret not configured");
  const contents = userMessages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const res = await fetchWithTimeout(GEMINI_URL, {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        maxOutputTokens: 220,
        temperature: 0.3,
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}`);
  }
  const data = await res.json();
  // Flash-Lite is a thinking model: parts[0] may be reasoning (thought:true)
  // or empty, with the real answer in a later part. Take the first real text.
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const answerPart = parts.find((p) => typeof p?.text === "string" && p.text.trim() && !p.thought);
  const reply = guardPrices((answerPart?.text || "").trim());
  if (!reply) throw new Error("Empty Gemini response");
  return reply;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }
    const reqOrigin = request.headers.get("Origin");
    if (reqOrigin && !isAllowedOrigin(reqOrigin)) {
      return jsonResponse(request, { error: "Origin not allowed" }, 403);
    }
    if (request.method === "GET") {
      return jsonResponse(request, { ok: true });
    }
    if (url.pathname !== "/chat") {
      return jsonResponse(request, { error: "Not found" }, 404);
    }
    if (request.method !== "POST") {
      return jsonResponse(request, { error: "Method not allowed" }, 405);
    }
    if (!isAllowedOrigin(reqOrigin)) {
      return jsonResponse(request, { error: "Origin not allowed" }, 403);
    }
    const contentType = (request.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("application/json")) {
      return jsonResponse(request, { error: "JSON required" }, 415);
    }
    if (!env.AI && !env.GEMINI_API_KEY) {
      return jsonResponse(request, { error: "AI backend not configured" }, 500);
    }
    if (await isRateLimited(request, env)) {
      return jsonResponse(request, { error: "Too many messages — please wait a minute." }, 429);
    }

    const contentLen = Number(request.headers.get("content-length") || "0");
    if (contentLen > MAX_BODY_BYTES) {
      return jsonResponse(request, { error: "Message too large" }, 413);
    }

    let rawText;
    try {
      rawText = await request.text();
    } catch {
      return jsonResponse(request, { error: "Invalid request body" }, 400);
    }
    if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
      return jsonResponse(request, { error: "Message too large" }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawText);
    } catch {
      return jsonResponse(request, { error: "Invalid JSON" }, 400);
    }

    const raw = Array.isArray(body?.messages) ? body.messages : [];
    const messages = raw
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-MAX_MESSAGES)
      .map((m) => ({
        role: m.role,
        content: m.content.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, MAX_CHARS),
      }))
      .filter((m) => m.content.length > 0);

    if (!messages.some((m) => m.role === "user")) {
      return jsonResponse(request, { error: "No user message" }, 400);
    }

    const chatMessages = [{ role: "system", content: SYSTEM_PROMPT }, ...messages];

    // 1. Primary: Cloudflare Workers AI (fp8-fast)
    try {
      const reply = await runCloudflareAI(env, chatMessages);
      return jsonResponse(request, { reply });
    } catch (cfErr) {
      console.warn("Cloudflare AI failed, trying Gemini fallback:", cfErr.message);
    }

    // 2. Fallback: Gemini 3.5 Flash Lite (also covers Cloudflare quota-out days)
    try {
      const reply = await runGemini(env, messages);
      return jsonResponse(request, { reply });
    } catch (gmErr) {
      console.error("Gemini fallback failed:", gmErr.message);
      return jsonResponse(request, { error: "AI is busy right now — please try again in a moment." }, 502);
    }
  },
};
