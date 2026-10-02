Updated: 2026-10-02

# Calibrate: suggestion format

Read this before writing the list in Step 3.

## Format, language and rules

**Output format — use this exact structure (Markdown, not plain text):**

Open with a bolded header: **Session calibration — N suggestions:**

Then for each suggestion, use this template:

```
**[number]. [TARGET CATEGORY]: [filename] — [bolded short summary of the change]**
[One full sentence explaining the specific change to make.]
*Why:* [Brief reason — the pattern that triggered this.]
```

Example output:

```
**Session calibration — 3 suggestions:**

**1. SKILL: title-writing — Add upfront signal on thumbnail generations**
State which style you're pulling from at the top of every thumbnail gen response.
*Why:* I freelanced thumb gens without naming the style. You caught me with "what skill did u use?"

**2. MEMORY — Save "Interactive Review HTML pattern"**
Add a reference note documenting the comments-textarea + tri-state checkbox + clipboard export pattern.
*Why:* Pattern emerged twice this session and worked both times. Worth lifting from one-off to reusable.

**3. CLAUDE.md — Add a rule under Red Lines**
Append a one-line rule about not suggesting handoffs to other agents.
*Why:* You corrected me when I suggested handing work off.
```

**Format rules:**
- Each suggestion's summary line (after the target) must be **bolded** — that's the scannable headline
- Use horizontal rule `---` after the last suggestion, then the "Which to apply?" prompt
- Close with: `Which to apply? \`all\` / \`do 1, 3\` / \`skip 2\` etc.`

**Language rule (MANDATORY — default for every calibrate output):**

Write every suggestion in **plain 3rd-grade English**. Short sentences. Simple words. One idea per sentence. Talk like a normal person, not a tech essay.

- ✅ "The skill says use Tool X. That is wrong. Change it to Tool Y."
- ❌ "Update Step 7 to point to Tool Y as the canonical provider, replacing the deprecated Tool X reference."

- ✅ "User asked for this today. They want to type and delete freely. Worth saving so the next session does it from the start."
- ❌ "Encode this preference as a reference memory so future sessions inherit the editable-textarea behavior by default."

This rule applies to the `[bolded short summary]`, the `[one full sentence]` explanation, AND the `*Why:*` line. No jargon. No "encode", "canonical", "deprecated", "leverage", "surface", "propagate". Use "save", "right", "old", "use", "show", "spread" instead. If a 3rd-grader couldn't read the suggestion out loud and roughly get it, rewrite it.

**Why this rule exists:** Calibrate is a fast-scan tool — the user reads the list, picks `do 1, 3`, moves on. Dense tech-writing forces them to translate before they can decide. Plain English makes the call instant.

Rules for suggestions:
- **Max 7 suggestions.** If you find more, prioritize by impact (repeated corrections > one-offs).
- **Be specific.** Not "improve writing quality" but "add rule: no sentences over 20 words in posts."
- **Only suggest changes the data supports.** Don't pad with generic improvements.
- **If nothing meaningful to update, say so.** "Clean session — nothing to calibrate" is a valid output.
- **Project context capture (auto-included).** If the session has a project attached via `coordinate` or `onboard` — i.e. you've read or written to a `context.md` or `session-log.md` this session — automatically include a final suggestion:
  ```
  N. PROJECT: {ID} — Append a session-log entry to {project-folder}/session-log.md
  capturing the important bits of this session (key decisions, files created/edited,
  open questions, what's next).
  Brief why: Project has coordination structure; this session's work should land in
  the project log so the next session picks up cleanly.
  ```
  This applies whether the project was loaded via `/onboard` at session start, or `coordinate` was invoked mid-session, or any session-log/context edits happened. If multiple projects were touched, suggest one entry per project. Skip only if no project files were read or written this session.

## Lessons
