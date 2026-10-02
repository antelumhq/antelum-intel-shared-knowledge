# Sentence rules and scan-friendly pages

Loaded from `documentation` before publishing any reader-facing page. `entity-docs` and `doc-review` point here too.

## Sentence rules

Reviewers stop reading pages that are hard to parse: a page should be a guide, and it must never read as a puzzle.

1. **One point per sentence.** A sentence that carries a main clause plus two dependent clauses gets split. Long sentences joined with a semicolon or a colon get split.
2. **No garden-path sentences.** If the reader has to restart a sentence to work out what the subject was, rewrite it. Read every sentence once, fast, as a newcomer would.
3. **Name the thing instead of referring back to it.** "the identity the source hangs every attribute on" becomes "the asset number". Avoid "it", "that one", "the former" where a name fits.
4. **Say where something is, never where it is not.** A reader does not need the columns a table does not carry, or the places a value does not live.
5. **Lead with the reason, not the rule.** When a decision has a real cause, that cause is the first sentence. The formal rule comes after, or not at all.
6. **A caption is not an introduction.** The first line of a page is a full sentence that says what the page is.
7. **Say what a phrase means, not the mechanism.** "the result is recorded first" becomes "the result of the check is saved before the load continues".
8. **Anything true for every page lives once**, on the overview of the tree. A page repeating the purpose of its own page type, or what a bridge or a reference is, has that line removed.
9. **Cut a sentence the diagram already carries.** Keep what the picture cannot show.
10. **Diagrams are rendered on a white background at 4x scale** (`mmdc -b white -s 4`). A transparent PNG loses its lines in dark mode; 2x blurs when a reader zooms in.

**How to check before publishing:** read the page aloud in your head at speed. Every sentence you have to read twice is a finding. Then search for `;` and for ` which `, ` where `, ` the one `, and split what they join.

## Scan-friendly pages

A reader keeps little in working memory and skims first. Shape the page for that:

11. **The first sentence of every section answers its heading.** Detail comes after.
12. **Never ask the reader to remember something from another section.** Name the table or the key again; no "as above", "see earlier", "the former".
13. **Literal words, no figures of speech.** "travels beside the key", "where questions land", "hangs every attribute on", "carries the day" become the plain action: "is kept next to the key", "the rows a question about the past reads", "stores every property on".
14. **Steps are numbered.** Anything the reader does in order (find a table, read a column page, check a result) is a numbered list, one action per step.
15. **Lists stay short.** At most five items per group; group and rank longer lists, most useful first.
16. **Make the answer visible.** A bold lead-in per paragraph, a table for anything compared on the same points, the key fact in the first line of a cell.
