# NetKahani: build plan

How to use this file: claim a task by adding the agent name in brackets, e.g. `[Claude]`, before editing. Claude is the only active agent from 2026-11-30 (Codex is out of usage for good); `[Codex]` lines below are history. Tick `[x]` when the Definition of Done in `CLAUDE.md` is met. Put decisions in the Notes log (`docs/build-log.md`).

Status key: `[ ]` todo, `[~]` in progress, `[x]` done.

---

## Milestone 0: Setup (do this before any code)
Goal: a clean repo with the AI skills installed and both agents reading the same rules.
- [ ] Create GitHub repo `netkahani` (private first; make public when ready)
- [x] Install the skills (all 16 in `SKILLS.md`)
- [x] Verify the agents can see the skills and read `CLAUDE.md` / `AGENTS.md` (only Claude remains)
- [x] Scaffold Next.js app (README, "Step 3")
- [x] Install UI foundations: shadcn/ui and `motion` (README, "Step 3b")
- [ ] Get TMDB API key (into `.env.local` only); no other keys are needed
- [ ] First commit and push to `main`; from now on, branches only

Exit check: `npm run dev` opens the default page; `npm run lint` and `npm run build` pass.

## Milestone 1: Static home page (UI shell)
Lane: Claude built it; Codex reviewed.
- [x] Tailwind theme with the design tokens from `CLAUDE.md` (colors, fonts, radius)
- [x] Logo wordmark "NetKahani" with کہانی accent (SVG)
- [x] Navbar: logo, nav links, search icon, profile icon; becomes solid on scroll
- [x] Hero banner: static illustrated dusk scene based on `design/hero-dusk-concept.svg` (artwork as SVG, headline and buttons as real HTML; no parallax yet), with Play trailer and More info buttons
- [x] `Row` component: horizontal scroll with arrows, snap scrolling, keyboard support
- [x] `TitleCard` with hover scale, gold focus ring, placeholder poster
- [x] Footer with TMDB attribution
- [x] Mobile layout (360px), tablet, desktop
Exit check: looks polished with fake data; no layout shift; keyboard navigable.

## Milestone 1b: Illustrated scroll journey
Lane: Claude built it; Codex reviewed. Do this after Milestone 1 looks good and before or alongside Milestone 2.
- [x] Split the hero SVG into separate layer files or components (sky, sun and rays, mountains, skyline, trees, pillars, lanterns, petals)
- [x] Parallax on scroll with the `motion` package (layers at different speeds), smooth and 60fps
- [x] Soft transition from the hero into the midnight browse area
- [x] Drifting marigold petals (few, slow, paused when off screen)
- [x] Still hero for phones and `prefers-reduced-motion`; the page works fully with no animation
- [x] Ornate hover/focus frame for title cards (jali or truck-art border, gold edge)
- [x] Framed detail view with a glowing Watch trailer button (title page, design quality pass)
- [x] Optional: "Tonight's picks" carousel with card flip
- [x] [Claude] Replace the hero's domed hall with a secular desi cinema-hall street scene (owner request, `feat/cinema-hall`)
- [x] Later scenes (one per genre): mountains at dawn, painted truck on the highway, chai dhaba at night, plus old cinema (inside), rooftop kites, rain and neon (depth pass)
Exit check: Lighthouse performance stays above 85 on mobile; no layout shift; keyboard users can skip past all decoration.

## Milestone 2: Live data from TMDB
Lane: Codex built the data layer, routes and trailer modal; Claude reviewed, fixed and committed them (2026-11-30). Claude owns it from here.
- [x] `src/lib/tmdb.ts`: typed helpers for trending, popular, top rated, by genre, details, videos, search
- [x] Allow TMDB image host in `next.config`
- [x] Home page rows from real data (Trending, Popular, Top Rated, six genre shelves)
- [x] Hero uses a real trending title
- [x] Title detail page or modal: poster, overview, year, runtime, rating, genres, cast
- [x] `getBestTrailer(videos)` helper: official YouTube video of type Trailer, fallback Teaser, otherwise null
- [x] Trailer playback: the Play trailer button opens a modal with a YouTube embed (privacy-friendly `youtube-nocookie.com`), closes with Escape, and traps focus while open
- [x] When a title has no trailer, hide the button and show "Trailer not available"
- [x] Skeleton loaders and error boundaries
- [x] Basic caching (revalidate every hour)
Exit check: no API key visible in the browser's network tab or bundle.

## Milestone 3: Search and browse
- [x] Search page with debounced input and results grid (350ms, URL updates as you type)
- [x] Genre browse page with filter by genre and sort (all 19 TMDB genres, sort popular/newest/top rated, Load more)
- [x] Empty state ("no results") and error state
- [x] URL reflects search/filter (shareable links: `/search?q=…`, `/genres/action`)

## Milestone 4: Accounts and My List
Lane: Claude. **Done with local accounts** (not Supabase): SQLite file on the owner's computer, no keys, no setup.
- [x] Local database and sessions (`src/lib/db/`, `src/lib/auth/`, `src/proxy.ts`)
- [x] Sign up, sign in, sign out, sign out everywhere, forgot password with a recovery code (no email; no Google)
- [x] Protected routes (My List requires login, with a return path)
- [x] Users, sessions and My List tables
- [x] Add/remove "My List" button on cards, title page and player, optimistic UI
- [x] My List page
- [x] Exit check: a second test user cannot see or change the first user's list (`e2e/accounts.spec.ts`, real local database)

## Milestone 5: Polish and ship
- [ ] Accessibility pass against the "Quality floor" in `CLAUDE.md` (contrast, landmarks, skip link, focus order, alt text, reduced motion, 44px touch targets)
- [ ] Performance pass (image sizes, lazy loading, Lighthouse 90+ on mobile)
- [ ] SEO: titles, descriptions, Open Graph image
- [x] Custom 404 and error pages in brand style
- [ ] README with screenshots, tech stack, architecture notes and live link
- [ ] Deploy to Vercel with environment variables set
- [ ] 60-second screen recording for the portfolio

## Stretch ideas (only after milestone 5)
- Full films, only if rights are clear: a `playable_titles` table for public-domain or permission-granted films (Internet Archive, open-licensed shorts, Pakistani indie filmmakers who agree to be featured), with a `source_type` field. Not part of the current scope; the site is trailers only.
- Cinematic teaser page: a separate mini-project (not inside the app) with a short scroll-driven intro video, abstract footage (light, steam, film-reel glow), linking to the app. Needs AI video credits, so do it only if there is budget. Techniques worth reusing: load the video as a Blob, ease the playback time, a still-image hero for phones and reduced motion, and a page that works fine if the video never loads.
- Multiple profiles per account (kids, family)
- Urdu / English UI toggle with RTL support
- [x] "More like this" row on the detail page (done in the design quality pass)
- Continue watching (needs real playback of owned videos)
- Admin page to pick the hero title
- Unit tests for `tmdb.ts` and Playwright smoke tests

---

## Status
v1.0.0 (2026-12-04): finished and wrapped up. The site runs locally with `npm run view`. Unticked boxes above were left out of v1 on purpose (no deployment, no Lighthouse run in this environment).
- Known issues: [`docs/known-issues.md`](docs/known-issues.md)
- Full notes log and task claims (history): [`docs/build-log.md`](docs/build-log.md)
