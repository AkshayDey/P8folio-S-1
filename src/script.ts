/*
  Language switch (English / Bangla).

  English text is read from index.html when the page loads.
  Bangla text comes from translations.ts.
  The visitor's choice is remembered in their browser.

  This file is TypeScript. Run "npm run build" to turn it into script.js,
  which is the file the page actually loads.
*/
(() => {
  type Lang = "en" | "bn";

  const DEFAULT_LANG: Lang = "en"; // change to "bn" to open the site in Bangla first
  const STORAGE_KEY = "site-lang";
  const bn: Record<string, string> = window.TRANSLATIONS_BN ?? {};

  const textEls = document.querySelectorAll<HTMLElement>("[data-i18n]");
  const altEls = document.querySelectorAll<HTMLImageElement>("[data-i18n-alt]");
  const contentEls = document.querySelectorAll<HTMLMetaElement>("[data-i18n-content]");
  const buttons = document.querySelectorAll<HTMLButtonElement>(".lang-btn");

  // Remember the English version of every item so switching back is exact.
  const englishHtml = new Map<HTMLElement, string>();
  const englishAlt = new Map<HTMLImageElement, string>();
  const englishContent = new Map<HTMLMetaElement, string>();

  textEls.forEach((el) => englishHtml.set(el, el.innerHTML));
  altEls.forEach((el) => englishAlt.set(el, el.getAttribute("alt") ?? ""));
  contentEls.forEach((el) => englishContent.set(el, el.getAttribute("content") ?? ""));

  function isLang(value: unknown): value is Lang {
    return value === "bn" || value === "en";
  }

  // Returns the Bangla text if the language is Bangla and a translation exists, otherwise the English.
  function pick(key: string, english: string, lang: Lang): string {
    const translated = bn[key];
    return lang === "bn" && translated !== undefined ? translated : english;
  }

  function setLanguage(requested: string | null | undefined): void {
    const lang: Lang = isLang(requested) ? requested : DEFAULT_LANG;

    textEls.forEach((el) => {
      el.innerHTML = pick(el.dataset.i18n ?? "", englishHtml.get(el) ?? "", lang);
    });
    altEls.forEach((el) => {
      el.setAttribute("alt", pick(el.dataset.i18nAlt ?? "", englishAlt.get(el) ?? "", lang));
    });
    contentEls.forEach((el) => {
      el.setAttribute("content", pick(el.dataset.i18nContent ?? "", englishContent.get(el) ?? "", lang));
    });

    document.documentElement.lang = lang;
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
    });

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage blocked: ignore */
    }
  }

  buttons.forEach((b) => {
    b.addEventListener("click", () => setLanguage(b.dataset.lang));
  });

  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage blocked: ignore */
  }
  setLanguage(saved);
})();
