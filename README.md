# Irvin Chauke Inc — website

**Live site:** https://icattorneyswebsite.vercel.app/

The website for Irvin Chauke Inc, attorneys at 8 Hillside Rd, Parktown, Johannesburg.
It is a static site with no server or database: Vite, React 19, TypeScript, Tailwind CSS v4 and React Router.

Pages: **Home**, **Practice Areas**, **About**, **Contact** and a **Privacy notice** (POPIA).

---

## 1. Run it on your computer

You need **Node.js 20.19 or newer** (22 LTS recommended). Check with `node -v`.

```bash
npm install      # first time, and whenever package.json changes
npm run dev      # start the site at http://localhost:5173 (reloads as you edit)
```

Before pushing, make sure it builds:

```bash
npm run build    # typecheck + production build into dist/
npm run preview  # open the built site at http://localhost:4173
```

> **Red underlines in VS Code?** Run `npm install`. If they stay, open the command palette
> (Ctrl+Shift+P) → **TypeScript: Restart TS Server**.

---

## 2. Change the content

Almost everything lives in three files in `src/data/`. Edit, save, and every page updates.

| To change… | Edit | Notes |
| --- | --- | --- |
| Firm name, slogan, tagline | `src/data/site.ts` | |
| Phone number (calls **and** WhatsApp) | `src/data/site.ts` → `phone` | Update all three fields: `display`, `e164`, `whatsapp` |
| Email address | `src/data/site.ts` → `email` | |
| Office address | `src/data/site.ts` → `address` | Map, directions links and Google data update automatically |
| Opening hours | `src/data/site.ts` → `hours` | Leave out `opens`/`closes` for closed days |
| Instagram / Facebook | `src/data/site.ts` → `social` | Paste the full profile URL into `url`. A profile only shows once it has a URL |
| Director's details | `src/data/site.ts` → `director` | |
| Practice areas | `src/data/practices.ts` | Add, remove or reorder objects. `featured: true` shows it on the home page |
| FAQs, values, "how we work" steps, philosophy quote | `src/data/content.ts` | |
| Text written on one page only | `src/pages/<Page>.tsx` | |
| Privacy notice | `src/pages/Privacy.tsx` | |
| Colours, fonts | `src/styles.css` → `@theme` block | |

Practice-area icons come from [lucide.dev/icons](https://lucide.dev/icons). Use the icon's name in
PascalCase and add it to the `import` at the top of `practices.ts`.

### Add a new page

1. Create `src/pages/NewPage.tsx` (copy `Privacy.tsx` as a starting point).
2. Add a `<Route>` for it in `src/App.tsx`.
3. To show it in the menu, add it to `NAV_LINKS` in `src/data/site.ts`. It is then added to the
   header, footer and sitemap automatically. If it should not be in the menu, add its path to
   `SITEMAP_PATHS` instead.

---

## 3. Images

All images are in `public/`.

| File | What it is | How to change it |
| --- | --- | --- |
| `logo.jpeg` | Firm logo (header, footer, About page) | Replace the file and keep it square. Then run `npm run make-icons` |
| `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Browser-tab and phone home-screen icons | Generated from the logo: `npm run make-icons` |
| `hero-johannesburg.jpg` / `.webp` / `-1000.webp` | Skyline photo behind the home hero and page headings | Generated: `npm run grade-hero` (see below) |
| `og-image.jpg` | Preview image when a link is shared on WhatsApp, LinkedIn etc. (1200×630) | Generated with the hero |

**Hero photo.** The original is `assets-src/hero-original.jpg`. `npm run grade-hero` crops it,
warms the colours to match the site, and writes the JPG, the two WebP sizes and `og-image.jpg`.
To use a different photo, run `npm run grade-hero -- path/to/photo.jpg`. Tweak the crop and colour
settings at the top of `assets-src/grade-hero.mjs`, and `heroFocus` in `site.ts` to choose which part
stays in frame. If a photo needs a credit, fill in `photoCredit` in `site.ts` and it appears in the
footer.

---

## 4. How things work

- **Contact form.** Nothing is sent to a server. The visitor picks **Send via WhatsApp** or
  **Send via Email**, and their WhatsApp or email app opens with the message filled in. They
  press send there. The form checks for a name, a valid email or phone number, and a message
  first.
- **Call and WhatsApp.** The same number is used for both. Tapping the number calls it. The
  separate WhatsApp links open a chat.
- **Map and directions.** Clicking the address anywhere opens Google Maps directions. The Contact
  page shows an interactive Google Map and buttons for Google Maps, Waze and Apple Maps.
- **Search engines.** Every page has its own title, description and share image (`src/components/Seo.tsx`).
  The About page includes structured data (`LegalService`) for Google. `robots.txt` and `sitemap.xml`
  are generated at build time from `SITE.url` (see `vite.config.ts`).
- **Accessibility.** The site has a skip-to-content link, visible keyboard focus, labelled controls
  and screen-reader text on icon links, and it respects the "reduce motion" setting.

---

## 5. Project layout

```
src/
  data/          site.ts, practices.ts, content.ts — the content (start here)
  pages/         one file per page
  components/    shared pieces: TopBar, Header, Footer, PageHeader, PracticeCard, …
  styles.css     colours, fonts and shared styles
  App.tsx        list of pages (routes)
public/          images, icons and other files served as-is
assets-src/      original hero photo and the image scripts
.github/         GitHub Actions build check
```

---

## 6. Deploying

The site is hosted on **Vercel**, connected to this GitHub repo. **Every push to `main` deploys
automatically** within a minute or two.

- GitHub Actions (`.github/workflows/build.yml`) also builds every push. A red ✗ next to a commit
  on GitHub means the build failed. Run `npm run build` locally to see why.
- Any static host works: build with `npm run build` and upload `dist/`. `vercel.json` (Vercel)
  and `public/_redirects` (Netlify) send every path to `index.html`, so links like `/contact` work.

---

## 7. Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Local dev server at http://localhost:5173 |
| `npm run build` | Typecheck, then build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run typecheck` | TypeScript check only |
| `npm run grade-hero` | Regenerate the hero photos and share image |
| `npm run make-icons` | Regenerate the favicons from the logo |

---

## 8. To do

- [ ] Add the Instagram and Facebook profile URLs in `src/data/site.ts` → `social`.
- [ ] When the `icattorneys.co.za` domain points at this site, check that `SITE.url` in `site.ts`
      matches it. Share previews, Google data and the sitemap all use `SITE.url`.
- [ ] Replace the logo on the About page with a photo of the director when one is available
      (`src/pages/About.tsx`, marked with a comment).
