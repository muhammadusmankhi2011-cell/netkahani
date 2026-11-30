# NetKahani: instructions for Codex and other agents

Single source of truth: **`CLAUDE.md`**. It applies to every agent, not only Claude. Read these in order before changing anything:
1. `CLAUDE.md` (rules, stack, design tokens, definition of done)
2. `PLAN.md` (current milestone, who owns which task, notes log)

## Codex quick rules
- Stack: Next.js App Router + TypeScript (strict) + Tailwind + Supabase + TMDB.
- Use the project's installed skills (`frontend-design`, `vercel-react-best-practices`, `supabase-postgres-best-practices`) before writing code in those areas. For Next.js, read the bundled docs in `node_modules/next/dist/docs/`. Don't write framework code from memory.
- Server Components by default. TMDB calls only in `src/lib/tmdb.ts`, server-side.
- Secrets only in `.env.local`. Never print or commit them.
- Original branding only: midnight blue, maroon and gold. No Netflix red, logo or font.
- Before you finish: `npm run lint` and `npm run build` must pass.
- Claim a task in `PLAN.md` before editing, work on a `feat/*` branch, never on `main`.
- Explain non-obvious changes in plain language; the owner is learning.

## Suggested lanes (adjust in PLAN.md)
- Claude: UI, components, design polish, accessibility, explanations.
- Codex: data layer (TMDB, Supabase), types, utilities, tests, refactors.
- Each reviews the other's diff before merge.

If this file and `CLAUDE.md` ever disagree, `CLAUDE.md` wins. Tell the owner so it can be fixed.

Product note: NetKahani is trailers only. Play opens an official trailer (YouTube embed via TMDB videos). Never add full-length movie sources. Codex lane includes a `getBestTrailer(videos)` helper (official YouTube Trailer, else Teaser, else null). Theme and signature element: see CLAUDE.md.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
