// Read preferences before the stylesheet is applied to avoid a flash of the other theme.
const portfolioPreferences = (() => {
  const page = document.documentElement;
  const url = new URL(location.href);
  const localFile = url.protocol === "file:";
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = name => "younes-portfolio." + name;

  function read(name) {
    try { return localStorage.getItem(storageKey(name)); }
    catch { return null; }
  }

  function save(name, value) {
    try { localStorage.setItem(storageKey(name), value); }
    catch { /* Navigation still works when storage is disabled. */ }
  }

  const requestedLanguage = url.searchParams.get("lang");
  if (requestedLanguage === page.lang) {
    save("language", page.lang);
  } else if (page.lang === "fr" && /\/(?:index\.html)?$/.test(url.pathname)
      && !requestedLanguage && !document.referrer && read("language") === "en") {
    const english = new URL("en/index.html", url);
    english.search = url.search;
    english.hash = url.hash;
    location.replace(english.href);
  }

  const requestedTheme = url.searchParams.get("theme");
  const validTheme = value => value === "dark" || value === "light";
  const initialTheme = localFile && validTheme(requestedTheme) ? requestedTheme : read("theme");
  let preference = validTheme(initialTheme) ? initialTheme : null;
  if (localFile && validTheme(requestedTheme)) save("theme", requestedTheme);

  function apply() {
    page.dataset.theme = preference || (systemTheme.matches ? "dark" : "light");
    document.dispatchEvent(new Event("portfolio-theme"));
  }

  function toggle() {
    preference = page.dataset.theme === "dark" ? "light" : "dark";
    save("theme", preference);
    if (localFile && new URL(location.href).searchParams.has("theme")) {
      const current = new URL(location.href);
      current.searchParams.set("theme", preference);
      try { history.replaceState(null, "", current.href); } catch { /* Some file viewers restrict history. */ }
    }
    apply();
  }

  apply();
  systemTheme.addEventListener("change", () => { if (!preference) apply(); });
  function rememberLanguage(language) {
    save("language", language);
  }

  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    const savedTheme = read("theme");
    if (validTheme(savedTheme)) preference = savedTheme;
    apply();
  });

  return {toggle, localFile, rememberLanguage, explicitTheme: () => preference};
})();
