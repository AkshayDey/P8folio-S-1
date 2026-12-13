# Profile Site

A fast, single-page personal profile website for an advocate. It is plain HTML and CSS plus small scripts written in TypeScript. The lists that change (videos, news, awards, roles, practice areas) can be managed from an admin page and stored in a Supabase database. The site itself needs no server code, so it can be hosted for free on any static host.

## What is in this folder

```
profile-site/
├── index.html         The page content in English (text, sections, links)
├── style.css          Colors, fonts, and layout
├── admin.html         The admin page: sign in and edit content (open /admin.html)
├── admin.css          Styles for the admin page
├── translations.js    The Bangla text (generated from src/translations.ts)
├── script.js          The English / Bangla switch (generated from src/script.ts)
├── config.js          Your Supabase connection settings (generated from src/config.ts)
├── content.js         Loads the lists from Supabase into the page (generated)
├── admin.js           The admin page's code (generated from src/admin.ts)
├── src/               The TypeScript source files you edit
│   ├── translations.ts
│   ├── script.ts
│   ├── config.ts          Supabase URL and publishable key go here
│   ├── content.ts
│   ├── admin.ts
│   ├── globals.d.ts
│   └── supabase-global.d.ts
├── supabase/
│   ├── schema.sql     Creates the tables and security rules (run once)
│   └── seed.sql       Example rows to start with (run once)
├── package.json       Project settings and the build command
├── tsconfig.json      TypeScript compiler settings
├── .gitignore         Tells Git to skip the node_modules folder
├── README.md          This file
└── images/
    └── portrait.jpg   Your photo (you add this)
```

Keep all the `.html`, `.css` and `.js` files in the same folder. If the page shows up with no colors, or the language buttons do nothing, a file is missing from the folder.

## Page sections

| Section | Purpose |
| --- | --- |
| Header | Name and menu links that jump to each section |
| Hero | Name, role, short introduction, WhatsApp button, portrait, quick facts |
| About | Education and memberships |
| Practice areas | The kinds of cases you handle |
| Roles | Positions and responsibilities, with dates |
| Awards | Honours and recognition |
| Videos | Cards that link to YouTube |
| Press | Newspaper reports that link to the original article |
| Contact | Chamber addresses, phone, WhatsApp, email, social links |

## Before you publish

All the text in `index.html` is placeholder content. Replace it with your own:

1. Open `index.html` in a text editor (VS Code, Notepad, or similar).
2. Search for the placeholders and replace them: `Your Name`, `Your Full Name`, `Your City`, `01XXX-XXXXXX`, `8801XXXXXXXXX`, `you@example.com`, `VIDEO_ID`, and `example.com/article`.
3. Update the `<title>` and the two `description` lines near the top. Search results and link previews use them.
4. Add your photo as `images/portrait.jpg` (about 800 x 1000 px, under 200 KB).
5. Open `index.html` in your browser and check it on a phone and a computer.

### Phone and WhatsApp links

- WhatsApp: `https://wa.me/8801XXXXXXXXX` uses the full number with the country code and no `+`, spaces, or leading zero (Bangladesh: `880` followed by the number without its first `0`).
- Phone: `tel:+8801XXXXXXXXX` uses the same full number with a `+`.
- Show the number as plain text too, because phone and email links do not always work on every device.

### Adding or removing items

Once Supabase is connected (see "Managing content with Supabase" below), the videos, news, awards, roles and practice areas are edited in the admin page instead, and the cards written in `index.html` only act as a fallback.

Each card is a small repeated block. To add one, copy a whole `<article class="card">...</article>` (or `<div class="card award">...</div>`) block, paste it below the last one in the same section, and edit the text. To remove one, delete the whole block.

### Playing a video on the page

By default each video card links out to YouTube. To play a video on the page, replace a card with this, using your own video ID (the part after `v=` in the YouTube link):

```html
<iframe width="100%" style="aspect-ratio:16/9;border:0;border-radius:10px" loading="lazy"
  src="https://www.youtube.com/embed/VIDEO_ID" title="Video title" allowfullscreen></iframe>
```

## English and Bangla

The header has a **বাংলা / English** switch. When a visitor clicks it, every piece of text on the page changes language. The browser remembers the choice, so the visitor sees the same language next time.

How it works:

- The English text is written directly in `index.html`.
- Each piece of text has a key, for example `<h1 data-i18n="hero.name">Your Full Name</h1>`.
- The Bangla text for the same key is in `translations.js`, for example `"hero.name": "আপনার পূর্ণ নাম"`.

**To change the English text:** edit it in `index.html`.

**To change the Bangla text:** edit the matching line in `src/translations.ts`, then run `npm run build` (see "Working with TypeScript" below). Keep the key and the quotes, and change only the Bangla after the colon.

**To add a new item (for example, a new video card):**
1. Copy a card in `index.html`. Give each new piece of text a new key, such as `data-i18n="video.4.meta"`.
2. Add a line with the same key and the Bangla text to `src/translations.ts`, then run `npm run build`.

If a key has no Bangla line, the page shows the English text for that item, so nothing goes blank.

**To open the site in Bangla first:** in `src/script.ts`, change `DEFAULT_LANG` from `"en"` to `"bn"`, then run `npm run build`.

Two things to know:
- The page title in the browser tab stays the same in both languages.
- The switch changes the page in the visitor's browser. Search engines mainly read the English text.

## Working with TypeScript

The browser cannot run TypeScript, so the `.ts` files in `src/` are compiled into the `.js` files that `index.html` loads. **Edit the files in `src/`, never `script.js` or `translations.js` directly**, because the next build overwrites them.

One-time setup (needs [Node.js](https://nodejs.org) installed):

```
npm install
```

Each time you change a file in `src/`:

```
npm run build
```

This rewrites `script.js` and `translations.js`. To rebuild automatically every time you save, run `npm run watch` instead.

The compiler also checks your code for mistakes. If `npm run build` prints an error, the message names the file and line. Fix it and build again. Nothing is rewritten while there is an error.

Always commit and upload the generated `script.js` and `translations.js` along with the `src/` files. Netlify and Vercel then serve the site as it is, with no build step on their side. The `node_modules` folder is large and is not needed online, which is why `.gitignore` excludes it.

## Changing colors and fonts

Open `style.css`. The colors and fonts are variables at the top, in the `:root` block:

```css
--emerald: #064E3B;      /* header, footer, main buttons */
--crimson: #B91C1C;      /* accents, labels, WhatsApp button */
--bg: #F2F7F4;           /* page background */
--rose-bg: #FDF4F4;      /* alternate section background */
--ink: #111C17;          /* main text */
--muted: #4B5563;        /* secondary text */
```

Change a value there and it updates everywhere on the page. The palette follows the colors of sarowarlovelo.com. The fonts are Hind Siliguri and Plus Jakarta Sans, loaded from Google Fonts. Hind Siliguri also displays Bangla text correctly.

## Publishing the site

Any static host works. Two free options:

### Netlify (quickest)

1. Put `index.html`, `admin.html`, `style.css`, `admin.css`, all the generated `.js` files, and the `images` folder together in one folder.
2. Go to <https://app.netlify.com/drop> and drag the folder onto the page.
3. Netlify gives you a live link in about 30 seconds.
4. To use your own domain, add it in the site's domain settings and follow the instructions to point the domain at Netlify.

To update the site later, drag the updated folder onto the same site's Deploys page.

### Cloudflare Pages

Create a Pages project, choose to upload your files directly, and upload the same folder. Static traffic is not counted against its free limits.

### A note about Vercel

Vercel's free plan is for non-commercial, personal use only. A professional profile that brings in clients may count as commercial, so check its current terms or choose Netlify or Cloudflare Pages.

Hosting terms change, so check the host's current free-plan rules before you rely on them.

## Keeping the site online

- **Domain:** a domain name costs money every year. Turn on auto-renew, or the site will go offline when it expires.
- **Account:** keep the email address on your hosting account working so you can recover it.
- **Backup:** keep a copy of this whole folder on your computer or in Google Drive. If you ever change hosts, upload the same folder.

## Managing content with Supabase (admin page)

The five lists that change over time are stored in a Supabase database and edited on a page called `admin.html`. Visitors never see the admin page unless they type its address, and nobody can change anything without signing in with an admin email.

**What you can manage from the admin page:** videos, news, awards, roles, and practice areas. Each item has an English and a Bangla version, an order number, and a Shown / Hidden switch.

**What is still edited in the code:** your name, the introduction, education, memberships, the quick facts, phone, email and social links, and the button and heading text. These live in `index.html` and `src/translations.ts`. They can be moved into the database in the same way if you want to manage them from the admin page too.

### One-time setup

1. **Create a project.** Sign up at <https://supabase.com>, create a new project, choose a region close to your visitors, and save the database password somewhere safe. Supabase has a free plan, but its limits and rules change, so check the current terms (see "Keeping it online" below).
2. **Set your admin email.** Open `supabase/schema.sql`, go to the last block, and replace `you@example.com` with your own email. This is the only address allowed to edit content.
3. **Create the tables.** In the Supabase dashboard open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, and click **Run**. Then do the same with `supabase/seed.sql` (once only). It adds example rows so the site is not empty.
4. **Create your login.** Open **Authentication → Users → Add user → Create new user**. Enter the same email you put in step 2 and a long, unique password, and choose to confirm the email automatically.
5. **Stop strangers signing up.** In **Authentication** settings, turn off new user sign-ups (look for "Allow new users to sign up"). The security rules already stop other accounts from changing content, but there is no reason to leave sign-up open.
6. **Copy your two connection values.** The project URL and the **publishable key** (starts with `sb_publishable_`) are in the dashboard under **Project Settings → API Keys** and in the **Connect** dialog. Paste them into `src/config.ts`.
7. **Build.** Run `npm run build` so `config.js` is regenerated.
8. **Try it.** Open the site with Live Server, then open `admin.html` and sign in.
9. **Publish.** Commit and push as usual. The admin page will be at `https://your-site/admin.html`.

### Everyday use

1. Open `admin.html` and sign in.
2. Pick a tab (Videos, News, Awards, Roles, Practice areas).
3. **Add**: click the Add button, fill in English and Bangla, and save. A blank Bangla box shows the English text to Bangla visitors.
4. **Edit**: click Edit next to an item.
5. **Hide without deleting**: click the green "Shown" label to switch it to "Hidden". Click again to show it.
6. **Order**: items are sorted by the Order number, lowest first. Use 10, 20, 30 so you can insert something between two items later.
7. **Delete**: click Delete, then confirm.

Changes appear on the website as soon as visitors reload the page. There is no rebuild or redeploy.

### How it stays safe

- The **publishable key** in `config.ts` is meant to be public. By itself it can only do what the security rules in `schema.sql` allow: read rows that are marked Shown.
- Adding, changing and deleting requires signing in, and the database then checks that your email is in the `admins` table. Anyone else is refused by the database, not just by the page.
- **Never put the secret key (`sb_secret_...`) or the `service_role` key in this project.** It bypasses all the security rules, and everything in the project can be read by visitors.
- Use a long, unique password for your admin login.
- Text from the database is always shown as plain text, and links must start with `http://` or `https://`.

### Keeping it online

- If the database cannot be reached, each section keeps the text written in `index.html`. Before launch, replace the example text in `index.html` with your real content so the fallback is meaningful too.
- Free Supabase projects may be paused if they are not used for a while, and plan limits change. Check Supabase's current rules, and consider a paid plan if the site must never go quiet.
- Supabase can export your data (Table Editor → export as CSV). Take a copy now and then, and keep `supabase/schema.sql` safe so you can recreate the tables.

## Troubleshooting

| Problem | Likely cause |
| --- | --- |
| Admin page says "Connect to Supabase first" | `src/config.ts` still has the placeholder values, or you did not run `npm run build` after editing it |
| Admin sign-in works but says "not an admin" | The email in the `admins` table (`schema.sql`, last block) is different from the email you sign in with |
| Admin sign-in says wrong email or password | Check the user in Authentication → Users, and that the email was confirmed |
| Lists on the site never change, or the old example text shows | `config.ts` has the wrong URL or key, the rows are set to Hidden, or `permission denied` appears in the browser console (run all of `schema.sql` again) |
| `permission denied for table` in the browser console | The security rules and permissions were not created. Run all of `supabase/schema.sql` again |
| Page has no colors or layout | `style.css` is missing or not in the same folder as `index.html` |
| Language buttons do nothing, or text stays in English | `script.js` or `translations.js` is missing, or you edited a `.ts` file and forgot to run `npm run build` |
| `npm run build` shows an error | Read the file and line number in the message. A missing quote or comma in `src/translations.ts` is the usual cause |
| Photo does not appear | The file is not at `images/portrait.jpg`, or the name is spelled differently (names are case-sensitive on most hosts) |
| Fonts look different | Google Fonts did not load. The page falls back to your device's default font |
| Phone or WhatsApp link does nothing | The number format is wrong, or the device does not support the link. Show the number as plain text too |
| Changes do not show after re-uploading | Refresh the page, or clear your browser cache |

## Browser support

The page works in current versions of Chrome, Edge, Firefox, and Safari, on phones and computers.
