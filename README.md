# portfolio

Jazelle Dayeck's portfolio, served by GitHub Pages at https://jazelledayeck.com. No build step.

| File | What it holds |
|---|---|
| `index.html` | All pages and case studies, plus the short script that sizes the keyboard before first paint |
| `site.css` | Styles. Colours, radii and motion are the custom properties at the top |
| `projects.js` | The order of the projects: Work page, filters and next-project links |
| `site.js` | Page changes, keyboard, sound, Work dial and the interactive parts of case studies |
| `fonts/` | Self-hosted fonts and their licences |
| `media/keys/` | Keycap and case pictures, key sounds and their credits |
| `media/covers/` | Project covers, 1600 px and 800 px |
| `decks/` | The slide viewer and every deck |
| `counter/` | The Cloudflare Worker that keeps the shared Scream Counter total |

To run it locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
