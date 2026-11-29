"use strict";

const settings = window.ustawieniaSprzedazy ?? {};

function secureUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    return "";
  }
  return "";
}

const checkoutUrl = secureUrl(settings.koszykUrl);
const validPrice = typeof settings.cenaPLN === "number"
  && Number.isFinite(settings.cenaPLN)
  && settings.cenaPLN > 0;
const buy = document.getElementById("kup-teraz");
const status = document.getElementById("status-zakupu");
if (checkoutUrl && validPrice) {
  document.getElementById("cena").textContent = new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
  }).format(settings.cenaPLN);
  buy.href = checkoutUrl;
  status.hidden = true;
  document.getElementById("dostawa").textContent = "Po opłaceniu zamówienia naffy wyśle e-mail z linkiem do produktu.";
  document.getElementById("dostawa-faq").textContent = "Na adres podany przy zakupie naffy wyśle potwierdzenie i link do Portalu klienta, w którym pobierzesz PDF.";
} else {
  buy.addEventListener("click", () => status.focus({ preventScroll: true }));
}

if (settings.sprzedawca?.trim()) {
  document.getElementById("dane-sprzedawcy").textContent = settings.sprzedawca.trim();
}

function setFooterLink(key, href, name) {
  const slot = document.querySelector(`[data-footer-slot="${key}"]`);
  if (!href) return;
  const link = document.createElement("a");
  link.href = href;
  link.textContent = name;
  slot.replaceWith(link);
}

const contact = settings.email?.trim();
if (contact && /^[^\s@/?#%]+@[^\s@/?#%]+\.[^\s@/?#%]+$/.test(contact)) {
  setFooterLink("email", `mailto:${contact}`, contact);
}
setFooterLink("regulamin", secureUrl(settings.regulamin), "Regulamin sklepu");
setFooterLink("prywatnosc", secureUrl(settings.prywatnosc), "Polityka prywatności");
setFooterLink("prawaKonsumenta", secureUrl(settings.prawaKonsumenta), "Prawa konsumenta");

const menu = document.querySelector(".menu-button");
const nav = document.getElementById("nawigacja");
const smallHeader = matchMedia("(max-width: 760px)");

function setMenu(open) {
  nav.dataset.collapsed = String(!open);
  menu.setAttribute("aria-expanded", String(open));
  menu.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
}

setMenu(false);
menu.hidden = false;
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (event) => {
  if (!smallHeader.matches || !event.target.closest("a")) return;
  setMenu(false);
  const section = document.querySelector(event.target.closest("a").hash);
  section?.setAttribute("tabindex", "-1");
  section?.focus({ preventScroll: true });
});
document.querySelector(".site-header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
smallHeader.addEventListener("change", () => setMenu(false));

const reader = document.getElementById("czytnik");
const samples = [...document.querySelectorAll("[data-sample]")];
const pageTitle = document.getElementById("czytnik-tytul");
const pageCount = document.getElementById("czytnik-licznik");
const pageImage = document.getElementById("czytnik-strona");
const previous = document.getElementById("czytnik-wstecz");
const next = document.getElementById("czytnik-dalej");
const pageViewport = document.getElementById("obszar-probki");
const zoomButton = document.getElementById("czytnik-powieksz");
const closeReader = document.getElementById("czytnik-zamknij");
let current = 0;
let openedBy = null;

function openPage(index) {
  if (index < 0 || index >= samples.length) return;
  current = index;
  const sample = samples[index];
  const title = sample.querySelector(".sample-title").textContent;
  pageTitle.textContent = title;
  pageCount.textContent = `Próbka ${index + 1} z ${samples.length}`;
  pageImage.alt = `${title}. ${sample.querySelector(".sample-caption").textContent}.`;
  pageImage.src = sample.href;
  const previousHadFocus = document.activeElement === previous;
  const nextHadFocus = document.activeElement === next;
  previous.disabled = index === 0;
  next.disabled = index === samples.length - 1;
  if (previous.disabled && previousHadFocus) next.focus();
  if (next.disabled && nextHadFocus) previous.focus();
  pageViewport.scrollLeft = 0;
  reader.scrollTop = 0;
}

if (typeof reader.showModal === "function") {
  samples.forEach((sample, index) => {
    sample.setAttribute("aria-haspopup", "dialog");
    sample.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openedBy = sample;
      openPage(index);
      reader.showModal();
    });
  });
  previous.addEventListener("click", () => openPage(current - 1));
  next.addEventListener("click", () => openPage(current + 1));
  closeReader.addEventListener("click", () => reader.close());
  zoomButton.addEventListener("click", () => {
    const zoomed = pageViewport.classList.toggle("zoomed");
    zoomButton.setAttribute("aria-pressed", String(zoomed));
    zoomButton.textContent = zoomed ? "Dopasuj do okna" : "Powiększ stronę";
  });
  reader.addEventListener("close", () => {
    pageViewport.classList.remove("zoomed");
    zoomButton.setAttribute("aria-pressed", "false");
    zoomButton.textContent = "Powiększ stronę";
    openedBy?.focus({ preventScroll: true });
  });
  reader.addEventListener("click", (event) => {
    if (event.target === reader) reader.close();
  });
  reader.addEventListener("keydown", (event) => {
    if (event.target === pageViewport) return;
    if (event.key === "ArrowRight") openPage(current + 1);
    if (event.key === "ArrowLeft") openPage(current - 1);
  });
}

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("revealed");
      reveal.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -25px 0px" });
  document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));
  document.documentElement.classList.add("motion-ready");
}
