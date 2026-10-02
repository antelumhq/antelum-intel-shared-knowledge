# Client site starter

A new client website on the Antelum web stack in about an hour: static pages from content files, the client's design from one `DESIGN.md`, a contact form that e-mails, and a Cloudflare Worker to serve it. Zero dependencies. The decisions behind it are in [DECISIONS.md](DECISIONS.md).

## Start a site

1. Copy this folder to `C:/antelumhq/clients/<client>/site-src` (or a new private repo under `antelumhq`).
2. **Design:** replace `design/DESIGN.md` with the client's. Pick one from `libraries/color-palettes/systems/` if they have none, or write one from their logo. Then edit only the ROLES block at the top of `design/site.css` to map their colour names to background, text and accent. The accent must pass 4.5:1 on the background.
3. **Content:** fill `content/fr.mjs`. Add or delete other languages; every file needs the same keys, and the one with `main: true` sits at the root.
4. **Build:** `node tools/build.mjs`, then open `site/index.html` through any local server.
5. **Deploy:** fill the placeholders in `wrangler.jsonc`, then enable Email Routing on the client's domain, set the secret with `npx wrangler secret put CONTACT_TO`, and run `npx wrangler deploy`. Deploy only when the owner asks.

## What is inside

| Path | Does |
| --- | --- |
| `design/DESIGN.md` | The brand as one file. Defaults to Antelum's so the starter renders. |
| `design/site.css` | Components. Only the ROLES block changes per client. |
| `tools/tokens.mjs` | `DESIGN.md` → `site/assets/tokens.css`, fonts included |
| `tools/build.mjs` | `content/*.mjs` → `site/` (home, contact, sent, failed, 404, hreflang) |
| `src/worker.js` | Serves `site/`, sends the contact form by e-mail, stores nothing |
| `wrangler.jsonc` | Worker config with placeholders |

## Before handover

Run through the quality bar in DECISIONS.md section 8. For a client proposal, use the `antelum-proposal` skill. For page sections beyond the starter, take patterns from `antelum-patterns.html` and the `antelum-design` skill.
