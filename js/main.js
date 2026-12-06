/* Rogue Format — sito vetrina
   Tutti i testi vivono in text.json: qui vengono solo letti e montati nel DOM. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

const esc = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
}

/* ---------- navbar ------------------------------------------------------------ */

function renderNav(data) {
  const list = $("[data-nav-links]");
  list.innerHTML = "";
  data.nav.links.forEach((link) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = link.target;
    a.textContent = link.label;
    li.append(a);
    list.append(li);
  });

  const cta = $("[data-nav-cta]");
  cta.href = data.nav.cta.target;
  cta.textContent = data.nav.cta.label;
}

function initMenu(data) {
  const toggle = $("[data-menu-toggle]");
  const panel = $("[data-nav-panel]");
  const label = $(".sr-only", toggle);
  const openText = data.ui.menuOpen;
  const closeText = data.ui.menuClose;

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    panel.dataset.open = String(open);
    document.body.classList.toggle("menu-open", open);
    label.textContent = open ? closeText : openText;
  };

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900) setMenu(false);
  });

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
    { passive: true }
  );
  update();
}

/* ---------- sezioni ------------------------------------------------------------- */

function renderScopri(data) {
  const prose = $("[data-scopri-paragraphs]");
  data.scopri.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    prose.append(p);
  });

  const list = $("[data-scopri-pillars]");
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

/* ---------- lightbox ------------------------------------------------------------- */

function initLightbox(data) {
  const dialog = $("[data-lightbox]");
  const img = $("[data-lightbox-img]");
  const caption = $("[data-lightbox-caption]");
  const counter = $("[data-lightbox-counter]");
  const cards = data.banned.cards;
  const labels = data.banned.lightbox;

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
    button.addEventListener("click", () => open(Number(button.dataset.sheet)));
  });

  $("[data-lightbox-prev]").addEventListener("click", () => step(-1));
  $("[data-lightbox-next]").addEventListener("click", () => step(1));
  $("[data-lightbox-close]").addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  });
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
}

function initReveal() {
  if (!("IntersectionObserver" in window)) return;

  const targets = $$(".section-head, .clause, .sheet, .slot");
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
}

/* ---------- avvio --------------------------------------------------------------------- */

async function boot() {
  let data;
  try {
    const response = await fetch("text.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
  } catch (error) {
    console.error("Rogue Format: text.json non caricato.", error);
    $("[data-load-error]").hidden = false;
    return;
  }

  document.documentElement.lang = data.meta.lang;
  document.title = data.meta.title;
  $('meta[name="description"]').setAttribute("content", data.meta.description);
  $('meta[property="og:title"]').setAttribute("content", data.meta.title);
  $('meta[property="og:description"]').setAttribute("content", data.meta.description);

  applyTexts(data);
  renderNav(data);
  renderScopri(data);
  renderClauses(data);
  renderBanned(data);
  renderWhere(data);

  const primary = $("[data-hero-primary]");
  primary.href = data.hero.primaryCta.target;
  primary.textContent = data.hero.primaryCta.label;

  const secondary = $("[data-hero-secondary]");
  secondary.href = data.hero.secondaryCta.target;
  secondary.textContent = data.hero.secondaryCta.label;

  initMenu(data);
  initScrolledNav();
  initLightbox(data);
  initScrollSpy();
  initReveal();
}

boot();