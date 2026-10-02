# Infographic to screenshot

One idea per graphic: a process, a comparison, a concept, a list. Not a deck (`slides.md`), not a quick report (`antelum-design`).

## Hard rules

1. A normal scrollable page at 1200px wide. A fixed square only when asked; a square holding more than four rows clips its footer.
2. Icons come from `libraries/icons/antelum/` (Lucide, 1.5px outline, 24px, action blue on light, sky on dark). An icon supports a label and never replaces it. No pixel sprites, no mascots.
3. Numbers are real. A numeral shows a step order or a sourced figure. Illustrative content is labelled "Illustration".
4. A source line closes the page when the content comes from a page or a document.
5. Large numerals use `dotNumerals` (see `dot-matrix.md`); nothing else on the page is dot-matrix unless it is a texture on the dark band.

## Structure

| Band | Ground | Holds |
|---|---|---|
| Header | ink, with the one horizon curve at its lower edge | reversed symbol, Outfit title (display-lg), one supporting line in muted white |
| Body | paper | 3 to 5 white cards (1px line border, 12px radius, 32px padding): numeral, Outfit card title, one Plex sentence |
| Connector | paper | a 1px beam hairline linking the cards, one small action-blue node per card; hidden under 768px |
| Foot | paper | source line in slate, 14px |

Cards collapse to one column at 768px. Text stays at least 16px in cards. Title at most 12 words; each card sentence at most 25 words.

## Palette use

Ink for headings, slate for secondary text, action blue for eyebrows and numerals, beam for the hairline only. White cards on paper separate by the line border, not by a shadow.

## Workflow

1. Write the claim title first, then the cards.
2. Build the HTML; load Outfit (500) and IBM Plex Sans (400, 500, 600) from Google Fonts.
3. Render: `msedge --headless --screenshot=out.png --window-size=1200,<height> page.html`. Read the PNG; adjust the height until nothing clips.
4. Publish to the ring: HTML, and a sidecar `.json` copied from a neighbour's shape.

## Example

The ring sample `antelum-infographic-sample.html` shows the three-step process pattern: ink header with horizon, three cards with dot numerals, a chips row of connected sources, a source line.
