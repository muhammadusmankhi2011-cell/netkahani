# Known issues

An honest list of what is still imperfect in NetKahani v1.0.0. None of these stop the site from working.
Details and measurements are in [build-log.md](build-log.md).

## Smoothness and performance
- **The speed guard can fail on a busy Mac.** `npm run test:perf` passed with the current pictures, but one run on 2026-12-03 failed (26 to 34% late frames in the story, limit 15%) while other apps were busy. The cause was never proven. Run it with other apps closed. On 2026-12-04, after the tour change and on a busy Mac, scrolling passed at both sizes; one run had a single 167 ms frame while resting at 1440x900 (limit 100), and the rerun passed.
- **Slow computers.** With the processor slowed 4x, the street is still not smooth (about 1,150 style recalculations per pass, and long tasks near the doorway and the first lobby draw).
- **First visit stall.** There is one 100 to 150 ms stall the first time the lobby cards draw.
- **Lower quality tiers.** The site drops to "medium" or "low" on a slow machine. Low plays every second street frame, and both tiers leave out lanterns, leaves and petals. Tiers never shrink the picture.
- **Decorative loops rest.** After 8 idle seconds the page pauses its decorative loops (`IdleRest`) to save battery.
- **Lantern sway in the lobby is baked still.** With the sway restored, the speed guard failed.
- **One very tall compositor layer** (the content painted over the pinned story) is left as is.

## Autopilot tour
- The tour moves at one even speed (about 360 px a second on a laptop screen), with short planned pauses on Tonight's picks, the coming-soon trailer, today's number one and the poster wall. Its cruising speed is set once, from the page as it is when the tour starts. If chapters further down turn out taller once they load, the tour runs a few seconds longer (measured 85 to 86 s at 1440x900 and 1792x906). A stalled browser frame slows it for a moment instead of making it jump.
- On phones there is no pinned story, so the tour is a plain scroll down the page.

## Tests
- **The e2e test "internal navigation links resolve" is flaky on the dev server.** It asks the dev server for every link on the home page, and the dev server compiles each page on first request. On 2026-12-04 one run aborted mid-response (and stopped the dev server, so the two tests after it could not connect), and a rerun hung for 16 minutes. Every other e2e test passed (36 of 37). A headless crawl of the production build checked 405 internal links and found none broken. A real fix would run this one test against `next start`.
- **Checked for v1.0.0 (2026-12-04):** lint, typecheck and 52 unit tests pass. A fresh clone (`npm ci`, build, picture guard at 1440x900 and 1792x906, headless Home load) passed with no console errors or failed requests. `npm audit` found 0 vulnerabilities.

## Browsers and devices
- **Safari and iPhone are not checked** (WebKit is not installed here). iPhone Safari has no element fullscreen, so the player fills the screen instead.
- **A visible Chrome window was not measured.** All timing was headless with the graphics chip. A visible window, which may run on the Radeon chip, was not.
- **Hover previews** on the Trailers page work with a mouse only. On a touch screen, a tap goes to the title page.

## Navigation and pages
- **Some chapter rail links need JavaScript.** Street, Lobby, Booth and Credits are found by `data-rail`, not an `id`, so with JavaScript off those four links do nothing.
- **Hydration warning in dev mode** on `/trailers`: `ChapterRail` sets `data-rail-id` before the page hydrates. Production is not affected.
- Text typed into a form or the search box before the page becomes interactive can be cleared.
- Dev mode reached over the Wi-Fi address never becomes interactive (`allowedDevOrigins`). Use `npm run view`.

## Accounts and My List (local only)
- No undo after Remove on My List, and the sort choice is not kept in the URL.
- You can't ask for a new recovery code while signed in, or delete an account from the site.
- Sign-in rate limits are kept in memory, so they reset when the server restarts.
- The secure cookie is only set over https. A plain local `npm start` serves http.

## Art and content
- The street and rooms are flat vector art, not painterly.
- Room backdrops come from TMDB, so some are weak (a dark, muddy still on Adventure, a creepy animation still on Family). If TMDB is down, the backdrops fall back to plain gradients.
- The booth has no trailer playing inside the projector beam. A click opens the full player.
- Design-checker findings left (Impeccable `detect`, design pass 3): on Home, 15 stylistic flags (mostly dark glow, kicker labels and assembled-shape illustration). They were judged to be on purpose for the dusk theme and were not changed.

## Not built (out of scope for v1)
- No live deployment: the site runs on the owner's computer only, and a hosted version would need a hosted database.
- No Lighthouse score. Lighthouse is blocked in this environment, so web vitals were measured with `PerformanceObserver`.
- Milestone 5 items not done: a formal accessibility audit, the SEO and Open Graph image, deployment, and a screen recording.
