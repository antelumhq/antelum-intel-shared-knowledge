# Antelum deck kit

A self-contained, single-file HTML deck in the Antelum charter. Open `template.html` in a browser, no build step, no dependencies beyond Google Fonts (Outfit and IBM Plex Sans) with system fallbacks.

## Start a new deck

1. Copy `template.html` to the new deck's folder and rename it (for example `client-kickoff.html`).
2. Replace every `[bracketed]` placeholder. Delete slides you do not need and keep the page numbers in step.
3. Run the `slide-principles` skill over the deck before it goes out: titles as claims, one message per slide, one accent per slide, six objects at most.
4. Check it in the browser (arrows, space, Home, End; `file.html#5` jumps to a slide; `file.html?slide=5` shows one slide alone) and print it to PDF in landscape with margins none and background graphics on. Each slide prints as one 1920x1080 page.

## Slide types

1. Cover (navy, symbol, title, one horizon at the lower edge)
2. Agenda
3. Section divider (navy)
4. Statement (one big line)
5. Text plus diagram (outline boxes)
6. Three key points
7. Process or timeline (numbered rows)
8. Data chart (line chart, badge "Illustrative")
9. Proof (placeholders only)
10. Closing and contact (navy, symbol, one horizon)

Reduced motion is respected: with the OS setting on, entrances and the horizon draw are off.

## Charter rules that apply

- Fonts: Outfit for titles, IBM Plex Sans for everything else. No third family.
- Colour: ink `#021529`, navy `#0B2D4F`, paper `#F7F7F7`. Action `#006BC7` for text on light, sky `#6FC3F7` on dark, beam `#0C91F6` for decoration only (curves, chart strokes), never small text on light.
- One horizon curve per slide, at the lower edge of a dark slide. No glows, blur, glass, purple or scattered triangles.
- Symbol: the reversed symbol on navy, the standard symbol on light, always with "Antelum" set as plain text beside it. Never typeset "ANTELUM" as a logo. The opaque PNG lockup goes only on white or paper, at 150px or smaller.
- No invented clients, testimonials or metrics. Mark any sample chart "Illustrative". Real figures carry a source and a date.

Charter source: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md` and `antelum.css`. The symbol is a reconstructed proposal, not the approved master, so swap the inline `<symbol>` paths when the master vector exists.
