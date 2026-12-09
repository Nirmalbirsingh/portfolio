# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

One-page business site for a web designer in Surrey, BC. Live at https://nirmalbirsingh.vercel.app. React 19 + TypeScript + Vite 8, Framer Motion animation, a lazily loaded Three.js backdrop, and build-time pre-rendering so the HTML is complete for search engines.

## Commands

- `npm run dev`: dev server. Renders on the client only; there is no pre-rendering in dev.
- `npm run build`: runs `tsc -b`, then the client build, then an SSR build of `src/entry-server.tsx`, then `scripts/prerender.mjs`, which writes the rendered app into `dist/index.html`. There is no test suite, so this is the main check. `noUnusedLocals` and `noUnusedParameters` are on, so unused code fails the build.
- `npm run lint`: ESLint.
- `npm run preview`: serves `dist/`.

To check a change without a browser, build it and inspect `dist/index.html`, which holds the full pre-rendered page.

Deploys: Vercel builds from GitHub. A push to `main` goes to production. Other branches get preview deployments that sit behind a Vercel login; only the production domain is public.

## Page map

Sections render in the order set in `src/App.tsx`. All components live in `src/components/`.

| Section (`id`) | File | Notes |
|---|---|---|
| Nav + phone menu | `Nav.tsx` | `links` (desktop) and `menuLinks` (phone) |
| `#top` hero | `Hero.tsx` | Badge, headline, CTAs, stats (the stats are inline JSX) |
| `#work` | `Projects.tsx` | Double Green case study (`steps`) and the `concepts` list |
| `#services` | `Services.tsx` | |
| `#process` | `Process.tsx` | |
| `#testimonials` | `Testimonials.tsx` | Renders nothing until `src/data/testimonials.ts` has a real quote |
| `#pricing` | `Pricing.tsx` | |
| `#about` | `About.tsx` | |
| `#faq` | `Faq.tsx` | Questions in `src/data/faq.ts` |
| `#contact` | `Contact.tsx` | Dark band (`section dark`) |
| Footer | `Footer.tsx` | Has its own `explore` link list |
| Phone Call / Get a quote bar | `ActionBar.tsx` | Phones only; shows between the hero and the contact section |
| 3D backdrop | `src/scene/` | Fixed canvas behind everything (see below) |

Most section text sits in arrays at the top of each component. FAQ and testimonials are the exceptions; they live in `src/data/`.

## Architecture

### Pre-rendering and hydration

`index.html` is the template and holds all SEO meta tags, JSON-LD and the Google Fonts link. `prerender.mjs` replaces the exact string `<div id="root"></div>`, so keep that marker unchanged. `main.tsx` calls `hydrateRoot` when the root already has content (production) and `createRoot` otherwise (dev). Rendering must match between server and client, so don't read `window`, `document` or `matchMedia` during render; do it in effects. For example, `Scene3D` renders an empty canvas on the server.

### Animation (`src/motion/`)

- `App.tsx` wraps the app in `<LazyMotion strict>`, so use `m.*` components, never `motion.*`. The animation features (`domMax`) load asynchronously from `motion/features.ts`. `MotionConfig reducedMotion="user"` honours the device setting.
- `presets.ts` holds the shared easing, viewport settings, spring and variants. `Reveal`, `Stagger` and `Item` are scroll-reveal wrappers, `Btn` is an animated `.btn` anchor, and `Spotlight` is a card with a light that follows the cursor.
- The pre-rendered HTML contains each animation's hidden starting state (`opacity:0.001` plus a transform), so every element that starts hidden must carry `data-reveal`. In `theme.css`, `html:not(.js) [data-reveal]` (plus the SVG path and `.faq-a` rules) undoes the hidden state.
- The `js` class comes from the inline script at the top of `index.html`. It is added only in browsers that support ES modules, and removed again if a script under `/assets/` fails before `main.tsx` sets `window.__siteStarted`. Without that, old browsers and failed downloads would show a mostly blank page.

### 3D backdrop (`src/scene/`)

- `Scene3D.tsx` dynamically imports `createScene` after the page has loaded and the browser is idle. It skips the import when Save-Data is on, and any failure just hides the canvas. Safari before 16.4 can't parse three.js, so the canvas is hidden there.
- `createScene.ts`:
  - The camera's z position follows scroll through `ANCHORS`, which maps section ids to depths.
  - The scene follows `prefers-color-scheme` (the `DARK` and `LIGHT` themes) and draws static frames under reduced motion.
  - Clicks and the hand cursor on the floating windows only count over empty background. The `BLOCKERS` selector lists the UI that sits over the scene.
- `siteTextures.ts`: `SITES` defines the floating browser windows, drawn on a canvas. Double Green uses `public/work/doublegreen.jpg`.

### Styles

- `src/index.css` is the base design system plus per-section styles. `src/theme.css` loads after it and overrides it. It covers:
  - the dark and light palettes;
  - glass panels;
  - styles for the Framer Motion pieces;
  - the phone menu and action bar;
  - the no-JS rules;
  - the landscape-phone layout;
  - the accessibility preferences (reduced motion, transparency, contrast).
- There is no theme toggle; the site follows the device's light/dark setting.
- Breakpoints: `max-width` 900px, 720px (the phone layout, menu and action bar) and 400px, plus `(orientation: landscape) and (max-height: 500px)`.
- `vite.config.ts` sets `build.cssTarget` so media queries stay as `max-width`. Vite's default rewrites them as `width <= …`, which Safari before 16.4 ignores. Don't remove it.

## Changes that touch several files

- **Adding, removing or reordering a section:**
  - `App.tsx`;
  - `Nav.tsx` (`links` and `menuLinks`);
  - `Footer.tsx` (`explore`);
  - `createScene.ts` (`ANCHORS`).
- **New fixed or floating UI** (like `ActionBar`):
  - the `inert` selector in `Nav.tsx`, used while the phone menu is open;
  - `BLOCKERS` in `createScene.ts`;
  - the `prefers-reduced-transparency` list in `theme.css`, if it uses blur.
- **Phone or email:** `Nav.tsx`, `Contact.tsx`, `Footer.tsx`, `ActionBar.tsx`, the JSON-LD in `index.html`, and `README.md`.
- **Starting price ($899):**
  - `Hero.tsx` and `Pricing.tsx`;
  - `src/data/faq.ts`;
  - `index.html` (`priceRange` and the FAQ JSON-LD).
- **FAQ text:** `src/data/faq.ts` and the `FAQPage` JSON-LD in `index.html` must stay identical.
- **Projects:** `Projects.tsx` (`concepts`) and `src/scene/siteTextures.ts` (`SITES`).
- **Site URL:** in `index.html`, the canonical, `og:` and `twitter:` tags and the JSON-LD `url` and `image`; also `public/sitemap.xml` and `public/robots.txt`.

## Hosting details

- `vercel.json` lets browsers cache `/assets/*` for a year. Vite gives those files content-hashed names, so never put unhashed files in `public/assets/`.
- `main.tsx` loads Vercel Web Analytics (`inject()`) and Speed Insights (`injectSpeedInsights()`). Both are on the free tier.
