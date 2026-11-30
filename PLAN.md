# NetKahani: build plan

How to use this file: agents claim a task by adding their name in brackets, e.g. `[Claude]` or `[Codex]`, before editing. Tick `[x]` when the Definition of Done in `CLAUDE.md` is met. Put decisions in the Notes log at the bottom.

Status key: `[ ]` todo, `[~]` in progress, `[x]` done.

---

## Milestone 0: Setup (do this before any code)
Goal: a clean repo with the AI skills installed and both agents reading the same rules.
- [ ] Create GitHub repo `netkahani` (private first; make public when ready)
- [x] Install the skills (all 16 in `SKILLS.md`)
- [ ] Verify both Claude and Codex can see the skills and read `CLAUDE.md` / `AGENTS.md`
- [x] Scaffold Next.js app (README, "Step 3")
- [x] Install UI foundations: shadcn/ui and `motion` (README, "Step 3b")
- [ ] Get TMDB API key; create Supabase project (keys into `.env.local` only)
- [ ] First commit and push to `main`; from now on, branches only

Exit check: `npm run dev` opens the default page; `npm run lint` and `npm run build` pass.

## Milestone 1: Static home page (UI shell)
Lane: Claude builds, Codex reviews.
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
Lane: Claude builds, Codex reviews. Do this after Milestone 1 looks good and before or alongside Milestone 2.
- [x] Split the hero SVG into separate layer files or components (sky, sun and rays, mountains, skyline, trees, pillars, lanterns, petals)
- [x] Parallax on scroll with the `motion` package (layers at different speeds), smooth and 60fps
- [x] Soft transition from the hero into the midnight browse area
- [x] Drifting marigold petals (few, slow, paused when off screen)
- [x] Still hero for phones and `prefers-reduced-motion`; the page works fully with no animation
- [x] Ornate hover/focus frame for title cards (jali or truck-art border, gold edge)
- [ ] Framed detail view with a glowing Watch trailer button
- [x] Optional: "Tonight's picks" carousel with card flip
- [x] [Claude] Replace the hero's domed hall with a secular desi cinema-hall street scene (owner request, `feat/cinema-hall`)
- [ ] Later scenes (one per genre): mountains at dawn, painted truck on the highway, chai dhaba at night
Exit check: Lighthouse performance stays above 85 on mobile; no layout shift; keyboard users can skip past all decoration.

## Milestone 2: Live data from TMDB
Lane: Codex builds the data layer, Claude builds the views.
- [x] `src/lib/tmdb.ts`: typed helpers for trending, popular, top rated, by genre, details, videos, search
- [ ] Allow TMDB image host in `next.config`
- [ ] Home page rows from real data (Trending, Popular, Top Rated, 2-3 genres)
- [ ] Hero uses a real trending title
- [ ] Title detail page or modal: poster, overview, year, runtime, rating, genres, cast
- [x] `getBestTrailer(videos)` helper: official YouTube video of type Trailer, fallback Teaser, otherwise null
- [ ] Trailer playback: the Play trailer button opens a modal with a YouTube embed (privacy-friendly `youtube-nocookie.com`), closes with Escape, and traps focus while open
- [ ] When a title has no trailer, hide the button and show "Trailer not available"
- [ ] Skeleton loaders and error boundaries
- [x] Basic caching (revalidate every hour)
Exit check: no API key visible in the browser's network tab or bundle.

## Milestone 3: Search and browse
- [ ] Search page with debounced input and results grid
- [ ] Genre browse page with filter by genre and sort
- [ ] Empty state ("no results") and error state
- [ ] URL reflects search/filter (shareable links)

## Milestone 4: Accounts and My List
Lane: Codex for Supabase/RLS, Claude for forms and UI.
- [ ] Supabase clients (server/browser) and middleware for session refresh
- [ ] Sign up, log in, log out (email + password; Google optional)
- [ ] Protected routes (My List requires login)
- [x] `profiles` and `watchlist` tables with RLS (see `CLAUDE.md`, section 7)
- [ ] Add/remove "My List" button on cards and detail page, optimistic UI
- [ ] My List page
Exit check: a second test user cannot see or change the first user's list.

## Milestone 5: Polish and ship
- [ ] Accessibility pass against the "Quality floor" in `CLAUDE.md` (contrast, landmarks, skip link, focus order, alt text, reduced motion, 44px touch targets)
- [ ] Performance pass (image sizes, lazy loading, Lighthouse 90+ on mobile)
- [ ] SEO: titles, descriptions, Open Graph image
- [ ] Custom 404 and error pages in brand style
- [ ] README with screenshots, tech stack, architecture notes and live link
- [ ] Deploy to Vercel with environment variables set
- [ ] 60-second screen recording for the portfolio

## Stretch ideas (only after milestone 5)
- Full films, only if rights are clear: a `playable_titles` table for public-domain or permission-granted films (Internet Archive, open-licensed shorts, Pakistani indie filmmakers who agree to be featured), with a `source_type` field. Not part of the current scope; the site is trailers only.
- Cinematic teaser page: a separate mini-project (not inside the app) with a short scroll-driven intro video, abstract footage (light, steam, film-reel glow), linking to the app. Needs AI video credits, so do it only if there is budget. Techniques worth reusing: load the video as a Blob, ease the playback time, a still-image hero for phones and reduced motion, and a page that works fine if the video never loads.
- Multiple profiles per account (kids, family)
- Urdu / English UI toggle with RTL support
- "More like this" row on the detail page
- Continue watching (needs real playback of owned videos)
- Admin page to pick the hero title
- Unit tests for `tmdb.ts` and Playwright smoke tests

---

## Task claims
(Add lines like `- [Codex] M2: tmdb.ts helpers, branch feat/tmdb-lib`.)
- [Claude] Art pass (visual only): hero richness, card backs and carousel, gold discipline, FramedPanel + DuskBackdrop, GenreSceneHeader. Branch `feat/art-pass` (from `feat/dusk-journey`). Not touching `lib/`, `app/api/`, `supabase/`, data fetching, routes or trailer modal logic.
- [Claude] M1b: hero layers and parallax, scroll journey, Tonight's picks carousel, ornate card frames, polish. Branch `feat/dusk-journey` (from `feat/ui-shell`). Same file ownership as M1.
- [Claude] M1: static home page (theme, logo, navbar, hero, row, title card, footer, responsive), branch `feat/ui-shell`. Owns `src/app/`, `src/components/`, `src/data/`, styling. Not touching `src/lib/` or `supabase/`.
- [Codex] M2 and M4 data layer: TMDB helpers and typed Supabase schema/client, branch `feat/tmdb-lib`.
- [Codex] M2 follow-up: replace `TONIGHTS_PICKS` with live data and add the trailer API route, branch `feat/tmdb-lib`.

## Notes log
(Short dated notes on decisions, gotchas and anything the other agent should know.)
- 2026-11-30: Project created. Name: NetKahani. Skills to install in Milestone 0 (see `SKILLS.md`).
- 2026-11-30: Product decision: NetKahani is a trailers-only discovery site. Play opens an official trailer; no full movies.
- 2026-11-30: Theme decision: illustrated desi dusk with a Netflix-style layout. Signature element is the scroll journey. Concept art: `design/hero-dusk-concept.svg`. Details in `CLAUDE.md`, "Theme: illustrated desi dusk".
- 2026-11-30: Illustration is for the landing, transitions and empty/loading states only. Title rows, search and My List stay clean and fast.
- 2026-11-30 [Codex]: `src/lib/tmdb.ts` exports `getTrending`, `getPopular`, `getTopRated`, `getTitlesByGenre`, `getTitleDetails`, `getVideos`, `searchTitles`, `getBestTrailer`, `getFeaturedTitle`, `getTonightsPicks`, `getHomeRows`, and `getHomeData`. For the home-page swap, replace `import { FEATURED_TITLE, MOCK_ROWS, TONIGHTS_PICKS } from "@/data/mock-titles"` with `import { getHomeData } from "@/lib/tmdb"`, make the page `async`, await `const { featuredTitle, tonightsPicks, rows } = await getHomeData()`, and pass those to `Hero`, `PicksSection`, and the row map. Each title retains the existing `Title` fields; rows retain `id`, `heading`, and `titles`. Missing keys and failed requests fall back to the relevant mock data (search uses matching mock titles).
- 2026-11-30 [Codex]: Supabase migrations are local files only; no live database was contacted. The browser and server clients use the typed `Database` definition and the public URL/key variables from `.env.example`.
- 2026-11-30 [Codex]: Added `GET /api/trailer?id=<tmdb-id>&mediaType=movie|tv`; it calls `getVideos` and `getBestTrailer`, and returns `{ trailer: null }` when no official YouTube trailer/teaser is available. Live lookup check: TMDB movie `27205` returned an official YouTube Trailer. This worktree had no `.env.local`; the existing adjacent worktree's key was passed to the dev server process only, without copying or printing it.
- 2026-11-30 [Codex review]: `git log main` contains only the setup commit. Claude's latest work is on local `feat/dusk-journey` (`54c5cfd`, `99c9aea`), following the reviewed `feat/ui-shell` commits (`b653129`, `425d170`). Review findings by severity: Bug: none; Risk: none; Nit: none. Reviewed changed files: `eslint.config.mjs`, `src/app/(browse)/error.tsx`, `src/app/(browse)/loading.tsx`, `src/app/(browse)/page.tsx`, `src/app/globals.css`, `src/components/browse/NightGround.tsx`, `src/components/browse/PosterPlaceholder.tsx`, `src/components/browse/RowSkeleton.tsx`, `src/components/browse/Toran.tsx`, `src/components/browse/hero/BackLayers.tsx`, `src/components/browse/hero/DriftingPetals.tsx`, `src/components/browse/hero/ForegroundLayer.tsx`, `src/components/browse/hero/FrontLayers.tsx`, `src/components/browse/hero/Hero.tsx`, `src/components/browse/hero/HeroArt.tsx`, `src/components/browse/hero/HeroDefs.tsx`, `src/components/browse/hero/HeroParallax.tsx`, `src/components/browse/hero/SceneSvg.tsx`, `src/components/layout/Footer.tsx`, `src/components/layout/Logo.tsx`, `src/components/layout/NavbarShell.tsx`, and `src/components/ui/button.tsx`.
- 2026-11-30 [Codex review after merge]: reviewed the current `feat/dusk-journey` tip (`4b93201`) after merging. Bug: none. Risk: `src/components/browse/RowScroller.tsx:22-25` creates a new state object on each scroll-frame measurement, so the row rerenders while scrolling even when neither edge state changes; `src/components/browse/picks/PicksControls.tsx:39` makes each pick selector 32px wide on small screens, below the project's 44px touch-target target. Parallax uses MotionValues rather than React state, so layer transforms do not rerender React on each scroll update; petal motion is CSS-only. The reduced-motion query updates live, disables parallax, hides drifting petals, and makes carousel transitions instant. No UI files were changed as part of this review.
- 2026-11-30 [Claude]: Skills: all 16 in `SKILLS.md` installed. `next-best-practices` was retired by Vercel; Next.js guidance now comes from `node_modules/next/dist/docs/`. Owner-given install commands are pre-approved (CLAUDE.md section 3).
- 2026-11-30 [Claude]: Scaffolded Next.js 16.4.6, React 19.3, Tailwind 4.3, TypeScript, ESLint, `src/` dir, npm. `next dev` manages a marked block at the end of `AGENTS.md`; it was merged in by hand, leave it.
- 2026-11-30 [Claude]: shadcn/ui 4.23 initialised with `--base radix --preset nova` (the default is Base UI, but our stack says Radix). Added button, dialog, skeleton. New deps and why: `radix-ui` (accessible primitives), `cn` (shadcn's class merger, replaces clsx + tailwind-merge), `class-variance-authority` (button variants), `lucide-react` (icons), `tw-animate-css` (dialog enter/exit), `shadcn` (its base CSS import), `motion` (parallax, M1b). The Nova preset's Geist font and neutral colors are placeholders, replaced by our tokens in M1.
- 2026-11-30 [Claude]: ESLint ignores `.agents/` and `.claude/`: skill packs ship minified scripts that produced 345 false lint problems.
- 2026-11-30 [Claude]: Created a minimal `src/types/title.ts` (`Title`, `MediaType`) because none existed. Codex owns `src/types/` from Milestone 2: extend it to match `tmdb.ts`, keeping the field names (`id`, `mediaType`, `title`, `overview`, `year`, `genres`, `posterPath`, `backdropPath`, `voteAverage`) so the UI keeps working. Placeholder data is in `src/data/mock-titles.ts` (invented titles, ids 9001+, no posters).
- 2026-11-30 [Claude]: The first M1 session was interrupted while the hero was uncommitted. Resumed: kept the hero's SVG layers (they match the concept), fixed the phone layout (art is its own block, text follows it, so nothing sits on the hall or the wall line) and the desktop headline crossing the left minaret.
- 2026-11-30 [Claude]: Hero art lives in `src/components/browse/hero/` as layer components grouped by id (`sky-layer`, `sun-layer`, `mountains-far`, `skyline`, `trees`, `wall`, `pool`, `pillars`, `lanterns`, `petals`), ready for the M1b parallax. SVG ids are prefixed `nk-` because inline SVG ids are page-global.
- 2026-11-30 [Claude]: `design-taste-frontend` is a static-marketing-site kit (its own deal scripts, finish gate, "never violet", "one section per screen"). Those rules clash with the decided dusk theme and Netflix rows, so per CLAUDE.md section 3 the tokens win: only its motion and edge rules are used (buttons step and press, cards lift, one hero entrance, no scroll fade-ins, equal edges). Its gate was not armed.
- 2026-11-30 [Claude]: Gotcha: Tailwind 4.3 did not generate `text-[clamp(2.375rem,…)]`. Fluid type sizes are theme tokens instead (`--text-hero`, `--text-row-title` in `globals.css`).
- 2026-11-30 [Claude]: Gotcha: with `cacheComponents: true`, `new Date()` (also `Math.random()`, `Date.now()`) in a prerendered Server Component fails the build. The footer year uses a `"use cache"` + `cacheLife("days")` helper, so `/` shows Revalidate 1d in the build table; that is expected.
- 2026-11-30 [Claude]: Footer carries TMDB's required notice word for word. TMDB's terms also ask for their official logo: add it in Milestone 5.
- 2026-11-30 [Claude]: Review pass (web-design-guidelines) found the shadcn Button had `outline-none`, which beat our global `:focus-visible` rule and hid the gold focus ring on every button. Removed it. Rule for everyone: never add `outline-none` to an interactive element; the global gold ring is the focus style.
- 2026-11-30 [Claude]: Reduced motion now also zeroes `animation-delay`, otherwise staggered entrances held text hidden for up to ~400ms. `html` has `scroll-padding-top: 5rem` so Tab focus and anchors land below the fixed navbar.
- 2026-11-30 [Claude]: Waived from the guidelines review, on purpose: Title Case (we use sentence case site-wide, per the frontend-design skill), and the 6s lantern glow loop (decorative, aria-hidden, stops under reduced motion; it is the hero's one "living" element).
- 2026-11-30 [Claude]: Links to `/title/[id]`, `/genre`, `/search`, `/login`, `/my-list` are 404 until their milestones build them. Expected for M1.
- 2026-11-30 [Claude] M1b step 1: hero split into 8 planes (`HeroArt.tsx`), each its own SVG in a `motion.div` moved by `useScroll` + `useTransform` (`HeroParallax.tsx`). Shifts in % of hero height: sky 50, sun 44, mountains+haze 32, hall+trees+wall+pool 16 (one plane so the reflection stays under the hall), pillars 0, lanterns -8, foreground -16, drifting petals -26. A midnight veil thickens and the headline fades (opacity only, no text parallax) as the hero leaves. Parallax only at 768px+ and without reduced motion.
- 2026-11-30 [Claude] New art (original, our setting): cloud bands, coral haze between mountains and hall, a dark foreground (cusped-arch balustrade with chhatri post, marigold bushes, banana leaves). Drifting petals are HTML spans animated by CSS transforms with `cqh` units, paused off screen via `data-paused`. Lantern glow flickers and the lantern sways; the user asked for both, so the hero has two living elements (an exception to the "one per section" rule).
- 2026-11-30 [Claude] Gotchas: (1) shared `<pattern>`/`<clipPath>` in a zero-size defs SVG did not resolve, gradients did; patterns and clips now live in the plane that uses them. (2) At full-height heroes the cover-crop trims the sides, so the jali pillars are now separate SVGs pinned to the screen edges. (3) Turbopack served a stale `globals.css` after an edit (same chunk hash, old content); restarting `npm run dev` fixed it once; the second time only deleting `.next/dev/cache` (Turbopack's on-disk cache, generated) and restarting worked. If a CSS change does not show, check the served CSS, then clear that folder and restart.
- 2026-11-30 [Claude] Perf check, 1440px headless Chrome, dev build: scrolling through the hero, median frame 16.8ms, p95 17.7ms, no frames over 20ms (same as with parallax off).
- 2026-11-30 [Claude] M1b step 2 (scroll journey): below the hero, `NightGround` gives a midnight ground with a maroon afterglow and a whisper of jali lattice (fades out before the rows). A marigold toran (`Toran.tsx`, a repeating SVG pattern so beads stay round) hangs across the seam: scrolling down reads as stepping through a doorway from dusk into night. Navbar's solid state gets a gold hairline fading at both ends.
- 2026-11-30 [Claude] M1b step 3: "Tonight's picks" (`src/components/browse/picks/`). Centre card large and framed, neighbours scaled 0.74 and dimmed, far cards hidden so wrap-around never shows a jump. Controls: square Previous/Next, one line per pick (active line grows by scaleX), ArrowLeft/Right, swipe (`onPanEnd`, `touch-pan-y`), click a side card. Select the centre card to flip it (rotateY, `transform-3d`, `backface-hidden`); the hidden face is `inert`, focus follows the visible face, Escape flips back, an `aria-live` line announces the pick. `MotionConfig reducedMotion="user"` makes moves and flips instant under reduced motion. No autoplay.
- 2026-11-30 [Claude] For Codex: `src/data/mock-titles.ts` now also exports `TONIGHTS_PICKS: Title[]` (5 titles). The live data layer needs an equivalent (e.g. top 5 trending with a backdrop or poster). Pick cards use `PickArt` (an illustrated stand-in) until posters exist; swap in `next/image` there.
- 2026-11-30 [Claude] Ornate frame: one SVG `<symbol id="nk-frame">` (`frame/OrnateFrame.tsx`, sprite rendered once in the browse layout) stamped onto cards with `<use>`. Truck-art inspired: gold edge, bead band, corner phools, arch crest, side diamonds.
- 2026-11-30 [Claude] M1b step 4: row cards show the ornate frame (shared `<use>`) plus a soft gold glow on hover and keyboard focus, faded by opacity. Placeholder text insets are now % of the card so they clear the frame corners. Fixed an M1 bug: with mandatory scroll-snap, Tab could leave a focused card mostly off-screen on phones; `RowScroller` now scrolls a focused card fully into view.
- 2026-11-30 [Claude] M1b step 5 (impeccable critique + polish): critique scored 24/36 (single-context run; snapshot in `.impeccable/critique/`, not committed). Fixed: row placeholders now reuse the illustrated arch art with a title scrim (one visual language with the picks); hall gained a cusped arcade, dome ribs, cornice, warm rim light and doorway glow with its reflection; branded `src/app/not-found.tsx` (an M5 item done early) so dead links land somewhere in brand voice; pick back face gets a gold rule, larger overview and a compact control row so phones show the story; `text-pretty` on short paragraphs; scrollbar, caret and accent colours themed. Kept on purpose: Fraunces (CLAUDE.md choice, the detector calls it overused) and the dimmed side-card text (inactive, aria-hidden).
- 2026-11-30 [Claude] M1b step 6 (reduced motion and phones), verified in the browser: under 768px or with reduced motion the hero planes do not move, the veil and headline fade are off and drifting petals are hidden; switching the OS setting mid-visit takes effect without a reload, both ways. Carousel moves and the flip are instant under reduced motion.
- 2026-11-30 [Claude] Gotchas for anyone using `motion`: `useReducedMotion()` reads the setting once and does not re-render on change, and `MotionConfig reducedMotion="always"` still eased our x/scale moves. Use `useMediaQuery` (`src/components/hooks/useMediaQuery.ts`, `useSyncExternalStore`) and pass `duration: 0` explicitly. Also: Tailwind ordered `md:block` after `motion-reduce:hidden`; combine variants (`motion-safe:md:block`) instead of relying on order.
- 2026-11-30 [Claude] M1b before/after screenshots in `design/progress/` (`before-*` = start of session, `after-*` = end; same widths and scroll positions, plus picks, flip and row-hover extras).
- 2026-11-30 [Claude] Still short of the reference (honest list): (1) the illustration is flat vector shapes; the reference is painterly (textured rock, bloom on light, layered foliage). The hall is better but still reads cut-paper, and the new foreground balustrade nearly disappears under the desktop text shade. (2) Card art repeats one arch composition on every card, 40 times in the rows; real TMDB posters fix the rows, the pick cards need richer card-back art. (3) Carousel side cards and the stage are flatter than the reference's bevelled, lit cards; the flip has no light change while it turns. (4) The left third of the desktop hero is muddy (shade over lantern and jali). (5) Phone hero: the art block is short and the foreground is cropped out. (6) Gold is now in more places than "rare doses" (frames, toran cord, nav hairline, active dot, buttons). (7) Lighthouse (M1b exit check, 85+ mobile) not run; frame timing measured only in headless dev. Not done: framed detail view with Watch trailer (needs M2 data and trailers) and the later genre scenes.
- 2026-11-30 [Claude] Art pass step 1 (hero): sun bloom and blurred god rays (`nk-bloom`, `nk-ray-blur` in `HeroDefs`), lit slopes and a haze band between the two mountain ranges, rim light on every sun-facing edge of the hall and minarets, bloom on the doorway and window glows, a pale far tree line (`AtmosphereLayers.tsx`), low mist over the pool, static film grain (`nk-grain` utility, one SVG noise tile, no blend mode). The text shade is now an oval behind the words and is slotted into the scene (`HeroArt shade={…}`) below the pillars, lanterns and foreground, so the left third stays crisp. Left lantern moved right of the headline. Foreground is two corner SVGs pinned to the screen (like the pillars) so phones see the balustrade, diya and marigold bed; phone art is 60svh.
- 2026-11-30 [Claude] Gotcha (perf): an SVG with a CSS animation inside (lantern sway/flicker) repaints the whole SVG every frame. Keep blur filters out of animated planes; the blurred mist lives in the still hall plane.
- 2026-11-30 [Claude] Art pass step 2 (picks): details face uses `CardBackArt` (truck-art eight-point star lattice fading out behind the text, maroon to midnight, scalloped valance bands; copper-rose, not gold). `FlipLight` sweeps a warm sheen across each face and dims it edge-on while it turns (keyframes run only on change; zero duration under reduced motion). Card frame edge is a bevel gradient (`nk-gold-bevel`) with a shadow line. Stage: spotlight from above, maroon backglow, darker floor, floor shadow, card drop shadows on the faces (so they hide with the face mid-flip).
- 2026-11-30 [Claude] Art pass step 3 (gold discipline): gold now only on focus rings, key borders (ornate frames on the centre pick and on hovered/focused cards, `FramedPanel`), the primary button, the skip link and the hero's Urdu word (the one emphasis moment). Moved to ink: nav active underline, navbar hairline, avatar ring, carousel arrows and active line, footer link underline, logo Urdu, card position chip, rating, plate border. Toran cord is rose, its tassels marigold. Illustration light (lamps, sun) is warm light, not UI gold.
- 2026-11-30 [Claude] For Codex, title detail page (`/title/[id]`): two ready components, both Server Components.
  `DuskBackdrop` (`src/components/browse/scene/DuskBackdrop.tsx`): a still dusk sky that fades to midnight at the bottom. Props: `image?: ReactNode` (e.g. `<Image src={backdropUrl} alt="" fill className="object-cover" />`, washed with dusk colours), `className?`. Put it as the first child of a `relative isolate` wrapper; it fills it at `-z-10`.
  `FramedPanel` (`src/components/browse/frame/FramedPanel.tsx`): the ornate frame for any size (bevelled gold ring, dotted bead band, corner phools from the layout's `FrameSprite`). Props: `as?` (element, default `div`), `tone?: "night" | "maroon"` (default night), `glow?: boolean` (soft gold glow; use on the one main surface), `className?`, `children`, plus any props of the element. Example:
  `<section className="relative isolate pt-28 pb-16"><DuskBackdrop image={…} /><div className="gutter"><FramedPanel as="article" tone="maroon" glow className="mx-auto max-w-5xl"><div className="grid gap-6 p-6 sm:p-10 md:grid-cols-[3fr_2fr]">{/* trailer 16:9 + title, facts, overview */}<Button><PlayIcon className="fill-current" aria-hidden="true" />Watch trailer</Button></div></FramedPanel></div></section>`
  The glowing Watch trailer button is the existing default `Button` (gold, glow on hover). Keep padding at least `p-6` so content clears the corner phools.
- 2026-11-30 [Claude] For Codex, genre pages: `GenreSceneHeader` (`src/components/browse/scene/GenreSceneHeader.tsx`). Props: `scene: GenreScene` (only `"mountains-dawn"` so far), `title` (rendered as the heading), `description?`, `headingLevel?: "h1" | "h2"` (default h1), `headingId?`, `children?` (e.g. a sort control). Example: `<GenreSceneHeader scene="mountains-dawn" title="Adventure" description="Long roads, high passes and stories that keep climbing." />`, then the rows. It is a `<header>` with min height clamp(280px, 46svh, 460px); text sits on a fade to midnight. One living element: the valley mist drifts (26s, transform only) from 768px up; still on phones and under reduced motion. Map other genres to it for now; new scenes (truck, dhaba, cinema) are added to its `SCENES` map.
- 2026-11-30 [Claude] Art pass checks: lint and build pass, no console errors at 360 and 1440. Reduced motion: no hero plane moves, drifting petals hidden; phones: planes still, no sideways scroll. Frame timing (headless, dev, 1440, scrolling the hero): median 16.7ms on this branch and on `feat/dusk-journey` alike, but both now show about 40 of 91 frames over 20ms (the machine was under load; the earlier 0/91 could not be reproduced on the old code either). So no regression from this pass, but 60fps is not proven; re-measure on a quiet machine or in a production build. Screenshots: `design/progress/art-before-*`, `art-after-*` (hero at 3 scroll positions, picks normal, mid-flip and flipped, and `art-after-scenes-*` from a temporary preview route that was deleted, not committed).
- 2026-11-30 [Claude] impeccable critique (one pass, single context because the owner asked for no sub-agents): 21/32 (66%, Acceptable; heuristics 7 and 10 n/a for a landing page). Detector on the live page: 53 "shape-assembled illustration" (expected for hand-made SVG, but it is also the honest gap below), 1 "radial spotlight glow" (the picks stage spotlight added in step 2), 1 "overused font" (Instrument Sans, the CLAUDE.md choice, kept).
- 2026-11-30 [Claude] Still short of the reference after the art pass (honest list): (1) the art is still flat geometric shapes with glow on top; the reference has painted texture, varied edges and hand-drawn foliage. Bloom, rim light and grain moved it toward paint, not to it. (2) The hero is now busy: two lanterns, rays, mist, static petals and drifting petals compete; drifting petals still cross the headline. (3) Side pick cards show the same poster face as the centre; the reference shows ornate backs on the side cards. (4) The stage spotlight is a radial gradient the detector calls a reflex decoration. (5) Deodars in the genre scene are stiff spikes. (6) Play trailer and More info still lead to 404 until Codex ships `/title/[id]`. (7) 60fps not proven (see above); Lighthouse not run.
- 2026-11-30 [Claude] Owner decision: the hero's central building (big dome, two minarets, domed hall, arched door) read as a mosque, and religion and movies don't mix for this product. Replaced with a secular desi cinema street (`feat/cinema-hall`): an old single-screen cinema, "Kahani Talkies" (invented name), with a hand-painted billboard (abstract figures, no real film), a bulb marquee, ticket window, poster cases and flat-topped glass doors; haveli rooftops either side with water tanks, TV antennas, jharokhas (flat hoods, no domes), a clothesline and festival light strings; kites; a chai stall and an original truck-art truck on a wet street that reflects the town. Foreground balustrade is now a flat rooftop parapet (no cusped arches, no chhatri dome). Same plane structure and shifts; the town plane (16) holds town, cinema, street and props. New `NightLights` plane (same shift) sits above the veil and fades in via `ScrollGlow`, so windows, marquee, billboard and light strings switch on as night falls; phones and reduced motion keep the still dusk scene. Shared positions in `hero/townData.ts`. Also changed: `PickArt` (picks, poster placeholders, 404) is a curtained cinema screen instead of a pointed arch window; `DuskBackdrop` shows a far cinema skyline; the brand mark and favicon are a small cinema facade (own commit, revertible alone); concept SVG and CLAUDE.md Theme updated, with a "Secular setting" rule.
- 2026-11-30 [Claude] Cinema-hall checks: lint and build pass on the committed branch (built in a clean temporary worktree, because Codex had uncommitted work in the shared folder). No console errors, no sideways scroll at 360 and 1440; reduced motion: no plane moves, veil and night glow stay at 0. Screenshots: `design/progress/cinema-before-*` and `cinema-after-*` (1440 at y 0/450/1100, 360 at y 0/500/1400, 404 page, plus one reduced-motion shot). impeccable critique (single context, owner asked for no sub-agents): 24/32 (75%, Good; was 21/32). Detector: overused font (kept), shape-assembled illustration (59 SVG scenes, expected for hand-made art), radial spotlight (picks stage, pre-existing).
- 2026-11-30 [Claude] Gotcha for both agents: Codex and Claude both worked in `~/Desktop/netkahani` at the same time on the same checked-out branch. Codex's merge of `feat/tmdb-lib` landed on `feat/cinema-hall`, and `git add <folder>` briefly swept Codex's uncommitted `Hero.tsx` edits into a Claude commit (fixed before anything was pushed). Rule: one agent per working folder (use `git worktree add`), and always stage files by name.
- 2026-11-30 [Claude] Still open after the cinema pass: the hero is busy (2 lanterns, 4 kites, 2 light strings, rays, mist, static and drifting petals); the parked truck is muddy under the desktop headline shade; night windows are flat rectangles; the billboard's painted "title" reads as two UI pills. Borderline items outside this job's files, for the owner to judge: the eight-point star lattice on pick card backs (truck art, but also a common Islamic geometric motif) and the mock title "Silent Minaret" (blurb mentions the call to prayer) in `src/data/mock-titles.ts`, which is Codex's data. `DuskBackdrop` change not seen in the browser: `/title/[id]` returned 404 locally during this session.
