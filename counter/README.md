# Scream Counter

The shared total behind "Say boo" in the xmauimoon case study. GitHub Pages can only serve files, so this one number lives in a small Cloudflare Worker with a Durable Object, on Cloudflare's free plan.

- **The site and the count are separate.** Publishing the website never touches the total.
- **Limits:** one connection can add 30 scares at once, then one more each second. The address used for that stays in memory and is never stored.
- **Deploy:** `npx wrangler deploy` in this folder. Only needed when `worker.js` or `wrangler.toml` changes.
- **Add a historical count:** set `STARTING_COUNT` in `wrangler.toml` and deploy.
- **Address:** the page reads it from `data-counter` on `#xm-stage` in `index.html`.
