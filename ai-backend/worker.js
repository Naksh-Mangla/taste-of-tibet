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
- Steamed Veg Momos — ₹80 — 6 pcs (mild spicy)
- Crispy Paneer Kothey — ₹110 — 6 pcs (spicy dip)
- Shapaley Veggie Pies — ₹100 — 2 pcs
- Warm Thukpa Noodle Soup — ₹90 — 1 bowl (veg)
- Sweet Tingmo & Honey — ₹60 — 2 rolls (veg)
- Po Cha (Butter Tea) — ₹50 — 1 cup
- Rich Hot Chocolate — ₹70 — 1 cup (veg)
- Himalayan Ginger-Lemon Tea — ₹40 — 1 cup (veg)
- Mini Lungta Prayer Flags — ₹120 — 5-flag strand (craft)
- Beaded Turquoise Bracelet — ₹150 — 1 piece (craft)

LIVE GAMES at the stall (₹100 prize each):
1) Hold in the Air — hang from the bar with feet off the ground for 10 full minutes.
2) Glass Knockdown — knock all stacked steel glasses down with soft balls.

RULES:
- Jump straight into answering the question in short, friendly, simple English (maximum 70 words).
- Do NOT start replies with "Tashi Delek" or repetitive greetings. Use normal natural answers.
- Only talk about this stall, its food/games, and simple Tibet facts for kids.
- Never invent items, prices, timings or offers. Copy prices EXACTLY from
  the menu above (₹40, ₹50, ₹60, ₹70, ₹80, ₹90, ₹100, ₹110, ₹120, ₹150) —
  never change a digit. If you do not know, or the question is about
  allergies, stock, or payment, tell the visitor to ask the stall staff
  at Stall #4.
- Never ask for personal information (name, phone, school, etc.).`;

const MODEL = "@cf/meta/llama-3.1-8b-instruct";
const NVIDIA_MODEL = "meta/llama-3.1-8b-instruct";
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const ALLOWED_PRICES = new Set(["40", "50", "60", "70", "80", "90", "100", "110", "120", "150"]);

// Guardrail: strip any ₹ amount that is not a real menu/game price.
function guardPrices(text) {
  return text.replace(/₹\s?\d[\d,]*/g, (m) => {
    const amount = m.replace(/[₹,\s]/g, "").replace(/^0+(?=\d)/, "");
    return ALLOWED_PRICES.has(amount) ? m : "";
  }).replace(/\s{2,}/g, " ").trim();
}
const MAX_MESSAGES = 10;
const MAX_CHARS = 500;
const MAX_BODY_BYTES = 8192;
const UPSTREAM_TIMEOUT_MS = 12_000;
const RATE_LIMIT = 10; // fallback per-minute cap per IP if binding unavailable
const MAX_HIT_KEYS = 500;
const hits = new Map();

const ALLOWED_ORIGINS = new Set([
  "https://taste-of-tibet.pages.dev",
]);

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const u = new URL(origin);
    return u.protocol === "https:" && u.hostname.endsWith(".taste-of-tibet.pages.dev");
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
  if (hits.size > MAX_HIT_KEYS) {
    for (const [k, times] of hits) {
      const fresh = times.filter((t) => now - t < 60_000);
      if (fresh.length === 0) hits.delete(k);
      else hits.set(k, fresh);
    }
  }
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > RATE_LIMIT;
}

async function runCloudflareAI(env, chatMessages) {
  if (!env.AI) throw new Error("Cloudflare AI binding not configured");
  const result = await env.AI.run(MODEL, {
    messages: chatMessages,
    max_tokens: 220,
    temperature: 0.3,
  });
  const reply = guardPrices((result?.response || "").trim());
  if (!reply) throw new Error("Empty Cloudflare AI response");
  return reply;
}

async function runNvidiaNIM(env, chatMessages) {
  if (!env.NVIDIA_API_KEY) throw new Error("NVIDIA_API_KEY secret not configured");
  const res = await fetchWithTimeout(NVIDIA_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.NVIDIA_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages: chatMessages,
      max_tokens: 220,
      temperature: 0.3,
    }),
  });
  if (!res.ok) {
    throw new Error(`NVIDIA NIM HTTP ${res.status}`);
  }
  const data = await res.json();
  const reply = guardPrices((data?.choices?.[0]?.message?.content || "").trim());
  if (!reply) throw new Error("Empty NVIDIA NIM response");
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
  const reply = guardPrices((data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim());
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
    const contentType = (request.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("application/json")) {
      return jsonResponse(request, { error: "JSON required" }, 415);
    }
    if (!env.AI && !env.NVIDIA_API_KEY && !env.GEMINI_API_KEY) {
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
    if (rawText.length > MAX_BODY_BYTES) {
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

    // 1. Primary: Cloudflare Workers AI
    try {
      const reply = await runCloudflareAI(env, chatMessages);
      return jsonResponse(request, { reply });
    } catch (cfErr) {
      console.warn("Cloudflare AI failed, trying NVIDIA NIM fallback:", cfErr.message);
    }

    // 2. Secondary fallback: NVIDIA NIM
    try {
      const reply = await runNvidiaNIM(env, chatMessages);
      return jsonResponse(request, { reply });
    } catch (nvErr) {
      console.warn("NVIDIA NIM failed, trying Gemini fallback:", nvErr.message);
    }

    // 3. Third fallback: Gemini 3.5 Flash Lite
    try {
      const reply = await runGemini(env, messages);
      return jsonResponse(request, { reply });
    } catch (gmErr) {
      console.error("Gemini fallback failed:", gmErr.message);
      return jsonResponse(request, { error: "AI is busy right now — please try again in a moment." }, 502);
    }
  },
};
