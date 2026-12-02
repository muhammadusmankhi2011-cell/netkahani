# NetKahani: instructions for coding agents

Single source of truth: **`CLAUDE.md`**. It applies to every agent, not only Claude. Read these in order before changing anything:
1. `CLAUDE.md` (rules, stack, design tokens, definition of done)
2. `PLAN.md` (current milestone, task claims, notes log)

## Quick rules (any agent)
- Stack: Next.js App Router + TypeScript (strict) + Tailwind + local SQLite accounts (`node:sqlite`) + TMDB.
- Use the project's installed skills (`frontend-design`, `vercel-react-best-practices`) before writing code in those areas. For Next.js, read the bundled docs in `node_modules/next/dist/docs/`. Don't write framework code from memory.
- Server Components by default. TMDB calls only in `src/lib/tmdb.ts`, server-side.
- Secrets only in `.env.local`. Never print or commit them.
- Original branding only: midnight blue, maroon and gold. No Netflix red, logo or font.
- Before you finish: `npm run lint` and `npm run build` must pass.
- Claim a task in `PLAN.md` before editing, work on a `feat/*` branch, never on `main`.
- Explain non-obvious changes in plain language; the owner is learning.
- When the owner asks to start, run, open or show the site, use `npm run view` (never `npm run dev`). Never leave a dev server running after finishing a task unless asked. Never open a browser window.

## Who works on this project
- Claude is the only active agent and owns everything: UI, data layer (TMDB, local accounts), routes, tests and docs.
- Codex built the TMDB data layer, the Supabase schema and the first title, genre, search and trailer work, then ran out of usage for good (2026-11-30). It owns nothing now.
- If another agent is ever added: one agent per working folder (`git worktree add`), stage files by name, and review each other's diff before merge.

If this file and `CLAUDE.md` ever disagree, `CLAUDE.md` wins. Tell the owner so it can be fixed.

Product note: NetKahani is trailers only. Play opens an official trailer (YouTube embed via TMDB videos). Never add full-length movie sources. `getBestTrailer(videos)` in `src/lib/trailer.ts` picks the official YouTube Trailer, else Teaser, else null. Theme and signature element: see CLAUDE.md.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Browser rule (from the owner)
Never open a browser window or tab on the owner's screen, and never tell the owner to open the site as part of a task. Do all checks headless (Playwright without a visible window). Start the dev server only if you need it for checks, and stop it when you're done unless asked. The owner opens the site themselves when they want to look. This replaces any earlier instruction to open the site in a browser.
