# Course and curriculum pages

Builds on the palette and type in `SKILL.md`. One generator script holds the data and writes the HTML; edit the script, never the output.

## Page model

1. Hero on ink: reversed symbol, Outfit title (display-xl), one supporting line, one horizon curve at its lower edge.
2. Sticky jump bar on a solid paper fill (never blur): one link per volume.
3. Volumes stacked down a 1px line spine. Each volume has a numbered node (tabular numerals in action blue), an Outfit h2, one purpose line and a grid of module cards (3 columns, one at 768px).
4. A full-width framework card may break the spine between two volumes.

Names: top level is volumes numbered 1, 2, 3; cards are modules numbered continuously across the course.

## Cards

White, 1px line border, 12px radius, 32px padding. Each module has one icon from `libraries/icons/antelum/` that relates to it, a title and one sentence. Icons repeat only when the meaning repeats. No per-volume accent colours: volumes differ by number and title, not hue.

## Hero rules

- Title in two lines at most, Outfit 500, one weight throughout (no single-word emphasis).
- Instructor photo only if the owner supplies one: a real photo, circular crop, name and role as text beside it.
- Meta line uses real counts: volumes, modules, last updated date.
- Default theme light; a dark variant uses ink and navy per `antelum.css`.
