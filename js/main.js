/* Rogue Format — sito vetrina
   I testi vivono in text.json (italiano) e text.en.json (inglese): qui vengono
   solo letti e montati nel DOM. Cambiando lingua si ri-renderizza in place,
   senza ricaricare la pagina. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const LANG_FILES = { it: "text.json", en: "text.en.json" };
const DEFAULT_LANG = "it";
const LANG_KEY = "rogue-format:lang";

const DYNAMIC = [
  "[data-nav-links]",
  "[data-scopri-paragraphs]",
  "[data-scopri-pillars]",
  "[data-rules-clauses]",
  "[data-banned-cards]",
  "[data-where-events]",
  "[data-muro-paragraphs]",
  "[data-muro-cards]",
].join(", ");

let currentLang = DEFAULT_LANG;
let bootId = 0;
let controller = null;
let observers = [];

const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

const esc = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- lingua ----------------------------------------------------------- */

function normalizeLang(value) {
  if (!value) return null;
  const code = String(value).trim().toLowerCase().split(/[-_]/)[0];
  return Object.prototype.hasOwnProperty.call(LANG_FILES, code) ? code : null;
}

function readStoredLang() {
  try {
    return normalizeLang(window.localStorage.getItem(LANG_KEY));
  } catch {
    return null;
  }
}

function saveLang(lang) {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* modalità privata o storage pieno: la lingua funziona comunque per questa visita */
  }
}

function initialLang() {
  const fromUrl = normalizeLang(new URLSearchParams(window.location.search).get("lang"));
  // Un ?lang= esplicito vince e diventa la preferenza salvata, così i link
  // condivisi "?lang=en" restano in inglese anche navigando nel sito.
  if (fromUrl) saveLang(fromUrl);
  return fromUrl || readStoredLang() || DEFAULT_LANG;
}

function syncUrl(lang) {
  const url = new URL(window.location.href);
  if (lang === DEFAULT_LANG) url.searchParams.delete("lang");
  else url.searchParams.set("lang", lang);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

function syncSwitch(lang) {
  $$("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
  });
}

function initLangSwitch() {
  $$("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      const lang = normalizeLang(button.dataset.lang);
      if (!lang || lang === currentLang) return;
      currentLang = lang;
      saveLang(lang);
      syncUrl(lang);
      boot(lang);
    });
  });
}

/* ---------- testi ------------------------------------------------------------ */

function applyTexts(data) {
  $$("[data-text]").forEach((el) => {
    const value = getPath(data, el.dataset.text);
    if (value != null) el.textContent = value;
  });
  $$("[data-alt]").forEach((el) => {
    const value = getPath(data, el.dataset.alt);
    if (value != null) el.setAttribute("alt", value);
  });
  $$("[data-aria]").forEach((el) => {
    const value = getPath(data, el.dataset.aria);
    if (value != null) el.setAttribute("aria-label", value);
  });
}

function applyMeta(data, lang) {
  document.documentElement.lang = data.meta.lang || lang;
  document.title = data.meta.title;
  $('meta[name="description"]').setAttribute("content", data.meta.description);
  $('meta[property="og:title"]').setAttribute("content", data.meta.title);
  $('meta[property="og:description"]').setAttribute("content", data.meta.description);
  $('meta[property="og:locale"]').setAttribute("content", lang === "en" ? "en_US" : "it_IT");
}

/* ---------- navbar ------------------------------------------------------------ */

function renderNav(data) {
  const list = $("[data-nav-links]");
  list.replaceChildren();
  [...data.nav.links, data.nav.cta].forEach((link) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = link.target;
    a.textContent = link.label;
    li.append(a);
    list.append(li);
  });
}

function initMenu(data) {
  const toggle = $("[data-menu-toggle]");
  const panel = $("[data-nav-panel]");
  const label = $(".sr-only", toggle);
  const openText = data.ui.menuOpen;
  const closeText = data.ui.menuClose;
  const { signal } = controller;

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    panel.dataset.open = String(open);
    document.body.classList.toggle("menu-open", open);
    label.textContent = open ? closeText : openText;
  };

  toggle.addEventListener(
    "click",
    () => {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    },
    { signal }
  );

  panel.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("a")) setMenu(false);
    },
    { signal }
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    },
    { signal }
  );

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth >= 900) setMenu(false);
    },
    { signal }
  );

  setMenu(false);
}

function initScrolledNav() {
  const nav = $("[data-nav]");
  let ticking = false;
  const update = () => {
    nav.dataset.scrolled = String(window.scrollY > 12);
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true, signal: controller.signal }
  );
  update();
}

/* ---------- sezioni ------------------------------------------------------------- */

function renderScopri(data) {
  const prose = $("[data-scopri-paragraphs]");
  prose.replaceChildren();
  data.scopri.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    prose.append(p);
  });

  const list = $("[data-scopri-pillars]");
  list.replaceChildren();
  data.scopri.pillars.forEach((pillar) => {
    const group = document.createElement("div");
    group.className = "pillar";
    const dt = document.createElement("dt");
    dt.textContent = pillar.title;
    const dd = document.createElement("dd");
    dd.textContent = pillar.body;
    group.append(dt, dd);
    list.append(group);
  });
}

function renderClauses(data) {
  const list = $("[data-rules-clauses]");
  list.replaceChildren();
  data.regole.clauses.forEach((clause, index) => {
    const li = document.createElement("li");
    li.className = "clause";
    li.id = clause.id;
    li.innerHTML = `
      <p class="clause-no">
        <span>${esc(data.regole.clauseLabel)}</span>
        <b>${String(index + 1).padStart(2, "0")}</b>
      </p>
      <div>
        <h3 class="clause-title">${esc(clause.title)}</h3>
        <p class="clause-tag">${esc(clause.tag)}</p>
        <p class="clause-body">${esc(clause.body)}</p>
      </div>`;
    list.append(li);
  });
}

function pictureMarkup(card) {
  const sizes = "(min-width: 900px) 560px, 100vw";
  return `
    <picture>
      <source type="image/webp"
              srcset="asset/optimized/${card.key}-640.webp 640w, asset/optimized/${card.key}-1200.webp 1200w"
              sizes="${sizes}">
      <img src="asset/optimized/${card.key}-640.jpg"
           srcset="asset/optimized/${card.key}-640.jpg 640w, asset/optimized/${card.key}-1200.jpg 1200w"
           sizes="${sizes}"
           width="${card.width || 1200}" height="${card.height || 850}"
           alt="${esc(card.alt)}" loading="lazy" decoding="async">
    </picture>`;
}

function renderBanned(data) {
  const wrap = $("[data-banned-cards]");
  wrap.replaceChildren();
  data.banned.cards.forEach((card, index) => {
    const article = document.createElement("article");
    article.className = "sheet";
    article.innerHTML = `
      <div class="sheet-head">
        <h3 class="sheet-title">${esc(card.title)}</h3>
        <span class="sheet-tag">${esc(card.tag)}</span>
      </div>
      <button class="sheet-open" type="button" data-sheet="${index}">
        ${pictureMarkup(card)}
        <span class="sheet-open-label">${esc(card.button)}</span>
      </button>
      <p class="sheet-caption">${esc(card.caption)}</p>`;
    wrap.append(article);
  });
}

function renderWhere(data) {
  const wrap = $("[data-where-events]");
  wrap.replaceChildren();
  const { linkLabel } = data.doveGiocare;

  data.doveGiocare.events.forEach((event) => {
    const card = document.createElement("a");
    card.className = "slot";
    card.href = event.url;
    card.innerHTML = `
      <span class="slot-when">${esc(event.when)}</span>
      <span class="slot-place">${esc(event.place)}</span>
      <span class="slot-city">${esc(event.city)}</span>
      <span class="slot-link">${esc(linkLabel)}</span>`;
    wrap.append(card);
  });
}

/* ---------- muro della vergogna ------------------------------------------------- */

function shamePicture(card) {
  const sizes = "(min-width: 820px) 380px, (min-width: 520px) 420px, 86vw";
  return `
    <picture>
      <source type="image/webp"
              srcset="asset/optimized/${card.key}-480.webp 480w, asset/optimized/${card.key}-832.webp 832w"
              sizes="${sizes}">
      <img src="asset/optimized/${card.key}-480.jpg"
           srcset="asset/optimized/${card.key}-480.jpg 480w, asset/optimized/${card.key}-832.jpg 832w"
           sizes="${sizes}"
           width="${card.width || 832}" height="${card.height || 1175}"
           alt="${esc(card.alt)}" loading="lazy" decoding="async">
    </picture>`;
}

function renderMuro(data) {
  const prose = $("[data-muro-paragraphs]");
  prose.replaceChildren();
  data.muro.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    prose.append(p);
  });

  const wrap = $("[data-muro-cards]");
  wrap.replaceChildren();
  data.muro.cards.forEach((card, index) => {
    const article = document.createElement("article");
    article.className = "sheet shame-card";
    article.innerHTML = `
      <div class="sheet-head">
        <h3 class="sheet-title">${esc(card.name)}</h3>
        <span class="sheet-tag">${esc(card.tag)}</span>
      </div>
      <button class="sheet-open" type="button" data-shame-card="${index}">
        ${shamePicture(card)}
        <span class="sheet-open-label">${esc(card.button)}</span>
      </button>
      <p class="sheet-caption">${esc(card.caption)}</p>`;
    const slot = document.createElement("div");
    slot.className = "shame-slot";
    slot.append(article);
    wrap.append(slot);
  });
}

/* ---------- lightbox ------------------------------------------------------------- */

function initLightbox(data) {
  const dialog = $("[data-lightbox]");
  const img = $("[data-lightbox-img]");
  const caption = $("[data-lightbox-caption]");
  const counter = $("[data-lightbox-counter]");
  const cards = data.banned.cards;
  const labels = data.banned.lightbox;
  const { signal } = controller;

  dialog.setAttribute("aria-label", labels.label);

  let current = 0;
  let lastFocus = null;

  const paint = () => {
    const card = cards[current];
    img.src = `asset/optimized/${card.key}-1200.webp`;
    img.srcset = `asset/optimized/${card.key}-640.webp 640w, asset/optimized/${card.key}-1200.webp 1200w`;
    img.alt = card.alt;
    caption.textContent = card.caption;
    counter.textContent = labels.counter
      .replace("{current}", String(current + 1))
      .replace("{total}", String(cards.length));
  };

  const open = (index) => {
    current = index;
    paint();
    lastFocus = document.activeElement;
    dialog.showModal();
    document.body.classList.add("no-scroll");
    $(".lightbox-stage", dialog).scrollTop = 0;
  };

  const step = (delta) => {
    current = (current + delta + cards.length) % cards.length;
    paint();
    $(".lightbox-stage", dialog).scrollTop = 0;
  };

  $$("[data-sheet]").forEach((button) => {
    button.addEventListener(
      "click",
      () => {
        open(Number(button.dataset.sheet));
      },
      { signal }
    );
  });

  $("[data-lightbox-prev]").addEventListener("click", () => step(-1), { signal });
  $("[data-lightbox-next]").addEventListener("click", () => step(1), { signal });
  $("[data-lightbox-close]").addEventListener("click", () => dialog.close(), { signal });

  dialog.addEventListener(
    "click",
    (event) => {
      if (event.target === dialog) dialog.close();
    },
    { signal }
  );

  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    },
    { signal }
  );

  dialog.addEventListener(
    "close",
    () => {
      document.body.classList.remove("no-scroll");
      if (lastFocus) lastFocus.focus();
    },
    { signal }
  );
}

/* ---------- lightbox del muro ------------------------------------------------------ */

function initShameLightbox(data) {
  const dialog = $("[data-shame-lightbox]");
  const img = $("[data-shame-lightbox-img]");
  const caption = $("[data-shame-lightbox-caption]");
  const counter = $("[data-shame-lightbox-counter]");
  const prev = $("[data-shame-lightbox-prev]");
  const next = $("[data-shame-lightbox-next]");
  const cards = data.muro.cards;
  const labels = data.muro.lightbox;
  const { signal } = controller;
  const multiple = cards.length > 1;

  dialog.setAttribute("aria-label", labels.label);
  prev.hidden = !multiple;
  next.hidden = !multiple;
  counter.hidden = !multiple;

  let current = 0;
  let lastFocus = null;

  const paint = () => {
    const card = cards[current];
    img.src = `asset/optimized/${card.key}-832.webp`;
    img.alt = card.alt;
    caption.textContent = card.caption;
    if (multiple) {
      counter.textContent = labels.counter
        .replace("{current}", String(current + 1))
        .replace("{total}", String(cards.length));
    }
  };

  const open = (index) => {
    current = index;
    paint();
    lastFocus = document.activeElement;
    dialog.showModal();
    document.body.classList.add("no-scroll");
    $(".lightbox-stage", dialog).scrollTop = 0;
  };

  const step = (delta) => {
    if (!multiple) return;
    current = (current + delta + cards.length) % cards.length;
    paint();
    $(".lightbox-stage", dialog).scrollTop = 0;
  };

  $$("[data-shame-card]").forEach((button) => {
    button.addEventListener(
      "click",
      () => {
        open(Number(button.dataset.shameCard));
      },
      { signal }
    );
  });

  prev.addEventListener("click", () => step(-1), { signal });
  next.addEventListener("click", () => step(1), { signal });
  $("[data-shame-lightbox-close]").addEventListener("click", () => dialog.close(), { signal });

  dialog.addEventListener(
    "click",
    (event) => {
      if (event.target === dialog) dialog.close();
    },
    { signal }
  );

  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    },
    { signal }
  );

  dialog.addEventListener(
    "close",
    () => {
      document.body.classList.remove("no-scroll");
      if (lastFocus) lastFocus.focus();
    },
    { signal }
  );
}

/* ---------- interazioni ------------------------------------------------------------- */

function initScrollSpy() {
  const links = $$(".nav-links a");
  const sections = $$("[data-section]");
  if (!("IntersectionObserver" in window) || !sections.length) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      if (match) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
  observers.push(observer);
}

function initReveal() {
  if (!("IntersectionObserver" in window)) return;

  const targets = $$(".section-head, .clause, .sheet, .slot, .shame-slot");
  targets.forEach((el, index) => {
    el.dataset.reveal = "";
    el.style.setProperty("--d", String(index % 3));
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        obs.unobserve(entry.target);
      });
    },
    { rootMargin: "0px", threshold: 0 }
  );

  targets.forEach((el) => observer.observe(el));
  observers.push(observer);
}

/* ---------- avvio --------------------------------------------------------------------- */

async function fetchTexts(lang) {
  const response = await fetch(LANG_FILES[lang], { cache: "no-cache" });
  if (!response.ok) throw new Error(`HTTP ${response.status} — ${LANG_FILES[lang]}`);
  return response.json();
}

function showLoadError() {
  $("[data-load-error]").hidden = false;
}

function teardown() {
  if (controller) {
    controller.abort();
    controller = null;
  }
  observers.forEach((observer) => observer.disconnect());
  observers = [];
  $$("dialog[open]").forEach((dialog) => dialog.close());
  document.body.classList.remove("menu-open", "no-scroll");
  $$(DYNAMIC).forEach((wrap) => wrap.replaceChildren());
}

async function boot(lang) {
  const id = ++bootId;
  const requested = normalizeLang(lang) || DEFAULT_LANG;
  let data;
  let usedLang = requested;

  try {
    data = await fetchTexts(requested);
  } catch (error) {
    console.error(`Rogue Format: ${LANG_FILES[requested]} non caricato.`, error);
    // Se manca la versione inglese il sito resta in italiano invece di svuotarsi.
    if (requested !== DEFAULT_LANG) {
      usedLang = DEFAULT_LANG;
      try {
        data = await fetchTexts(DEFAULT_LANG);
      } catch (fallbackError) {
        console.error(`Rogue Format: ${LANG_FILES[DEFAULT_LANG]} non caricato.`, fallbackError);
        showLoadError();
        return;
      }
    } else {
      showLoadError();
      return;
    }
  }

  // Un cambio lingua rapido può lasciare indietro un boot precedente.
  if (id !== bootId) return;

  teardown();
  $("[data-load-error]").hidden = true;

  currentLang = usedLang;
  if (usedLang !== requested) {
    saveLang(usedLang);
    syncUrl(usedLang);
  }
  syncSwitch(usedLang);

  controller = new AbortController();

  applyMeta(data, usedLang);
  applyTexts(data);

  renderNav(data);
  renderScopri(data);
  renderClauses(data);
  renderBanned(data);
  renderWhere(data);
  renderMuro(data);

  const primary = $("[data-hero-primary]");
  primary.href = data.hero.primaryCta.target;
  primary.textContent = data.hero.primaryCta.label;

  const secondary = $("[data-hero-secondary]");
  secondary.href = data.hero.secondaryCta.target;
  secondary.textContent = data.hero.secondaryCta.label;

  initMenu(data);
  initScrolledNav();
  initLightbox(data);
  initShameLightbox(data);
  initScrollSpy();
  initReveal();
}

currentLang = initialLang();
syncSwitch(currentLang);
initLangSwitch();
boot(currentLang);
