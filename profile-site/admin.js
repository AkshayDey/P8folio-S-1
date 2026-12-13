"use strict";
/*
  Admin page: sign in, then add, edit, hide and delete the content shown on the site.

  Who can change what is decided by the database (see supabase/schema.sql), not by this page.
  Even if someone opens this page, they cannot change anything unless they sign in
  with an email listed in the "admins" table.

  All text from the database is shown as plain text, never as HTML.
*/
(() => {
    const TABLES = [
        {
            table: "videos", label: "Videos", singular: "video", titleColumn: "title_en", subColumn: "category_en",
            fields: [
                { name: "category", label: "Category", kind: "text", bilingual: true, maxLength: 100, hint: "For example: TV talk show" },
                { name: "title", label: "Title", kind: "text", bilingual: true, required: true, maxLength: 300 },
                { name: "description", label: "Description", kind: "textarea", bilingual: true, maxLength: 1000 },
                { name: "url", label: "YouTube link", kind: "url", bilingual: false, required: true, maxLength: 500, hint: "Starts with https://" },
            ],
        },
        {
            table: "news", label: "News", singular: "news item", titleColumn: "headline_en", subColumn: "source_en",
            fields: [
                { name: "source", label: "Newspaper and date", kind: "text", bilingual: true, maxLength: 200 },
                { name: "headline", label: "Headline", kind: "text", bilingual: true, required: true, maxLength: 400 },
                { name: "summary", label: "Summary", kind: "textarea", bilingual: true, maxLength: 1000 },
                { name: "url", label: "Link to the report", kind: "url", bilingual: false, required: true, maxLength: 500, hint: "Starts with https://" },
            ],
        },
        {
            table: "awards", label: "Awards", singular: "award", titleColumn: "name_en", subColumn: "year_en",
            fields: [
                { name: "year", label: "Year", kind: "text", bilingual: true, required: true, maxLength: 20 },
                { name: "name", label: "Award name", kind: "text", bilingual: true, required: true, maxLength: 300 },
                { name: "description", label: "Who gave it and why", kind: "textarea", bilingual: true, maxLength: 1000 },
            ],
        },
        {
            table: "roles", label: "Roles", singular: "role", titleColumn: "title_en", subColumn: "period_en",
            fields: [
                { name: "period", label: "Period", kind: "text", bilingual: true, required: true, maxLength: 100, hint: "For example: 2024 – present" },
                { name: "title", label: "Position", kind: "text", bilingual: true, required: true, maxLength: 300 },
                { name: "organisation", label: "Organisation", kind: "text", bilingual: true, maxLength: 300 },
            ],
        },
        {
            table: "practice_areas", label: "Practice areas", singular: "practice area", titleColumn: "name_en",
            fields: [
                { name: "name", label: "Name", kind: "text", bilingual: true, required: true, maxLength: 200 },
            ],
        },
    ];
    // ---- page elements and small helpers --------------------------------
    function byId(id) {
        const node = document.getElementById(id);
        if (!node)
            throw new Error(`Missing element #${id}`);
        return node;
    }
    const notice = byId("notice");
    const setupView = byId("setup-missing");
    const loginView = byId("login");
    const appView = byId("app");
    const whoLabel = byId("who");
    const signOutButton = byId("signout");
    const tabsBar = byId("tabs");
    const panel = byId("panel");
    function h(tag, attrs = {}, ...children) {
        const node = document.createElement(tag);
        for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
        for (const child of children) {
            if (child !== null)
                node.append(child);
        }
        return node;
    }
    function say(message, kind = "") {
        notice.textContent = message;
        notice.className = kind ? `notice ${kind}` : "notice";
        notice.hidden = message === "";
    }
    function friendly(message) {
        if (/invalid login credentials/i.test(message))
            return "Wrong email or password.";
        if (/_url_check/.test(message))
            return "The link must start with http:// or https://";
        if (/row-level security|permission denied/i.test(message))
            return "You do not have permission to do that. Sign in with an admin account.";
        if (/failed to fetch|networkerror/i.test(message))
            return "Cannot reach the database. Check your internet connection and try again.";
        return message;
    }
    function show(view) {
        setupView.hidden = view !== "setup";
        loginView.hidden = view !== "login";
        appView.hidden = view !== "app";
    }
    // ---- start ----------------------------------------------------------
    const config = window.SITE_CONFIG;
    if (!config || !config.supabaseUrl || !config.supabaseKey || config.supabaseUrl.includes("YOUR-PROJECT")) {
        show("setup");
        return;
    }
    if (typeof supabase === "undefined") {
        say("The Supabase library did not load. Check your internet connection and reload the page.", "error");
        show("none");
        return;
    }
    const client = supabase.createClient(config.supabaseUrl, config.supabaseKey);
    let currentTable = TABLES[0];
    // ---- sign in and out ------------------------------------------------
    byId("login-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        const email = byId("login-email").value.trim();
        const password = byId("login-password").value;
        const button = byId("login-submit");
        button.disabled = true;
        say("Signing in…");
        const { error } = await client.auth.signInWithPassword({ email, password });
        button.disabled = false;
        if (error) {
            say(friendly(error.message), "error");
            return;
        }
        byId("login-password").value = "";
        say("");
        await start();
    });
    signOutButton.addEventListener("click", async () => {
        await client.auth.signOut();
        say("You have signed out.", "ok");
        whoLabel.textContent = "";
        signOutButton.hidden = true;
        show("login");
    });
    async function start() {
        var _a, _b;
        const { data } = await client.auth.getSession();
        const session = data.session;
        if (!session) {
            show("login");
            return;
        }
        whoLabel.textContent = (_a = session.user.email) !== null && _a !== void 0 ? _a : "";
        signOutButton.hidden = false;
        const check = await client.rpc("is_admin");
        if (check.error) {
            say(`Could not check your permissions: ${friendly(check.error.message)}`, "error");
            show("none");
            return;
        }
        if (check.data !== true) {
            say(`You are signed in as ${(_b = session.user.email) !== null && _b !== void 0 ? _b : "this account"}, but it is not an admin. Add the email to the "admins" table (see the README), then sign in again.`, "error");
            show("none");
            return;
        }
        show("app");
        renderTabs();
        await openTable(TABLES[0]);
    }
    // ---- tabs and list --------------------------------------------------
    function renderTabs() {
        tabsBar.replaceChildren(...TABLES.map((def) => {
            const button = h("button", { type: "button", role: "tab", class: "tab" }, def.label);
            button.setAttribute("aria-selected", def === currentTable ? "true" : "false");
            button.addEventListener("click", () => { void openTable(def); });
            return button;
        }));
    }
    async function openTable(def) {
        currentTable = def;
        renderTabs();
        say("");
        panel.replaceChildren(h("p", { class: "muted" }, "Loading…"));
        const { data, error } = await client
            .from(def.table)
            .select("*")
            .order("sort_order", { ascending: true })
            .order("id", { ascending: true });
        if (error) {
            panel.replaceChildren();
            say(`Could not load ${def.label.toLowerCase()}: ${friendly(error.message)}`, "error");
            return;
        }
        renderList(def, (data !== null && data !== void 0 ? data : []));
    }
    function renderList(def, rows) {
        const addButton = h("button", { type: "button", class: "btn" }, `Add ${def.singular}`);
        addButton.addEventListener("click", () => showForm(def, null));
        const heading = h("div", { class: "panel-head" }, h("h2", {}, def.label), addButton);
        const list = h("ul", { class: "rows" });
        if (rows.length === 0) {
            list.append(h("li", { class: "empty" }, `No ${def.label.toLowerCase()} yet. Use “Add ${def.singular}” to create the first one.`));
        }
        for (const row of rows)
            list.append(renderRow(def, row));
        panel.replaceChildren(heading, list);
    }
    function renderRow(def, row) {
        var _a, _b, _c;
        const title = String((_a = row[def.titleColumn]) !== null && _a !== void 0 ? _a : "(no title)");
        const sub = def.subColumn ? String((_b = row[def.subColumn]) !== null && _b !== void 0 ? _b : "") : "";
        const published = row.is_published === true;
        const statusButton = h("button", {
            type: "button",
            class: published ? "pill on" : "pill off",
            title: published ? "Click to hide from the website" : "Click to show on the website",
        }, published ? "Shown" : "Hidden");
        statusButton.addEventListener("click", async () => {
            statusButton.disabled = true;
            const result = await saveChanges(def, row.id, { is_published: !published });
            if (result)
                await openTable(def);
            else
                statusButton.disabled = false;
        });
        const editButton = h("button", { type: "button", class: "link" }, "Edit");
        editButton.addEventListener("click", () => showForm(def, row));
        const actions = h("div", { class: "actions" }, statusButton, editButton);
        const deleteButton = h("button", { type: "button", class: "link danger" }, "Delete");
        deleteButton.addEventListener("click", () => {
            const yes = h("button", { type: "button", class: "link danger" }, "Yes, delete");
            const no = h("button", { type: "button", class: "link" }, "Cancel");
            no.addEventListener("click", () => actions.replaceChildren(statusButton, editButton, deleteButton));
            yes.addEventListener("click", async () => {
                yes.disabled = true;
                const { data, error } = await client.from(def.table).delete().eq("id", row.id).select();
                if (error) {
                    say(friendly(error.message), "error");
                    yes.disabled = false;
                    return;
                }
                if (!Array.isArray(data) || data.length === 0) {
                    say("Nothing was deleted. Check that you are signed in as an admin.", "error");
                    yes.disabled = false;
                    return;
                }
                say(`Deleted “${title}”.`, "ok");
                await openTable(def);
            });
            actions.replaceChildren(h("span", { class: "ask" }, "Delete this?"), yes, no);
        });
        actions.append(deleteButton);
        return h("li", { class: "row" }, h("div", { class: "row-text" }, h("strong", {}, title), sub ? h("span", { class: "muted" }, sub) : null, h("span", { class: "muted small" }, `Order ${(_c = row.sort_order) !== null && _c !== void 0 ? _c : 0}`)), actions);
    }
    // ---- add / edit form ------------------------------------------------
    function fieldInput(field, id, lang, value) {
        const required = Boolean(field.required) && lang !== "bn";
        const common = { id, name: id, maxlength: String(field.maxLength) };
        if (required)
            common.required = "";
        if (lang === "bn") {
            common.lang = "bn";
            common.placeholder = "বাংলা";
        }
        if (field.kind === "textarea") {
            const area = h("textarea", Object.assign(Object.assign({}, common), { rows: "3" }));
            area.value = value;
            return area;
        }
        const attrs = Object.assign(Object.assign({}, common), { type: field.kind === "url" ? "url" : "text" });
        if (field.kind === "url")
            attrs.pattern = "https?://.+";
        if (field.kind === "url")
            attrs.title = "The link must start with http:// or https://";
        const input = h("input", attrs);
        input.value = value;
        return input;
    }
    function showForm(def, row) {
        var _a, _b, _c, _d;
        say("");
        const form = h("form", { class: "form" });
        for (const field of def.fields) {
            const idBase = `f-${field.name}`;
            if (field.bilingual) {
                const en = fieldInput(field, `${idBase}_en`, "en", String((_a = row === null || row === void 0 ? void 0 : row[`${field.name}_en`]) !== null && _a !== void 0 ? _a : ""));
                const bn = fieldInput(field, `${idBase}_bn`, "bn", String((_b = row === null || row === void 0 ? void 0 : row[`${field.name}_bn`]) !== null && _b !== void 0 ? _b : ""));
                form.append(h("div", { class: "field" }, h("span", { class: "label" }, field.label, field.required ? h("span", { class: "req" }, " *") : null), field.hint ? h("span", { class: "hint" }, field.hint) : null, h("div", { class: "pair" }, h("label", { for: en.id }, h("span", { class: "tag" }, "English"), en), h("label", { for: bn.id }, h("span", { class: "tag" }, "বাংলা"), bn))));
            }
            else {
                const input = fieldInput(field, idBase, null, String((_c = row === null || row === void 0 ? void 0 : row[field.name]) !== null && _c !== void 0 ? _c : ""));
                form.append(h("div", { class: "field" }, h("label", { for: input.id, class: "label" }, field.label, field.required ? h("span", { class: "req" }, " *") : null), field.hint ? h("span", { class: "hint" }, field.hint) : null, input));
            }
        }
        const order = h("input", { id: "f-sort_order", name: "sort_order", type: "number", step: "1" });
        order.value = String((_d = row === null || row === void 0 ? void 0 : row.sort_order) !== null && _d !== void 0 ? _d : 0);
        form.append(h("div", { class: "field" }, h("label", { for: "f-sort_order", class: "label" }, "Order"), h("span", { class: "hint" }, "Lower numbers appear first. Use 10, 20, 30 so you can insert items between later."), order));
        const shown = h("input", { id: "f-is_published", name: "is_published", type: "checkbox" });
        shown.checked = row ? row.is_published === true : true;
        form.append(h("div", { class: "field check" }, h("label", { for: "f-is_published" }, shown, " Show on the website")));
        const save = h("button", { type: "submit", class: "btn" }, row ? "Save changes" : `Add ${def.singular}`);
        const cancel = h("button", { type: "button", class: "link" }, "Cancel");
        cancel.addEventListener("click", () => { void openTable(def); });
        form.append(h("div", { class: "form-actions" }, save, cancel));
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const values = {};
            for (const field of def.fields) {
                if (field.bilingual) {
                    for (const lang of ["en", "bn"]) {
                        const el = byId(`f-${field.name}_${lang}`);
                        values[`${field.name}_${lang}`] = el.value.trim() === "" ? null : el.value.trim();
                    }
                }
                else {
                    values[field.name] = byId(`f-${field.name}`).value.trim();
                }
            }
            const parsed = Number.parseInt(order.value, 10);
            values.sort_order = Number.isNaN(parsed) ? 0 : parsed;
            values.is_published = shown.checked;
            save.disabled = true;
            const ok = row ? await saveChanges(def, row.id, values) : await addRow(def, values);
            if (ok) {
                await openTable(def);
                say(row ? "Saved." : `Added the ${def.singular}.`, "ok");
            }
            else {
                save.disabled = false;
            }
        });
        panel.replaceChildren(h("div", { class: "panel-head" }, h("h2", {}, row ? `Edit ${def.singular}` : `Add ${def.singular}`)), h("p", { class: "muted small" }, "Fields marked * are required. If you leave the Bangla box empty, visitors who choose Bangla see the English text."), form);
        const first = form.querySelector("input, textarea");
        first === null || first === void 0 ? void 0 : first.focus();
    }
    async function addRow(def, values) {
        const { data, error } = await client.from(def.table).insert(values).select();
        if (error) {
            say(friendly(error.message), "error");
            return false;
        }
        if (!Array.isArray(data) || data.length === 0) {
            say("Nothing was saved. Check that you are signed in as an admin.", "error");
            return false;
        }
        return true;
    }
    async function saveChanges(def, id, values) {
        const { data, error } = await client.from(def.table).update(values).eq("id", id).select();
        if (error) {
            say(friendly(error.message), "error");
            return false;
        }
        if (!Array.isArray(data) || data.length === 0) {
            say("Nothing was saved. Check that you are signed in as an admin.", "error");
            return false;
        }
        return true;
    }
    void start();
})();
