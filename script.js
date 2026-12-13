"use strict";
/*
  Language switch (English / Bangla).

  English text is read from index.html when the page loads.
  Bangla text comes from translations.ts.
  The visitor's choice is remembered in their browser.

  This file is TypeScript. Run "npm run build" to turn it into script.js,
  which is the file the page actually loads.
*/
(() => {
    var _a;
    const DEFAULT_LANG = "en"; // change to "bn" to open the site in Bangla first
    const STORAGE_KEY = "site-lang";
    const bn = (_a = window.TRANSLATIONS_BN) !== null && _a !== void 0 ? _a : {};
    const textEls = document.querySelectorAll("[data-i18n]");
    const altEls = document.querySelectorAll("[data-i18n-alt]");
    const contentEls = document.querySelectorAll("[data-i18n-content]");
    const buttons = document.querySelectorAll(".lang-btn");
    // Remember the English version of every item so switching back is exact.
    const englishHtml = new Map();
    const englishAlt = new Map();
    const englishContent = new Map();
    textEls.forEach((el) => englishHtml.set(el, el.innerHTML));
    altEls.forEach((el) => { var _a; return englishAlt.set(el, (_a = el.getAttribute("alt")) !== null && _a !== void 0 ? _a : ""); });
    contentEls.forEach((el) => { var _a; return englishContent.set(el, (_a = el.getAttribute("content")) !== null && _a !== void 0 ? _a : ""); });
    function isLang(value) {
        return value === "bn" || value === "en";
    }
    // Returns the Bangla text if the language is Bangla and a translation exists, otherwise the English.
    function pick(key, english, lang) {
        const translated = bn[key];
        return lang === "bn" && translated !== undefined ? translated : english;
    }
    function setLanguage(requested) {
        const lang = isLang(requested) ? requested : DEFAULT_LANG;
        textEls.forEach((el) => {
            var _a, _b;
            el.innerHTML = pick((_a = el.dataset.i18n) !== null && _a !== void 0 ? _a : "", (_b = englishHtml.get(el)) !== null && _b !== void 0 ? _b : "", lang);
        });
        altEls.forEach((el) => {
            var _a, _b;
            el.setAttribute("alt", pick((_a = el.dataset.i18nAlt) !== null && _a !== void 0 ? _a : "", (_b = englishAlt.get(el)) !== null && _b !== void 0 ? _b : "", lang));
        });
        contentEls.forEach((el) => {
            var _a, _b;
            el.setAttribute("content", pick((_a = el.dataset.i18nContent) !== null && _a !== void 0 ? _a : "", (_b = englishContent.get(el)) !== null && _b !== void 0 ? _b : "", lang));
        });
        document.documentElement.lang = lang;
        buttons.forEach((b) => {
            b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
        });
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        }
        catch (_a) {
            /* storage blocked: ignore */
        }
    }
    buttons.forEach((b) => {
        b.addEventListener("click", () => setLanguage(b.dataset.lang));
    });
    let saved = null;
    try {
        saved = localStorage.getItem(STORAGE_KEY);
    }
    catch (_b) {
        /* storage blocked: ignore */
    }
    setLanguage(saved);
})();
