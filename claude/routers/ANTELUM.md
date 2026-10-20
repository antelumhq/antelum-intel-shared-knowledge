# Antelum — work

Everything Antelum: the company site, client projects, and Y5AM OS as Antelum's internal OS.
Ask the brain first with the `brain_find` tool, then open the hit (`brain_read`, capped).

| What | Where | Start with |
| --- | --- | --- |
| Antelum website (EN/FR/NL, Cloudflare Worker) | `C:/antelumhq/antelum-website` | `README.md`, then `CLAUDE.md` for anything visual. Dev preview: `npx wrangler deploy --env dev` from the dev branch publishes `antelum-dev` at `antelum-dev.ntelum.workers.dev` (noindex, no domains, mailer or view counter); the website repo owns it |
| Brand kit | `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/` | `ASSET-MAP.md`, `DESIGN.md`, `antelum-patterns.html` |
| Design and video libraries (35 sites, 75 palettes, animate; CC BY 4.0) | `C:/antelumhq/antelum-intel-shared-knowledge/libraries/` | skills `antelum-design`, `apple-hig` (UI structure, layering, type, motion, navigation) |
| Client records (private, never served) | `C:/antelumhq/antelum-website/docs/clients/<client>/` | `project-knowledge.md` |
| New-machine setup | `C:/antelumhq/antelum-website/docs/setup/README.md` | |
| LAI Massage Studio (client, own brand) | `C:/antelumhq/clients/lai-studio` | `HANDOFF.md` first; site in `site-src/` (port 4317), logo v2 in `brand/logo-v2/`, build docs in `docs/build/` |
| Y5AM OS (internal OS) | `C:/antelumhq/y5am-os` | `AGENTS.md`; router `Y5AM.md` |
| Antelum Studio (Hugging Face space `youssefkhammassi/antelum`, image generation in the Antelum styles) | `C:/antelumhq/antelum-hf-space` | `README.md`; provider for the Y5AM Studio |

Rules that apply everywhere here: anonymous commits (`antelum.contributor1`), every repo
private, public copy plain and jargon-free, no prices or names on public pages.
