/* ============================================================
   Portfolio — OUAMRANE Younes | script.js
   ============================================================ */

// ---------- Scrollspy : section active dans la navbar (page d'accueil) ----------
const spySections = ["parcours", "competences"]
  .map(id => document.getElementById(id))
  .filter(Boolean);
if (spySections.length) {
  const navAnchors = [...document.querySelectorAll(".nav__links a")];
  const setActive = id => {
    navAnchors.forEach(a => {
      const href = a.getAttribute("href");
      const isHome = href === "index.html" || href === "./" || href === "/";
      a.classList.toggle("active", id ? href.endsWith("#" + id) : isHome);
    });
  };
  const spyObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: "-40% 0px -55% 0px" });
  spySections.forEach(s => spyObs.observe(s));
  window.addEventListener("scroll", () => {
    if (window.scrollY < 300) setActive(null);
  }, { passive: true });
}

// ---------- Menu mobile ----------
const burger = document.querySelector(".nav__burger");
const links = document.querySelector(".nav__links");
if (burger && links) {
  function setMenuOpen(open) {
    burger.setAttribute("aria-expanded", String(open));
    links.classList.toggle("open", open);
  }

  burger.addEventListener("click", () => {
    setMenuOpen(burger.getAttribute("aria-expanded") === "false");
  });
  links.addEventListener("click", event => {
    if (event.target.closest("a")) setMenuOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && links.classList.contains("open")) {
      setMenuOpen(false);
      burger.focus();
    }
  });
}

// ---------- Sommaire : lien actif au scroll ----------
const tocLinks = document.querySelectorAll(".toc a");
if (tocLinks.length) {
  const sections = [...tocLinks].map(a => document.querySelector(a.getAttribute("href")));
  const tocObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        tocLinks.forEach(a => a.classList.remove("active"));
        const link = document.querySelector(`.toc a[href="#${e.target.id}"]`);
        if (link) link.classList.add("active");
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach(s => s && tocObs.observe(s));
}

// ---------- Bouton retour en haut ----------
const toTop = document.querySelector(".to-top");
if (toTop) {
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("visible", window.scrollY > 500);
  });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "auto" }));
}

// ---------- Année du footer ----------
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Language links point to complete static pages, including when opened from a ZIP.
const languageLink = document.querySelector(".language");
const themeButton = document.querySelector(".theme");
const offlineLinks = portfolioPreferences.localFile
  ? [...document.links].filter(link => /\.html(?:[?#]|$)/.test(link.getAttribute("href")) && link.protocol === "file:")
  : [];

function updateLanguageLink() {
  const target = new URL(languageLink.href);
  target.hash = location.hash;
  languageLink.href = target.href;
}

function updateAppearanceControls() {
  const dark = document.documentElement.dataset.theme === "dark";
  themeButton.hidden = false;
  themeButton.setAttribute("aria-pressed", String(dark));
  // Local files may not share browser storage. Carry an explicit theme to the next page.
  const preference = portfolioPreferences.explicitTheme();
  if (preference) {
    offlineLinks.forEach(link => {
      const target = new URL(link.href);
      target.searchParams.set("theme", preference);
      link.href = target.href;
    });
  }
}

themeButton.addEventListener("click", portfolioPreferences.toggle);
document.addEventListener("portfolio-theme", updateAppearanceControls);
languageLink.addEventListener("click", () => portfolioPreferences.rememberLanguage(languageLink.hreflang));
window.addEventListener("hashchange", updateLanguageLink);
updateLanguageLink();
updateAppearanceControls();
