# The four levels in detail

## The Four Levels

Each level is a strict superset of the last in capability and effort. Most agent output stops at Level 1. The unlock is recognising when you should be at 3 or 4.

### Level 1 - Static Doc

**HTML as a better markdown.** One-way, read-only. Replaces a long .md file with something readable.

**Use cases:** specs, research reports, explainers, incident write-ups, weekly status, plans, PR write-ups, summaries.

**Defining moves:**
- Headings, sections, intro/TL;DR up top
- Body text with serif typography (looks like a magazine, not a wiki)
- Pull-quotes, callouts, footnotes
- Mobile responsive - viewer might open on phone
- Sticky table of contents for anything > 1500 words

**Example prompt:**
> "Create a thorough implementation plan as an HTML file. Headers, TL;DR at top, key code snippets inline, sticky TOC on the left. Easy to digest."

### Level 2 - Visual Artifact

**HTML adds visual density.** Still read-only. Information that text can't convey lands here.

**Use cases:** design systems, slide decks, flowcharts, dashboards (snapshot view), comparison tables, SVG illustrations, component galleries, before/after pairs.

**Defining moves:**
- SVG for diagrams (never ASCII art, never PNG when SVG works)
- Tables for any comparison or matrix
- Spatial layout - grids, side-by-sides, columns
- Inline charts (`<svg>` bar/line/donut, no charting library)
- Colour as data (severity badges, diff annotations, heatmaps)
- Slide-deck format with `scroll-snap` for talks

**Example prompt:**
> "Read the rate limiter code and produce a single HTML explainer page: a token-bucket SVG flow diagram at the top, 3-4 annotated code snippets, gotchas section at the bottom. Optimised for someone reading it once."

### Level 3 - Two-Way Interactive

**HTML the reader can manipulate.** Sliders, toggles, drags, inline edits. The export pattern is mandatory: every Level 3 artifact ends with a button that turns the manipulated state back into a prompt or structured output the agent can act on.

**Use cases:** design tuning (animations, colours, easing curves), parameter sweeps, A/B option pickers, prompt iteration with live preview, draft review with inline comments, picking values from a range.

**Defining moves:**
- Sliders, toggles, dropdowns, draggable cards
- Live preview that re-renders on input
- **Export button at the end** - `Copy as prompt` / `Copy as JSON` / `Copy as markdown`. Uses `navigator.clipboard.writeText`. Without it the level collapses to a toy.
- **Comment box per item** - every card / option / row / section the reader reviews gets its own `<textarea>` for notes. Roll those comments into the export output (label each by item) so feedback comes back attached to what it is about. This is the highest-value interactive pattern here - don't skip it.
- State stays in the DOM - no backend. Reload = reset is fine for throwaways.
- Inline edits use `contenteditable` or `<input>` directly on the page

**Example prompt:**
> "I'm tuning this system prompt. Make a side-by-side HTML editor: editable prompt on the left with variable slots highlighted, three sample inputs on the right that re-render the filled template live. Add a character counter and a Copy button."

### Level 4 - Throwaway Tool

**A purpose-built mini-app for one task.** Looks like a real product but exists for this one piece of data. Always ends with an export back to the agent.

**Use cases:** triage boards (drag tickets across columns), feature-flag editors with dependency warnings, dataset curation (approve/reject/tag rows), annotation tools, config editors with validation, prompt-template tuners, file-comparison views, manual data entry with constraints.

**Defining moves:**
- Multi-panel layout (toolbar / sidebar / canvas / inspector)
- Domain-specific UI: kanban columns, file tree, diff view, editable table
- Validation and feedback inline (warnings, errors, dependency hints)
- Keyboard shortcuts where useful
- **Export button is the unlock** - `Copy as markdown` / `Copy diff` / `Copy as JSON`. Without it this is a useless one-off. With it, the reader's manual work becomes the agent's next prompt.
- Throwaway aesthetic - don't over-engineer. No build step, no framework, single file.

**Example prompt:**
> "I need to reprioritise these 30 Linear tickets. Make an HTML file with each ticket as a draggable card across Now / Next / Later / Cut columns. Pre-sort by your best guess. Add a 'Copy as markdown' button that exports the final ordering with a one-line rationale per bucket."
