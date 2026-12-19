# GitLeb Website — Project Context

## What This Is
Company website for **GitLeb**, a digital transformation & software firm based in Jbeil, Lebanon. **Multi-page** marketing site targeting potential clients — repositioned (July 2026) from dev-studio to **boutique digital transformation firm** to support $50k+ enterprise engagements.

**Positioning & voice (important — keep the copy consistent with this):**
- Voice: **confident, professional, outcome-focused**. A boutique consultancy+studio talking to executives and owners. Short declarative sentences; specific over abstract.
- **Copy rules:** no em dashes in site copy; no "empower", "seamless", "cutting-edge", "leverage", "in today's fast-paced world", "we don't just X, we Y", no rhetorical triads. If a sentence could appear on any company site, rewrite it.
- **Service architecture (order matters):** 01 Digital Transformation Advisory (#transformation) · 02 BI & Analytics (#bi) · 03 Master Data Management (#mdm) · 04 Systems Integration & Modernization (#integration) · 05 Financial Systems (#fintech) · 06 Data Governance & Compliance (#governance) · 07 AI Strategy & Implementation (#ai) · 08 Websites, Software & Automation (#custom-software — also carries legacy #automation anchor).
- **ERP / Microsoft Dynamics 365 removed (July 2026, owner decision):** every reference to ERP and Microsoft/Dynamics implementation was deleted site-wide and the slot replaced by **Systems Integration & Modernization** (#integration). Do NOT reintroduce ERP, Dynamics 365, D365 or SFA anywhere — copy, meta, anchors, form options, sitemap.
- **Mario Sarkis removed as co-founder (July 2026, owner decision):** every reference to him and his track record was deleted site-wide. Do NOT reintroduce his name, bio, initials, or the shipping / Digital Hub / Certified Digital Transformation Officer credentials anywhere. The firm is now **three founders**: Charbel Sarkis (Engineering & AI), Charbel Salloum (Engineering & LLM Integrations), Julien Sarkis (Financial Systems & Data). Keep every headcount reference at three.
- Credibility anchor: the three founders' **real** backgrounds as written on about.html (applied AI, LLM systems, capital-markets platforms for tier-1 EMEA banks, enterprise MDM). Do NOT inflate them, and do NOT name current-employer engagements as GitLeb clients.
- Do **NOT** write apologetic / transitional copy. Banned phrases: "young studio", "just getting started", "early-stage", "small studio", "we're new", "as we grow", "for now".
- Do **NOT** fabricate seniority, headcount, client logos, or delivered-outcome metrics. Confidence comes from precise capability claims and the founders' real history.
- **Portfolio (December 2026, owner request):** the work page and the home deck show five builds in this order: DIFCO Group (`#difco`), PawPortal (`#pawportal`), Grade Reports (`#grade-reports`), Steven Hakim (`#steven-portfolio`), True Media (`#truemedia`). The owner set this order. A sixth, held project sits second when it is switched on (see the next point). Rules for these:
  - DIFCO Group, Steven Hakim and True Media are client sites with public links. Grade Reports and PawPortal are GitLeb's own products: no public link, the action goes to contact.
  - **One client project is finished but HELD (owner decision, 19 December 2026): it stays off the site until the client's platform is public, and the owner says when.** This repository is public, so nothing about that project is committed here: not its name, its text or its screenshots. Its markup lives in `partials/held/` and its screenshots in `public/work/held/`, both git-ignored and present only on the owner's machine, together with `partials/held/README.md`, which holds the rules for that project. The pages pull it in through `<!--@if held--> ... <!--@endif-->` blocks, and the switch is `SHOW.held` in `vite.config.js`. `false` leaves it out of every page and out of the build. **Never commit the held content, never name the project in a tracked file, and turn the switch on only when the owner says so** (and only in a copy that has the two held folders; anywhere else the build stops with a clear message). When it is on, the "five/six builds" wording and the meta description switch with it.
  - Grade Reports and PawPortal screenshots show demo data. Do not name real schools, clinics or vets, and do not state PawPortal pricing or customer numbers.
  - **PawPortal is shown through its WhatsApp assistant and its desktop screens** (owner request: the phone screens were too crowded). The chat threads are HTML (`.phone--chat` + `.chat`), not screenshots, and their wording follows the product's real flows with its made-up demo cast (Dr. Rami, Dr. Maya, Dr. Tarek, Rocky, Elie Khoury and so on). Keep these facts true: the assistant talks to the clinic's team, not to pet owners; messages for owners come back "ready to forward"; a booking is saved only after Confirm; it never gives medical advice. No emoji in the threads.
  - Do not claim Arabic on the DIFCO site (its public site is English only as of December 2026).
  - Screenshots of live sites must show their real figures: DIFCO and True Media animate their counters, so capture only after the counters finish (DIFCO's reset to 0 when scrolled out of view).

## Project Location
```
/Users/kablo/gitleb website/
```

## Run Locally
```bash
npm run dev        # Dev server → http://localhost:3000 (hot reload)
npm run build      # Production build → /dist
npm run preview    # Preview the production build → http://localhost:4173
```

## Tech Stack
- **Pure HTML/CSS/JS** — no framework
- **Vite** — dev server and bundler, multi-page (rollupOptions.input). `vite.config.js` also holds a small **HTML partials plugin**: `<!--@include name-->` in a page is replaced with `partials/name.html` in dev and in the build. The same plugin handles **on/off switches**: `<!--@if name--> shown <!--@else--> wording meanwhile <!--@endif-->` is resolved from the `SHOW` object at the top of `vite.config.js` (the else part is optional; an unknown name fails the build). Switches are settled before includes, so an include inside a switched-off block is never read. A switched-off part's `public/work/<name>/` folder is removed from `dist`
- **Google Fonts** — Mona Sans (variable width + weight, everything sans) + Newsreader (serif, standfirsts and the statement)
- **Deployment** — `vercel.json` configured (cleanUrls enabled). `main` is the production site (www.gitleb.dev)

## File Structure
```
index.html         # Landing — hero, work deck, capabilities, statement, engagement, firm, CTA
services.html      # 8 practices (anchors: #transformation #bi #mdm #integration #fintech #governance #ai #custom-software [+legacy #automation])
work.html          # Five case sheets: #difco #pawportal #grade-reports #steven-portfolio #truemedia (+ .case-index jump links under the page head)
partials/held/     # NOT in the repo (git-ignored): the held project's stage, case and notes. See "Portfolio"
about.html         # Story, principles, founders, why-GitLeb grid
process.html       # 4 steps (numbered commit graph) + FAQ (<details>)
contact.html       # Contact form (service + budget selects) + record aside
partials/head.html     # theme-color, favicon, fonts, stylesheet link, Meta Pixel snippet
partials/header.html   # pixel noscript, skip link, floating glass nav bar, mobile menu
partials/footer.html   # footer, WhatsApp button, main.js script tag
styles.css         # ALL site styles — shared across pages
main.js            # Shared JS — core behaviors, hero, liquid glass
public/work/       # Portfolio screenshots (webp)
public/sitemap.xml # Clean URLs (/, /services, /work, /about, /process, /contact)
public/robots.txt  # Allow all + sitemap pointer
vite.config.js     # Multi-page entry config + partials plugin
vercel.json        # Hosting config — cleanUrls: true
```

**Important:** Do NOT add a `<style>` block or inline scripts back into individual pages — always edit the shared `styles.css` / `main.js`. (Exception: the Meta Pixel bootstrap snippet lives in `partials/head.html` by necessity.) Header, footer and head tags are edited once, in `partials/`. Each page keeps its own `<title>`, description, canonical and Open Graph tags above the `<!--@include head-->` line.

## Design System (V5 — "Harbour Glass", December 2026 redesign)

Aesthetic: a light, calm, expensive-looking site. Cool pearl canvas, harbour-blue ink, large wide-set type, and glass kept for things that float. The one memorable object is the GitLeb mark as a glass sculpture in the hero: two nodes on one line, which is the firm's claim (advise and build, one line). Everything around it stays quiet.

### Palette
```css
--pearl: #F1F4F9   /* page canvas */
--ink:   #0B1533   /* text and solid controls */
--ink-2: #1B2850   --deep: #060C20 (dark sheets, footer)   --slate: #535E7B (secondary text)
--tide:  #4FB6FF   --blue: #4D89FF   --tyrian: #8B5CF6      /* the three logo lights */
--sun:   #FFC78A   /* one warm tone, used ONLY inside background light fields */
```
The logo colours appear as soft light fields behind content, the nav mark, the founders' branch and the process line. They are not used for text or buttons. Each project sheet carries its own tint (`.stage--difco`, `--emerald` (the held project), `--paw`, `--grade`, `--steven`, `--true`), which is the project's colour, not GitLeb's. WhatsApp green #25d366 is the only other outside colour.

### Type
```css
--font:  'Mona Sans'    /* width axis does the work: display is wide (font-stretch 114-118%) and light (330-370) */
--serif: 'Newsreader'   /* .lede standfirsts and the statement only */
```
Rules that hold the look together: no all-caps labels, no monospace, no numbering except the process steps (a real sequence), no single accented word in a headline, no arrows appended to link text.

### Glass (read before touching)
- `.glass` = frosted base: translucent tint, `backdrop-filter: blur() saturate()`, inset specular edges. Variants: `.on-dark`.
- `main.js` adds **real edge refraction on Chromium**: for each `[data-liquid="<bezel px>"]` element it builds a displacement map from the element's own shape and sets `--liquid: url(#lg-N)`, plus class `.is-liquid`. Safari and Firefox keep the frosted base. `data-liquid="mark"` is the hero mark.
- Glass is only for floating things: the nav bar, the hero mark, the "See the work" button, link chips on screenshots, the three engagement panes. Text-heavy content sits on solid white cards.
- **Never put `opacity`, `filter` or `mask` on an ANCESTOR of a glass element**: it becomes the backdrop root and the glass stops seeing the page behind it. Opacity on the glass element itself is fine, and so are transforms.

### Layout
`.shell` = max-width 1320px. Sections use `.sec`. Dark content sits in rounded inset sheets (`.sheet`, the footer, dark case sheets), never full-bleed bands. No two sections on a page share a layout skeleton: hero poster, sticky project deck, two-column practice index, dark statement sheet, three arched glass panes, copy beside a record card, split closing call.

### Reusable classes (use these, don't reinvent)
- Type: `.display`, `.h2`, `.h3`, `.lede`, `.body`, `.label`
- Controls: `.btn` + `.btn-ink` / `.btn-light` / `.btn-glass`, `.btn-sm`, `.tlink` (underlined text link), `.chips`
- Surfaces: `.glass`, `.sheet`, `.record` (dl with div rows), `.field` (background light field, sized per section)
- Devices: `.browser` (+ `.browser-bar`), `.phone`, and `.phone--chat` holding a `.chat` thread (`.chat-head`, `.chat-body`, `.msg` + `.out` / `.msg-voice` / `.msg-card` / `.msg-fwd` / `.msg-ok`, `.chat-bar`). The chat is sized in `cqw`, so it scales with its phone like a screenshot
- Project blocks: `.stage` (home deck) and `.case` (work page) share `.kind`, `.facts`, `.stage-actions` and the `.stage--*` tint classes; work page galleries use `.gallery` with `.g-3 … .g-12`, `.g-phone`, `.g-keep6`, `.g-plate`, `.phones-row`; `.stage-media--agent` (desktop screen with a chat phone), `.gallery--chats`, `.gallery-title`, `.gallery-intro`, `.case-index`, `.deck-dots` (built by main.js)
- Page head for interior pages: `.phead` (+ `.phead--tight`), `.phead-title`, `.phead-lede`
- Form fields: `.field-box` (+ `.span2`, `.err`, `.invalid`)

### Motion
One orchestrated moment: the hero load (headline rises, the mark settles, a gradient trace runs along the branch, the three notes appear). After that, motion only answers the user: the mark leans toward the pointer and its highlight follows, buttons lift, FAQ items open. **No scroll-reveal animations** on sections. Everything is gated on `prefers-reduced-motion`, and pointer effects on `pointer: fine`.

## Landing Page Section Order
1. **Nav** — floating glass pill, fixed; hamburger below 920px
2. **Hero** — headline across the full width, standfirst and CTAs left, glass mark right with Advisory / Data / Engineering notes, contour lines behind
3. **Work** — sticky project stages (five shown, six with the held project on) that stack as you scroll → work.html anchors. The sticky offset comes from `.stack > :nth-child(n)` in styles.css, so it stays even when a stage is switched off; do not put `--i` back inline. At 1023px and below they become one swipeable row with dots, so the section is about one screen tall
4. **Capabilities** — 8 practices in two columns → services.html anchors
5. **Statement** — dark sheet, serif
6. **Engagement** — three arched glass panes (sprint / program / retainer)
7. **Firm** — copy + record card → about.html
8. **Closing call**
9. **Footer** — dark inset sheet, 8 service links + company + contact

## Key JS Behaviors (in main.js)
- **body.js / body.js-motion** — added on JS boot; the hero entrance only runs under `js-motion`, so a no-JS visit renders the finished page
- **Active nav** — `data-nav="<page>.html"` marks the current page link
- **Mobile menu** — the hamburger (`#js-hamburger`) toggles `.open` on `#js-mobile-nav`; Esc closes; closes above 920px
- **Contact form** — validates inline (toggles `.invalid` on the `.field-box`), then POSTs JSON to `/api/contact`. **Meta Pixel `Lead` fires only on confirmed `res.ok`**. If the request fails (backend not yet built), falls back to a prefilled `mailto:` that does **not** fire `Lead`. **TODO:** build the `/api/contact` serverless function
- **WhatsApp tracking** — every `a[href*="wa.me"]` / `a[href*="whatsapp.com"]` click fires `fbq('trackCustom', 'WhatsApp_Click')` site-wide
- **Services index** — an IntersectionObserver marks the practice in view in `.svc-rail`
- **Project deck** — builds `.deck-dots` after `.stack` (one button per stage, labelled with the project name); a passive scroll listener marks the card in view, one rAF per burst; a dot tap scrolls to its card. The dots are hidden on desktop
- **Hero** — draws the contour lines into `svg.chart path`; pointer-reactive tilt and highlight on `#js-mark`
- **Liquid glass** — see "Glass" above; rebuilds on resize through a ResizeObserver

## Responsive Breakpoints
| Breakpoint | Changes |
|---|---|
| `1100px` | Service detail lists → 2-col; footer top → 1-col |
| `1023px` (or height < 720px) | Project stages stop being sticky; at ≤1023px they become a horizontal scroll-snap deck with dots (facts hidden, one card about 84% wide). Most two-column sections → 1-col; services rail hidden; galleries stack; the PawPortal chat row swipes sideways |
| `920px`  | Nav → hamburger; hero stacks; engagement panes stack; founders' branch turns vertical |
| `720px`  | Single-column lists and form; record rows stack; every work-page `.gallery` and the `.case-index` scroll sideways |
| `420px`  | Full-width hero and CTA buttons; footer 1-col |

## Decisions Made (don't undo without reason)
- **No framework** — pure HTML/CSS/JS by choice (fast, zero runtime dependencies)
- **Multi-page** — same six URLs as before (don't rename files — vite.config + vercel cleanUrls depend on them)
- **Shared styles.css / main.js / partials** — single source of truth across all pages. Never duplicate styles or the header/footer into a page
- **V5 redesign (December 2026)** — replaced the V4 "Institutional Ledger" dark theme wholesale per owner brief ("catchy, professional, elegant, luxury", liquid glass welcome, portfolio expanded to show breadth). The copy and service architecture survived; the design did not
- **Phone deck instead of stacked cards (December 2026, owner request)** — on phones the stacked project cards made the home page far too long (about 4,700px for the work section; the deck is about 900px). Do not go back to stacking them. The same reason is why work-page galleries swipe sideways on phones
- **ERP & Dynamics 365 practice removed** — replaced by Systems Integration & Modernization (#integration). Old #erp anchor intentionally gone
- **No custom cursor** — removed in v2 (a11y/UX liability). Don't bring it back
- **Honest proof** — capability statements, not fabricated numbers. No fake testimonials anywhere
- **Hero primary CTA = "Start a project"** — sale > browse
- **No emoji glyphs** — typographic marks and inline SVG only
- **Perpetual rAF loops banned in main.js** — a permanent loop kept the page from ever going idle and hung browser automation. Pointer effects use one rAF per pointer event burst
- **`server.open` is off in vite.config.js** — starting the dev server does not open a browser window
- **Vercel `rewrites` removed** — uses `cleanUrls: true`

## Hosting — Next Steps
- `vercel.json` configured with `cleanUrls: true` (so `/services` serves `services.html`)
- Push repo to GitHub, connect at vercel.com, add custom domain in Vercel dashboard
- **Before launch:** wire the contact form to a real backend (`/api/contact` — see TODO in main.js)
- **Before launch:** add a raster `og:image` (1200×630) — pages currently use `twitter:card summary` with no image
- Footer social: Instagram is live (`instagram.com/gitlebanon`); add GitHub/LinkedIn when real

## Contact Info (live on site)
- Email: `inquiries@gitleb.dev`
- Phone: `+961 81 499 473`
- WhatsApp: `wa.me/96181499473`
- Location: Jbeil, Lebanon
