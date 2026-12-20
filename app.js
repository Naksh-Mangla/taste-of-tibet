/* ==========================================================================
   Taste of Tibet — Pro Scrollytelling Engine (Zero-Dep, 60fps rAF)
   1. Scrubbed progress line
   2. 3-layer Himalayan mountain parallax
   3. Word-by-word scroll-scrubbed story statement
   4. Scroll scale-and-settle product stream beside pinned title
   5. Sticky stacked challenge posters with depth scaling
   6. 5-second top random Tibet Fact banner (105 facts)
   ========================================================================== */

(() => {
  "use strict";

  // Activate Google Fonts stylesheet non-blockingly (replaces inline onload for strict CSP)
  const gfLink = document.getElementById("googleFontsLink");
  if (gfLink) {
    if (gfLink.sheet) {
      gfLink.media = "all";
    } else {
      gfLink.addEventListener("load", () => { gfLink.media = "all"; }, { once: true });
      setTimeout(() => { gfLink.media = "all"; }, 50);
    }
  }

  const PRODUCTS = [
    {
      id: "veg-momos",
      name: "Steamed Veg Momos",
      category: "food",
      price: 80,
      serving: "6 pcs",
      image: "images/momos.webp",
      alt: "Steamed vegetable momos in a small round bamboo basket with red chili chutney",
      badges: [{ label: "Veg", cls: "badge-veg" }, { label: "Mild Spicy", cls: "badge-spicy" }],
      description: "Soft hand-pleated dumplings stuffed with cabbage, carrot, garlic, and ginger, served with roasted tomato-chili dip.",
      details: "Wheat flour wrapper, fresh veggies, ginger, sesame oil.",
      stallNote: "Steamed fresh • Stall #4"
    },
    {
      id: "hot-chocolate",
      name: "Rich Hot Chocolate",
      category: "drinks",
      price: 70,
      serving: "1 cup",
      image: "images/hotchoc.svg",
      alt: "Warm ceramic mug of rich hot chocolate topped with creamy foam and cinnamon",
      badges: [{ label: "Drink", cls: "badge-drink" }, { label: "Veg", cls: "badge-veg" }],
      description: "Thick, velvety melted cocoa blended with warm milk and topped with soft foam and a light dash of cinnamon.",
      details: "Cocoa powder, dark chocolate, milk, pinch of cinnamon.",
      stallNote: "Served piping hot"
    },
    {
      id: "paneer-kothey",
      name: "Crispy Paneer Kothey",
      category: "food",
      price: 110,
      serving: "6 pcs",
      image: "images/kothey.webp",
      alt: "Golden pan-fried Tibetan Kothey momos topped with chopped spring onions",
      badges: [{ label: "Veg", cls: "badge-veg" }, { label: "Spicy Dip", cls: "badge-spicy" }],
      description: "Half-steamed, half-pan-fried momos with a crisp golden bottom and juicy paneer filling.",
      details: "Crumbled paneer, coriander, scallion, ginger, and toasted cumin.",
      stallNote: "Crisped to order"
    },
    {
      id: "shapaley",
      name: "Shapaley Veggie Pies",
      category: "food",
      price: 100,
      serving: "2 pcs",
      image: "images/shapaley.webp",
      alt: "Two golden fried half-moon Tibetan Shapaley pies on parchment paper",
      badges: [{ label: "Veg", cls: "badge-veg" }],
      description: "Flaky half-moon fried pastry pockets packed with peppery spiced veggie filling and spring onions.",
      details: "Crisp pastry crust, mixed veggies, black pepper, mild garlic.",
      stallNote: "Golden & crispy"
    },
    {
      id: "thukpa",
      name: "Warm Thukpa Noodle Soup",
      category: "food",
      price: 90,
      serving: "1 bowl",
      image: "images/thukpa.webp",
      alt: "Steaming bowl of Tibetan Thukpa noodle soup with greens, carrot, and radish",
      badges: [{ label: "Veg", cls: "badge-veg" }],
      description: "Comforting Himalayan noodle broth with wheat noodles, crunchy radish, bok choy, and gentle spices.",
      details: "Light vegetable broth, wheat noodles, greens, carrot.",
      stallNote: "Hot noodle bowl"
    },
    {
      id: "tingmo",
      name: "Sweet Tingmo & Honey",
      category: "food",
      price: 60,
      serving: "2 rolls",
      image: "images/tingmo.webp",
      alt: "Two swirled steamed Tibetan Tingmo bread rolls drizzled with butter and honey",
      badges: [{ label: "Veg", cls: "badge-veg" }],
      description: "Cloud-soft swirled steamed bread brushed with melted butter and mountain wildflower honey.",
      details: "Soft wheat dough, butter glaze, sweet honey drizzle.",
      stallNote: "Warm & fluffy"
    },
    {
      id: "po-cha",
      name: "Po Cha (Butter Tea)",
      category: "drinks",
      price: 50,
      serving: "1 cup",
      image: "images/pocha.webp",
      alt: "Traditional Tibetan butter tea in a painted porcelain cup with soft steam",
      badges: [{ label: "Drink", cls: "badge-drink" }],
      description: "Traditional warm, gently salty black tea whisked smooth with butter and milk — cozy mountain hospitality.",
      details: "Black tea, pinch of salt, unsalted butter, milk.",
      stallNote: "Classic Tibetan cup"
    },
    {
      id: "ginger-tea",
      name: "Himalayan Ginger-Lemon Tea",
      category: "drinks",
      price: 40,
      serving: "1 cup",
      image: "images/gingertea.webp",
      alt: "Clear glass of bright golden ginger-lemon tea with fresh lemon slice",
      badges: [{ label: "Drink", cls: "badge-drink" }, { label: "Veg", cls: "badge-veg" }],
      description: "Zesty honey-sweetened herbal infusion with freshly crushed ginger root and bright lemon.",
      details: "Hot water, crushed ginger, fresh lemon juice, honey.",
      stallNote: "Refreshing & warm"
    },
    {
      id: "prayer-flags",
      name: "Mini Lungta Prayer Flags",
      category: "crafts",
      price: 120,
      serving: "5-flag strand",
      image: "images/flags.webp",
      alt: "Mini strand of five colorful blue, white, red, green, and yellow cotton prayer flags",
      badges: [{ label: "Craft", cls: "badge-craft" }],
      description: "Five colorful cotton flags printed with traditional geometric borders to hang by a window or desk.",
      details: "Soft cotton squares on braided twine, approx. 60 cm long.",
      stallNote: "Take-home souvenir"
    },
    {
      id: "turquoise-bracelet",
      name: "Beaded Turquoise Bracelet",
      category: "crafts",
      price: 150,
      serving: "1 piece",
      image: "images/bracelet.webp",
      alt: "Braided red cord bracelet strung with turquoise-colored beads and tiny brass accents",
      badges: [{ label: "Craft", cls: "badge-craft" }],
      description: "Adjustable braided red-cord bracelet finished with smooth turquoise-style beads and antique brass spacers.",
      details: "Hand-knotted cotton cord, turquoise-style beads, brass accents.",
      stallNote: "Adjustable fit"
    }
  ];

  // DOM refs
  const productGrid = document.getElementById("productGrid");
  const filterBar = document.querySelector(".filter-bar");
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const menuCountNote = document.getElementById("menuCountNote");

  // iOS Segmented Control sliding pill indicator (pure GPU transform)
  let filterIndicator = null;
  function updateFilterIndicator(instant = false) {
    if (!filterBar || !filterIndicator) return;
    const active = filterBar.querySelector(".filter-pill.is-active");
    if (!active) return;
    if (instant) filterIndicator.style.transition = "none";
    const x = active.offsetLeft;
    const w = active.offsetWidth;
    filterIndicator.style.width = `${w}px`;
    filterIndicator.style.transform = `translate3d(${x}px, 0, 0)`;
    if (instant) {
      void filterIndicator.offsetWidth;
      filterIndicator.style.transition = "";
    }
  }
  if (filterBar && filterPills.length) {
    filterIndicator = document.createElement("span");
    filterIndicator.className = "filter-indicator";
    filterIndicator.setAttribute("aria-hidden", "true");
    filterBar.insertBefore(filterIndicator, filterBar.firstChild);
    filterBar.classList.add("has-indicator");
    requestAnimationFrame(() => updateFilterIndicator(true));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateFilterIndicator(true));
    }
    window.addEventListener("load", () => updateFilterIndicator(true), { once: true });
    window.addEventListener("resize", () => updateFilterIndicator(true), { passive: true });
  }

  const CHAT_ENDPOINT = "https://taste-of-tibet-ai.ishantaggarwall931.workers.dev/chat";

  const sheetBackdrop = document.getElementById("sheetBackdrop");
  const productSheet = document.getElementById("productSheet");
  const productSheetBody = document.getElementById("productSheetBody");
  const closeProductSheetBtn = document.getElementById("closeProductSheet");

  const openChatBtn = document.getElementById("openChatBtn");
  const chatSheet = document.getElementById("chatSheet");
  const closeChatSheetBtn = document.getElementById("closeChatSheet");
  const clearChatBtn = document.getElementById("clearChatBtn");
  const chatMessagesEl = document.getElementById("chatMessages");
  const chatPromptsEl = document.getElementById("chatPrompts");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const chatSendBtn = document.getElementById("chatSendBtn");
  const chatHistory = [];
  let chatBusy = false;

  const storyProgressFill = document.getElementById("storyProgressFill");
  const scrollRingBtn = document.getElementById("scrollRingBtn");
  const scrollRingFg = document.getElementById("scrollRingFg");
  const scrollRingLabel = document.getElementById("scrollRingLabel");
  const RING_CIRCUMFERENCE = 2 * Math.PI * 22; // matches r="22" in SVG
  const heroInner = document.querySelector(".hero-inner");
  const heroSun = document.getElementById("heroSun");
  const brandKnot = document.querySelector(".brand-mark");
  const mountainFar = document.querySelector(".mountain-far");
  const mountainMid = document.querySelector(".mountain-mid");
  const mountainNear = document.querySelector(".mountain-near");
  const revealEls = Array.from(document.querySelectorAll(".scroll-reveal"));
  const scrubSection = document.getElementById("story-beat");
  const scrubWords = Array.from(document.querySelectorAll("#scrubStatement .sw"));
  const scrubTrackFill = document.getElementById("scrubTrackFill");
  const storyBeatKnot = document.getElementById("storyBeatKnot");
  const gamesScrubSection = document.getElementById("games-beat");
  const gamesScrubWords = Array.from(document.querySelectorAll("#gamesScrubStatement .sw"));
  const gamesScrubTrackFill = document.getElementById("gamesScrubTrackFill");
  const gamesBeatKnot = document.getElementById("gamesBeatKnot");
  const menuTrackFill = document.getElementById("menuTrackFill");
  const menuDeckStatus = document.getElementById("menuDeckStatus");
  const epilogueKnot = document.querySelector(".epilogue-knot");
  const epilogueSection = document.querySelector(".epilogue");
  const epilogueWords = Array.from(document.querySelectorAll("#epilogue-title .ew"));
  const epilogueTrackFill = document.getElementById("epilogueTrackFill");
  const stackSlots = Array.from(document.querySelectorAll("#cardStack .stack-slot"));
  const stackCards = Array.from(document.querySelectorAll("#cardStack [data-stack-card]"));
  const stackArticles = Array.from(document.querySelectorAll("#cardStack .stack-card"));
  const stackPhotos = Array.from(document.querySelectorAll("#cardStack .stack-photo"));
  const supportsCssScrollTimeline = Boolean(
    window.CSS && CSS.supports && CSS.supports("animation-timeline", "scroll()") &&
    !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  );

  const openFactBtn = document.getElementById("openFactBtn");
  const epilogueFactBtn = document.getElementById("epilogueFactBtn");
  const factCountChip = document.getElementById("factCountChip");
  const factBanner = document.getElementById("factBanner");
  const factBannerTag = document.getElementById("factBannerTag");
  const factBannerText = document.getElementById("factBannerText");
  const factBannerProgress = document.getElementById("factBannerProgress");
  const closeFactBannerBtn = document.getElementById("closeFactBanner");

  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACTS = Array.isArray(window.TIBET_FACTS) ? window.TIBET_FACTS : [];
  let factIndex = -1;
  let factHideTimer = null;
  let factUnmountTimer = null;
  let activeFilter = "all";
  let lastFocused = null;
  let activeSheet = null;
  let sheetCloseTimer = null;
  let renderedSlots = [];
  let renderedShells = [];
  let renderedPhotos = [];
  let prevDeckTransforms = [];
  let prevPhotoTransforms = [];
  const prevStackTransforms = ["", ""];
  const prevStackPhotoTransforms = ["", ""];
  const lastStackInview = [false, false];
  let lastDashOffset = "";
  let lastKnotDeg = "";
  let lastHeroState = "";
  let lastEpilogueState = "";
  const menuSection = document.getElementById("menu");
  const gamesSection = document.getElementById("activities");

  function formatRupees(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  const HOT_IDS = new Set(["veg-momos", "paneer-kothey", "thukpa", "tingmo", "po-cha", "ginger-tea"]);

  function padTwo(n) {
    return n < 10 ? "0" + n : String(n);
  }

  // ------------------------------------------------------------------------
  // Render 10 Showcase Products into the Sticky Stacked Card Deck
  // ------------------------------------------------------------------------
  function renderProducts(fromFilter = false) {
    const list = activeFilter === "all"
      ? PRODUCTS
      : PRODUCTS.filter(p => p.category === activeFilter);

    const frag = document.createDocumentFragment();
    renderedSlots = [];
    renderedShells = [];
    renderedPhotos = [];
    prevDeckTransforms = [];
    prevPhotoTransforms = [];
    const total = list.length;

    list.forEach((product, idx) => {
      const slot = document.createElement("div");
      slot.className = "menu-deck-slot";
      slot.style.setProperty("--deck-i", String(idx));

      const shell = document.createElement("div");
      shell.className = "bezel-shell menu-deck-shell" + (fromFilter ? " filter-in" : "");
      if (fromFilter) {
        shell.style.setProperty("--stagger-i", String(Math.min(idx, 6)));
      }

      const badgesHtml = product.badges
        .map(b => `<span class="badge ${b.cls}">${b.label}</span>`)
        .join("");

      const pillTone = idx % 2 === 0 ? "prize-maroon" : "prize-gold";
      const isHot = HOT_IDS.has(product.id);
      const steamHtml = isHot
        ? `<svg class="steam-wisps" viewBox="0 0 60 64" width="52" height="56" aria-hidden="true" focusable="false">
            <path class="steam-wisp sw1" d="M16,58 C10,46 22,36 16,22 C13,15 17,9 15,4" fill="none" stroke="rgba(255,250,240,0.78)" stroke-width="2.6" stroke-linecap="round"/>
            <path class="steam-wisp sw2" d="M30,60 C24,46 37,34 30,20 C27,13 31,7 29,2" fill="none" stroke="rgba(255,250,240,0.88)" stroke-width="2.8" stroke-linecap="round"/>
            <path class="steam-wisp sw3" d="M44,58 C38,46 50,36 44,22 C41,15 45,9 43,4" fill="none" stroke="rgba(255,250,240,0.72)" stroke-width="2.4" stroke-linecap="round"/>
          </svg>`
        : "";

      shell.innerHTML = `
        <button type="button" class="bezel-core menu-deck-card" data-open-id="${product.id}" aria-label="${product.name}, ${formatRupees(product.price)}. Card ${idx + 1} of ${total}. Tap for details.">
          <div class="deck-media">
            <picture>
              ${product.image.endsWith(".webp") ? `<source media="(max-width: 819px)" srcset="${product.image.replace(".webp", "-480.webp")}">` : ""}
              <img
                src="${product.image}"
                alt="${product.alt}"
                width="640"
                height="400"
                loading="${idx === 0 ? "eager" : "lazy"}"
                ${idx === 0 ? 'fetchpriority="high"' : ""}
                decoding="async"
                class="deck-photo"
              >
            </picture>
            <span class="prize-pill ${pillTone}">${formatRupees(product.price)}</span>
            <span class="deck-num-pill" aria-hidden="true">${padTwo(idx + 1)} / ${padTwo(total)}</span>
            ${steamHtml}
          </div>
          <div class="deck-body">
            <div class="product-top">${badgesHtml}</div>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-desc">${product.description}</p>
            <div class="product-footer">
              <div class="price-wrap">
                <span class="price">${formatRupees(product.price)}</span>
                <span class="serving">${product.serving}</span>
              </div>
              <span class="deck-tap-hint">
                <span>Details</span>
                <span class="details-orb" aria-hidden="true">
                  <svg width="14" height="14"><use href="#icon-arrow-tr"/></svg>
                </span>
              </span>
            </div>
          </div>
        </button>
      `;

      slot.appendChild(shell);
      frag.appendChild(slot);
      renderedSlots.push(slot);
      renderedShells.push(shell);
      renderedPhotos.push(shell.querySelector(".deck-photo"));
    });

    productGrid.innerHTML = "";
    productGrid.appendChild(frag);
    if (menuCountNote) {
      menuCountNote.textContent = `Showing ${total} of ${PRODUCTS.length} stall items`;
    }
    if (menuDeckStatus) {
      menuDeckStatus.textContent = `Card 01 of ${padTwo(total)}`;
      lastDeckStatus = menuDeckStatus.textContent;
    }
    lastActiveCardIdx = -1;
    requestAnimationFrame(() => {
      refreshScrollMetrics();
      updateScrollChoreography();
    });
  }

  // Reusable pinned word-by-word scrubbing writer (rect already read in batch pass)
  function applyScrubBeat(rect, words, trackFill, knotEl, vh, prevLit) {
    if (!rect || !words.length) return prevLit;
    const travel = Math.max(1, rect.height - vh);
    const progress = (-rect.top + vh * 0.04) / (travel + vh * 0.04);
    const clamped = Math.min(1, Math.max(0, progress));
    const litCount = Math.round(clamped * words.length);
    if (litCount !== prevLit) {
      const lo = Math.min(prevLit < 0 ? 0 : prevLit, litCount);
      const hi = Math.max(prevLit < 0 ? words.length : prevLit, litCount);
      for (let i = lo; i < hi; i++) {
        words[i].classList.toggle("is-lit", i < litCount);
      }
    }
    if (trackFill) {
      trackFill.style.transform = `scaleX(${clamped.toFixed(3)})`;
    }
    if (knotEl) {
      const deg = Math.round(clamped * 180);
      const pop = 0.88 + Math.sin(clamped * Math.PI) * 0.16;
      knotEl.style.transform = `rotate(${deg}deg) scale(${pop.toFixed(3)})`;
    }
    return litCount;
  }

  // ------------------------------------------------------------------------
  // Unified 60fps rAF Scroll Choreography Engine (batched READ -> WRITE)
  // ------------------------------------------------------------------------
  let ticking = false;
  let cachedVh = window.innerHeight || 800;
  let cachedDocHeight = 1;
  let lastPct = -1;
  let lastComplete = false;
  let lastBeat1Lit = -1;
  let lastBeat2Lit = -1;
  let lastEpilogueLit = -1;
  let lastDeckStatus = "";
  let lastActiveCardIdx = -1;

  function refreshScrollMetrics() {
    cachedVh = window.innerHeight || 800;
    cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - cachedVh);
  }

  function updateScrollChoreography() {
    ticking = false;
    const vh = cachedVh;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const totalRatio = Math.min(1, Math.max(0, scrollY / cachedDocHeight));

    // ---- READ PHASE: collect all layout rects once (prevents layout thrashing) ----
    const beat1Rect = !prefersReducedMotion && scrubSection ? scrubSection.getBoundingClientRect() : null;
    const beat2Rect = !prefersReducedMotion && gamesScrubSection ? gamesScrubSection.getBoundingClientRect() : null;
    const menuRect = !prefersReducedMotion && menuSection ? menuSection.getBoundingClientRect() : null;
    const deckNear = Boolean(menuRect && menuRect.bottom > -vh * 0.4 && menuRect.top < vh * 1.4);
    const deckCount = renderedSlots.length;
    const deckTops = deckNear && deckCount > 0 ? new Array(deckCount) : null;
    if (deckTops) {
      for (let i = 0; i < deckCount; i++) {
        deckTops[i] = renderedSlots[i].getBoundingClientRect().top;
      }
    }
    const gamesRect = !prefersReducedMotion && gamesSection ? gamesSection.getBoundingClientRect() : null;
    const gamesNear = Boolean(gamesRect && gamesRect.bottom > -vh * 0.4 && gamesRect.top < vh * 1.4);
    const hasStack = gamesNear && stackSlots.length >= 2 && stackCards.length >= 2;
    const stackTops = hasStack ? stackSlots.map(s => s.getBoundingClientRect().top) : null;
    const epilogueRect = !prefersReducedMotion && epilogueSection ? epilogueSection.getBoundingClientRect() : null;

    // ---- WRITE PHASE: apply GPU-only transforms & minimal dirty-checked DOM updates ----
    if (storyProgressFill && !supportsCssScrollTimeline) {
      storyProgressFill.style.transform = `scaleX(${totalRatio.toFixed(4)})`;
    }
    const pct = Math.round(totalRatio * 100);
    if (scrollRingFg) {
      const nextDash = (RING_CIRCUMFERENCE * (1 - totalRatio)).toFixed(2);
      if (nextDash !== lastDashOffset) {
        lastDashOffset = nextDash;
        scrollRingFg.style.strokeDashoffset = nextDash;
      }
    }
    if (pct !== lastPct) {
      lastPct = pct;
      if (scrollRingLabel) scrollRingLabel.textContent = `${pct}%`;
      if (scrollRingBtn) {
        scrollRingBtn.setAttribute("aria-label", `Scroll progress ${pct}%. Tap to return to top`);
        const isDone = pct >= 98;
        if (isDone !== lastComplete) {
          lastComplete = isDone;
          scrollRingBtn.classList.toggle("is-complete", isDone);
        }
      }
    }

    if (prefersReducedMotion) return;

    // 1b. Navbar Endless Knot gentle scroll spin (dirty-checked)
    if (brandKnot) {
      const nextKnot = (scrollY * 0.14).toFixed(1);
      if (nextKnot !== lastKnotDeg) {
        lastKnotDeg = nextKnot;
        brandKnot.style.transform = `rotate(${nextKnot}deg)`;
      }
    }

    // 2. Hero exit parallax + 3-speed mountain depth scrub (dirty-checked)
    if (scrollY < vh * 1.25) {
      const heroRatio = Math.min(1, Math.max(0, scrollY / (vh * 0.9)));
      const hState = `${Math.round(scrollY)}|${heroRatio.toFixed(3)}`;
      if (hState !== lastHeroState) {
        lastHeroState = hState;
        if (heroInner) {
          heroInner.style.transform = `translate3d(0, ${Math.round(heroRatio * -26)}px, 0) scale(${(1 - heroRatio * 0.03).toFixed(3)})`;
          heroInner.style.opacity = (1 - heroRatio * 0.2).toFixed(3);
        }
        if (mountainFar) mountainFar.style.transform = `translate3d(0, ${Math.round(scrollY * 0.12)}px, 0)`;
        if (mountainMid) mountainMid.style.transform = `translate3d(0, ${Math.round(scrollY * 0.06)}px, 0)`;
        if (mountainNear) mountainNear.style.transform = "none";
        if (heroSun) {
          heroSun.style.transform = `translate3d(0, ${Math.round(scrollY * 0.16)}px, 0) scale(${(1 - heroRatio * 0.1).toFixed(3)})`;
          heroSun.style.opacity = Math.max(0.25, 1 - heroRatio * 0.65).toFixed(3);
        }
      }
    }

    // 3. Pinned word-by-word scrub beats (skip updates when far off-screen)
    if (beat1Rect && beat1Rect.bottom > -vh * 0.5 && beat1Rect.top < vh * 1.5) {
      lastBeat1Lit = applyScrubBeat(beat1Rect, scrubWords, scrubTrackFill, storyBeatKnot, vh, lastBeat1Lit);
    }
    if (beat2Rect && beat2Rect.bottom > -vh * 0.5 && beat2Rect.top < vh * 1.5) {
      lastBeat2Lit = applyScrubBeat(beat2Rect, gamesScrubWords, gamesScrubTrackFill, gamesBeatKnot, vh, lastBeat2Lit);
    }

    // 4. Sticky stacked Menu Deck (only when near viewport + dirty-checked transforms)
    if (deckTops) {
      const overlapArr = new Array(deckCount).fill(0);
      let activeCardIdx = 0;

      for (let i = 0; i < deckCount; i++) {
        const slotTop = deckTops[i];
        if (i >= 1) {
          const ov = Math.min(1, Math.max(0, (vh * 0.88 - slotTop) / (vh * 0.62)));
          overlapArr[i] = ov;
          if (ov >= 0.45) activeCardIdx = i;
        }
        const img = renderedPhotos[i];
        if (img && slotTop > -vh && slotTop < vh * 1.2) {
          const pNorm = Math.min(1, Math.max(-1, (slotTop - vh * 0.15) / vh));
          const pTf = `translate3d(0, ${(pNorm * 11).toFixed(1)}px, 0) scale(1.07)`;
          if (pTf !== prevPhotoTransforms[i]) {
            prevPhotoTransforms[i] = pTf;
            img.style.transform = pTf;
          }
        }
      }

      for (let i = 0; i < deckCount; i++) {
        let depth = 0;
        for (let j = i + 1; j < Math.min(deckCount, i + 4); j++) {
          depth += overlapArr[j];
        }
        const cappedDepth = Math.min(depth, 2.5);
        const scale = 1 - cappedDepth * 0.042;
        const shiftY = -cappedDepth * 9;
        const arriveTilt = i >= 1 ? (1 - overlapArr[i]) * (i % 2 === 0 ? -1.1 : 1.1) : 0;
        const backTilt = cappedDepth > 0.05 ? (i % 2 === 0 ? -0.9 : 0.9) * Math.min(1, cappedDepth) : 0;
        const tilt = arriveTilt + backTilt;

        const dTf = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
        if (dTf !== prevDeckTransforms[i]) {
          prevDeckTransforms[i] = dTf;
          renderedShells[i].style.transform = dTf;
        }
        if (i === activeCardIdx && activeCardIdx !== lastActiveCardIdx) {
          if (lastActiveCardIdx >= 0 && renderedShells[lastActiveCardIdx]) {
            renderedShells[lastActiveCardIdx].classList.remove("is-active-card");
          }
          renderedShells[i].classList.add("is-active-card");
        }
      }
      lastActiveCardIdx = activeCardIdx;

      const deckProg = deckCount === 1 ? 1 : activeCardIdx / (deckCount - 1);
      if (menuTrackFill) {
        menuTrackFill.style.transform = `scaleX(${Math.max(1 / deckCount, deckProg).toFixed(3)})`;
      }
      if (menuDeckStatus) {
        const nextStatus = `Card ${padTwo(activeCardIdx + 1)} of ${padTwo(deckCount)}`;
        if (nextStatus !== lastDeckStatus) {
          lastDeckStatus = nextStatus;
          menuDeckStatus.textContent = nextStatus;
        }
      }
    }

    // 5. Sticky stacked challenge posters (culled + dirty-checked)
    if (stackTops) {
      const overlap = Math.min(1, Math.max(0, (vh * 0.85 - stackTops[1]) / (vh * 0.65)));
      const backScale = 1 - overlap * 0.055;
      const backShift = -overlap * 8;
      const backTilt = -overlap * 1.15;
      const frontTilt = (1 - overlap) * 1.15;
      const s0Tf = `translate3d(0, ${backShift.toFixed(1)}px, 0) scale(${backScale.toFixed(3)}) rotate(${backTilt.toFixed(2)}deg)`;
      const s1Tf = `rotate(${frontTilt.toFixed(2)}deg)`;
      if (s0Tf !== prevStackTransforms[0]) {
        prevStackTransforms[0] = s0Tf;
        stackCards[0].style.transform = s0Tf;
      }
      if (s1Tf !== prevStackTransforms[1]) {
        prevStackTransforms[1] = s1Tf;
        stackCards[1].style.transform = s1Tf;
      }

      for (let idx = 0; idx < stackArticles.length; idx++) {
        const top = stackTops[idx];
        const inview = top < vh * 0.84;
        if (inview !== lastStackInview[idx]) {
          lastStackInview[idx] = inview;
          stackArticles[idx].classList.toggle("is-inview", inview);
        }
        const photo = stackPhotos[idx];
        if (photo && top > -vh && top < vh * 1.2) {
          const pNorm = Math.min(1, Math.max(-1, (top - vh * 0.12) / vh));
          const spTf = `translate3d(0, ${(pNorm * 10).toFixed(1)}px, 0) scale(1.06)`;
          if (spTf !== prevStackPhotoTransforms[idx]) {
            prevStackPhotoTransforms[idx] = spTf;
            photo.style.transform = spTf;
          }
        }
      }
    }

    // 6. Epilogue Endless Knot gentle scale & turn + word-by-word scrub title
    if (epilogueRect && epilogueRect.top < vh * 1.1) {
      const eProg = Math.min(1, Math.max(0, (vh - epilogueRect.top) / (vh * 0.72)));
      const eState = eProg.toFixed(3);
      if (eState !== lastEpilogueState) {
        lastEpilogueState = eState;
        if (epilogueKnot) {
          epilogueKnot.style.transform = `scale(${(0.84 + eProg * 0.16).toFixed(3)}) rotate(${Math.round((1 - eProg) * -28)}deg)`;
        }
        if (epilogueWords.length) {
          const lit = Math.round(eProg * epilogueWords.length);
          if (lit !== lastEpilogueLit) {
            const lo = Math.min(lastEpilogueLit < 0 ? 0 : lastEpilogueLit, lit);
            const hi = Math.max(lastEpilogueLit < 0 ? epilogueWords.length : lastEpilogueLit, lit);
            for (let i = lo; i < hi; i++) {
              epilogueWords[i].classList.toggle("is-lit", i < lit);
            }
            lastEpilogueLit = lit;
          }
        }
        if (epilogueTrackFill) {
          epilogueTrackFill.style.transform = `scaleX(${eState})`;
        }
      }
    }
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollChoreography);
    }
  }, { passive: true });
  window.addEventListener("resize", () => {
    refreshScrollMetrics();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollChoreography);
    }
  }, { passive: true });
  window.addEventListener("load", refreshScrollMetrics, { once: true });

  // ------------------------------------------------------------------------
  // Item Details Bottom Sheet
  // ------------------------------------------------------------------------
  function openSheet(el) {
    if (sheetCloseTimer) { clearTimeout(sheetCloseTimer); sheetCloseTimer = null; }
    if (factBanner && !factBanner.hidden) hideFactBanner();
    if (activeSheet && activeSheet !== el) {
      activeSheet.classList.remove("is-open", "is-dragging");
      activeSheet.style.transform = "";
      activeSheet.hidden = true;
    }
    lastFocused = document.activeElement;
    activeSheet = el;
    el.style.transform = "";
    sheetBackdrop.style.opacity = "";
    document.body.classList.add("sheet-open");
    sheetBackdrop.hidden = false;
    el.hidden = false;
    requestAnimationFrame(() => {
      sheetBackdrop.classList.add("is-open");
      el.classList.add("is-open");
    });
    const closeBtn = el.querySelector(".sheet-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeSheet() {
    if (!activeSheet) return;
    if (sheetCloseTimer) { clearTimeout(sheetCloseTimer); sheetCloseTimer = null; }
    const closing = activeSheet;
    activeSheet = null;
    closing.classList.remove("is-dragging");
    sheetBackdrop.classList.remove("is-dragging");
    closing.style.transform = "";
    sheetBackdrop.style.opacity = "";
    sheetBackdrop.classList.remove("is-open");
    closing.classList.remove("is-open");
    document.body.classList.remove("sheet-open");
    sheetCloseTimer = setTimeout(() => {
      sheetCloseTimer = null;
      closing.hidden = true;
      if (!activeSheet) {
        sheetBackdrop.hidden = true;
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
      }
    }, 240);
  }

  // Real iOS-style Swipe-to-Dismiss with rubber-band damping & velocity flick
  function attachSheetSwipe(sheetEl) {
    if (!sheetEl || prefersReducedMotion) return;
    let dragging = false;
    let activePointerId = null;
    let startY = 0;
    let startTime = 0;
    let currentDelta = 0;

    const getBasePrefix = () => (window.innerWidth >= 640 ? "translate3d(-50%, " : "translate3d(0, ");

    sheetEl.addEventListener("pointerdown", (e) => {
      if (dragging || !sheetEl.classList.contains("is-open")) return;
      if (e.target.closest("button, input, textarea, a, .chat-messages")) return;
      const rect = sheetEl.getBoundingClientRect();
      // Only grab from top handle zone or when scrolled to very top
      if (e.clientY - rect.top > 72 && sheetEl.scrollTop > 0) return;
      dragging = true;
      activePointerId = e.pointerId;
      startY = e.clientY;
      startTime = performance.now();
      currentDelta = 0;
      sheetEl.classList.add("is-dragging");
      sheetBackdrop.classList.add("is-dragging");
      if (typeof sheetEl.setPointerCapture === "function") {
        try { sheetEl.setPointerCapture(e.pointerId); } catch {}
      }
    });

    sheetEl.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const raw = e.clientY - startY;
      // Rubber-band damping when pulling upward past the top boundary
      currentDelta = raw < 0 ? raw * 0.22 : raw;
      const prefix = getBasePrefix();
      sheetEl.style.transform = `${prefix}${currentDelta.toFixed(1)}px, 0)`;
      if (currentDelta > 0) {
        const fade = Math.max(0.18, 1 - currentDelta / 420);
        sheetBackdrop.style.opacity = fade.toFixed(3);
      }
    });

    const endDrag = (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
      sheetEl.classList.remove("is-dragging");
      sheetBackdrop.classList.remove("is-dragging");
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = currentDelta / elapsed; // px/ms
      if (currentDelta > 105 || velocity > 0.45) {
        closeSheet();
      } else {
        sheetEl.style.transform = "";
        sheetBackdrop.style.opacity = "";
      }
    };

    sheetEl.addEventListener("pointerup", endDrag);
    sheetEl.addEventListener("pointercancel", endDrag);
  }
  attachSheetSwipe(productSheet);
  attachSheetSwipe(chatSheet);

  // iOS Notification-style swipe UP to dismiss Tibet Fact banner
  if (factBanner && !prefersReducedMotion) {
    let fDragging = false;
    let fPointerId = null;
    let fStartY = 0;
    let fStartTime = 0;
    let fDelta = 0;
    factBanner.addEventListener("pointerdown", (e) => {
      if (fDragging || e.target.closest("button") || factBanner.hidden) return;
      fDragging = true;
      fPointerId = e.pointerId;
      fStartY = e.clientY;
      fStartTime = performance.now();
      fDelta = 0;
      factBanner.style.transition = "none";
      if (typeof factBanner.setPointerCapture === "function") {
        try { factBanner.setPointerCapture(e.pointerId); } catch {}
      }
    });
    factBanner.addEventListener("pointermove", (e) => {
      if (!fDragging || e.pointerId !== fPointerId) return;
      const raw = e.clientY - fStartY;
      fDelta = raw > 0 ? raw * 0.2 : raw;
      factBanner.style.transform = `translate3d(-50%, ${fDelta.toFixed(1)}px, 0) scale(1)`;
    });
    const endFactDrag = (e) => {
      if (!fDragging || e.pointerId !== fPointerId) return;
      fDragging = false;
      fPointerId = null;
      factBanner.style.transition = "";
      const velocity = Math.abs(fDelta) / Math.max(1, performance.now() - fStartTime);
      if (fDelta < -36 || (fDelta < -12 && velocity > 0.25)) {
        hideFactBanner();
      }
      factBanner.style.transform = "";
    };
    factBanner.addEventListener("pointerup", endFactDrag);
    factBanner.addEventListener("pointercancel", endFactDrag);
  }

  function openProductQuickView(id) {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return;

    const badgesHtml = prod.badges
      .map(b => `<span class="badge ${b.cls}">${b.label}</span>`)
      .join("");

    productSheetBody.innerHTML = `
      <picture>
        ${prod.image.endsWith(".webp") ? `<source media="(max-width: 819px)" srcset="${prod.image.replace(".webp", "-480.webp")}">` : ""}
        <img src="${prod.image}" alt="${prod.alt}" width="640" height="400" class="qv-img qv-stagger" style="--qv-i:0">
      </picture>
      <div class="product-top qv-stagger" style="--qv-i:1; margin-bottom:6px">${badgesHtml}</div>
      <h2 id="sheetTitle" class="sheet-title qv-stagger" style="--qv-i:2">${prod.name}</h2>
      <p class="sheet-sub qv-stagger" style="--qv-i:3">${prod.description}</p>
      <div class="qv-meta qv-stagger" style="--qv-i:4">
        <div><strong>Price &amp; Size</strong>${formatRupees(prod.price)} • ${prod.serving}</div>
        <div><strong>Availability</strong>${prod.stallNote}</div>
        <div style="grid-column: span 2"><strong>Ingredients / Materials</strong>${prod.details}</div>
      </div>
      <button type="button" class="btn btn-primary btn-full qv-stagger" style="--qv-i:5" id="qvDoneBtn">Close Preview</button>
    `;

    productSheetBody.querySelector("#qvDoneBtn").addEventListener("click", closeSheet);
    openSheet(productSheet);
  }

  // ------------------------------------------------------------------------
  // Top Random Tibet Fact Banner (5 seconds auto-hide)
  // ------------------------------------------------------------------------
  function hideFactBanner() {
    if (factHideTimer) { clearTimeout(factHideTimer); factHideTimer = null; }
    factBanner.classList.remove("is-visible");
    if (factUnmountTimer) clearTimeout(factUnmountTimer);
    factUnmountTimer = setTimeout(() => {
      factBanner.hidden = true;
      factBannerProgress.classList.remove("is-running");
    }, 260);
  }

  function showRandomFactBanner() {
    if (!FACTS.length) return;
    let next = Math.floor(Math.random() * FACTS.length);
    if (FACTS.length > 1 && next === factIndex) next = (next + 1) % FACTS.length;
    factIndex = next;
    const item = FACTS[factIndex];

    factBannerTag.textContent = `Tibet Fact • ${item.cat}`;
    factBannerText.textContent = item.text;

    if (factUnmountTimer) { clearTimeout(factUnmountTimer); factUnmountTimer = null; }
    factBanner.hidden = false;

    factBannerProgress.classList.remove("is-running");
    void factBannerProgress.offsetWidth;
    factBannerProgress.classList.add("is-running");

    requestAnimationFrame(() => factBanner.classList.add("is-visible"));

    if (factHideTimer) clearTimeout(factHideTimer);
    factHideTimer = setTimeout(hideFactBanner, 5000);
  }

  // ------------------------------------------------------------------------
  // Ask Stall #4 AI Chat Sheet (Cloudflare AI -> Gemini fallback)
  // ------------------------------------------------------------------------
  const CHAT_WELCOME = "Hi! Ask me about our 10 veg items, prices, ₹100 live games, or fun Tibet facts.";

  function appendChatBubble(text, who, isTyping = false) {
    if (!chatMessagesEl) return null;
    const row = document.createElement("div");
    row.className = `chat-row ${who === "user" ? "chat-row-user" : "chat-row-bot"}`;

    if (who !== "user") {
      const mini = document.createElement("span");
      mini.className = "chat-mini-avatar";
      mini.setAttribute("aria-hidden", "true");
      mini.innerHTML = `<svg width="13" height="13"><use href="#icon-spark"/></svg>`;
      row.appendChild(mini);
    }

    const div = document.createElement("div");
    div.className = `chat-bubble ${who === "user" ? "chat-bubble-user" : "chat-bubble-bot"}`;
    if (isTyping) {
      div.setAttribute("aria-label", "Typing reply");
      div.innerHTML = `<span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>`;
    } else {
      div.textContent = text;
    }

    row.appendChild(div);
    chatMessagesEl.appendChild(row);
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    return row;
  }

  function resetChat() {
    if (!chatMessagesEl || chatBusy) return;
    chatHistory.length = 0;
    chatMessagesEl.innerHTML = "";
    appendChatBubble(CHAT_WELCOME, "bot");
    if (chatInput) chatInput.focus();
  }

  function openChatSheet() {
    if (!chatSheet) return;
    if (chatMessagesEl && !chatMessagesEl.childElementCount) {
      appendChatBubble(CHAT_WELCOME, "bot");
    }
    openSheet(chatSheet);
    if (chatInput) {
      setTimeout(() => {
        if (activeSheet === chatSheet && chatInput) chatInput.focus();
      }, 180);
    }
  }

  async function sendChatMessage(rawText) {
    const text = (rawText || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 240);
    if (!text || chatBusy) return;

    chatBusy = true;
    if (chatSendBtn) {
      chatSendBtn.disabled = true;
      chatSendBtn.classList.add("is-sending");
      setTimeout(() => chatSendBtn.classList.remove("is-sending"), 220);
    }
    if (chatInput) chatInput.value = "";

    appendChatBubble(text, "user");
    chatHistory.push({ role: "user", content: text });
    const typingEl = appendChatBubble("", "bot", true);

    // Hard 30s ceiling (backend worst case: Cloudflare 10s race + Gemini 10s
    // upstream + overhead) so the typing bubble can never hang forever.
    const chatController = new AbortController();
    const chatTimer = setTimeout(() => chatController.abort(), 30000);
    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: chatHistory.slice(-10) }),
        signal: chatController.signal
      });
      const data = await res.json().catch(() => ({}));
      clearTimeout(chatTimer);
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Busy right now");
      }
      if (typingEl) typingEl.remove();
      appendChatBubble(data.reply, "bot");
      chatHistory.push({ role: "assistant", content: data.reply });
    } catch (err) {
      clearTimeout(chatTimer);
      if (typingEl) typingEl.remove();
      // Drop the failed question from history so the next send does not
      // present two consecutive user messages to the providers.
      const lastMsg = chatHistory[chatHistory.length - 1];
      if (lastMsg && lastMsg.role === "user" && lastMsg.content === text) chatHistory.pop();
      appendChatBubble("Sorry, the helper is busy right now — please try again in a moment or ask us at Stall #4!", "bot");
    } finally {
      chatBusy = false;
      if (chatSendBtn) chatSendBtn.disabled = false;
      if (chatInput && activeSheet === chatSheet) chatInput.focus();
    }
  }

  // ------------------------------------------------------------------------
  // Fun Micro-Animations: Spark Burst, Tap Ripple & Section Reveals
  // ------------------------------------------------------------------------
  const SPARK_COLORS = ["#f7b955", "#821818", "#236196", "#246141", "#f7e2a8"];

  function spawnSparkBurst(sourceEl) {
    if (prefersReducedMotion || !sourceEl) return;
    const rect = sourceEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const count = 12;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "spark-burst";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const dist = 36 + Math.random() * 44;
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      dot.style.background = SPARK_COLORS[i % SPARK_COLORS.length];
      dot.style.setProperty("--dx", `${Math.round(Math.cos(angle) * dist)}px`);
      dot.style.setProperty("--dy", `${Math.round(Math.sin(angle) * dist)}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 800);
    }
  }

  function spawnTapRipple(x, y) {
    if (prefersReducedMotion) return;
    const ring = document.createElement("span");
    ring.className = "tap-ripple";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 500);
  }

  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(el => el.classList.add("is-revealed"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14 });
      revealEls.forEach(el => io.observe(el));
    }
  }

  // ------------------------------------------------------------------------
  // Event Wiring
  // ------------------------------------------------------------------------
  filterPills.forEach(pill => {
    pill.addEventListener("click", () => {
      const next = pill.dataset.filter;
      if (next === activeFilter) return;
      activeFilter = next;
      filterPills.forEach(p => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });
      updateFilterIndicator(false);
      renderProducts(true);
      const menuEl = document.getElementById("menu");
      if (menuEl && menuEl.getBoundingClientRect().top < -40) {
        menuEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  productGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-open-id]");
    if (card) openProductQuickView(card.getAttribute("data-open-id"));
  });

  closeProductSheetBtn.addEventListener("click", closeSheet);
  if (openChatBtn) openChatBtn.addEventListener("click", openChatSheet);
  if (closeChatSheetBtn) closeChatSheetBtn.addEventListener("click", closeSheet);
  if (clearChatBtn) clearChatBtn.addEventListener("click", resetChat);
  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      sendChatMessage(chatInput ? chatInput.value : "");
    });
  }
  if (chatPromptsEl) {
    chatPromptsEl.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-prompt]");
      if (chip) sendChatMessage(chip.getAttribute("data-prompt"));
    });
  }
  sheetBackdrop.addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (activeSheet) closeSheet();
      if (!factBanner.hidden) hideFactBanner();
    }
  });

  if (factCountChip && FACTS.length) factCountChip.textContent = String(FACTS.length);
  if (openFactBtn) openFactBtn.addEventListener("click", () => { spawnSparkBurst(openFactBtn); showRandomFactBanner(); });
  if (epilogueFactBtn) epilogueFactBtn.addEventListener("click", () => { spawnSparkBurst(epilogueFactBtn); showRandomFactBanner(); });
  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn, .filter-pill, .fact-trigger, .ai-fab, .chat-chip, .scroll-ring-btn");
    if (btn) spawnTapRipple(e.clientX, e.clientY);
  }, { passive: true });
  if (closeFactBannerBtn) closeFactBannerBtn.addEventListener("click", hideFactBanner);
  if (scrollRingBtn) {
    scrollRingBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // Pause infinite CSS animations when sections scroll off-screen (huge mobile GPU & battery win)
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const animSections = Array.from(document.querySelectorAll(
      ".garland-wrap, .hero, #story-beat, .fete-marquee, #menu, #games-beat, #activities, .epilogue"
    ));
    if (animSections.length) {
      const animIO = new IntersectionObserver((entries) => {
        for (let i = 0; i < entries.length; i++) {
          entries[i].target.classList.toggle("anim-paused", !entries[i].isIntersecting);
        }
      }, { rootMargin: "140px 0px" });
      animSections.forEach(el => animIO.observe(el));
    }
  }

  // Init
  renderProducts(false);
  refreshScrollMetrics();
  updateScrollChoreography();
})();
