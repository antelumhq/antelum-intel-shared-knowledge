# Phase 1: graphics sheet

For non-trivial decks, **first produce a `graphics-sheet.html`** in the module folder by copying `graphics-sheet-template.html` from this skill. The sheet shows every concept that needs a visual, with 3–5 creative variants per concept side-by-side. The user curates in-browser, then hits Copy.

**Why:** default behaviour converges on safe picks from the bento pack. The sheet forces exploration — invent new metaphors, try unusual takes, take creative risks. The user curates. Winners get promoted to `patterns.md`; losers get archived.

**When to run Phase 1:**
- First build of a new module deck
- Any time the brief has unfamiliar concepts (no clear bento-card match)
- When the user says "be more creative" or "push for variety"

**Structure of the graphics sheet:**
- One section per concept, labeled and numbered (`01`, `02`, …)
- Each section has 3–5 variant cards in a row: `V01` (baseline) → `V0N` (creative takes)
- Each variant shows the live animation, a one-line name, a one-line description
- Fixed picks bar at bottom-center with pick count, chips, Copy + Clear buttons
- Comment textarea on every variant ("+ note") for per-variant feedback

**Interactions** (already wired in the template — don't reinvent):
- **Click a variant** to pick it (one pick per concept; re-click to un-pick; clicking a different variant in the same row swaps)
- **"+ note" button** on each variant → inline textarea, blur to save
- Pink badge appears on picked variants (orange checkmark, glow border)
- Picks bar shows `3 / N picks` + chip list with `×` remove per chip
- **Copy Picks** → formats `M{N}.concept=V0X` with notes inline: `M2.skills=V02 — "stopwatch icon would help"`. Toast confirms.
- **Clear** asks before wiping (picks and notes together).
- **localStorage keys:** `picks-M{N}` + `notes-M{N}`. Keyed `concept:variant` for notes so losers can have notes too.

**Default variant rule:** V01 is always the safest/shipped baseline. V02+ explore different metaphors, materials, cultural references. Don't repeat yourself across variants.

**To generate a new sheet:**
1. Copy `graphics-sheet-template.html` to the target deck folder as `graphics-sheet.html`
2. Update `<title>`, header h1, and kicker
3. In the `<script>`, change `MODULE = 'M2'` to the correct `M{N}` and `CONCEPTS = [...]` to the ordered list of concept keys you'll use
4. Replace the concept rows in `<body>` with your own (keep the `<section class="concept-row">` structure)
5. Add per-variant CSS blocks to the bottom of `<style>` (scope them with a prefix like `.c01v02` to avoid cross-row clashes)
6. Open in browser — everything else just works
