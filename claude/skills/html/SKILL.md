---
name: html
description: "Produce HTML output instead of markdown for any agent task: static doc, visual artifact, interactive tool, throwaway tool. Triggers: \"/html\", \"html this\", \"render as html\", \"build me an html\", \"make an html artifact\"."
---

Updated: 2026-10-02

# /html - HTML output skill

**Stop reaching for markdown.** When the agent is asked to produce a doc, plan, report, review, design, prototype, dashboard, or editor - make it HTML instead. Higher information density, easier to read, easier to share, and (at levels 3-4) interactive.

This skill encodes the four levels of HTML output, the patterns that work at each level, and the rules that keep agent-generated HTML from looking AI-slop.

---

## When to reach for HTML over markdown

Markdown's default. HTML wins when **any** of these are true:

- The output is over ~100 lines (markdown stops getting read)
- It needs charts, tables, SVG diagrams, side-by-sides, or spatial layout
- It needs to be shared (HTML is a link; markdown is an attachment)
- The reader will manipulate it (sliders, toggles, drags, picks)
- It synthesises data from multiple sources (filesystem, MCPs, git, browser)
- It will exist for one use and then be thrown away

Markdown stays better for: tiny notes, commit messages, README first-pass, things that need to round-trip through git diffs.

## The four levels

Name the level at the top of the reply. Details and examples: `references/levels.md`.

1. **Static doc**: a page to read (report, recap, explainer).
2. **Visual artifact**: a page to look at (diagram, board, comparison).
3. **Two-way interactive**: the reader changes something and sees the result (review, explorer).
4. **Throwaway tool**: a one-off working tool in one file.

Design, layout, interaction patterns, single-file discipline, favicon and recipes: `references/practices.md`.

## Rules

- **Pick a level explicitly** at the top of the response: "Using html Level 3 (Two-Way Interactive)".
- **One file. Always.** Inline CSS, inline JS, inline SVG. No asset folder. No build step.
- **Mobile responsive by default.** Test at 360px and 1200px.
- **Export button is mandatory at Level 3+.** Without it, an interactive HTML is a toy.
- **Per-item comment boxes are mandatory at Level 3+.** Each reviewable card/option/section gets its own `<textarea>`, and the comments flow into the export labelled by item.
- **Favicon always.** Inline SVG, never a blank tab.
- **Don't summarise away the substance.** If rendering a conversation or doc, preserve actual phrasing of important content.
- **Skip system-reminders, tool-call noise, meta chatter** when extracting source content.
- **Match the level to the task.** A status report doesn't need sliders; a triage board doesn't work without them.

## House rules

This skill decides *how* a standalone artifact is built. It does not decide *where* work gets
written - `documentation` owns that, and its destination rules win:

- Confluence, Jira, ADO wiki and repo Markdown each render differently. Publish to the destination
  the request names, in that destination's format. HTML does not replace a Confluence page.
- An entity report, a runbook, an ADR or a design doc follows `documentation` and `entity-docs`,
  not this skill's four levels.

Where this skill is exactly right: a standalone page that renders on its own - a review, an
explorer, a snapshot, a one-off tool. When you build one:

**Register it on the Y5AM OS ring**, per the rule in the global `CLAUDE.md`. Work artifacts go to
`C:/antelumhq/y5am-os/artifacts/work/`, personal ones to `artifacts/personal/`, each with its sidecar JSON.
An HTML artifact that never lands on the ring is one nobody finds again.

Before a page lands on the ring, run `node C:/antelumhq/y5am-os/tools/width-guard.mjs <page>` and check it at 390 px: nothing may run past the right edge. A wide table, diagram or code block scrolls inside its own box or shrinks to fit, and a large diagram gets an "Open full size" link. Decks keep their fixed, scaled frames.

Always give the page a favicon.

## Lessons
