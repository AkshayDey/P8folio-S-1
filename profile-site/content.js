"use strict";
/*
  Loads the changing content (practice areas, roles, awards, videos, news) from Supabase
  and builds the cards on the page.

  - Only rows marked "published" are returned. The database enforces this, not this file.
  - Every item is shown in English and Bangla; CSS shows the one that matches the chosen language.
  - If Supabase is not set up (see config.ts) or cannot be reached, the text already written
    in index.html stays on the page.
  - Text from the database is always inserted as plain text, never as HTML.
*/
(() => {
    const config = window.SITE_CONFIG;
    if (!config || !config.supabaseUrl || !config.supabaseKey || config.supabaseUrl.includes("YOUR-PROJECT")) {
        return; // not set up yet: keep the text from index.html
    }
    const baseUrl = config.supabaseUrl.replace(/\/+$/, "");
    const apiKey = config.supabaseKey;
    const TIMEOUT_MS = 8000;
    // ---- small helpers -------------------------------------------------
    function langSpan(lang, text) {
        const span = document.createElement("span");
        span.className = "l";
        span.lang = lang;
        span.textContent = text;
        return span;
    }
    // An element holding the English and Bangla text. Missing Bangla falls back to English.
    function bi(tag, className, en, bn) {
        const english = (en !== null && en !== void 0 ? en : "").trim();
        const bangla = (bn !== null && bn !== void 0 ? bn : "").trim();
        if (!english && !bangla)
            return null;
        const node = document.createElement(tag);
        if (className)
            node.className = className;
        node.append(langSpan("en", english || bangla), langSpan("bn", bangla || english));
        return node;
    }
    function make(tag, className, children) {
        const node = document.createElement(tag);
        node.className = className;
        node.append(...children.filter((c) => c !== null));
        return node;
    }
    // Only ordinary web links are allowed (blocks javascript: and similar).
    function safeUrl(value) {
        try {
            const u = new URL(value);
            return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
        }
        catch (_a) {
            return null;
        }
    }
    function linkButton(url, labelKey, labelEn) {
        var _a;
        var _b;
        const href = safeUrl(url);
        if (!href)
            return null;
        const a = document.createElement("a");
        a.className = "more";
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener";
        a.append(langSpan("en", labelEn), langSpan("bn", (_b = (_a = window.TRANSLATIONS_BN) === null || _a === void 0 ? void 0 : _a[labelKey]) !== null && _b !== void 0 ? _b : labelEn));
        return a;
    }
    // ---- how each kind of row looks ------------------------------------
    const renderPracticeArea = (r) => bi("span", "chip", r.name_en, r.name_bn);
    const renderRole = (r) => make("li", "", [
        bi("span", "when", r.period_en, r.period_bn),
        make("div", "what", [
            bi("strong", null, r.title_en, r.title_bn),
            bi("span", null, r.organisation_en, r.organisation_bn),
        ]),
    ]);
    const renderAward = (r) => make("div", "card award", [
        bi("span", "year", r.year_en, r.year_bn),
        bi("h3", null, r.name_en, r.name_bn),
        bi("p", null, r.description_en, r.description_bn),
    ]);
    const renderVideo = (r) => make("article", "card", [
        bi("span", "meta", r.category_en, r.category_bn),
        bi("h3", null, r.title_en, r.title_bn),
        bi("p", null, r.description_en, r.description_bn),
        linkButton(r.url, "video.link", "Watch on YouTube →"),
    ]);
    const renderNews = (r) => make("article", "card", [
        bi("span", "meta", r.source_en, r.source_bn),
        bi("h3", null, r.headline_en, r.headline_bn),
        bi("p", null, r.summary_en, r.summary_bn),
        linkButton(r.url, "press.link", "Read the report →"),
    ]);
    // ---- loading -------------------------------------------------------
    async function loadRows(table) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
            const url = `${baseUrl}/rest/v1/${table}?select=*&is_published=eq.true&order=sort_order.asc,id.asc`;
            const res = await fetch(url, { headers: { apikey: apiKey }, signal: controller.signal });
            if (!res.ok)
                throw new Error(`HTTP ${res.status}`);
            return (await res.json());
        }
        finally {
            clearTimeout(timer);
        }
    }
    // Replaces the content of the element marked data-cms="<table>" with the rows from the database.
    async function fill(table, render) {
        const container = document.querySelector(`[data-cms="${table}"]`);
        if (!container)
            return;
        try {
            const rows = await loadRows(table);
            container.replaceChildren(...rows.map(render).filter((n) => n !== null));
        }
        catch (error) {
            console.warn(`Could not load "${table}" from Supabase; keeping the text from index.html.`, error);
        }
    }
    // Hide the sections that will be replaced until the data arrives, so visitors never see
    // the example text flash. A failsafe timer shows them again no matter what.
    const root = document.documentElement;
    const reveal = () => root.classList.remove("cms-loading");
    root.classList.add("cms-loading");
    setTimeout(reveal, TIMEOUT_MS + 1000);
    Promise.all([
        fill("practice_areas", renderPracticeArea),
        fill("roles", renderRole),
        fill("awards", renderAward),
        fill("videos", renderVideo),
        fill("news", renderNews),
    ]).then(reveal, reveal);
})();
