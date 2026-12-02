# NetKahani: skills

Skills are instruction packs your agents read before doing a kind of work. They install into this project (not globally), so they only affect NetKahani. They live once in `.agents/skills/` (read by Codex), and `.claude/skills/` holds symlinks to the same folders for Claude Code.

**Rule for agents (also in `CLAUDE.md` section 3):** Skills the owner installs by command are approved. Run the command as given, then record the skill in this file and in `scripts/install-skills.sh`. Do not install skills on your own initiative.

How to vet a skill before installing it:
1. List what a repo contains without installing: `npx skills add <owner/repo> --list`
2. Open its `SKILL.md` on GitHub and skim it. A skill is instructions your agent will follow, and some include scripts, so treat it like code.
3. Prefer official or well-known sources (Anthropic, Vercel, Supabase, Google engineers). Community skills are fine, but read them first.

Keep the active set small. Every installed skill adds its description to what the agent has to consider, and overlapping skills can give conflicting advice. If two disagree, `CLAUDE.md` wins for product and design decisions, and the framework skill wins for API details.

---

## Installed skills
Everything below is installed for Claude Code and Codex. The "Use" column says when it matters.

| Skill | Source | What it does for NetKahani | Use |
|---|---|---|---|
| `frontend-design` | anthropics/skills | Baseline design guidance: bold, intentional UI instead of generic AI looks. | Every new page or component |
| `design-taste-frontend` | Leonxlnx/taste-skill | Sets the design direction before building. Community skill. | Start of each page or section |
| `impeccable` | pbakaus/impeccable | Critique, audit and polish commands, plus an AI-slop detector. | After building, before review |
| `web-design-guidelines` | vercel-labs/agent-skills | Reviews UI code for accessibility, spacing, typography, interaction states and forms. | Review pass after every UI task |
| `userinterface-wiki` | raphaelsalaja/userinterface-wiki | About 150 UI/UX rules (animation, timing, typography, details) reported as file and line findings. Community skill. | Review pass for motion and detail |
| `webapp-testing` | anthropics/skills | Opens the running app with Playwright, clicks through it, and checks the result instead of guessing. | Before calling UI work done |
| `vercel-react-best-practices` | vercel-labs/agent-skills | React and Next.js performance rules. | Writing and reviewing React code |
| `vercel-composition-patterns` | vercel-labs/agent-skills | Component API design: compound components, avoiding piles of boolean props. | Designing or refactoring components |
| `supabase` | supabase/agent-skills | Supabase Auth, client setup for Next.js, CLI. | Not used (local accounts) |
| `supabase-postgres-best-practices` | supabase/agent-skills | Schema, migrations, Row Level Security policies, indexes. | Not used (local accounts) |
| `web-quality-audit`, `performance`, `core-web-vitals`, `accessibility`, `seo`, `best-practices` | addyosmani/web-quality-skills | Six audit skills installed together from one repo. Targets: LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less, Lighthouse accessibility 100. | Milestone 5 |

### Install commands
One command: `bash scripts/install-skills.sh` from the project root (add `--interactive` to answer the installer's questions yourself). It runs exactly these, in this order; keep the two lists the same:
```bash
npx skills add https://github.com/anthropics/skills --skill frontend-design
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
npx skills add pbakaus/impeccable --skill impeccable
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
npx skills add https://github.com/raphaelsalaja/userinterface-wiki --skill userinterface-wiki
npx skills add https://github.com/anthropics/skills --skill webapp-testing
npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-best-practices
npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-composition-patterns
npx skills add supabase/agent-skills --skill supabase
npx skills add supabase/agent-skills --skill supabase-postgres-best-practices
npx skills add addyosmani/web-quality-skills
```

### Adding a skill
When the owner gives an install command: run it, then add a row to the table above, the same command to the list above, and a matching `add ...` line to `scripts/install-skills.sh`.

## Next.js: docs, not a skill
Vercel retired `next-best-practices` when it moved its Next.js skills into the Next.js repo. The same knowledge now ships with Next.js as version-matched docs in `node_modules/next/dist/docs/` (verified for the installed `next@16.4.6`). `next dev` also keeps a small managed block at the end of `AGENTS.md` that points agents at those docs; it only edits text between its own markers and never touches `CLAUDE.md`. On Next.js older than 16.3, `npx @next/codemod@canary agents-md` downloads the docs instead.

## Design skills: who does what
`design-taste-frontend` sets direction, `impeccable` critiques and polishes, and `frontend-design` is the baseline. Our `CLAUDE.md` design tokens and the dusk theme always win if any of them conflict. For example, taste-skill favors real photographs and product UI, but NetKahani uses original layered SVG artwork.
- **Impeccable** (impeccable.style): commands like critique, audit, polish, typeset, colorize, animate, layout. Run its setup/teach step once so it records NetKahani's brand in a PRODUCT.md. Its detector (`npx impeccable detect src/`) flags AI-slop patterns. Use it to critique and polish, not to redesign the theme.
- **taste-skill** (`design-taste-frontend`): use it to set direction for a page or section, then build within our tokens. Skip its other variants unless needed.

## Not recommended for now
- The 10k-websites scroll-video skill: needs paid AI video credits and hosting, and forces plain HTML with no framework, which conflicts with this app.
- Big all-in-one design packs (for example UI/UX Pro Max): useful for some people, but they overlap with the skills above and add Python scripts to the project. Revisit only if you feel the design direction is weak after Milestone 1.
- Ralph loops: save for well-defined, machine-checkable tasks (for example "make lint and build pass") and always set a max iteration count.

## Check it worked
In Claude Code, ask: "Which skills do you have in this project?" Do the same in Codex. If either is missing some, re-run the installer for that skill and select that agent. Commit the installed skill folders and `skills-lock.json` so the setup is the same on every machine.

## Updating
Re-run the same `npx skills add ...` command to update a skill. Don't update in the middle of a milestone; do it between milestones and check the diff.
