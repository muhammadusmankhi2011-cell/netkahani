# NetKahani

A desi-themed, illustrated trailer-discovery web app with a Netflix-style interface: browse trending titles and genres, watch official trailers, search, and keep a personal "My List". Built as a portfolio and learning project with Claude and Codex working side by side.

> Status: setup stage. Progress lives in [`PLAN.md`](PLAN.md). Rules for the AI agents live in [`CLAUDE.md`](CLAUDE.md) and [`AGENTS.md`](AGENTS.md).

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Supabase · TMDB API · Vercel

---

## Setup guide

Do the steps in order. Total time: about 20 minutes.

### Step 0: Requirements
- Node.js 20 or newer (`node -v`)
- Git (`git --version`)
- VS Code
- Claude Code and Codex installed and signed in
- Free accounts: GitHub, TMDB (themoviedb.org), Supabase, Vercel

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
- `supabase-postgres-best-practices` (database and RLS, Milestone 4)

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
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: see [Set up Supabase in 10 minutes](#set-up-supabase-in-10-minutes) below. The site works without them; only accounts and My List stay off.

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

## Set up Supabase in 10 minutes

Accounts and My List need a free [Supabase](https://supabase.com) project. Without it, everything else still works and the account pages say "Accounts are not set up yet". Supabase changes its screens now and then; if a button has moved, search the dashboard for the name in **bold**.

**1. Create the project.** Sign in at supabase.com, click **New project**, name it `netkahani`, let it generate a database password (save it in your password manager), pick the region closest to you, choose the **Free** plan, and wait about two minutes.

**2. Create the tables (copy and paste SQL).** In the left sidebar click **SQL Editor**, then **New query**. Open each file below in VS Code, copy everything, paste it into the query box and click **Run**. Do them **one at a time, in this order** (each should say "Success"):

1. `supabase/migrations/20261130134254_profiles.sql`
2. `supabase/migrations/20261130134508_watchlist.sql`
3. `supabase/migrations/20261130134522_user_rls.sql`
4. `supabase/migrations/20261201175242_my_list_compatibility.sql` (renames `watchlist` to `my_list`)

If Supabase warns about a "destructive" statement on file 4, that is the `drop policy` lines; they are replaced right below, so run it. Run each file only once. Do **not** run `supabase/tests/my_list_rls_test.sql`: that is a test, not a table.

Check: **Table Editor** should now list `profiles` and `my_list`, both marked as having RLS (Row Level Security, the rule that each person only sees their own rows).

**3. Copy the URL and key.** Click **Connect** at the top of the project (or **Project Settings → API Keys**). You need:
- the **Project URL** (looks like `https://abcdefgh.supabase.co`)
- the **publishable** key (starts with `sb_publishable_`; the older **anon** key also works)

Never use the **secret** or **service_role** key here.

**4. Put them in `.env.local`** (in the project folder; if it does not exist, run `cp .env.example .env.local`):

```bash
NEXT_PUBLIC_SUPABASE_URL=paste-the-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=paste-the-publishable-key-here
```

Then stop `npm run dev` (Ctrl+C) and start it again. These values are read when the app starts. Never commit this file or paste its contents into a chat.

**5. Tell Supabase where your site lives.** Go to **Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000`
- **Redirect URLs** → **Add URL**: add both `http://localhost:3000/auth/callback` and `http://localhost:3000/**` (the second one lets our links carry "where to go next" after the address)

**6. Make local testing easy (optional).** Go to **Authentication → Sign In / Providers → Email** and switch **Confirm email** off, then save. New accounts are then signed in at once. Switch it back on before you publish the site. With it on, new users see "Check your email" and must click the link.

**Try it:** open http://localhost:3000/sign-up, make an account, press the **+** on a poster, then open **My List**.

**Good to know**
- Supabase's built-in email sender allows only a few emails per hour. If you see "Too many tries", wait, or add your own SMTP sender later.
- Email links (confirm, magic link, reset password) must be opened in the **same browser** that asked for them.
- When you deploy, set `NEXT_PUBLIC_SITE_URL` to your site's address and add `https://your-site/**` to the Redirect URLs.

---

## Everyday commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run lint` | Check code quality |
| `npm run build` | Production build (run before merging) |
| `npm run typecheck` | Check the TypeScript types |
| `npm test` | Unit tests (validation, redirects, errors, TMDB helpers) |
| `npm run e2e` | Headless browser tests; uses a fake account service, so no keys are needed |
| `git switch -c feat/<name>` | Start a new task branch |

## Project structure
See `CLAUDE.md`, section 4.

## Security notes
- `.env*` files are git-ignored. Only `.env.example` (names, no values) is committed.
- TMDB is called only from the server. The key must never appear in the browser.
- Never paste keys into AI prompts. If a key leaks, rotate it in the provider's dashboard.

## Attribution
This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and images are provided by TMDB.
