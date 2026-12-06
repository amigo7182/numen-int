# Numen Analytics homepage redesign: implementation handoff

This file is for Claude Code (and anyone else) implementing the approved homepage design in the `numen-int` repo. Read it fully before planning. Work in the phases in section 7, one phase per session or commit, and stop for review after each.

## 1. What is in this bundle

| Path | What it is | How to use it |
|---|---|---|
| `design/reference/Main.dc.html` | The approved design, exactly as signed off | The visual source of truth. Copy its values; don't round or "improve" them |
| `src/components/globe/` | The hero globe as production React + TypeScript | Use as-is. Tested: auto-scan, drag, click, reduced motion, cleanup |
| `src/styles/tokens.css` | Colours, type scale and layout tokens as CSS variables | Import once in `src/main.tsx` |
| `src/assets/brand/` | The logo mark cut out of the brand file, transparent PNG | `numen-ring-maroon.png` for the header, `numen-mark-white.png` for the footer |
| `design/globe-data/` | The scripts that generated the globe's land mask | Only needed if someone wants to edit coastlines |

## 2. Reading the reference file

`Main.dc.html` is a design-canvas component, not a plain web page. Its markup and CSS are standard; a few pieces are template syntax:

- `<helmet><style>…</style></helmet>` is the page-level stylesheet. The responsive rules (hero grid, service rows, mobile menu breakpoint, form fields, filter pills) live here.
- Inline `style="…"` attributes hold the exact sizes, colours and spacing for each element. Treat them as the spec.
- `{{ name }}` is a value from the logic class at the bottom of the file. In React it becomes state, props or data.
- `<sc-for list="{{ items }}" as="item">` is a loop (`items.map`), and `<sc-if value="{{ cond }}">` is a conditional.
- `ref="{{ … }}"` and `onClick="{{ … }}"` are React refs and handlers.
- The `<script type="text/x-dc">` block is the prototype's logic: article data, filter logic, form validation and the original globe code. The globe is already ported to `src/components/globe/`, so don't port it again.

## 3. Brand

- Name: **Numen Analytics**, "The Strategic Analytics Company for Eurasia" (from the roll-up banner).
- Colour: maroon `#6B0F1C` on white is the identity. Everything is monochrome maroon; there is no second accent colour. Tokens and contrast ratios are in `src/styles/tokens.css`.
- Type: **Cormorant Garamond** (500, 600, 700, italic 500 and 600) for headings and body copy; **Inter** (400, 500, 600) for interface text: nav, buttons, labels, meta, forms. Load both from Google Fonts in `index.html` with `preconnect`, or self-host via `@fontsource`.
- Tracked capitals appear only where the banner uses them: the wordmark (`0.38em`), the hero's four compass labels, and the three service labels (`0.24em`). Don't add tracked-caps labels anywhere else.
- Buttons: maroon fill, white Inter 600, 2px radius, hover to oxblood. Filter pills are the only rounded shape (999px).
- Motion: the globe is the only autonomous motion on the page. Don't add fade-in-on-scroll effects to sections.

## 4. Page structure (top to bottom)

Use these section ids; the nav and footer link to them.

1. **Header**: compact mark plus `NUMEN ANALYTICS` wordmark; links Platform, Forecasting, Advisory, Analysis, Team; an EN / RU switch; a "Request a briefing" button. Below 1120px the links and button collapse into a "Menu" button that toggles a stacked panel (`aria-expanded`, `aria-controls`). It is not sticky.
2. **Hero**: a three-column grid. On the left, right-aligned, the `h1` "The Strategic / Analytics / Company" with a visually hidden " for Eurasia" for screen readers, and below it the italic line "We don't just explain what happened." In the centre, `GlobeInstrument`. On the right, the italic "for Eurasia" (marked `aria-hidden`, since the `h1` already says it), the italic line "We identify what happens next.", the primary button "Request a briefing" and the text link "Read the analysis". Under the grid sits the readout: "IN FOCUS", the city and country, and coordinates in tabular figures. Below that is a row of nine capital buttons (`aria-pressed`) that control the globe. At 900px and below the grid becomes one column in this order: `h1`, "for Eurasia", both italic lines, the buttons, the globe, the readout. The reference does this with `display: contents` and `order`. The hero section needs `overflow: hidden` for the compass lines.
3. **`#what-we-do`**: a maroon band whose top edge rises left to right (`clip-path: polygon(0 var(--nm-diagonal), 100% 0, 100% 100%, 0 100%)`, top padding increased to match). It holds the H2 "From signal to decision" with a short paragraph, then an ordered list of three rows. Each row has an italic numeral, a large serif name, a tracked label and a description. The rows have ids `#platform`, `#forecasting` and `#advisory`. At 860px and below each row collapses to two columns.
4. **`#analysis`**: the H2 "Latest analysis" with a one-line intro, and filter pills (All plus every category that has at least one article, each with a count, `aria-pressed`). A two-column grid follows: a featured article (the newest) and a list of the rest. Each list row shows date, title, type, category and read time.
5. **`#team`**: on the mist background, the H2 "The team" with an intro and three founders. Each founder has a ring monogram, name, role, expertise in italic, education, email and LinkedIn link.
6. **`#briefing`**: the H2 "Request a briefing", an intro and a direct email link on the left; the form on the right. Fields: Name (required), Organization, Work email (required, validated), Region of interest (select), and "What are you deciding?". The button reads "Request a briefing". The success state reads "Request sent", then "Thank you, {first name}. We will reply to {email}.", with a "Send another request" button.
7. **Footer**: oxblood background, the white mark, the wordmark, the tagline, three link columns, and the copyright line.

All copy is in the reference file. Use it verbatim.

## 5. Behaviour

- **Globe**: hero state is a single `focusIndex` into `SCAN_CITIES`, passed to `GlobeInstrument`. Its `onFocusChange` fires when the globe moves on its own, and the capital buttons set `focusIndex`. The readout shows `SCAN_CITIES[focusIndex]` with `formatCoord`. Auto-scan holds each capital about 2.7 seconds. Dragging or clicking pauses it for 7 to 9 seconds. Under `prefers-reduced-motion` the globe is still and only moves when the user acts. It pauses off-screen and in hidden tabs. Don't announce focus changes with `aria-live`, because they happen every few seconds.
- **Analysis data**: use the existing `ArticlesContext` (`GET /api/articles`), sorted newest first. Format dates by splitting the `YYYY-MM-DD` string, not with `new Date(...)`, which fixes the existing off-by-one-day bug for visitors west of UTC. Link titles to `#/article/:id`. Show read time as stored (`"4 min read"`); don't append another "read". Handle loading and error states quietly: a short line of text, never a blank section.
- **Briefing form**: validation messages exactly as in the reference. Move focus to the first invalid field. Until the backend exists (phase 6) it can only show the success state; keep the submit function in one place so it is easy to wire up.
- **Accessibility**: real `<button>` and `<a>` elements, labels on every input, a visible focus ring (2px maroon, white on dark sections), 44px minimum touch targets, and contrast at or above 4.5:1. All of these are already true in the reference values.

## 6. Integration notes for this repo

- **Styling**: don't write new Tailwind classes. `src/index.css` is precompiled, so new utilities silently do nothing (see the project notes). Use CSS Modules (`Component.module.css`, built into Vite) plus `src/styles/tokens.css`. Once the old homepage components are gone, replace the dark base styles in `index.css` with a light base: white background, ink text, the serif as body font. Keep `src/styles/admin.css` working for the admin pages.
- **Remove** when the new homepage replaces them: `AnimatedBackground` and `AnimationEngine.ts`, and `HeroSection`, `MissionSection`, `ValueChainSection`, `CompetitiveAdvantageSection`, `TeamSection`, `CentralAsianAnalysisSection`, `InvestmentSection`, `VisionSection`, `ConclusionSection`. Remove their translation keys too. The redesign deliberately drops the partnership claims, accuracy figures, budget and roadmap content.
- **Keep**: `HashRouter` and the routes, `ArticlePage` (it gets its own redesign next), the admin pages, `lib/api.ts`, `ArticlesContext`.
- **Copy and i18n**: every visible string goes through `LanguageContext`'s `t()` with matching `en` and `ru` entries under new keys (for example `home.hero.*`, `home.services.*`). Draft the Russian and mark it for review by a fluent speaker. Pass translated compass labels to `GlobeInstrument` via `labels`. Persist the language choice in `localStorage` and update `<html lang>`.
- **Team photos**: the repo already has founder headshots in `src/assets`. Either show them inside the ring frame (circle-cropped, same size as the monogram) or keep the monograms. Ask before choosing.
- **Logo files**: put `src/assets/brand/*.png` alongside the existing assets and import them normally (not through the `figma:asset` aliases).
- **Small fixes to bundle in**: the footer year should be computed, not hardcoded. Don't fix unrelated bugs from the project notes in the same commits; list them instead.

## 7. Phases

Plan each phase in plan mode first, then implement. Run `npm run dev` and check the result at 1440px, 1024px, 768px and 390px before calling a phase done.

1. **Foundation**: add fonts, import `tokens.css`, set up the light base styles, create the new `HomePage` shell with section ids, and remove the animated background. *Done when* the app runs with the new fonts and colours, admin and article routes still work, and the old sections are no longer rendered on `/`.
2. **Header and hero**: header with the responsive menu, the hero grid, `GlobeInstrument` with readout and capital buttons. *Done when* it matches the reference at all four widths, the globe scans, drags and responds to the buttons, and there's no horizontal scroll at 390px.
3. **What we do and Analysis**: the maroon diagonal band and the article index wired to the API with filters. *Done when* both match the reference, filters work, and dates are correct in a UTC-negative time zone.
4. **Team, Briefing and Footer**: *Done when* they match the reference and the form validation and success state behave as described.
5. **Language and cleanup**: move all copy into `t()` with EN and RU, add the persisted language switch, delete the old components and dead translation keys, and remove dependencies nothing imports any more. *Done when* switching language changes every visible string and the build passes.
6. **Briefing backend** (separate, needs a decision on where requests go): add `POST /api/briefings` with server-side validation and basic rate limiting, a `briefing_requests` table in `schema.sql` with a manual migration note, a list of requests in the admin dashboard, and optional email notification. *Done when* a submitted request is stored and visible to an admin, and invalid input returns a 400 with field errors.
7. **QA**: keyboard-only pass, reduced-motion pass, Lighthouse accessibility and performance check, then a final review of the diff.

## 8. Open questions to raise, not guess

- Team photos or monograms?
- Who reviews the Russian copy?
- Where should briefing requests go: database only, email, or both?
- Is "Numen Analytics" the legal and footer name, or should the footer carry the registered entity?
