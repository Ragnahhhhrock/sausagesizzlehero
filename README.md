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
