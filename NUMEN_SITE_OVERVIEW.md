# Numen Intelligence Website: Full Project Context

> **For Claude:** This document describes the whole `numen-int` codebase, so you can discuss, plan or write changes without seeing the repo. It was generated from the code at commit `6a522bc` (2026-05-12). Secrets from `.env` are deliberately left out. Only variable names are listed.

---

## 1. TL;DR

- **What it is:** a marketing and content website for **Numen Intelligence**, an early-stage, AI-powered geopolitical-risk analysis firm / think tank focused on **Central Asia** (Kazakhstan, Uzbekistan, Kyrgyzstan, Tajikistan, Turkmenistan).
- **Shape:** a long, scroll-based, single-page landing site that reads like an investor pitch deck (mission → value chain → partnerships → team → articles → budget → roadmap → conclusion). It sits on top of a full-screen animated canvas background. It also has individual **article pages** and a small **admin CMS** for publishing and deleting articles.
- **Frontend:** React 18, Vite 6, TypeScript (compiled by SWC, **not type-checked**), Tailwind CSS v4 (**precompiled, static CSS**), `motion` (Framer Motion), `lucide-react` icons, `react-markdown`, `react-router-dom` (**HashRouter**).
- **Backend:** Node ≥ 20, Express 4, PostgreSQL (`pg`), and JWT admin auth with `bcryptjs`.
- **Dynamic data:** only the **articles** come from the database. Everything else (copy, team, numbers, budget) is hardcoded in the frontend.
- **Languages:** English and Russian, through a homemade translation context. The EN/RU toggle is in the navbar.
- **Origin:** the frontend began as a **Figma Make** export (the package is still named "Cinematic Abstract Animation"). That export left behind several artifacts (see §13).

---

## 2. The business and the content

**Brand:** Numen Intelligence ("NUMEN INTELLIGENCE" in the navbar logo, which is two nested teal squares).

**Positioning:** "Advanced AI-Powered Geopolitical Risk Analysis for Central Asia." It serves investors, policymakers and enterprises working in Central Asian markets.

**Key claims shown on the site** (marketing copy, hardcoded):
- 89% prediction accuracy, 120+ risk parameters
- 250+ daily intelligence digests published, 24/7 real-time monitoring
- OSINT from 10,000+ regional sources, news monitoring in 8 languages, ML trained on 15 years of regional data
- "Partnerships" with Harvard (economic modeling), MIT (AI/ML), 2 Nobel laureates (advisory board) and regional universities
- A **$1,000,000 first-year budget** broken into 5 categories, and a 12-month implementation
- A 2025–2028 roadmap: platform → regional dominance → expansion to the Caucasus and Mongolia, Series B ($15–20M), IPO/acquisition

**Team** (from `src/components/TeamSection.tsx` and the translations):

| # | Name | Role | Expertise | Education | Email | LinkedIn |
|---|------|------|-----------|-----------|-------|----------|
| 1 | Talgat Kabdygali | CEO, Co-Founder | Political Analysis, Infrastructure Investment | Harvard College | kabdygali@numenint.com | /in/talgat-kabdygali-820895195/ |
| 2 | Aidynbek Mussa | CTO, Co-Founder | AI Applications, Data Science, ML | Columbia University | mussa@numenint.com | /in/aidynbekmussa/ |
| 3 | Sagit Bakirov | Co-Founder | Geopolitical Risk, Energy Security, Public Policy | Harvard Kennedy School | bakirov@numenint.com | /in/sagitbakirov/ |

**Social:** Instagram `@numen_intel` (icon link in the navbar).

---

## 3. Tech stack

| Layer | Tech | Notes |
|---|---|---|
| Build / dev server | Vite 6 + `@vitejs/plugin-react-swc` | Dev server on **:3000** (auto-opens the browser). Proxies `/api` → `http://localhost:4000`. Builds to `build/`. |
| UI | React 18.3 | Function components and hooks only |
| Routing | `react-router-dom` (version `*`) with **`HashRouter`** | URLs look like `/#/article/3`, `/#/admin` |
| Animation | `motion` (`motion/react`), CSS transitions with `IntersectionObserver`, and a custom `<canvas>` engine | |
| Icons | `lucide-react` 0.487 | |
| Markdown | `react-markdown` | Renders article bodies |
| Styling | Tailwind v4.1.3 **precompiled** into `src/index.css`, plus `src/styles/admin.css` and inline styles | **No Tailwind in the build pipeline** (see §10) |
| Backend | Express 4 (`^4.19`, 4.22 installed), `cors`, `dotenv` | Plain JavaScript ES modules (`"type": "module"`) |
| DB | PostgreSQL through `pg` Pool | Uses `DATABASE_URL` (prod, SSL) or `PG*` vars (dev) |
| Auth | `jsonwebtoken` + `bcryptjs` (12 rounds) | Single-role "admin" |
| Dev tooling | `concurrently` runs the client and server together | **No** tsconfig, linter, formatter or tests |

---

## 4. Repository layout

```
numen-int/
├── index.html                 # Vite entry HTML (title "Numen Intelligence", favicon)
├── vite.config.ts             # aliases (incl. figma:asset/* → src/assets), /api proxy, outDir=build
├── package.json               # scripts + deps (name: "Cinematic Abstract Animation")
├── .env                       # local secrets (gitignored) — see §5
├── README.md                  # minimal Figma Make boilerplate
├── public/favicon.png
├── build/                     # built output (gitignored BUT still tracked in git, stale)
├── node_modules/              # gitignored BUT still tracked in git (~15k files)
├── server/                    # ── Express API ──
│   ├── index.js               # app setup, CORS, routes, error handler, listen(PORT||4000)
│   ├── db.js                  # pg Pool + query() helper
│   ├── schema.sql             # admins + articles tables, indexes
│   ├── seed.js                # applies schema, seeds first admin + initial articles
│   ├── initial-articles.js    # 7 seed articles (full markdown bodies)
│   ├── middleware/auth.js     # requireAdmin (Bearer JWT)
│   └── routes/
│       ├── auth.js            # POST /api/auth/login
│       └── articles.js        # GET list, GET one, POST create, DELETE
└── src/                       # ── React app ──
    ├── main.tsx               # createRoot, imports index.css + styles/admin.css
    ├── App.tsx                # providers, HashRouter, routes, AnimatedBackground, HomePage
    ├── index.css              # PRECOMPILED Tailwind v4 output + custom CSS (~2.4k lines)
    ├── styles/admin.css       # hand-written CSS for admin pages (admin-* classes)
    ├── styles/globals.css     # shadcn theme tokens — NOT imported anywhere (unused)
    ├── lib/api.ts             # fetch wrapper: login, fetchArticles, fetchArticle, create, delete, token helpers
    ├── contexts/
    │   ├── LanguageContext.tsx  # EN/RU translations object + t() function (~775 lines)
    │   └── ArticlesContext.tsx  # loads all articles once; exposes {articles, loading, error, reload}
    ├── data/articles.ts       # Article TS interface + hardcoded `categories` list
    ├── assets/*.png           # 4 Figma-exported images (3 team headshots + 1 unused)
    ├── components/
    │   ├── AnimationEngine.ts            # canvas animation class (~660 lines)
    │   ├── Navbar.tsx
    │   ├── HeroSection.tsx
    │   ├── MissionSection.tsx
    │   ├── ValueChainSection.tsx
    │   ├── CompetitiveAdvantageSection.tsx
    │   ├── TeamSection.tsx
    │   ├── CentralAsianAnalysisSection.tsx   # article listing + category filter
    │   ├── InvestmentSection.tsx
    │   ├── VisionSection.tsx
    │   ├── ConclusionSection.tsx             # also contains the site footer
    │   ├── ArticlePage.tsx
    │   ├── admin/AdminLogin.tsx
    │   ├── admin/AdminDashboard.tsx
    │   ├── figma/ImageWithFallback.tsx       # unused Figma helper
    │   └── ui/*                               # ~45 shadcn/ui components — ALL UNUSED
    ├── guidelines/Guidelines.md  # empty
    └── Attributions.md           # shadcn/ui (MIT) + Unsplash credits
```

---

## 5. Running it

### Prerequisites
Node ≥ 20 and a reachable PostgreSQL database.

### Environment variables

`.env` in the project root is read by the server through `dotenv`:

| Var | Used by | Purpose |
|---|---|---|
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | `server/db.js` | Local Postgres connection, used when `DATABASE_URL` is absent |
| `DATABASE_URL` | `server/db.js` | Single connection string for managed Postgres (Neon, Supabase, Render…). SSL is on with `rejectUnauthorized: false` |
| `PORT` | `server/index.js` | API port, default `4000` |
| `JWT_SECRET` | auth | **Required.** Signs and verifies admin tokens |
| `JWT_EXPIRES_IN` | auth | Token lifetime, default `8h` |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | `server/seed.js` | Creates the first admin, **only if the admins table is empty** |
| `CORS_ORIGINS` | `server/index.js` | Comma-separated allowed origins in prod. **If unset, every origin is allowed** |
| `VITE_API_BASE_URL` | `src/lib/api.ts` (frontend, read at build time) | Absolute API base for prod, e.g. `https://<api-host>/api`. Defaults to `/api` (the Vite proxy) |

### Commands

```bash
npm i
npm run db:seed     # applies schema.sql, creates admin from env, inserts 7 seed articles (idempotent-ish: skips if tables non-empty)
npm run dev         # concurrently: API (node --watch server/index.js on :4000) + Vite client (:3000)
npm run build       # vite build → build/
npm start           # runs ONLY the API server (it does not serve the built frontend)
```

---

## 6. Architecture

### 6.1 Frontend tree

```
main.tsx
└── App
    └── LanguageProvider            (language: 'en'|'ru', t(key))
        └── ArticlesProvider        (fetches GET /api/articles once on app load)
            └── HashRouter
                ├── AnimatedBackground   fixed, z-0, full-screen <canvas> + parallax
                └── div.relative.z-10
                    ├── Navbar           fixed, z-50
                    └── Routes
                        ├── "/"                 → HomePage (9 sections, see §7)
                        ├── "/article/:id"      → ArticlePage
                        ├── "/admin"            → AdminLogin
                        ├── "/admin/login"      → AdminLogin
                        └── "/admin/dashboard"  → AdminDashboard
```

- **HashRouter** means the site works on any static host with no rewrite rules. Deep links look like `https://<host>/#/article/5`.
- **Navbar navigation** scrolls smoothly to section ids (`mission`, `value-chain`, `advantage`, `team`, `analysis`, `investment`, `vision`). On a non-home route it first calls `navigate('/')`, then scrolls after a 100 ms `setTimeout`.
- The navbar gets a blurred dark background (`bg-[#0a1628]/80 backdrop-blur-xl`) once `scrollY > 50`.

### 6.2 Animated background (`AnimationEngine.ts`)

`AnimationEngine` is a class that draws on a 2D canvas the size of the window. It runs a **15-second loop** of overlapping stages, timed by `Date.now()` and driven by `requestAnimationFrame`:

| Time | Stage |
|---|---|
| 0–2.5 s | flowing sine **waves** |
| 2–7 s | drifting **particles** (150 of them) |
| 4.5–7.5 s | particle **network** (connecting lines) |
| 7–10 s | floating translucent **panels** (8) |
| 9.5–12 s | perspective **corridor** with particle streams |
| 11.5–15 s | rotating wireframe **sphere** with light beams and pulse rings |

- Palette: deep blue `#0d2847`, blue `#1e4d7b`, teal `#2dd4bf`, silver `#94a3b8`, white `#f1f5f9`, gradient `#0a1628 → #1e3a5f`.
- In `App.tsx` the canvas is shifted with `translateY(scrollY * 0.3)` as a parallax effect.
- `updateScrollProgress()` exists on the class but is never called. It also assigns fields that are never declared, which works only because nothing type-checks the code.

### 6.3 Backend (Express)

`server/index.js` sets up CORS, `express.json({ limit: '2mb' })`, the routes, a catch-all 500 error handler, and `listen(PORT || 4000)`.

| Method | Path | Auth | Behavior |
|---|---|---|---|
| GET | `/api/health` | – | `{ ok: true }` |
| POST | `/api/auth/login` | – | Body `{username, password}`. Runs bcrypt compare (against a dummy hash if the user is missing, to blunt username enumeration). Returns `{ token, admin: {id, username} }`, or 400/401 |
| GET | `/api/articles` | – | All articles, `ORDER BY date DESC, id DESC` |
| GET | `/api/articles/:id` | – | One article, or 400 (bad id) / 404 |
| POST | `/api/articles` | Bearer JWT | Validates every field (see §8). 201 with the created article, or 400 `{error, fields: [...]}` |
| DELETE | `/api/articles/:id` | Bearer JWT | 204, or 404 |

There is **no update/edit endpoint**. An article can only be created or deleted.

`requireAdmin` reads `Authorization: Bearer <token>`, verifies it with `JWT_SECRET`, and sets `req.admin = {id, username}`. On failure it returns 401 with `"Missing token"` or `"Invalid or expired token"`.

The DB layer maps snake_case to camelCase (`read_time → readTime`). Dates are returned as `YYYY-MM-DD` strings.

### 6.4 Database schema (`server/schema.sql`)

```sql
admins(
  id SERIAL PK, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
)

articles(
  id SERIAL PK,
  type TEXT NOT NULL,          -- "Article" | "Daily Digest" (not enforced in DB)
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  date DATE NOT NULL,
  read_time TEXT NOT NULL,     -- free text like "5 min read"
  category TEXT NOT NULL,      -- one of the frontend categories (not enforced in DB)
  priority TEXT NOT NULL,      -- "high" | "medium" | "low" (enforced in API only)
  author TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  content TEXT NOT NULL,       -- Markdown
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by INTEGER REFERENCES admins(id) ON DELETE SET NULL
)
-- indexes: articles(date DESC), articles(category)
```

There are no migrations. Schema changes mean editing `schema.sql` (which uses `CREATE TABLE IF NOT EXISTS`, so it **won't alter existing tables**) and applying them by hand.

### 6.5 Auth flow (frontend)

1. `/#/admin` shows the login form. `login()` POSTs to `/api/auth/login`.
2. The JWT is saved in **`localStorage['numen.adminToken']`**, then the app navigates to `/#/admin/dashboard`.
3. The dashboard only checks that a token **exists** (`getToken()`), and redirects to login otherwise. The server is what actually enforces validity.
4. If a create/delete error message matches `/token|auth/i`, the token is cleared and the user is sent back to login.
5. "Sign out" clears the token.

---

## 7. Homepage, section by section (in render order)

All sections are full-height (`min-h-screen`) and centered. Most fade or slide in once on scroll. Sections 2–5 and 7–9 use an `IntersectionObserver` (threshold 0.2) with CSS transitions. Team and Analysis use `motion` `whileInView`.

| # | Component | Anchor id | Content | Text source |
|---|---|---|---|---|
| 1 | `HeroSection` | – | Badge "NEXT-GENERATION INTELLIGENCE", H1 "Numen Intelligence", subtitle, description, CTA button "Explore Intelligence Platform" (**no action**), "SCROLL TO EXPLORE" divider | translations `hero.*` |
| 2 | `MissionSection` | `mission` | "Transforming Uncertainty into Strategic Advantage": two glass cards, Mission and Vision | `mission.*` |
| 3 | `ValueChainSection` | `value-chain` | "Three-Pillar Intelligence Architecture": 3 cards, 01 Intelligence Collection, **02 AI Processing Engine (highlighted, pulsing dot)**, 03 Strategic Delivery, each with 6 bullet items | `valueChain.*` |
| 4 | `CompetitiveAdvantageSection` | `advantage` | "Elite Academic & Professional Partnerships": 4 cards (Harvard, MIT, Regional Universities, Nobel Laureates), each with 3 metric chips, plus a bottom callout | names/roles from `advantage.partnerships.institutions`. **Metric chips are hardcoded English** |
| 5 | `TeamSection` | `team` | "Expert Leadership & Advisory Board": 3 member cards (photo, role, expertise, education, LinkedIn and email icons), plus an Advisory Board box with institution pills | `team.*`. Photos, LinkedIn URLs and emails are **parallel arrays in the component**, matched by index |
| 6 | `CentralAsianAnalysisSection` | `analysis` | "Central Asian Analysis & Daily Digests": category filter pills, a 2-column grid of article cards (type badge colored by priority, category, title, excerpt, date, read time, "Read More" → `/article/:id`), and 3 stat tiles (250+, 89%, 24/7) | Articles from the **API**. Labels from `analysis.*`. **Category names and stat values hardcoded** |
| 7 | `InvestmentSection` | `investment` | "Seed Round Investment Proposal": big **$1,000,000**, 5 budget rows with animated progress bars: Human Capital $450k (45%), Technology Infrastructure $250k (25%), Operations & Facilities $150k (15%), Research & Fieldwork $100k (10%), Partnerships & Engagement $50k (5%), plus a "12-Month Implementation" note | Badge/title/description from `investment.*`. **All budget data hardcoded English** |
| 8 | `VisionSection` | `vision` | "Building the Future of Geopolitical Intelligence": 3 milestone cards (2025-2026 Platform Excellence, 2026-2027 Regional Dominance, 2027-2028 Global Expansion), then a "Long-term Strategic Goals" strip showing Year 1–4 (Foundation & Launch, Network Building, Scale & Expansion, Regional Leadership) | Milestones from `vision.milestones`. **Year 1–4 strip hardcoded English** |
| 9 | `ConclusionSection` | – | "Central Asia at a Historic Inflection Point": text, "Contact Us" button (**no action**), 3 stat tiles (89%, 120+, $1M), and the **footer**: logo + "CENTRAL ASIA ANALYTICS / Intelligence for Regional Stability", links Contact/Research/Partnership (`href="#"`), "© 2025 Central Asia Analytical Think Tank…" | `conclusion.*` for the main text. **Stats and footer hardcoded English** |

### Article page (`/#/article/:id`)
- Fetches `GET /api/articles/:id` on mount and scrolls to the top. On any error it **silently redirects home**.
- Layout: back button, glass card with the type badge (priority color), category, `#tags`, H1 title, meta row (author, long date, read time, a "Share" button that **does nothing**), the Markdown body rendered with `react-markdown` (custom styled h1–h4, p, ul/ol/li, strong, em in teal, hr, blockquote), a footer with tags and "Read More Articles", and a "More from Numen Intelligence" box whose button goes home and scrolls to `#analysis`.

### Admin pages
- **`AdminLogin`**: centered glass card with a lock badge, username/password fields (with a show/hide password toggle) and error alert. Styled mostly with `admin-*` classes from `admin.css`.
- **`AdminDashboard`**: header with article count and "Sign out", then a **"New Article" form**: Title, Excerpt, Type (`Article` / `Daily Digest`), Category, Priority (`high`/`medium`/`low`), Date (defaults to today), Read time (defaults to "5 min read"), Author, Tags (comma-separated), Content (Markdown textarea). On success it shows `Published "<title>"`, resets the form and reloads the list. Below that is an **"Existing articles"** list (`#id · category · date · author`) with a trash button and inline "Delete this article? Yes, delete / ✕" confirmation.
- The admin UI is **English only** and not linked from anywhere on the public site. You reach it by going to `/#/admin`.

---

## 8. Articles (the only dynamic content)

### Data model (`src/data/articles.ts`)
```ts
interface Article {
  id: number; type: string; title: string; excerpt: string;
  date: string;      // "YYYY-MM-DD"
  readTime: string;  // e.g. "8 min read"
  category: string; priority: string; content: string; // Markdown
  author: string; tags: string[];
}
export const categories = ["All","Economics","Trade","Energy","Geopolitics","Environment","Technology"];
```

- **Server-side validation on create:** every string field must be non-empty. `date` must match `YYYY-MM-DD`. `priority` must be `high|medium|low`. `tags` must be `string[]`. `type` and `category` are **not** checked against a list.
- **Priority → badge color** (listing and article page): high = red, medium = yellow, low = blue, other = white/grey. The badge shows the article **type** text in the priority's color.
- **Category filter** on the homepage matches `article.category === selectedCategory` exactly, using the hardcoded `categories` list. The admin form's Category dropdown uses the same list minus "All".
- Articles are loaded **once** when the app starts (`ArticlesProvider`). The admin dashboard calls `reload()` after a create or delete.
- Articles are **not translated**. They display in whatever language they were written in (currently all English).

### Seed articles (`server/initial-articles.js`, all by Talgat Kabdygali)

| # | Date | Type | Category | Priority | Title | Read time |
|---|---|---|---|---|---|---|
| 1 | 2024-09-30 | Daily Digest | Geopolitics | high | The Ferghana Valley: Navigating Complex Challenges in Central Asia | 4 min |
| 2 | 2024-09-17 | Article | Geopolitics | medium | The Role of the USA in Water Resource Management in Central Asia | 3 min |
| 3 | 2024-10-08 | Article | Geopolitics | high | Pan-regions and the New World Order: Central Asian Renaissance | 12 min |
| 4 | 2024-10-08 | Article | Geopolitics | high | 7th Consultative Meeting of Central Asian Heads of State Held in Tashkent: A New Stage of Regional Integration and Key Agreements Announced | 12 min |
| 5 | 2025-12-03 | Article | Geopolitics | high | Central Asian States Approve Azerbaijan's New Status in Regional Cooperation | 10 min |
| 6 | 2025-10-20 | Article | Geopolitics | high | C5+1 and U.S. Strategy in Central Asia: Why Congress Wants a Leaders' Summit in 2025 | 14 min |
| 7 | 2025-09-01 | Article | Technology | medium | Kazakhstan's Course Toward Democratic Renewal in the Age of AI | 8 min |

The seed script inserts these only when the `articles` table is empty. After seeding, **Postgres is the source of truth**. Articles added later through the admin UI live only in the DB.

---

## 9. Internationalization (EN / RU)

- `LanguageContext.tsx` holds one big `translations = { en: {...}, ru: {...} }` object. Both languages share the same top-level keys: `nav, hero, mission, valueChain, advantage, team, analysis, investment, vision, conclusion, article`.
- `t('a.b.c')` walks the object by dot-path and returns the value. Values can be **strings, arrays or arrays of objects**, so components cast them, e.g. `t('team.members') as unknown as Array<{...}>`. A missing key returns the key string itself.
- The navbar button toggles between `en` and `ru`. The choice is **not persisted**: it resets to English on every reload, and `<html lang>` stays `en`.
- **Hardcoded (untranslated) text:** investment budget data, Vision's Year 1–4 strip, Conclusion stats and footer, partnership metric chips, category filter labels, stat numbers, "Loading articles…", everything on the article page outside `t()` keys, and the whole admin UI.
- **Translation keys that exist but are never rendered:** `mission.values`, `advantage.title`, `advantage.aiModule`, `advantage.track`, `analysis.categories`, `analysis.subscribe`, `investment.allocation` (describes a **$2M** seed round), `investment.revenue` (subscription tiers $2k / $7.5k / $25k per month, revenue projections), `investment.investor`, `vision.longTerm.items`, `conclusion.why`, `conclusion.gap`, `conclusion.call.title/description/contactDescription`, `nav.home`. This is a ready-made pool of content if you want to add sections.

---

## 10. Styling system

### Visual language
- **Dark navy** page background `#0a1628`. Panels are `#0d2847` at 20–40% opacity or `bg-white/5`.
- **Teal accent** `teal-400` (`#2dd4bf`), used for borders (`border-teal-400/20` to `/60`), text, small dots and pills.
- **Glassmorphism:** `backdrop-blur-md/lg/xl`, translucent fills, thin `border-white/10` or teal borders, `rounded-lg`, `shadow-2xl`.
- **Section header pattern:** a pill badge (uppercase, `tracking-widest`, teal text, teal border, `rounded-full`), then a large white H2, then a `text-white/60` description.
- Text in white at varying opacities (`/90` headings, `/70` body, `/50`–`/40` meta).
- Custom 8 px scrollbar, `scroll-behavior: smooth`, and a `.article-content` typography block at the end of `index.css`.

### ⚠️ Critical gotcha: Tailwind is precompiled
`src/index.css` is the **static output** of Tailwind v4.1.3 from the original Figma Make export. There is **no Tailwind package, PostCSS config or Tailwind plugin** in the build. So:

- **A Tailwind class only works if it already appears in `index.css`.** Writing a new utility in JSX (say `text-xs`, `divide-y`, `bg-neutral-900`, `font-mono`, `resize-y`, `disabled:opacity-50`, `focus:border-teal-400/50`, `placeholder:text-white/30`) silently does **nothing**. Those exact classes are used in `AdminDashboard.tsx` and currently have no effect.
- This is why the admin pages use the hand-written `src/styles/admin.css` (`.admin-input`, `.admin-btn-primary`, `.admin-alert-error`, `.admin-label`, `.admin-badge`, `.admin-back-link`, etc.) and many inline `style={{...}}` props.
- **To style something new**, either (a) reuse classes already present in `index.css`, (b) add plain CSS (e.g. in `admin.css` or a new stylesheet imported in `main.tsx`), (c) use inline styles, or (d) properly install `tailwindcss` + `@tailwindcss/vite` so classes are generated. Option (d) means replacing the precompiled file and checking that nothing regresses.
- `index.css` also gives headings default sizes when they have no `text-*` class. That is why many `<h2>`/`<h3>` elements have no explicit size.

---

## 11. Deployment

Code comments suggest this setup, but it is **not confirmed** which one is live:
- **Frontend:** static hosting of `build/`. Comments mention Cloudflare Pages (`numen-int.pages.dev`) and the domain `numenintelligence.com`. HashRouter means no SPA rewrites are needed. You must set **`VITE_API_BASE_URL` at build time** so the browser calls the deployed API.
- **API:** a Node host (comments mention Render, e.g. `numen-api.onrender.com`) running `npm start`.
- **DB:** managed Postgres through `DATABASE_URL` (Neon / Supabase / Render). Run `npm run db:seed` once against it.
- Set **`CORS_ORIGINS`** in prod to the frontend origin(s). Otherwise CORS allows everything.
- The team emails use the domain `numenint.com`.

---

## 12. Known issues, bugs and quirks

**Bugs**
1. **The API crashes on any DB error.** Route handlers are `async` with no `try/catch`, and Express 4 doesn't forward rejected promises to the error middleware. With Node ≥ 15's default `unhandledRejection` behavior, a failed query (DB down, bad SQL, missing `JWT_SECRET` during `jwt.sign`) takes down the whole process. Fix: wrap handlers (`asyncHandler`), add try/catch, or upgrade to Express 5.
2. **Rules of Hooks violation in `AdminDashboard.tsx`.** `if (!getToken()) return <Navigate/>` runs *before* the `useState` calls. It works today only because the token rarely changes while the component is mounted. The fix is to move the check below the hooks or into a wrapper/guard component.
3. **Read time renders twice:** `ArticlePage` shows `{article.readTime} {t('article.readTime')}`, so the result is "4 min read read" (RU: "4 min read чтение").
4. **Dates can be off by one day:** `new Date("2024-09-30")` parses as UTC midnight, so `toLocaleDateString` shows Sep 29 for visitors west of UTC (e.g. the Americas). Fix by parsing as local time or formatting with `timeZone: 'UTC'`.
5. **Admin dashboard styling is partly broken** because it uses Tailwind classes missing from the precompiled CSS (§10).
6. **No mobile navigation:** the nav links, Instagram icon and language toggle are all inside `hidden md:flex`. Small screens get only the logo, with no menu and no way to switch language.

**Dead or placeholder UI**
- Hero CTA "Explore Intelligence Platform", Conclusion "Contact Us" and the article "Share" button have no handlers. Footer links are `href="#"`. A `{/* Subscribe CTA */}` placeholder sits empty in the analysis section.
- `/admin` doesn't redirect an already-logged-in admin to the dashboard.
- If an article fails to load, the user is silently redirected home with no message.

**Content inconsistencies**
- **Brand mismatch:** the navbar says "NUMEN INTELLIGENCE", but the footer says "CENTRAL ASIA ANALYTICS" and "© 2025 Central Asia Analytical Think Tank".
- **Funding mismatch:** the page shows a **$1M** budget and "$1M First-Year Investment", while the unused translation `investment.allocation` describes a **$2M** seed round. The section title says "Seed Round Investment Proposal", but the table reads like an operating budget.
- Vision has **3** milestone cards but a **4-year** strip. Each milestone card's description is just its bullet items joined together, and its "metrics" repeat the first 3 of those same items.
- The Competitive Advantage heading uses `advantage.partnerships.title`, not `advantage.title`. The card order is Harvard, MIT, Regional Universities, Nobel (indexes 0, 1, 3, 2).
- Copyright year is hardcoded to 2025.

**Security / ops notes**
- No rate limiting or lockout on `/api/auth/login`.
- The JWT lives in `localStorage` (readable by any XSS). `react-markdown` doesn't render raw HTML by default, which limits XSS through article content.
- Changing `ADMIN_PASSWORD` in `.env` later does **not** update the existing admin. The seed only runs when the table is empty. There is no "change password" or "add admin" feature.
- There's no edit-article feature. To fix a typo you delete and re-create the article (which changes its id and URL) or edit it in SQL.

---

## 13. Leftovers and tech debt

- **`node_modules/` and `build/` are committed to git** even though `.gitignore` lists them (they were tracked before the ignore rule was added). `git rm -r --cached node_modules build` followed by a commit would clean that up.
- **No type-checking:** there is no `tsconfig.json` and no `typescript` dependency. SWC strips types, so type errors never fail the build.
- **Unused Figma Make artifacts:** `src/components/ui/*` (~45 shadcn components, imported nowhere), `src/styles/globals.css` (never imported), `ImageWithFallback.tsx`, `src/guidelines/Guidelines.md` (empty), the unused image `e3aed010…png` (imported as `advisorImage` and never used), and many unused dependencies (most `@radix-ui/*`, `recharts`, `cmdk`, `vaul`, `embla-carousel-react`, `react-day-picker`, `input-otp`, `react-hook-form`, `next-themes`, `sonner`, …).
- **Odd Vite aliases:** versioned import aliases (`'lucide-react@0.487.0': 'lucide-react'`, etc.) and `figma:asset/<hash>.png` aliases mapping to `src/assets/`. The team photos are imported through these `figma:asset/...` paths.
- Several deps are pinned to `"*"` (`clsx`, `motion`, `react-markdown`, `react-router-dom`, `tailwind-merge`).
- The package name is still "Cinematic Abstract Animation" and the README is Figma boilerplate.
- `.claude/settings.local.json` exists, holding local Claude Code settings.

---

## 14. How to make common changes

| Task | Where |
|---|---|
| Change any marketing copy | `src/contexts/LanguageContext.tsx`. Update **both** the `en` and `ru` objects. For hardcoded text, edit the component itself (see §9) |
| Add or remove a team member | `team.members` in both languages **and** the parallel arrays `teamMemberImages`, `teamMemberLinkedIn`, `teamMemberEmail` in `TeamSection.tsx` (same order). Add the photo to `src/assets/` and import it |
| Add a homepage section | Create `src/components/XSection.tsx` following the existing pattern (IntersectionObserver or `motion` reveal, pill badge, H2, glass cards), add it to `HomePage` in `App.tsx`, give it an `id`, and add a nav button + `nav.*` translation in `Navbar.tsx` |
| Add an article category | `categories` in `src/data/articles.ts`. It feeds both the filter and the admin dropdown. Optionally add `analysis.categories.*` translations and actually use them |
| Add an article field | `schema.sql` (plus a manual `ALTER TABLE` on existing DBs), `routes/articles.js` (SELECTs, `rowToArticle`, validation, INSERT), the `Article` interface, `AdminDashboard` form, and the display components |
| Add article editing | New `PUT /api/articles/:id` with `requireAdmin`, `updateArticle()` in `lib/api.ts`, and an edit mode in `AdminDashboard` |
| Style new UI | Reuse classes already in `index.css`, or write plain CSS / inline styles (§10) |
| Change the background animation | `src/components/AnimationEngine.ts` (stage timings live in `render()`) |
| Change API base / deploy | `VITE_API_BASE_URL` (frontend build), `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` (server) |

**Conventions in the code:** function components with named exports (`export function XSection()`), Tailwind-style class strings with conditional template literals for reveal animations, `lucide-react` icons at `strokeWidth={1.5}`, teal and glass styling, plain fetch through `src/lib/api.ts`, and server code in plain JS ESM with parameterized SQL (`$1, $2…`).

---

## 15. Git history

| Commit | Date | Summary |
|---|---|---|
| `0613bcc` | 2025-12-11 | "qwe": initial import of the Figma Make project (static site, articles hardcoded in `src/data/articles.ts`, `node_modules` and `build` committed) |
| `64f00df` | 2026-05-12 | Added the Express + Postgres backend, JWT admin auth, admin login/dashboard (create/delete articles), `ArticlesContext`, `lib/api.ts`, `admin.css`. Moved the articles from the frontend into `server/initial-articles.js` |
| `6a522bc` | 2026-05-12 | Added team emails and LinkedIn links, plus the Instagram link in the navbar |
