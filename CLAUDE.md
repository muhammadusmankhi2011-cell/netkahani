# NetKahani: project instructions (read this first)

NetKahani is a desi-themed video streaming web app. It is a portfolio and learning project by a developer who is comfortable with HTML/CSS and works mostly through AI agents. Explain what you do in plain language, and keep code readable.

This file is shared by every agent. Claude is currently the only active agent and owns all work (Codex built the data layer, then ran out of usage for good on 2026-11-30). `AGENTS.md` points here. Do not let the two drift apart: change rules here only.

## 1. Product in one paragraph
NetKahani is a **trailer-discovery website with a Netflix-style interface** and an illustrated desi theme. Users browse trending and genre rows, open a title to see details, **watch its official trailer**, search, create an account, and keep a personal "My List". Content comes from TMDB (metadata, posters, trailers). The brand is original: **NetKahani**, with the Urdu word کہانی (kahani, "story") as an accent.

Decision (final for now): the site is about **trailers**. The Play button always opens an official trailer (YouTube embed, using the video data TMDB provides). We do not host or link to full-length movies at all. This keeps the project legal, free to run, and strong as a portfolio piece.

Out of scope: hosting or linking to full-length movies (licensed or not), payments, DRM, live TV.

## 2. Stack (decided; don't swap without asking)
| Area | Choice |
|---|---|
| Framework | Next.js, latest stable, App Router, TypeScript (strict) |
| Styling | Tailwind CSS (theme tokens in section 6) |
| UI primitives | shadcn/ui (Radix-based; components are copied into the repo, so we own and restyle them) |
| Animation | `motion` package, used sparingly |
| Fonts | `next/font` (Google Fonts), weights trimmed |
| Data | TMDB API v3, called server-side only |
| Auth + DB | Local only: Node's built-in `node:sqlite`, our own sessions (`src/lib/db`, `src/lib/auth`). No online service (owner decision, 2026-12-02) |
| Hosting | Runs on the owner's computer; not published. A hosted version would need a hosted database |
| Package manager | npm |

Use the versions that `package.json` pins. Before using any API from Next.js, React, Tailwind or Node, check the installed version's docs or the skill for it. Do not write code from memory for fast-moving APIs.

## 3. Skills to use (installed in this project)
Load the relevant skill before doing that kind of work:
- `frontend-design`: baseline guidance for any new page, component or visual change. Follow its "pick a bold direction" guidance, but stay inside the NetKahani design tokens below.
- `design-taste-frontend` (taste-skill): sets the design direction before a page or section is built.
- `impeccable`: critique, audit and polish passes on UI that already exists.
- `vercel-react-best-practices`: performance and review passes.
- `vercel-composition-patterns`: component API design and refactors (compound components, avoiding piles of boolean props).
- `web-design-guidelines`: run as a review pass after every UI task (accessibility, spacing, typography, interaction states, forms).
- `userinterface-wiki`: review animation, timing, typography and interface details; it reports file and line findings.
- `webapp-testing`: after UI work, open the running app with Playwright and check it in a real browser at 360px and desktop widths before calling a task done.
- `supabase` and `supabase-postgres-best-practices`: installed but no longer used (accounts are local since 2026-12-02).
- Web quality skills (`web-quality-audit`, `accessibility`, `performance`, `core-web-vitals`, `seo`, `best-practices`): final pass in milestone 5.

**Next.js APIs (no skill):** Vercel retired the `next-best-practices` skill. Use the docs that ship with the installed Next.js version, in `node_modules/next/dist/docs/` (verified: 475 guides for the installed `next@16.4.6`). `next dev` keeps a managed block between `<!-- BEGIN:nextjs-agent-rules -->` and `<!-- END:nextjs-agent-rules -->` at the end of `AGENTS.md`, and re-adds it if removed. It never touches `CLAUDE.md` or the rest of `AGENTS.md`. Leave that block as it is and commit it.

**Design skills, who does what:** `design-taste-frontend` sets direction, `impeccable` critiques and polishes, and `frontend-design` is the baseline. When they conflict with each other or with this file, the NetKahani design tokens and the dusk theme in section 6 win.

**Installing skills:** Skills the owner installs by command are approved. Run the command as given, then record the skill in `SKILLS.md` and `scripts/install-skills.sh`. Do not install skills on your own initiative. `SKILLS.md` has the full list with sources and install commands; keep the active set small.

Libraries policy: prefer plain CSS (scroll-snap for the title rows) over adding a carousel package. Animated component packs (Magic UI, Aceternity UI and similar) are raw material only: restyle everything to our tokens and never ship one as-is, because their stock look is widely recognized and reads as template.

If a skill and this file disagree, this file wins for product decisions; the skill wins for framework API details.

## 4. Project layout
```
src/
  app/                 routes (page.tsx, layout.tsx, loading.tsx, error.tsx)
    (browse)/          home, genre, search, title/[id]
    (auth)/            login, signup
    api/               route handlers only if a Server Action won't do
  components/
    ui/                generic pieces (Button, Modal, Skeleton)
    browse/            Hero, Row, TitleCard, TrailerModal, SearchBar
    layout/            Navbar, Footer
  lib/
    tmdb.ts            all TMDB calls and response types
    db/                the only SQL (store.ts) and the one shared connection
    auth/              passwords, sessions, rate limit, server actions
    utils.ts
  types/               shared TypeScript types
public/                logo, favicon, static images
```
Keep files under about 200 lines. Split when they grow.

## 5. Coding rules
1. TypeScript strict. No `any`; use real types or `unknown` and narrow.
2. Server Components by default. Add `"use client"` only for state, effects, event handlers or browser APIs, and keep client components small and as low in the tree as possible.
3. All TMDB calls go through `src/lib/tmdb.ts`. The API key is read from `process.env.TMDB_API_KEY` on the server and never reaches the browser.
4. Use `next/image` for posters, with the TMDB image host allow-listed in `next.config`.
5. Every data-driven view needs a loading state (skeleton) and an error state.
6. Accessibility: semantic HTML, alt text on images, visible focus rings, keyboard-reachable controls, contrast of at least 4.5:1 for body text.
7. No new dependency without a one-line reason in the PR/commit message.
8. No secrets in code, logs, commits or prompts. Env files are `.env.local` (ignored); `.env.example` lists the names only.
9. Content rule: only TMDB metadata and trailers, public-domain videos, or the owner's own videos.
10. Comments explain *why*, not *what*. For anything non-obvious, add a short plain-language note, because the owner is learning.
11. **Never lower visual quality to gain performance. Find the real cost. Quality changes need before and after images.** The street's pictures come from `npm run frames` (sets and options: README, "Street pictures"); the frame size follows the screen (`src/lib/story/frameSize.ts`), never the quality tier. After any change near the story, run `npm run test:visual` and `npm run test:perf`.

## 6. Design tokens (original brand; do not copy Netflix)
- Background: midnight blue `#0B1020`; raised surfaces `#141B33`
- Brand maroon: `#7A1630`; hover `#951C3C`
- Accent gold: `#E6B450`; soft gold `#F3D58A`
- Text: warm off-white `#F4EFE6`; muted `#B9B2A3`
- Never use Netflix red (`#E50914`) or a pure black background as the main look.
- Fonts: a serif display face for headings (cinematic feel) and a clean sans for UI. Do not use Netflix Sans or a close clone. Starting candidates (confirm by looking at them in the browser): Fraunces for display, Instrument Sans for body, Noto Nastaliq Urdu for the کہانی accent. Not Inter, Roboto or Playfair Display as the headline face.
- Details: rounded corners, soft gold glow on focus/hover, subtle film-grain or truck-art-inspired patterns used sparingly. Urdu text (کہانی) in a Nastaliq-style font as an accent in the logo and hero only.
- Responsive from 360px wide up. Test mobile first.

### Theme: illustrated desi dusk (decided)
Mood reference (not to be copied): an illustrated landing page that scrolls from a dusk scene into a dark, ornate content area, with framed cards and floating light particles. We use that mood with our own desi setting and our own artwork. Never reuse artwork, characters, logos or names from the reference videos.
- **Hero:** a layered illustrated scene at dusk on an old desi cinema street (rose to violet to midnight sky, a single-screen cinema with a hand-painted billboard and a bulb-lit marquee under an invented name, haveli rooftops with water tanks, antennas, jharokhas and festival lights, kites, a chai stall and a truck-art truck on a wet street, hanging lanterns, jali-pattern pillars, marigold petals drifting). As the user scrolls and night falls, windows and the marquee light up. The concept mock-up is `design/hero-dusk-concept.svg`. The navbar, headline and buttons in that file are layout hints only; build them as real HTML, not as part of the image.
- **Secular setting (owner decision):** nothing in the art may read as a place of worship, from any angle or scroll position: no domes, minarets, onion roofs, crescents, star-and-crescent motifs or mosque-style pointed arches. Jali lattice, marigolds and the Urdu word کہانی stay.
- **Scroll journey:** as the user scrolls, the scene's layers move at different speeds (parallax) and the bottom fades into the midnight browse area where the Netflix-style rows live. Later scenes (planned): snow peaks at dawn, a painted truck on the highway, a chai dhaba at night. Each scene can map to a genre.
- **Title cards:** on hover or focus, a card gets an ornate frame (truck-art or jali-lattice border with a gold edge). The detail view shows a larger framed card with the trailer and a glowing Watch trailer button.
- **Featured carousel:** a "Tonight's picks" row may use a card-flip effect.
- **Where illustration is used:** the landing hero, short transitions when opening a title or changing genre, and loading and empty states. **Where it is not:** the title rows, search results and My List stay clean, fast and utilitarian like Netflix.
- **Artwork method:** original layered SVG (small files, sharp at any size), grouped by id so layers can be animated separately. No AI-generated or stock art unless the owner approves it.
- **Dusk gradient tokens (hero only):** top `#171338`, mid `#4a2468`, rose `#b43f6d`, coral `#ee7f6b`, horizon gold `#f7bf7a`. Everything below the hero uses the standard tokens above.
- **Phones and reduced motion:** show a still, composed version of the hero (no parallax), and keep the page fully usable without any animation. Parallax is built in its own milestone, after the static version works.

### Design direction: what "expensive" looks like
- Commit to ONE direction drawn from the brand's world (kahani, chai evenings, old cinema halls, truck art) and let it drive color, type, motion and imagery together.
- Invent ONE signature element unique to NetKahani and spend the boldness there; keep everything else quiet. Test it: if removing it wouldn't change the page, it isn't a signature. **Decided:** the signature element is the illustrated dusk scroll journey described in the Theme section above.
- No two neighboring sections share the same layout skeleton (don't stamp "kicker, headline, lede, grid" twice in a row).
- The accent (gold) appears in rare doses: primary buttons, focus states, one or two emphasis moments. An accent that is everywhere is not an accent.
- The page background is never pure `#000` or `#fff`; keep it tinted (midnight blue).
- Avoid the stock "AI-made" looks: cream + serif + terracotta; near-black + acid green; near-black + amber + high-contrast serif; hairline-border brutalism. Our maroon/gold/midnight direction is chosen on purpose, so keep it distinctive and don't drift into these.
- Never use Inter or Roboto as the display/heading font. Pick a face with character; keep the body face quiet.

### Motion rules
- Nothing snaps: every appearance, hover and state change eases. Define two easing curves as tokens and reuse them.
- Animate only `transform` and `opacity`.
- Entrances are choreographed (children arrive in sequence, roughly 60 to 150ms apart), and they retire cleanly (no leftover delays that make hovers lag).
- At most one subtle "living" element per section (slow glow or drift, 4s or longer).
- Honor `prefers-reduced-motion` completely, including live changes: show final states, stop loops.
- Use `overflow-x: clip` on `html` and `body` so nothing scrolls sideways.

### Quality floor (every page, every time)
- Contrast is computed, not guessed: 4.5:1 for body text, 3:1 for large text and interface borders.
- Semantic landmarks (`nav`, `main`, `footer`), a skip-to-content link, a real heading hierarchy, and `aria-hidden="true"` on purely decorative elements.
- Visible `:focus-visible` styling in the accent color. Touch targets at least 44px on touch devices.
- Real `<title>`, meta description, `theme-color`, and an SVG favicon of the brand mark. Open Graph tags use absolute URLs (set at deploy time).
- Trim web fonts to the weights actually used; use `next/font`.
- Decorations never collide with content, and hide on short screens when they have no room.
- Text rows align on the baseline when they sit side by side.

## 7. Data model (local SQLite, `.data/netkahani.db`)
- `users` (id, email unique and lowercased, display_name, password_hash, recovery_hash, created_at)
- `sessions` (id = SHA-256 of the cookie token, user_id, expires_at)
- `my_list` (id, user_id, tmdb_id, media_type, added_at; unique on user_id + tmdb_id + media_type)
- There is no Row Level Security here, so every My List query must take the user id from the verified session, never from the request.
Store TMDB ids, not copies of movie data. Never import `src/lib/db` into client code or `proxy.ts`.

## 8. Definition of done (every task)
- It runs: the feature works with no console errors (headless check).
- `npm run lint` and `npm run build` both pass.
- Loading, empty and error states exist where relevant.
- Works at mobile and desktop widths.
- `PLAN.md` is updated (box ticked, notes added if a decision was made).
- Changes are committed on a feature branch with a clear message.

## 9. Working with another agent
- Read `PLAN.md` and the Notes log before starting. Work only on the current milestone.
- Claim a task by writing your agent name next to it in `PLAN.md` before you edit files. Don't touch files another agent has claimed.
- Branch per task: `feat/<short-name>`. Never commit directly to `main`.
- Reviewer agent: read the diff, run lint and build, and list problems as: bug / risk / nit. Don't rewrite the author's work unless asked.
- Don't reformat or rename files you weren't asked to change.
- One agent per working folder: two agents sharing one folder share one checked-out branch and one set of uncommitted changes, which mixes their work (it happened on 2026-11-30). Give a second agent its own `git worktree`, and always stage files by name.

## 10. When unsure
Ask the owner a short question instead of guessing, especially for: new dependencies, schema changes, deleting files, anything touching auth or secrets.


## Starting the site (from the owner)
When the owner asks to start, run, open or show the site, use `npm run view` (never `npm run dev`). Never leave a dev server running after finishing a task unless asked. Never open a browser window.
`npm run view` stops anything on ports 3000 and 3001, rebuilds, and serves the production site on http://localhost:3000 (`npm run view:fast` skips the rebuild when nothing changed). `npm run dev` is for coding only and is much slower.

## Browser rule (from the owner)
Never open a browser window or tab on the owner's screen, and never tell the owner to open the site as part of a task. Do all checks headless (Playwright without a visible window). Start the dev server only if you need it for checks, and stop it when you're done unless asked. The owner opens the site themselves when they want to look. This replaces any earlier instruction to open the site in a browser.
