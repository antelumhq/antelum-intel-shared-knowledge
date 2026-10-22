# Save one lesson (`/calibrate <text>`)

Used when the owner types `/calibrate` with text, or says "remember this for next time". Anything left only in the chat is gone next session, so the lesson is saved in the same turn, before other work. Method adopted from the ARMS skills pack (MIT, RoboNuggets); the memory format is the house one.

1. **Recall first.** Search the memory folder (`~/.claude/projects/C--antelumhq/memory/`) and `MEMORY.md` with two or three different wordings of the gist. A plain text search only finds exact words, so vary them. Keep the five closest hits. If one already covers the lesson, edit that file; two copies drift apart.
2. **Pick the type.** How to work = `feedback`. A fact about the owner = `user`. State of a piece of work = `project`. Where something lives = `reference`.
3. **Store it.** One fact per file with the house frontmatter, a `Why:` line in the owner's own words with the real date, and a `How to apply:` line for `feedback` and `project`. Add one line to `MEMORY.md` in the same turn.
4. **Link it.** End the file with `Related: [[closest-memory]], [[another-close-one]]`, taken from step 1. If a neighbour should point back, add the new slug to its `Related:` line. For the first memory of a kind, write `Related: none yet`. A memory with no links is an island nothing leads to.
5. **Fix the owner.** If the lesson changes how a skill works, edit that skill in the same turn by `skill-writer`: rewrite the rule it changes, add the Lessons line, bump `Updated:`. A memory alone can be missed; the skill is what runs next time.
6. **Prove it can find it again.** Search once more with the words the owner would use to ask about it. The new file must come up in the top hits. If it does not, put those words into the description or the fact and search again.

Reply with one line per thing saved: `Remembered: <gist>`, the file, and the skill if one changed. Never park a `/calibrate` for later and never ask the owner to repeat it.

Bare `/calibrate` stays the review in `SKILL.md`. A bare `/calibrate` that follows a clear single correction may also save that correction by this method.
