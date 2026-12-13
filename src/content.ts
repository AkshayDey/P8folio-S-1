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
  interface PracticeArea { name_en: string; name_bn: string | null }
  interface Role {
    period_en: string; period_bn: string | null;
    title_en: string; title_bn: string | null;
    organisation_en: string | null; organisation_bn: string | null;
  }
  interface Award {
    year_en: string; year_bn: string | null;
    name_en: string; name_bn: string | null;
    description_en: string | null; description_bn: string | null;
  }
  interface Video {
    category_en: string | null; category_bn: string | null;
    title_en: string; title_bn: string | null;
    description_en: string | null; description_bn: string | null;
    url: string;
  }
  interface News {
    source_en: string | null; source_bn: string | null;
    headline_en: string; headline_bn: string | null;
    summary_en: string | null; summary_bn: string | null;
    url: string;
  }

  const config = window.SITE_CONFIG;
  if (!config || !config.supabaseUrl || !config.supabaseKey || config.supabaseUrl.includes("YOUR-PROJECT")) {
    return; // not set up yet: keep the text from index.html
  }
  const baseUrl = config.supabaseUrl.replace(/\/+$/, "");
  const apiKey = config.supabaseKey;
  const TIMEOUT_MS = 8000;

  // ---- small helpers -------------------------------------------------

  function langSpan(lang: "en" | "bn", text: string): HTMLSpanElement {
    const span = document.createElement("span");
    span.className = "l";
    span.lang = lang;
    span.textContent = text;
    return span;
  }

  // An element holding the English and Bangla text. Missing Bangla falls back to English.
  function bi<K extends keyof HTMLElementTagNameMap>(
    tag: K, className: string | null, en: string | null | undefined, bn: string | null | undefined,
  ): HTMLElementTagNameMap[K] | null {
    const english = (en ?? "").trim();
    const bangla = (bn ?? "").trim();
    if (!english && !bangla) return null;
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(langSpan("en", english || bangla), langSpan("bn", bangla || english));
    return node;
  }

  function make<K extends keyof HTMLElementTagNameMap>(
    tag: K, className: string, children: Array<Node | null>,
  ): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    node.className = className;
    node.append(...children.filter((c): c is Node => c !== null));
    return node;
  }

  // Only ordinary web links are allowed (blocks javascript: and similar).
  function safeUrl(value: string): string | null {
    try {
      const u = new URL(value);
      return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
    } catch {
      return null;
    }
  }

  function linkButton(url: string, labelKey: string, labelEn: string): HTMLAnchorElement | null {
    const href = safeUrl(url);
    if (!href) return null;
    const a = document.createElement("a");
    a.className = "more";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.append(langSpan("en", labelEn), langSpan("bn", window.TRANSLATIONS_BN?.[labelKey] ?? labelEn));
    return a;
  }

  // ---- how each kind of row looks ------------------------------------

  const renderPracticeArea = (r: PracticeArea) => bi("span", "chip", r.name_en, r.name_bn);

  const renderRole = (r: Role) =>
    make("li", "", [
      bi("span", "when", r.period_en, r.period_bn),
      make("div", "what", [
        bi("strong", null, r.title_en, r.title_bn),
        bi("span", null, r.organisation_en, r.organisation_bn),
      ]),
    ]);

  const renderAward = (r: Award) =>
    make("div", "card award", [
      bi("span", "year", r.year_en, r.year_bn),
      bi("h3", null, r.name_en, r.name_bn),
      bi("p", null, r.description_en, r.description_bn),
    ]);

  const renderVideo = (r: Video) =>
    make("article", "card", [
      bi("span", "meta", r.category_en, r.category_bn),
      bi("h3", null, r.title_en, r.title_bn),
      bi("p", null, r.description_en, r.description_bn),
      linkButton(r.url, "video.link", "Watch on YouTube →"),
    ]);

  const renderNews = (r: News) =>
    make("article", "card", [
      bi("span", "meta", r.source_en, r.source_bn),
      bi("h3", null, r.headline_en, r.headline_bn),
      bi("p", null, r.summary_en, r.summary_bn),
      linkButton(r.url, "press.link", "Read the report →"),
    ]);

  // ---- loading -------------------------------------------------------

  async function loadRows<T>(table: string): Promise<T[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const url = `${baseUrl}/rest/v1/${table}?select=*&is_published=eq.true&order=sort_order.asc,id.asc`;
      const res = await fetch(url, { headers: { apikey: apiKey }, signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T[];
    } finally {
      clearTimeout(timer);
    }
  }

  // Replaces the content of the element marked data-cms="<table>" with the rows from the database.
  async function fill<T>(table: string, render: (row: T) => HTMLElement | null): Promise<void> {
    const container = document.querySelector<HTMLElement>(`[data-cms="${table}"]`);
    if (!container) return;
    try {
      const rows = await loadRows<T>(table);
      container.replaceChildren(...rows.map(render).filter((n): n is HTMLElement => n !== null));
    } catch (error) {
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
    fill<PracticeArea>("practice_areas", renderPracticeArea),
    fill<Role>("roles", renderRole),
    fill<Award>("awards", renderAward),
    fill<Video>("videos", renderVideo),
    fill<News>("news", renderNews),
  ]).then(reveal, reveal);
})();
