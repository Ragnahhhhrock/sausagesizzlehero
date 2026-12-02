# Sausage Sizzle Hero

A mobile-first sausage sizzle stand simulator. Set up the marquee, BBQ, esky and sauces, then grill to order in real time — onions before sausage, no burnt snags, right sauce every time.

Live at **https://sausagesizzlehero.com**

## Hosting

Static site served by Cloudflare Workers (static assets) from `public/`. Every push to `main` deploys automatically via Cloudflare Workers Builds.

Local preview:

```sh
npx wrangler dev
```
