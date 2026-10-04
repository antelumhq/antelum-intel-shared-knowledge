Updated: 2026-10-03

# Director brief

The brief that gets the best films reads like a director's brief, not a request. Open with the
role line, then fill each section. Mark a section "n/a" rather than deleting it.

> Take every role on {film}: direction, animation, sound and the render. The film is code.

| # | Section | What goes in it |
|---|---|---|
| 1 | Film in one line | Genre, subject, length, feeling. "A 20-second launch film for {product}, playful and fast." |
| 2 | References | One to three links or files, and what to take from each (grammar only). |
| 3 | Tools and keys | Skills to load, the route (see the hard rules), APIs available (HyperFrames, Higgsfield, Codex image, free audio models). |
| 4 | Brand | Paths to `brand.md`, `style-guide.md`, `spec-list.md` and the assets folder. |
| 5 | Character bible | Only if there are characters: turnarounds, proportions, expressions, wardrobe, one reference sheet per character. Original characters only. |
| 6 | Direction | The motion idea in two sentences. Example for product UI: a single frame stays on screen the whole film and reshapes itself for each state, its contents trading places under a brief soften. |
| 7 | Structure | The acts: hook, problem, product, proof, logo and call to action, each with a time budget. |
| 8 | Beat sheet | Shot or state list on the time grid, with BPM if scored. Shown for approval before code. |
| 9 | Text on screen | Every line of on-screen copy, in order, with its time in and out. |
| 10 | Gotchas | What the model must not do in this film (from the bans in `studio-rules.md` plus anything film-specific). |
| 11 | Workflow gate | What needs the owner's approval and when (brand files, beat grid, first render), and the autonomous fallback. |
| 12 | Critique loop | The rubric, the pass mark (8 on every applicable axis) and the round limit (3). |
| 13 | Deliverables | Formats, durations, file names, the delivery note. |

## One-liner tests

When testing a harness change, a short prompt with three parts gives a fair read:

- a **genre** with known rules ("a showreel", "a product launch film", "a data story");
- a **subject** that forces technique ("show what an incredible motion designer you are");
- an **effort phrase** ("go all out") on top of high effort.

15 seconds suits a single pass and fits six to eight shots.

## Brand research prompt

When the owner gives only a URL, gather the brand yourself before writing the brief. Fill and run:

```
Research {brand} at {url}. Save real screenshots of {key screens} at 1920 wide into assets/screens/.
Download the logo (SVG first) into assets/logo/. Read colours and fonts from the site CSS; download
the font files if their licence allows. Write brand.md, style-guide.md and spec-list.md per
motion-director brand-files.md, marking anything not found as MISSING. Then write a {duration}
{genre} brief for {audience} in {formats}, using only what you found.
```
