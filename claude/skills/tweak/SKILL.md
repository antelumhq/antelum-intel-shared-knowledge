---
name: tweak
description: "Inject a live tweak panel into any HTML file, pick sliders, let the user dial in changes, then bake values into the source CSS and remove the panel. Levels: `tweak light` (5 sliders), `tweak max` (10)."
---

Updated: 2026-10-02

# tweak

Drop a live controls panel into any single-file HTML output, let the user dial in changes in the browser, then bake the values back into the source.

## Triggers

- `/tweak [file]` → default level (light, 5 sliders)
- `/tweak light [file]` → 5 universal sliders
- `/tweak max [file]` → 10 sliders with finer-grained targets
- `tweak this` / `add tweak panel to this` (when a file is open or referenced)
- `bake tweak` / `tweak bake` → apply the user's dialed values back to source + remove panel
- `tweak strip` → remove panel without baking (revert)

If no file is given, infer from context (most recently edited HTML, the file the user has open in the IDE, or the active slide deck).

## Two levels

| Level | Slider count | Use when |
|---|---|---|
| **light** | 5 | Quick visual dial-in. Default. |
| **max** | 10 | Granular control - type sizes, spacing, glow, saturation. |

### Light tier (always 5)

1. **Speed** - multiplies `animation-duration` on every animated element
2. **Title size** - scales `h1` / `.display` / hero title font-size
3. **Body size** - scales `body` / `p` / `.body` font-size
4. **Density** - multiplies `padding` / `gap` on layout containers
5. **Visual scale** - `transform: scale()` on `svg`, `canvas`, `.visual`, `.hero-image`, hero `img`

### Max tier (5 light + 5 more)

6. **Accent glow** - `filter: drop-shadow + brightness` on accent / hero areas
7. **Background** - opacity multiplier on background layers (`[data-bg]`, `.bg-layer`)
8. **Letter spacing** - `letter-spacing` on h1/h2/.display
9. **Roundness** - scales `border-radius` everywhere it's > 0
10. **Saturation** - `filter: saturate()` on `body`

The panel auto-skips sliders whose targets don't exist on the page (e.g. no `border-radius` anywhere → skip Roundness, fill the slot with the next candidate).

## Workflow

Full detail, including the bake strategy and the safe way to strip the panel: `references/workflow.md`. Read it before step 3.

1. **Inject** the panel bundle between `<!-- TWEAK:START -->` and `<!-- TWEAK:END -->`, with the sliders chosen by the auto-scan rules.
2. **The owner tweaks** in the browser and copies the values.
3. **Bake** the chosen values into the source CSS, in place.
4. **Strip** everything between the markers and check the page still renders.

## What the skill does NOT do

- Click-to-select-element - the panel infers targets via CSS selectors instead.
- Colour picking (sliders only - saturation/glow are scalar; no hue picker).
- Layout shifts (no rearranging blocks; sliders only multiply existing values).
- Live editing of text content (visual-only).

If the user asks for any of these, tell them this skill is dial-in-only and they should edit the source manually or use a proper component editor.

## Rules (do not break)

1. The injected bundle MUST be wrapped in `<!-- TWEAK:START -->` ... `<!-- TWEAK:END -->` markers. Bake and strip both rely on these.
2. Never inject twice. Always check for the START marker before adding.
3. When baking via patch JSON, prefer in-place CSS edits over override blocks. Override blocks accumulate and rot.
4. After bake, ALWAYS remove the panel block - never leave it half-installed. Use the **Stripping the panel** procedure; the naive lazy regex will cut at the wrong spot because the panel's own JS contains the literal `TWEAK:END...-->` inside a regex string.
5. ALWAYS verify the strip with a `grep -c "TWEAK\|tweak-panel\|tweak-script\|bakedToCss\|renderRows"` - expect 0. If non-zero, fix it before reporting done.
6. Don't strip the bundle without confirming with the user if there are uncommitted slider changes (no way to detect - just warn that strip discards anything unbaked).
7. The panel itself never modifies the source file from the browser. All source mutations go through the agent (via the patch-back flow) or via the user's manual download replacement.
8. Default level is **light**. Don't surprise the user with 10 sliders unless they ask for `max`.

## House rules

This edits a source file in place and then edits it again to bake. Two house rules make that safe:

- **Back up before injecting.** Copy the file, or have it committed, before the panel goes in. An uncommitted file is one bad bake from gone.
- **Never point it at `dashboard.html` in Y5AM OS.** That file is patched, never rewritten, with
  anchored scripts kept in `_install/`. A baked panel would break that discipline.

Good targets: a deck, a mockup, an artifact page, a one-off tool - anything you own end to end.

## Lessons
