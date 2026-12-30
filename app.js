/* =========================================================
   Amonèlè Collection — draft storefront
   Product catalogue lives here so Stripe price IDs can be
   added later (fill `stripePriceId` on each variant).
   ========================================================= */

document.body.classList.add("is-loading");

/* ---------- Brown shade options (for client review) ----------
   Default is beige (set on <html>). ?shade=original|ebony|cocoa|mocha|beige shows a picker */
const SHADES = [
  { id: "ebony",    label: "Ebony",    hex: "#1d1411" },
  { id: "original", label: "Original", hex: "#2b1a16" },
  { id: "cocoa",    label: "Cocoa",    hex: "#48322c" },
  { id: "mocha",    label: "Mocha",    hex: "#5c4238" },
  { id: "beige",    label: "Beige",    hex: "#d6c3a8" },
];
(() => {
  const params = new URLSearchParams(location.search);
  if (!params.has("shade")) return;
  const setShade = (id) => {
    if (id === "original") delete document.documentElement.dataset.tone;
    else document.documentElement.dataset.tone = id;
    picker.querySelectorAll("button").forEach((b) => b.classList.toggle("is-active", b.dataset.shade === id));
    label.textContent = SHADES.find((x) => x.id === id).label;
    const u = new URL(location.href); u.searchParams.set("shade", id); history.replaceState(null, "", u);
  };
  const picker = document.createElement("div");
  picker.className = "shade-picker";
  picker.setAttribute("role", "group");
  picker.setAttribute("aria-label", "Brown shade");
  const label = document.createElement("span");
  picker.append(label);
  SHADES.forEach((sh) => {
    const b = document.createElement("button");
    b.dataset.shade = sh.id;
    b.style.setProperty("--sw", sh.hex);
    b.setAttribute("aria-label", sh.label);
    b.title = sh.label;
    b.addEventListener("click", () => setShade(sh.id));
    picker.append(b);
  });
  document.body.append(picker);
  const start = SHADES.some((x) => x.id === params.get("shade")) ? params.get("shade") : "beige";
  setShade(start);
})();
const CURRENCY = "AED";

const PRODUCTS = {
  dukhon: {
    name: "Dukhon", category: "Burnables", price: 210,
    variants: {
      fumee: { label: "Fumée", img: "img/dukhon-fumee.jpg", notes: "Smoked oud · charred vanilla · cedar ash", stripePriceId: null },
      anejo: { label: "Añejo", img: "img/dukhon-anejo.jpg", notes: "Aged amber · dark honey · sandalwood", stripePriceId: null },
    },
  },
  incense: {
    name: "Oud Incense Sticks", category: "Burnables", price: 110,
    variants: { oud: { label: "Oud", img: "img/incense.jpg", stripePriceId: null } },
  },
  mist: {
    name: "Home Fragrance Mist", category: "Sprays", price: 119,
    variants: {
      "mist-1": { label: "Mist I", img: "img/mist.jpg", stripePriceId: null },
      "mist-2": { label: "Mist II", img: "img/mist.jpg", stripePriceId: null },
    },
  },
  tray: {
    name: "Catch-All Tray", category: "Porcelain", price: 290, contain: true,
    variants: {
      deco:      { label: "Deco Noir",  img: "img/tray-deco.jpg",      sub: "Black line on white",   stripePriceId: null },
      harlequin: { label: "Harlequin",  img: "img/tray-harlequin.jpg", sub: "Cocoa & gold diamond",  stripePriceId: null },
      arabesque: { label: "Arabesque",  img: "img/tray-arabesque.jpg", sub: "Floral, hand-gilded",   stripePriceId: null },
      soleil:    { label: "Soleil",     img: "img/tray-soleil.jpg",    sub: "Taupe sunburst",        stripePriceId: null },
    },
  },
  attachment: {
    name: "Attachment", category: "Objects", price: 129, contain: true,
    variants: {
      gold:   { label: "Gold",   img: "img/attach-gold.jpg",   stripePriceId: null },
      onyx:   { label: "Onyx",   img: "img/attach-onyx.jpg",   stripePriceId: null },
      silver: { label: "Silver", img: "img/attach-silver.jpg", stripePriceId: null },
    },
  },
};

const fmt = (n) => `${CURRENCY} ${n.toLocaleString("en-US")}`;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Phones and small tablets: shorter scroll distances, earlier and quicker motion
const smallMQ = window.matchMedia("(max-width: 860px)");
const isSmall = () => smallMQ.matches;

/* ---------- Smooth scroll (Lenis, optional) ---------- */
let lenis = null;
if (window.Lenis && !reduced) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  lenis.stop();
}

function scrollToTarget(target) {
  const el = typeof target === "string" ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}
$$("[data-scroll]").forEach((a) =>
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    e.preventDefault();
    scrollToTarget(href === "#top" ? document.body : href);
  })
);

/* ---------- Preloader ---------- */
$$("[data-split-letters]").forEach((el) => {
  el.innerHTML = [...el.textContent].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join("");
});
/* ---------- Word splitting for text effects ----------
   Wraps every word in a mask so it can rise into place. Keeps inline
   elements such as <em> so their styling survives. */
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((ch) => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(" "); return; }
          const wd = document.createElement("span");
          wd.className = "wd";
          const inner = document.createElement("span");
          inner.style.setProperty("--i", i++);
          inner.textContent = part;
          wd.append(inner);
          frag.append(wd);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
  };
  walk(el);
}
$$('[data-split], [data-reveal="split"]').forEach(splitWords);

// Hero wordmark letters (each letter moves on its own while scrolling)
$$("[data-hero-letters]").forEach((el) => {
  const letters = [...el.textContent];
  el.textContent = "";
  letters.forEach((c, i) => {
    const hl = document.createElement("span");
    hl.className = "hl";
    const inner = document.createElement("span");
    inner.style.setProperty("--i", i);
    inner.textContent = c;
    hl.append(inner);
    el.append(hl);
  });
});

window.addEventListener("load", () => {
  const delay = reduced ? 0 : 1900;
  setTimeout(() => {
    $(".loader").classList.add("is-done");
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
    setTimeout(() => $(".hero__title")?.classList.add("in"), reduced ? 0 : 500);
    lenis && lenis.start();
    setTimeout(() => $(".loader")?.remove(), 1200);
  }, delay);
});

/* ---------- Reveal on scroll ---------- */
// Clip-revealed elements are fully clipped at start, which IntersectionObserver
// treats as invisible — so we observe their parent and reveal the child.
const proxyMap = new Map();
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    (proxyMap.get(en.target) || [en.target]).forEach((el) => el.classList.add("in"));
    io.unobserve(en.target);
  }),
  isSmall() ? { rootMargin: "0px 0px -2% 0px", threshold: 0.01 } : { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
);
// Hero items wait for the loader, everything else reveals on scroll
function armReveals() {
  $$("[data-reveal]").forEach((el) => {
    if (el.dataset.reveal !== "clip") return io.observe(el);
    const p = el.parentElement;
    if (!proxyMap.has(p)) { proxyMap.set(p, []); io.observe(p); }
    proxyMap.get(p).push(el);
  });
}
if (document.readyState === "complete") setTimeout(armReveals, reduced ? 0 : 1900);
else window.addEventListener("load", () => setTimeout(armReveals, reduced ? 0 : 1900));

/* ---------- Scrubbed words (statement) ---------- */
const scrub = $("[data-scrub-words]");
let words = [];
if (scrub) {
  scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  words = $$(".w", scrub);
}

/* ---------- Header hide/show ---------- */
const header = $("#header");
let lastY = 0;

/* ---------- Trays: horizontal pinned scroll ---------- */
const traysSection = $("#trays");
const traysTrack = $("#traysTrack");
const traysBar = $("#traysBar");
traysTrack.innerHTML = Object.entries(PRODUCTS.tray.variants).map(([key, v]) => `
  <article class="tray">
    <div class="tray__img"><img src="${v.img}" alt="${v.label} catch-all tray" loading="lazy"></div>
    <div class="tray__meta">
      <div><h3>${v.label}</h3><small>${v.sub}</small><small class="tray__price">${fmt(PRODUCTS.tray.price)}</small></div>
      <button class="tray__add" data-add="tray" data-variant="${key}">Add to bag</button>
    </div>
  </article>`).join("");

let traysDist = 0;
const isDesktopTrays = () => window.matchMedia("(min-width: 861px)").matches;
function sizeTrays() {
  if (!isDesktopTrays()) { traysSection.style.height = ""; traysTrack.style.transform = ""; return; }
  const pin = $(".trays__pin");
  const visible = pin.clientWidth - traysTrack.offsetLeft;
  traysDist = Math.max(0, traysTrack.scrollWidth - visible);
  traysSection.style.height = `${window.innerHeight + traysDist}px`;
}

/* ---------- Parallax ---------- */
const parallaxEls = $$("[data-parallax]");

/* ---------- Hero sequence ---------- */
const hero = $("#hero");
const heroPin = $(".hero__pin");
const heroBack = $$(".hero__word--back .hl");
const heroFront = $(".hero__word--front");
const heroStorySplits = $$(".hero__story [data-split]");
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let storyOn = false;
function updateHero(vh) {
  const r = hero.getBoundingClientRect();
  if (r.bottom < 0) return;
  const p = clamp01(-r.top / (r.height - vh));
  const small = isSmall();
  const e = easeInOut(clamp01(p / (small ? 0.5 : 0.6)));   // photo opens over the first half (60% on laptop)
  heroPin.style.setProperty("--e", e.toFixed(4));
  heroPin.style.setProperty("--p", p.toFixed(4));
  heroPin.classList.toggle("is-open", e > 0.25);

  // Back wordmark: letters fly apart, alternating up and down
  const c = (heroBack.length - 1) / 2;
  const tall = window.innerHeight > window.innerWidth;   // phones: scatter along the tall screen
  const sx = tall ? 13 : 24, sy = tall ? 36 : 16, rot = tall ? 14 : 7;
  heroBack.forEach((l, i) => {
    const d = i - c;
    const dy = (i % 2 ? 1 : -1) * e * sy * (0.75 + Math.abs(d) * 0.12);
    l.style.transform = "translate3d(" + (d * e * sx) + "vw," + dy + "vh,0) rotate(" + (d * e * rot) + "deg)";
    l.style.opacity = (1 - e * 1.15).toFixed(3);
  });
  // Front outline: rushes toward the viewer
  heroFront.style.transform = "translateY(-50%) scale(" + (1 + e * (tall ? 2.6 : 1.8)) + ")";
  heroFront.style.opacity = (1 - e * 1.4).toFixed(3);

  // Product story appears once the photo is full screen
  const on = p > (small ? 0.54 : 0.64);
  if (on !== storyOn) {
    storyOn = on;
    heroPin.classList.toggle("is-story", on);
    heroStorySplits.forEach((el) => el.classList.toggle("in", on));
  }
}

/* ---------- Manifesto: lines fill as you scroll ---------- */
const fillLines = $$("[data-fill]");
function updateManifesto(vh) {
  fillLines.forEach((line, idx) => {
    const r = line.getBoundingClientRect();
    if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
    const p = isSmall() ? clamp01((vh * 0.98 - r.top) / (vh * 0.36)) : clamp01((vh * 0.92 - r.top) / (vh * 0.55));
    line.style.setProperty("--fill", (p * 100).toFixed(2) + "%");
    const em = line.querySelector("em");
    if (em) {
      const fillPx = p * line.offsetWidth;
      const ep = clamp01((fillPx - em.offsetLeft) / em.offsetWidth);
      em.style.setProperty("--fill-em", (ep * 100).toFixed(2) + "%");
    }
    const dir = idx % 2 ? -1 : 1;
    const drift = clamp01((vh - r.top) / (vh + r.height));
    line.style.setProperty("--shift", ((0.5 - drift) * 10 * dir).toFixed(2) + "vw");
  });
}

/* ---------- Main scroll loop ---------- */
function onScroll() {
  const y = window.scrollY;
  const vh = window.innerHeight;

  // header
  header.classList.toggle("is-solid", y > vh * 0.6);
  header.classList.toggle("is-hidden", y > lastY && y > vh && !document.body.classList.contains("cart-open"));
  lastY = y;

  if (reduced) return;

  updateHero(vh);
  updateManifesto(vh);

  // parallax
  parallaxEls.forEach((el) => {
    if (isSmall()) { el.style.transform = ""; return; }   // one motion at a time on phones
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const speed = parseFloat(el.dataset.parallax);
    const off = (r.top + r.height / 2 - vh / 2) * speed;
    el.style.transform = `translate3d(0, ${off}px, 0)`;
  });

  // statement words
  if (words.length) {
    const r = scrub.getBoundingClientRect();
    const p = isSmall()
      ? Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (r.height * 0.8 + vh * 0.05)))
      : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.floor(p * words.length);
    words.forEach((w, i) => (w.style.opacity = i < lit ? 1 : 0.14));
  }

  // trays
  if (isDesktopTrays() && traysDist > 0) {
    const r = traysSection.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / traysDist));
    traysTrack.style.transform = `translate3d(${-p * traysDist}px,0,0)`;
    traysBar.style.transform = `scaleX(${p})`;
  }
}
if (lenis) lenis.on("scroll", onScroll);
else window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => { sizeTrays(); onScroll(); });
window.addEventListener("load", () => { sizeTrays(); onScroll(); });
sizeTrays();
if (reduced) {
  $$(".w").forEach((w) => (w.style.opacity = 1));
  fillLines.forEach((l) => { l.style.setProperty("--fill", "100%"); l.querySelector("em")?.style.setProperty("--fill-em", "100%"); });
}

/* ---------- Dukhon switch ---------- */
let dukhonVariant = "fumee";
$$("[data-dukhon]").forEach((btn, i) =>
  btn.addEventListener("click", () => {
    dukhonVariant = btn.dataset.dukhon;
    $(".switch").dataset.pos = i;
    $$("[data-dukhon]").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", b === btn); });
    $$("[data-dukhon-img]").forEach((img) => img.classList.toggle("is-active", img.dataset.dukhonImg === dukhonVariant));
    const name = $("#dukhonName");
    name.textContent = "";
    [...PRODUCTS.dukhon.variants[dukhonVariant].label].forEach((ch, k) => {
      const sp = document.createElement("span");
      sp.className = "nc";
      sp.style.setProperty("--i", k);
      sp.textContent = ch;
      name.append(sp);
    });
    const notes = $("#dukhonNotes");
    notes.style.opacity = 0;
    setTimeout(() => { notes.textContent = PRODUCTS.dukhon.variants[dukhonVariant].notes; notes.style.opacity = 1; }, 250);
  })
);
$("#dukhonAdd").addEventListener("click", (e) => addToCart("dukhon", dukhonVariant, e.currentTarget));

/* ---------- Attachment finishes ---------- */
let attachVariant = "gold";
$$("[data-attach]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const next = btn.dataset.attach;
    if (next === attachVariant) return;
    $$("[data-attach]").forEach((b) => b.classList.toggle("is-active", b === btn));
    const prev = $(`[data-attach-img="${attachVariant}"]`);
    prev.classList.remove("is-active"); prev.classList.add("is-leaving");
    setTimeout(() => prev.classList.remove("is-leaving"), 900);
    $(`[data-attach-img="${next}"]`).classList.add("is-active");
    attachVariant = next;
  })
);
$("#attachAdd").addEventListener("click", (e) => addToCart("attachment", attachVariant, e.currentTarget));

/* ---------- Mist chips ---------- */
let mistVariant = "mist-1";
$$("[data-mist]").forEach((c) =>
  c.addEventListener("click", () => {
    mistVariant = c.dataset.mist;
    $$("[data-mist]").forEach((x) => x.classList.toggle("is-active", x === c));
  })
);
$("#mistAdd").addEventListener("click", (e) => addToCart("mist", mistVariant, e.currentTarget));

/* generic add buttons (incense, trays) */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add]");
  if (!b) return;
  const id = b.dataset.add;
  const variant = b.dataset.variant || Object.keys(PRODUCTS[id].variants)[0];
  addToCart(id, variant, b);
});

/* =========================================================
   Cart (mock — persisted per browser)
   ========================================================= */
const CART_KEY = "amonele-cart-v1";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }
const save = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} };

function addToCart(id, variant, btn) {
  const line = cart.find((l) => l.id === id && l.variant === variant);
  if (line) line.qty += 1; else cart.push({ id, variant, qty: 1 });
  save(); renderCart();
  const count = $("#cartCount");
  count.classList.add("bump"); setTimeout(() => count.classList.remove("bump"), 400);
  if (btn) { btn.classList.add("is-added"); setTimeout(() => btn.classList.remove("is-added"), 1400); }
  const p = PRODUCTS[id];
  toast(`${p.name} — ${p.variants[variant].label} added`);
}

function renderCart() {
  const box = $("#cartItems");
  const qty = cart.reduce((s, l) => s + l.qty, 0);
  const total = cart.reduce((s, l) => s + l.qty * PRODUCTS[l.id].price, 0);
  $("#cartCount").textContent = qty;
  $("#cartTotal").textContent = fmt(total);
  $("#checkoutBtn").disabled = !qty;
  if (!cart.length) { box.innerHTML = `<p class="drawer__empty">Your bag is empty.</p>`; return; }
  box.innerHTML = cart.map((l, i) => {
    const p = PRODUCTS[l.id], v = p.variants[l.variant];
    const showVariant = Object.keys(p.variants).length > 1;
    return `
      <div class="line-item">
        <div class="line-item__img ${p.contain ? "contain" : ""}"><img src="${v.img}" alt=""></div>
        <div>
          <h4>${p.name}</h4>
          <small>${showVariant ? v.label + " · " : ""}${p.category}</small>
          <div class="qty">
            <button data-qty="-1" data-i="${i}" aria-label="Decrease">−</button>
            <span>${l.qty}</span>
            <button data-qty="1" data-i="${i}" aria-label="Increase">+</button>
          </div>
        </div>
        <div class="line-item__right">
          <span>${fmt(p.price * l.qty)}</span>
          <button data-remove="${i}">Remove</button>
        </div>
      </div>`;
  }).join("");
}
$("#cartItems").addEventListener("click", (e) => {
  const q = e.target.closest("[data-qty]");
  const r = e.target.closest("[data-remove]");
  if (q) {
    const l = cart[+q.dataset.i];
    l.qty += +q.dataset.qty;
    if (l.qty <= 0) cart.splice(+q.dataset.i, 1);
  } else if (r) cart.splice(+r.dataset.remove, 1);
  else return;
  save(); renderCart();
});

function openCart() {
  document.body.classList.add("cart-open");
  $("#drawer").setAttribute("aria-hidden", "false");
  lenis && lenis.stop();
}
function closeCart() {
  document.body.classList.remove("cart-open");
  $("#drawer").setAttribute("aria-hidden", "true");
  lenis && lenis.start();
}
$("#cartOpen").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
$("#scrim").addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

/* Checkout — Stripe goes here later.
   Build line items from `cart` → [{ price: variant.stripePriceId, quantity }]
   and redirect to a Stripe Checkout Session created on your server. */
$("#checkoutBtn").addEventListener("click", () => {
  toast("Draft mode — Stripe checkout will be connected next");
});

$("#newsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  toast("Thank you — you're on the list (demo)");
});

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
}

renderCart();
