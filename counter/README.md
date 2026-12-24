# Scream Counter

The shared total behind "Say boo" in the xmauimoon case study. GitHub Pages can only serve files, so this one number lives in a small Cloudflare Worker with a D1 database, on Cloudflare's free plan.

- **The site and the count are separate.** Publishing the website never touches the total.
- **Address:** the page reads it from `data-counter` on `#xm-stage` in `index.html`.
- **Set up by hand** in the Cloudflare dashboard, so changing `worker.js` here doesn't change the live one. Paste the new code into the Worker `scream-counter` (Edit code, then Deploy).
- **Worker bindings:** `DB` is the D1 database `scream-counter`, made with `schema.sql`. `LIMIT` is a rate limiter: 60 per 60 seconds for each connection, roughly enforced. Logs are off, so visitors' addresses aren't kept.
- **Add a historical count:** in the database's Console, run `UPDATE counter SET total = total + 386 WHERE id = 1` with the real number.
