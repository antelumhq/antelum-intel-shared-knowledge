Updated: 2026-10-03

# Director brief

The brief that gets the best films reads like a director's brief, not a request. Open with the
role line, then fill each section. Mark a section "n/a" rather than deleting it.

> You are the director, animator, sound designer and render engineer for {film}, made in code.

| # | Section | What goes in it |
|---|---|---|
| 1 | Film in one line | Genre, subject, length, feeling. "A 20-second launch film for {product}, playful and fast." |
| 2 | References | One to three links or files, and what to take from each (grammar only). |
| 3 | Tools and keys | Skills to load, the route (see the hard rules), APIs available (HyperFrames, Higgsfield, Codex image, free audio models). |
| 4 | Brand | Paths to `brand.md`, `style-guide.md`, `spec-list.md` and the assets folder. |
| 5 | Character bible | Only if there are characters: turnarounds, proportions, expressions, wardrobe, one reference sheet per character. Original characters only. |
| 6 | Direction | The motion idea in two sentences. Example for product UI: one container never cuts; each state is the same element changing size, radius and fill while its content swaps behind a short blur. |
| 7 | Structure | The acts: hook, problem, product, proof, logo and call to action, each with a time budget. |
| 8 | Beat sheet | Shot or state list on the time grid, with BPM if scored. Shown for approval before code. |
| 9 | Text on screen | Every line of on-screen copy, in order, with its time in and out. |
| 10 | Gotchas | What the model must not do in this film (from the bans in `studio-rules.md` plus anything film-specific). |
| 11 | Workflow gate | What needs the owner's approval and when: brand files, beat grid, first render. |
| 12 | Critique loop | The rubric, the pass mark (8 on every axis) and the round limit. |
| 13 | Deliverables | Formats, durations, file names, the delivery note. |

## One-liner tests

When testing a harness change, a short prompt with three parts gives a fair read:

- a **genre** with known rules ("a showreel", "a product launch film", "a data story");
- a **subject** that forces technique ("show what an incredible motion designer you are");
- an **effort phrase** ("go all out") on top of high effort.

15 seconds suits a single pass and fits six to eight shots.

## Brand research prompt

When the owner gives only a URL, gather the brand yourself before writing the brief: visit the
site, save real screenshots of the key screens, download the logo (SVG first), read the fonts and
colours from the CSS, and write the three brand files. Then write the brief from what you found.
