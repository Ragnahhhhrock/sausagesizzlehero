# Sausage Sizzle Hero

The first-person game lives in public/index.html. Start with Free Cook to learn the tongs. Tap empty iron to load, hold and slide to move, flick upward to toss, or sweep from empty metal across FLIP labels. The left side cooks faster. Tap LIFT or drag onto bread. Tap onions, draw sauce from the bottle and tap a customer. Tap a topping again to remove it. All funds are fictional.

Saturday and Community run for three minutes or until three walk-offs. Daily uses a shared Perth-date order sequence. Endless continues until three walk-offs. The browser stores personal bests and campaign progress. Arcade and Classic are archived. Their public URLs redirect to the current game.

## Development

Run npm ci and npm run build to compile src/game.ts into public/game.js. Use npm test with Edge installed, or set BROWSER to a Playwright Chromium channel. Set GAME_URL to test a deployed build. SHORT=1 skips waiting for the shift to end.

Three.js is MIT licensed. Rapier is Apache 2.0 licensed. See the bundled licence files. Artwork provenance and release notes are in design/README.md.

## Earlier Arcade version
# Sausage Sizzle Hero

A mobile-first arcade game where you run the Saturday sausage sizzle at the hardware store. Flip snags, nail every order, keep the queue happy and raise money for the club.

Live at **https://sausagesizzlehero.com**

## How it plays

- **One-tap controls**: tap the tray to put a snag on, tap a snag to flip it, then tap it again when it glows green to move it into bread. Tap a sauce or drink to add it, then tap the customer to serve (or drag the bread to them).
- **Timing skill**: a heat bar under each snag shows the underside. Flipping inside the band is a *Perfect flip*, which builds your streak. A bigger streak multiplies your tips.
- **Saturday roster**: five shifts that add one mechanic each: Opening up → Onions on → Cold drinks → Tradie rush → Lunch rush (with seagulls). Hit the $ goal to earn 1–3 stars and unlock the next shift.
- **Upgrades**: spend stars on a bigger hotplate, an extra bread board, free cuppas for the queue, Bev on onions, or a big charity sign.
- **Endless arvo**: unlocks after Lunch rush. There's no clock and the queue keeps speeding up. Three walk-offs and you're done.

The original 3D first-person prototype is still playable at `/classic/`.

## Dev

Single static file: `public/index.html` (canvas 2D, no dependencies). Add `#fast` to the URL to run at 4× speed and expose `window.__ssh()` for testing.

## Hosting

Static site served by Cloudflare Workers (static assets) from `public/`. Every push to `main` deploys automatically via Cloudflare Workers Builds.

```sh
npx wrangler dev
```
