---
name: tone
description: "Owner voice database in three registers (spoken, chat, written). Read before writing in the owner's name; grows on correction. Triggers: \"/tone\", \"in my voice\", \"sound like me\", \"that doesn't sound like me\"."
---

Updated: 2026-10-21

# /tone

First run done 2026-10-21; see Your voice and House adaptations at the end.

Your voice, written down so your agent stops guessing. This skill is a small database, not a long list of steps. The agent reads it before it writes in your name, and it gets better every time you correct a draft.

## Where your voice lives

Read only what the job needs:

- **Your voice** (this file, below): the principles for each register. Short on purpose.
- **Samples**: [references/samples.md](references/samples.md). Your real writing and speech, plus before and after corrections. Read it before writing more than a few lines.
- **Format**: [references/format.md](references/format.md). How each channel displays text (character caps, line breaks, what bold does).
- **Copywriting voices**: [references/copy-masters.md](references/copy-masters.md). Six borrowable voice modes for posts. Pick one per post.
- **Short-form scripts**: [references/shorts.md](references/shorts.md). The shape for reels, Shorts and TikToks.

## First run (when "Your voice" below is empty)

Fill the starter before the first real draft. It takes about 10 minutes.

1. **Collect your writing.** Ask the user to paste 3 to 10 things they wrote or said that sound like them: posts, emails, a video transcript, a newsletter. If they point to a folder or a link, read it there. Mix channels if you can.
2. **Ask 4 quick questions**, numbered, in one message:
   1. Who do you write for, in one line?
   2. Which spelling do you use (US, UK, Australian, other)?
   3. Any words or phrases you never want to see in your name?
   4. How do you open and sign off a post, if you have a habit?
3. **Write the starter.** Put each sample in `references/samples.md` with its channel and one line on why it sounds like the user. Then write 3 to 6 principles per register under "Your voice", each with its reason, taken only from what the samples and answers show. Leave a register empty if there is no evidence for it yet.
4. **Show the user the principles** in chat and fix anything that is off. Then delete the "Empty until the first run..." line under "Your voice" and start the real task.

"(empty)" under a register is how you know the first run hasn't happened for that register yet. Replace it with principles once there is evidence.

## How to use it on every job

1. Pick the register: spoken, chat or written.
2. Read that register's principles below, then the samples that match the channel.
3. Draft. Check the channel's rules in `format.md`.
4. Run the checklist at the bottom before showing the user.

## How to absorb a correction

When the user corrects a draft's wording, rhythm or word choice, the fix lands here in the same turn, not in whatever skill was running.

1. Apply the fix to the current draft first.
2. Find the principle that explains the correction. Ask "what is true about how this person sounds that made my version wrong?"
3. Rewrite the existing principle around it, or add one if nothing covers it. Write the reason, not the date. "Short lines, because the reader is on a phone" lasts. "Short lines, added on March 3" gets ignored.
4. Add the before and after to `samples.md` under Corrections when it would teach the next draft.
5. Delete anything the new principle makes redundant. A good correction often makes this file shorter.

Never append dated rules under each other. Never make the user say the same thing twice.

## Your voice

Filled on the first run, 2026-10-21, from the owner's own writing: the Antelum business plan v1 (September 2026) and team brief, and the owner's own words quoted in the memory files. Spoken is empty because no script read by the owner exists yet. The Chat register covers the owner's own phrasing; replies to the owner follow the `caveman` skill instead. Each line is a principle plus its reason.

### Spoken (scripts, voiceovers, teleprompter)

- (empty) Add principles after the owner records a script and the recording is compared with the page. Client film voice rules already live in `plain-language-slow-pace`: everyday words, energetic promotional voice, never silly.

### Chat (answers and recaps to the user)

- Short and direct, the decision first. The owner states a rule in one line ("make them sequential", "those should not change") and expects the same back.
- Plain words over jargon, because the owner reads fast and moves on from long decision lists.
- A remark is a remark. Note it; do not turn it into a new instruction.

### Written (posts, newsletters, emails, DMs, proposals)

- Open with the position, then the reason. "Agents are only as good as the data and the rules underneath them." The claim comes first because the reader is a busy owner or director.
- Short declarative sentences, concrete nouns, named systems (Fabric, Databricks, ERP, Excel). Concrete detail is the proof; adjectives are not.
- Give numbers and ranges as they are, with the unit: "3 to 5 days", "4 to 8 weeks", a day rate range. A vague price reads as a hidden one.
- Say the limit out loud. "Not for now: ..." and "The narrowing is deliberate." Naming what the offer excludes builds trust with a small client.
- Give the reason after every boundary or rule in one sentence ("Below 600 the positioning is wrong; a specialist who prices like a generalist gets treated as one").
- Plain, calm, quietly confident. The owner called the first site "too corporate": less polish, more everyday words. Never silly.
- House spelling is British ("centre", set in the subtitles glossary) and "Antelum OS" in client copy.

### Never (all registers)

Words, phrases and patterns the user never wants in their name.

- Em dashes in shipped or client copy. Use a comma, a colon or a new sentence. Reviewers check for them.
- "Y5AM OS" on any client-facing page or text. Clients see "Antelum OS".
- Corporate tone. The owner found the first site too corporate, and films must never be silly.
- The AI tells listed under "Before showing any draft".

## Before showing any draft

1. Read it aloud in your head. Any line a person would not say gets rewritten.
2. Check it against the register's principles and the "Never" list above.
3. Scan for common AI tells: "it's not X, it's Y" flips, inflated praise ("a testament to"), a list of three by reflex, the same word three or more times, a closing offer phrased as a question.
4. Check line and character limits for the channel in `format.md`. Count them, don't guess.
5. If a check fails, fix that line and run the list again.

## House adaptations

- English is the default for all content. Another language only when the owner asks.
- Brand rules: client text follows the Antelum charter and the "Never" list above. "Antelum" is read "Ante-lum" in any voice work.
- Final pass on every draft that leaves the session: `humanizer` first (house skill), then `stop-slop`. This skill sets the voice; those two clean the prose.
- Source of truth for the voice is this file plus `references/samples.md`. Corrections land here in the same turn.
- Client work keeps the client's own voice. This voice is for Antelum text only; for a client, read the client's brand files first.
- `hooks` and `wildcard` read this skill as their voice skill.
- Raster images are not this skill's job; they go to Codex per the generation order.
- The frontmatter description is shortened to the 250-character house limit; the trigger words are kept.

## Lessons
