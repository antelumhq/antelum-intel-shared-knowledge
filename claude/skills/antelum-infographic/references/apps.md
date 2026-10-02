# App, tool and dashboard shells

Shell patterns in the charter. Content is real or labelled illustrative; no fake live dashboards.

- Light by default (paper ground, white surfaces); a dark mode uses `--ant-ink` ground and `--ant-navy` surfaces with sky links, via the `antelum.css` dark scope. Set `color-scheme` on both so the browser never inverts them.
- Layout: left rail 240px on a solid navy or white fill, content on a 12-column grid, 1200px max container. Under 768px the rail becomes a labelled menu button with `aria-expanded`, closing on Escape.
- Header solid, never blurred; the current page underlined with `aria-current="page"`.
- Controls: 48px minimum height, 8px radius, one primary action per group, visible focus ring (3px action, 4px offset).
- Tables and charts: 1px line rules; chart strokes in beam (decoration) with labels in ink or slate; one highlighted series in action blue, the rest slate or line. Never a rainbow.
- Status uses written labels with the semantic colours (success, warning, error), never colour alone.
- Theme choice persists in localStorage and follows `prefers-color-scheme` on first visit.
- Empty and error states say what happened and what to do next.
