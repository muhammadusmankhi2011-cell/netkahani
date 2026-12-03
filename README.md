# NetKahani

A desi-themed, illustrated trailer-discovery web app with a Netflix-style interface: browse trending titles and genres, watch official trailers, search, and keep a personal "My List". Built as a portfolio and learning project with Claude and Codex working side by side.

> Status: setup stage. Progress lives in [`PLAN.md`](PLAN.md). Rules for the AI agents live in [`CLAUDE.md`](CLAUDE.md) and [`AGENTS.md`](AGENTS.md).

## Look at the site (the smooth way)

```bash
npm run view
```

One command: it stops any old server, rebuilds the site and starts it on **http://localhost:3000**. Open that address yourself; press **Ctrl+C** in the terminal to stop. Use `npm run view:fast` to restart without rebuilding when no code changed.

The home page tour's timing is one table: `src/lib/tour/pace.ts`. Add `?perf=1` to the address to see live speed numbers (press P to copy them).

`npm run dev` is only for coding. Dev mode is much slower, so don't judge smoothness there.

For agents: when the owner asks to start, run, open or show the site, use `npm run view` (never `npm run dev`). Never leave a dev server running after finishing a task unless asked. Never open a browser window.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · SQLite (built into Node) · TMDB API

---

## Setup guide

Do the steps in order. Total time: about 20 minutes.

### Step 0: Requirements
- Node.js 24 or newer (`node -v`); the accounts database is built into it
- Git (`git --version`)
- VS Code
- Claude Code and Codex installed and signed in
- Free accounts: GitHub and TMDB (themoviedb.org)

### Step 1: Put the starter files in place
This folder (`netkahani`) already contains `CLAUDE.md`, `AGENTS.md`, `PLAN.md`, `README.md`, `.gitignore` and `.env.example`. Open it in VS Code (File → Open Folder), then open the integrated terminal and start the repo:

```bash
git init -b main
```

### Step 2: Install the AI skills (before any code)
Skills are instructions your agents read before doing a kind of work. The complete list, with the milestone each one belongs to, is in [`SKILLS.md`](SKILLS.md). Read each skill's `SKILL.md` on GitHub before installing. The core ones are:

```bash
# Design quality (Anthropic)
npx skills add https://github.com/anthropics/skills --skill frontend-design

# React and Next.js performance rules (Vercel)
# (Next.js API guidance now ships inside Next.js itself: node_modules/next/dist/docs/)
npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-best-practices

# UI review: accessibility, spacing, typography, interaction states (Vercel)
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
```

Optional taste layer: **Impeccable** (impeccable.style) adds audit, critique and polish commands and works with both Claude Code and Codex. Follow the install instructions on its own site, read what it installs first, and only add it once the basics above work.

The installer asks which agents to install for. Select both **Claude Code** and **Codex**. It installs into hidden folders inside this project (for example `.claude/skills/`), so nothing leaks into your other projects.

Add these two when you reach the matching milestone (search the skill name on skills.sh or GitHub to get the current install command, and read it before installing):
- `vercel-react-best-practices` (performance and review pass, Milestone 2 onward)

**Check it worked:** start Claude Code in this folder and ask, "Which skills do you have in this project?" Do the same with Codex. If one doesn't list them, re-run the installer and select that agent.

Optional: Claude Code also has an official plugin version of `frontend-design`. You don't need both; the skill above is enough.

### Step 3: Scaffold the app
The folder already has files, so create the app in a temporary folder and move it in:

```bash
npx create-next-app@latest netkahani-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Then, from the project folder:
1. Move everything from `netkahani-app/` into this folder, **except** its `.gitignore` and `README.md` (keep ours). Include hidden files such as `.eslintrc*` / `eslint.config.*` if present.
2. Delete the empty `netkahani-app/` folder.
3. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. You should see the default Next.js page.

### Step 3b: UI foundations
Run these in the project folder (check each tool's current docs if a command has changed):

```bash
npx shadcn@latest init          # accessible, restylable UI primitives; accept the defaults
npx shadcn@latest add button dialog skeleton
npm install motion              # animation library, used sparingly
```

Then restyle the shadcn components to the NetKahani tokens in `CLAUDE.md` before using them. Stock shadcn styling is the quickest way to end up looking generic.

### Step 4: Environment variables
```bash
cp .env.example .env.local
```
Fill in `.env.local` (never commit it):
- `TMDB_API_KEY`: TMDB account → Settings → API. Use the "API Read Access Token" or the API key, whichever your `tmdb.ts` expects.
That is the only key. Accounts and My List need no setup: see [Accounts (local)](#accounts-local) below.

### Step 5: First commit and GitHub
```bash
git add .
git commit -m "Initial NetKahani setup"
git remote add origin https://github.com/<your-username>/netkahani.git
git push -u origin main
```
From here on, every task happens on a branch (`git switch -c feat/hero-banner`).

### Step 6: Start building
Open `PLAN.md`, claim the first Milestone 1 task, and give each agent a prompt like:

> Read CLAUDE.md and PLAN.md. Use the frontend-design skill and the bundled Next.js docs. Build the Navbar from Milestone 1 on branch `feat/navbar`, follow the definition of done, and explain what you changed in plain language.

Reviewer prompt for the other agent:

> Read CLAUDE.md. Review the diff of branch `feat/navbar` against `main`. Run lint and build. List issues as bug / risk / nit. Don't change code unless I ask.

---

## Accounts (local)

Accounts and My List work as soon as you run `npm run dev`. No online service, no keys, no setup.

**How it works**
- Your accounts are saved in a SQLite database file, `.data/netkahani.db`, inside the project folder. It is made the first time someone uses an account page or button.
- Passwords are never saved. Only a salted `scrypt` fingerprint of each password is.
- Signing in puts a random token in a cookie that page scripts cannot read. It lasts 30 days and renews while you keep visiting. The account menu has **Sign out** and **Sign out everywhere**.
- No email is ever sent. When you create an account you are shown a **recovery code** once. If you forget your password, **Forgot password** asks for your email and that code, then gives you a new code. Lose both and that account cannot be recovered.
- After 5 wrong tries for one email, you wait 15 minutes (restarting the server also clears this).

**Where your data is, and how to reset it**
- Everything stays on this computer. `.data/` is in `.gitignore`, so it is never committed or pushed.
- To delete every account and list: stop the server, delete the `.data` folder, start again. (It holds the database file and two small helper files beside it.)
- To keep it somewhere else, set `NETKAHANI_DATA_DIR` to a folder before starting the server.

**One honest limit:** this design is for running on your own computer. A hosted version (Vercel and other serverless hosting) cannot keep a local file between visits, so publishing the site with accounts would need a real hosted database. All the database code is in `src/lib/db/`, so that is the part you would replace.

`npm run dev` also prints a "Network" address. Other devices on your Wi-Fi may be able to reach the site there, so stop the server when you are done.

---

## Everyday commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run lint` | Check code quality |
| `npm run build` | Production build (run before merging) |
| `npm run test:perf` | Speed guard on the production build (close heavy apps first) |
| `npm run test:visual` | Picture guard: the street and lobby must stay as sharp as the stored pictures |
| `npm run frames` | Rebuild the street pictures after changing hero or lobby art (about 6 minutes) |
| `npm run typecheck` | Check the TypeScript types |
| `npm test` | Unit tests (passwords, sessions, rate limit, validation, TMDB helpers) |
| `npm run e2e` | Headless browser tests; accounts go in a temporary folder, never your `.data` |
| `git switch -c feat/<name>` | Start a new task branch |

## Street pictures (`npm run frames`)

On a desktop the walk to the cinema is 110 pre-drawn pictures played on a canvas. `npm run frames` photographs them from the vector art in a headless browser.

| Set | Pixels | For | In git |
|---|---|---|---|
| `public/frames/1920/` | 1920x1200 | ordinary (non-retina) 16:10 or 16:9 screens | yes |
| `public/frames/2880/` | 2880x1800 | retina full-screen windows | yes |
| `public/frames/wide-2880/` | 2880x1440 | wide windows (at least 1.8 times as wide as tall) | yes |
| `public/frames/lobby/` | 1920, 2880, 3600 | the lobby, both shapes | yes |
| `public/frames/wide-3600/` | 3600x1800 | wide retina windows (built with `FRAME_SIZES=3600`) | yes |
| `public/frames/3600/` | 3600x2250 | 16:10, only with `?quality=ultra` | no |

Options: `FRAME_SIZES=3600` builds only those widths, `FRAME_QUALITY=90` sets JPEG quality, `FRAME_COUNT=110` the number of camera positions, and `FRAME_FORCE=1` rewrites every file (otherwise files that would not visibly change are left alone, so git does not store the same picture twice; use it after changing JPEG settings). To compare by eye, add `?frames=1920` or `?quality=ultra` to the address, with `?perf=1` for live numbers.

After changing the art: run `npm run frames`, then `FRAME_SIZES=3600 npm run frames`, then `UPDATE_PICTURES=1 npm run test:visual`, and look at `visual/baseline/` before committing.

## Project structure
See `CLAUDE.md`, section 4.

## Security notes
- `.env*` files are git-ignored. Only `.env.example` (names, no values) is committed.
- TMDB is called only from the server. The key must never appear in the browser.
- Never paste keys into AI prompts. If a key leaks, rotate it in the provider's dashboard.

## Attribution
This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and images are provided by TMDB.
