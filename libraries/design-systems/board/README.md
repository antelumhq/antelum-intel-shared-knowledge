# Board navigation elements

Elements for the Y5AM board home and other internal tools, written in the Antelum charter. Open `board-navigation.html` to see all of them working together (Ctrl K or `/` opens the command palette).

| Element | What it does | Where in the file |
|---|---|---|
| Command palette | Opens with Ctrl K or `/`; results appear as you type; scope chips (All, Tickets, The ring, Apps, Skills); recent items before typing; arrow keys, Enter, Esc; focus returns on close | `#cmd`, `EXTRA_JS` block at the end of the file |
| Grouped rail | Two levels at most, collapsible group headers, accent on the selected item only, opaque navy | `.rail`, `.rg` |
| Grouped launcher | Tabs by what you do (Work, Create, Know, Ship) with keys 1 to 4; used when the rail is hidden | `.lnch`, `[data-tabs]` |
| Live stamp | "Updated Ns ago" with a dot that flashes once on refresh | `.live` |
| Count-up | Counters ease to their value once; final value at once under reduced motion | `[data-count]` |
| Status toast | A pill that slides in to confirm a sync, then leaves | `.toast` |
| Interactive ring | The ring as focusable links with a hover label | `.rdot`, `#rtip` |
| Ring constellation | Canvas 2D, the ring artifacts as nodes. Starts after first paint, pauses when hidden, drawn once under reduced motion | `#const` and the script after the page |
| Glass command bar | Navy at 86% with blur on the functional layer only; solid under `prefers-reduced-transparency`. Internal tools only | `.shell .top` |

Rules: icons come from `libraries/icons/antelum`; fonts are Outfit and IBM Plex Sans; data in the file is a copy of the live board of 2 October 2026.
