# Link count for the board, brain and editor pages

Ticket Y-0023, increment 1 of the OS routes work (decision Y-0022, Option C). Measured 2026-10-02.

## Why it was counted

Option C mounts the board, brain and editor under `/board`, `/brain` and `/editor` on the console. Every root-relative link in their pages (`/api/...`, `/assets/...`, `/projects/...`) points at the wrong server once the page is served from a prefix, so the number of such links is the cost of increment 3. The decision record set a revisit threshold of one person-day of rewriting.

## Result

36 root-relative links and API paths across the three surfaces, plus 26 hard-coded cross-port links in the board. That is far below the one-person-day threshold, so Option C stands and increment 3 stays at its planned size.

| Surface | Port | Root-relative | API paths | Page links | Asset and content links | Distinct targets | Hard-coded `http://localhost:<port>` links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Board | 50000 | 20 | 14 | 5 | 1 | 18 | 26 |
| Brain | 5210 | 12 | 12 | 0 | 0 | 8 | 0 |
| Editor | 50002 | 4 | 2 | 1 | 1 | 4 | 0 |
| Total | | 36 | 28 | 6 | 2 | | 26 |

## What the numbers mean for increment 3

- Board: the page reads every API path through one constant, `const API = ...` at dashboard.html line 3201. It is an empty string over http, so each `API + '/api/...'` call is root-relative at run time. Pointing that one constant at `/board` moves 12 of the board's 14 API paths. The other two are direct `fetch` calls, at dashboard.html line 3515 and progress.html line 282, and need their own edit, as do the `/progress` and `/widgets` page links and the stylesheet link in progress.html.
- Board, cross-port: the 26 absolute links go to the console (11), the brain (6) and the board's own port (9: six ring artifacts and three fallbacks to its own origin). They keep working today and are the links that `Y5Routes.url` replaces in increment 3.
- Brain: all 12 API paths are in `_core.js`, and the page loads its own scripts by relative name (`_core.js`, `_icons.js`, `_flows2.js`, `_core.css`), which survive a prefix.
- Editor: `home.html` builds project links as `/projects/<id>/` and calls `/api/projects`; `shim.js` posts to `/api/state/<id>`. The editor page loads `reels-data.js`, `editor-timeline.js` and the other project files by relative name, so they keep working as long as the mounted path ends in a slash. `editor.html` line 241 links back to `/`.
- Not counted: the servers' own route tables (`server.js`, `server.mjs`). Those are the prefix-stripping work of increment 3, not links in pages.

## Method

A script read each file line by line and matched any string, attribute or `url()` value that starts with a single `/` followed by a letter, `_` or `.`, plus `href`, `src`, `action` and `location` set to `"/"`. Comment-only lines, regex flags such as `/g` and the INBOX and MAIL card labels in dashboard.html were dropped. Hard-coded cross-port links were matched separately as `http://localhost:<port>...`.

Limits. A path whose leading slash sits inside a template expression, such as `${root}/x`, is missed, and so is a path built from a variable alone. `dashboard.html` is being edited by U-0017 as this was written, so its line numbers are a snapshot and move.

Files scanned: Board dashboard.html, progress.html, widgets.html. Brain brain/public/index.html, _core.js, _flows2.js, _icons.js, _core.css. Editor libraries/editor/app/home.html, editor.html, shim.js, editor-timeline.js, editor-timeline.css.

## Board (port 50000): every root-relative link

| File | Line | Path | Kind |
| --- | --- | --- | --- |
| dashboard.html | 1154 | `/progress` | Page |
| dashboard.html | 1687 | `/widgets` | Page |
| dashboard.html | 1832 | `/api/artifact-remove` | API |
| dashboard.html | 2286 | `/api/run` | API |
| dashboard.html | 2297 | `/api/run-status?job=` | API |
| dashboard.html | 3245 | `/api/calendar` | API |
| dashboard.html | 3355 | `/api/mail-triage` | API |
| dashboard.html | 3355 | `/api/email` | API |
| dashboard.html | 3384 | `/api/tracker` | API |
| dashboard.html | 3426 | `/api/stats` | API |
| dashboard.html | 3448 | `/progress` | Page |
| dashboard.html | 3455 | `/api/today` | API |
| dashboard.html | 3515 | `/api/today/refresh` | API |
| dashboard.html | 3526 | `/api/routines` | API |
| dashboard.html | 3560 | `/api/artifacts` | API |
| dashboard.html | 4123 | `/api/skills` | API |
| progress.html | 9 | `/assets/y5am-tokens.css` | Asset |
| progress.html | 97 | `/` | Page |
| progress.html | 282 | `/api/progress` | API |
| widgets.html | 299 | `/` | Page |

## Brain (port 5210): every root-relative link

| File | Line | Path | Kind |
| --- | --- | --- | --- |
| brain/public/_core.js | 52 | `/api/graph?fresh=1` | API |
| brain/public/_core.js | 289 | `/api/expand?path=` | API |
| brain/public/_core.js | 332 | `/api/expand?path=` | API |
| brain/public/_core.js | 1370 | `/api/tweak` | API |
| brain/public/_core.js | 1375 | `/api/tweak` | API |
| brain/public/_core.js | 1390 | `/api/open` | API |
| brain/public/_core.js | 1410 | `/api/file?path=` | API |
| brain/public/_core.js | 1627 | `/api/bake` | API |
| brain/public/_core.js | 1635 | `/api/rescan` | API |
| brain/public/_core.js | 1636 | `/api/graph` | API |
| brain/public/_core.js | 1656 | `/api/tweak` | API |
| brain/public/_core.js | 1670 | `/api/search?q=` | API |

## Editor (port 50002): every root-relative link

| File | Line | Path | Kind |
| --- | --- | --- | --- |
| libraries/editor/app/home.html | 143 | `/projects/` | Content |
| libraries/editor/app/home.html | 208 | `/api/projects` | API |
| libraries/editor/app/editor.html | 241 | `/` | Page |
| libraries/editor/app/shim.js | 24 | `/api/state/` | API |

## Board: hard-coded cross-port links

| File | Line | Link |
| --- | --- | --- |
| dashboard.html | 1151 | `http://localhost:5050/#sprint` |
| dashboard.html | 1157 | `http://localhost:5050/#crons` |
| dashboard.html | 1160 | `http://localhost:5210` |
| dashboard.html | 1163 | `http://localhost:5050` |
| dashboard.html | 1166 | `http://localhost:5050/#docs` |
| dashboard.html | 1170 | `http://localhost:50000/artifacts/work/antelum-way-of-working.html` |
| dashboard.html | 1173 | `http://localhost:50000/artifacts/work/antelum-tools-map.html` |
| dashboard.html | 1176 | `http://localhost:50000/artifacts/work/antelum-practice-map.html` |
| dashboard.html | 1179 | `http://localhost:50000/artifacts/work/antelum-pattern-board.html` |
| dashboard.html | 1182 | `http://localhost:50000/artifacts/work/antelum-design-system.html` |
| dashboard.html | 1185 | `http://localhost:50000/artifacts/work/antelum-deck-template.html` |
| dashboard.html | 1189 | `http://localhost:5050/#library` |
| dashboard.html | 1192 | `http://localhost:5050/#generations` |
| dashboard.html | 2803 | `http://localhost:5050/#calendar` |
| dashboard.html | 2842 | `http://localhost:5210` |
| dashboard.html | 3201 | `http://localhost:50000` |
| dashboard.html | 3419 | `http://localhost:5050/#sprint` |
| dashboard.html | 3683 | `http://localhost:5210` |
| dashboard.html | 4143 | `http://localhost:5210` |
| dashboard.html | 4146 | `http://localhost:5210` |
| dashboard.html | 4149 | `http://localhost:5210` |
| progress.html | 96 | `http://localhost:5050/#sprint` |
| progress.html | 102 | `http://localhost:5050/#sprint` |
| progress.html | 108 | `http://localhost:5050/#sprint` |
| widgets.html | 196 | `http://localhost:50000` |
| widgets.html | 201 | `http://localhost:50000` |

## Storyboards (port 5303) and Refs (port 5298), counted 2026-10-03 for Y-0025 part 2

Step 1 of the part 2 build sheet: count first, build after. Same method as above (a script read each file line by line and matched any string, template literal, attribute or `url()` value that starts with a single `/` followed by a letter, `_` or `.`), run on the two apps and the files that build their pages.

Result: 29 root-relative paths in Storyboards and 3 in Refs, 32 in all. That is far below the one-person-day threshold, so both apps are built in this increment. The count is not a reason to park either one.

| App | Root-relative | API paths | File links (`/p/<project>/...`) | Script and page links | Where they are |
| --- | --- | --- | --- | --- | --- |
| Storyboards | 29 | 21 | 7 | 1 | `app.html` only; `server.mjs` holds the route table, not links |
| Refs | 3 | 2 | 0 | 1 | `build.js`, which writes `data/index.html`; the screenshots are linked by relative name (`shots/<id>.jpg`) |

What the numbers mean for the prefix pass:

- Storyboards: all 21 API paths reach `fetch` through one helper, `api(method, url, body)` at `app.html` line 546 (the `fetch` call at line 551). One edit moves them. The 7 `/p/<project>/...` file links (lines 615, 699, 711, 902, 946 twice, 1177) are template literals and take the prefix one by one. `/player.js` at line 530 becomes the relative name `player.js`.
- Refs: the two `/api/refs` calls (`build.js` lines 292 and 337) take the prefix; the brand link at line 144 is `/` and leaves the frame. After the change, `node references/build.js` rebuilds `data/index.html`.
- Both apps answer only their own address in `Host` and `Origin`. The gateway rewrites both to the app's own origin on every request it proxies, so nothing in either server changes for that.
- Storyboards `/` answers 200 today, not the 404 the brief expected; the shell frames `/storyboards/index.html` all the same.

| File | Line | Path | Kind |
| --- | --- | --- | --- |
| storyboards/app.html | 530 | `/player.js` | Script |
| storyboards/app.html | 551 | `fetch(url)` in `api()`, 21 callers | API |
| storyboards/app.html | 615, 699, 711, 902, 946 (2), 1177 | `/p/<project>/...` | File |
| refs/build.js | 144 | `/` | Page |
| refs/build.js | 292 | `/api/refs/<id>` | API |
| refs/build.js | 337 | `/api/refs` | API |
