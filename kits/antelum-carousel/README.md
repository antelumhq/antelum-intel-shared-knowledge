# Antelum carousel kit

HTML slides at 1080x1350 (4:5, LinkedIn and Instagram) in the Antelum charter, filled from one JSON file and rendered to numbered PNGs. Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.

## Render

```
node render.mjs <content.json> [outDir]
node render.mjs example/content.json example/out
```

Writes `01.png`, `02.png`, ... at 1080x1350. `outDir` defaults to `out/` beside the content file. It serves the knowledge repo on localhost, drives headless Microsoft Edge (override the path with `EDGE_PATH`), waits for fonts, and needs no npm package. Fonts come from Google Fonts, so render online or the fallback font shows (the script warns).

Preview in a browser: open `template.html` through any http server rooted at the repo, with `?content=/path/to/content.json` (all slides stacked) or `&slide=3` (one slide). With no `content`, a four-slide placeholder shows.

## Content file

```json
{ "lang": "fr", "slides": [ { "type": "cover", ... } ] }
```

| type | ground | fields |
| --- | --- | --- |
| `cover` | ink, one horizon curve | `eyebrow` (optional), `title`, `subtitle` (optional). The small reversed symbol is automatic. |
| `point` | paper | `n` (number or range as text, for example `"3"`), `title`, `lines` (1 to 3 short sentences), `icon` (optional name from `libraries/icons/antelum/`, for example `globe`) |
| `number` | navy | `figure` (3 characters or fewer reads best), `label`, `source` (always required) |
| `closing` | ink, large symbol | `line`, `cta` (optional), `contact` (optional) |

Rules the template enforces: body text 28px or more, charter colours only, the horizon on the cover only, the symbol from the brand kit (never typeset). A number slide needs a checkable public fact or a figure that claims nothing (for example the count of steps in a method). Write copy in French by default and run `humanizer` over it.

## Outputs

Final PNGs go into the Y5AM Studio:

```
node C:/antelumhq/y5am-os/tools/studio-import.mjs --file <png> --source skill --name carousel-<topic>-01
```

The `carousel` skill (`claude/skills/carousel/SKILL.md`) holds the agent steps.
