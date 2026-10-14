---
name: swiss-editorial-design
description: "Build web pages, slide decks, and PDF documents in a rigorous Swiss / International Typographic Style — a real modular grid, baseline rhythm, grotesque sans type, flush-left setting, and a white/ink/one-accent palette — then verify the layout mathematically instead of eyeballing it. Use this skill whenever the user asks for \"Swiss design\", \"editorial layout\", \"magazine style\", \"grid system\", \"Müller-Brockmann\", \"International Typographic Style\", a \"minimal report\", a \"clean deck\", or any page, presentation, poster, or document that should look precisely grid-aligned and typographically disciplined — even if they don't name the style explicitly but describe wanting something \"clean\", \"structured\", \"designed like a magazine\", or \"professional and minimal\"."
---

# Swiss Editorial Design — grid-true, verified, across media

This skill encodes the International Typographic Style (Josef Müller-Brockmann, Zurich school) as an *engineering discipline*, not a mood board. The output medium varies — web page, slide deck, PDF — but the system is the same: one set of grid tokens, every element placed on a column line, every vertical measure a multiple of the baseline, and a verification pass that measures the result.

Inspired by the Hyperagent team's public Müller-Brockmann grid skill; rebuilt here to work across three media and to verify without requiring a browser.

## The discipline (applies to every medium)

Decide these BEFORE producing anything:

1. **Modular grid.** A column grid (12 columns is the robust default; 6 for slides) with consistent gutters inside defined margins. Elements occupy whole columns — never eyeballed fractions. For visible row structure, use a modular field grid (e.g. 6×6).
2. **Baseline rhythm.** Pick a baseline unit (8px web / 0.125" print / 0.1" slides works well). Leading = a whole multiple of the baseline. Every margin, padding, gap, and media height is a baseline multiple. This is what makes columns and images line up across the page — it is non-negotiable.
3. **Typography.** One grotesque sans (Inter, Helvetica, Archivo, Liberation Sans in sandboxes). Flush-left, ragged-right. Few sizes with large jumps in scale; hierarchy through scale + weight + white space, never through decoration. A monospace (Space Mono, IBM Plex Mono) for folios, captions, and annotations gives the technical register. Setting key numbers very large is a signature move.
4. **Palette.** White paper `#ffffff`, near-black ink `#111315`, exactly ONE accent (Swiss red `#e4002b` is canonical). No gradients, no drop shadows, no warm-cream backgrounds, no blue/purple AI-slide look.
5. **White space and asymmetry.** Generous margins. Asymmetric compositions held in tension by the grid. Restraint is the point: the system organizes the page, not the ego.

## Workflow

1. Clarify the content and the medium (web / slides / document). If the user gave content, use it; don't invent filler beyond what's needed.
2. Define the grid tokens ONCE — columns, gutter, margin, baseline, leading, max width, accent — before writing any layout code. `scripts/grid_tokens.py` generates them (and a full HTML scaffold with `--scaffold`).
3. Read the reference file for the medium — each contains the medium-specific engineering and its known failure modes:
   - `references/web.md` — CSS grid + subgrid bands, the grid-overlay toggle, optical alignment of display type
   - `references/slides.md` — building the grid in EMU with python-pptx, per-layout templates
   - `references/documents.md` — print grids for PDF via ReportLab/HTML-to-PDF, page furniture (folios, running heads)
4. Build the artifact, placing every element by column line and locking every vertical measure to the baseline.
5. **Verify — don't trust.** Run `scripts/verify_layout.py` on the output. It checks, per medium, that placements snap to column lines and that vertical measures are baseline multiples, and prints PASS/FAIL with the worst offender. Fix and re-run until clean. (For web, an optional browser-based check is described in `references/web.md` for environments that have headless Chrome.)
6. Show the user the result and the verification output.

## Verification philosophy

A grid you can't measure is decoration. Every medium here has a machine-checkable definition of "on the grid":

- **Web:** parse the emitted CSS — all `px` vertical values (line-height, margins, paddings, heights, gaps) must be baseline multiples; all `grid-column` placements must be valid integer line pairs within the column count.
- **Slides:** read positions back with python-pptx — every shape's left/right edge must sit on a column boundary (±1pt) and top edges on baseline multiples from the top margin.
- **PDF:** same math on the coordinates you drew with; verify from the layout table you built, or re-extract text positions.

`scripts/verify_layout.py` implements the web and pptx checks. Run it as the LAST step, and include its PASS line when presenting the result.

## Common failure modes (why the rules exist)

- **Overlay drift (web):** a grid overlay drawn as a full-width sibling of a centered max-width container misaligns on wide viewports. The overlay must live inside the same content box and read the same CSS variables as the content.
- **Box-on-grid ≠ ink-on-grid (web):** large display type carries a left side-bearing — the letterform's ink sits inset from its layout box, so a headline whose box is on the line still *looks* off. See the optical alignment fix in `references/web.md`.
- **Unitless line-height on display type (web):** pushes the box off the baseline. Use px multiples of the baseline.
- **Font fallback lies (all media):** in sandboxes, a `Helvetica` stack silently falls back to another font with different metrics. Embed or install the real font (Liberation Sans is a safe metric-compatible stand-in for Helvetica) before trusting any rendered measurement.
- **Slide grids by eye (pptx):** PowerPoint positions are in EMU; compute column positions from the tokens and place shapes numerically. Never drag-guess coordinates.
