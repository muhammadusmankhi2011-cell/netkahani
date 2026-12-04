# NetKahani کہانی

**A desi trailer-discovery site with a Netflix-style interface, told as one evening at an old cinema.**

Made by Muhammad Usman

Browse trending films and genres, watch official trailers, search, and keep a personal My List. The home page is a scroll story: you walk up a dusk street in an old desi town, through the doors of a single-screen cinema, into a lobby of tonight's picks, and on through screening rooms, one per genre.

![The dusk street at the top of the home page](docs/screenshots/street.jpg)

> Runs locally on your own computer. Plays official YouTube trailers only (never full movies). Designed and directed by Muhammad Usman, and built with AI coding agents (Claude Code and OpenAI Codex).

## One Evening at the Cinema

The home page has one timeline, and scrolling is the clock.

1. **The street.** Haveli rooftops, kites, a chai stall and a truck-art truck at dusk. As you scroll, the sun sinks, the marquee bulbs light one by one and the camera walks towards the cinema door.
2. **The doorway.** The warm light from the door floods the screen and carries you inside, with no hard cut.
3. **The lobby: Tonight's picks.** Five framed posters turn as you scroll, with a giant "TONIGHT" drifting behind them.
4. **The screening rooms.** Action, Drama, Classics, Adventure, Family and After Dark each get their own mood, backdrop and poster wall. The projection booth shows the next film coming soon.
5. **The Intermission.** A hub at the end: Trailers, Genres, New & Popular, Search, My List, or *Surprise me*.

| Tonight's picks (the lobby) | A genre room | The Intermission hub |
|---|---|---|
| ![Tonight's picks](docs/screenshots/lobby.jpg) | ![A genre room](docs/screenshots/genre.jpg) | ![The Intermission hub](docs/screenshots/intermission.jpg) |

## Features
- **Official trailers.** Every Play button opens the film's official trailer (a YouTube embed from TMDB's video data) in a full-screen player.
- **Genres and rooms.** All 19 TMDB genres with sorting and Load more, plus themed rooms on the home page.
- **Trailers page** (the projection booth): new and upcoming trailers on a reel, with hover previews.
- **Search** that updates as you type, with shareable `/search?q=` links.
- **Title pages** with overview, trailers, cast and "More like this".
- **Local accounts and My List.** Sign up, sign in, sign out everywhere, recovery codes instead of email. Everything is stored in a SQLite file on your computer.
- **Autopilot ("Take the tour").** A hands-free, evenly paced ride (about 85 seconds) from the street to the Intermission. Pause, 2x speed and Stop are on the control bar, and any scroll, click or key hands control back. **Skip to the end** jumps straight to the Intermission.
- **Accessible.** Skip link, landmarks, gold focus rings, keyboard reach for everything, and full support for reduced motion (still pictures, no tour, nothing animates).

## Tech stack
| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 with the brand's own tokens (midnight, maroon, gold), shadcn/ui primitives restyled |
| Type | Fraunces (display), Instrument Sans (UI), Noto Nastaliq Urdu (the کہانی accent) |
| Motion | One shared scroll clock, CSS scroll-driven animations, and `motion` used sparingly |
| Data | TMDB API v3, called on the server only (the key never reaches the browser) |
| Accounts | Node's built-in `node:sqlite`, scrypt password hashes, our own sessions |
| Tests | Node test runner (unit), Playwright (browser, picture and speed guards) |

## Run it
You need Node.js 24 or newer and a free TMDB API key.

```bash
npm install
npx playwright install chromium   # only needed for the browser tests
echo "TMDB_API_KEY=your_tmdb_v3_api_key" > .env.local
npm run view
```

`npm run view` stops any old server, builds the production site and serves it on **http://localhost:3000**. Use `npm run view:fast` to restart without rebuilding. `npm run dev` is for coding only: dev mode is much slower, so don't judge smoothness there.

Get the key from TMDB: Settings → API → "API Key". `.env.local` is git-ignored; never commit it.

### Everyday commands
| Command | What it does |
|---|---|
| `npm run view` | Build and serve the real site on port 3000 |
| `npm run lint` / `npm run typecheck` | Code checks |
| `npm test` | Unit tests (tour pace, passwords, sessions, rate limit, TMDB helpers) |
| `npm run e2e` | Headless browser tests (accounts use a temporary folder, never your `.data`) |
| `npm run test:visual` | Picture guard: the street and lobby must stay as sharp as the stored pictures |
| `npm run test:perf` | Speed guard on the production build (close heavy apps first) |
| `npm run frames` | Re-draw the street pictures after changing the hero or lobby art |

## How it stays smooth
- **The street is a flip-book.** On desktop, the walk to the cinema is 110 pre-drawn frames (rendered from our own vector art) played on one canvas. Frame size follows the screen, up to 3600 px wide, so it stays sharp on retina displays.
- **One clock.** One scroll listener drives every story layer, and only `transform` and `opacity` animate.
- **Far sections skip work.** Long shelves use `content-visibility: auto`, and decorative loops rest after 8 idle seconds.
- **Quality tiers.** A slow machine drops to fewer decorations, never to a blurrier picture.
- **Guards.** `npm run test:perf` fails if story scrolling drops below about 50 to 60 frames a second, and `npm run test:visual` fails if the pictures lose sharpness.

## Accounts (local)
- Accounts are saved in `.data/netkahani.db` inside the project folder, which is git-ignored. Passwords are stored only as salted `scrypt` hashes.
- No email is ever sent. When you sign up you get a **recovery code** once. Forgot password asks for your email and that code.
- To delete every account, stop the server and delete the `.data` folder.
- This design is for one computer. A hosted version would need a hosted database (the code to replace is in `src/lib/db/`).

## Honest notes
- **Runs locally only.** It is not deployed anywhere.
- **Trailers only.** NetKahani never hosts or links to full movies. It plays official trailers from YouTube, using the video data TMDB provides.
- **Original art.** The street, cinema and rooms are our own SVG artwork. Film posters and backdrops come from TMDB.
- **Built with AI agents.** Muhammad Usman designed and directed the project. The code was built with AI coding agents: Claude Code wrote most of it, and OpenAI Codex built the first data layer. The rules the agents follow are in [`CLAUDE.md`](CLAUDE.md), and the full history is in [`docs/build-log.md`](docs/build-log.md).
- **Known limitations** (Safari unchecked, slow-computer smoothness, a few small gaps) are listed in [`docs/known-issues.md`](docs/known-issues.md).

## Project layout
```
src/app/            routes: home, genres, trailers, new-and-popular, search, title/[id], my-list, sign-in/up
src/components/     browse (story, rooms, tour, picks), layout, ui
src/lib/            tmdb, db and auth, the story timeline, tour pace (src/lib/tour/pace.ts)
public/frames/      the street and lobby pictures
e2e/ perf/ visual/  browser tests, speed guard, picture guard
```

## Attribution
This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and images are provided by [TMDB](https://www.themoviedb.org/). Trailers play from YouTube.

## License
[MIT](LICENSE)
