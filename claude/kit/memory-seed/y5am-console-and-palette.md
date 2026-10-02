---
name: y5am-console-and-palette
description: The Y5AM visual palette, how to recolour it completely, and the silent failure modes when editing console tabs and templates.
metadata:
  type: project
---

**Palette.** Square frame with soft controls: panels and the frame take `border-radius: 0`, buttons, chips and the reader take 8px. Light ground on the console because it is read, dark navy on the board because it is glanced at. One accent (teal) everywhere, with a distinct accent per mode (work versus personal) so the two differ at a glance. Faint 1px grid, monospace labels, ink near-black. Canonical values live in one shared tokens stylesheet served by the console. Measure a reference from the live site, never from a screenshot.

**Recolouring sweeps four forms**, because each hides from a search for the others: `#rrggbb`, `rgb()/rgba()` triplets, `%23rrggbb` inside URL-encoded SVG data URIs, and `0xrrggbb` in WebGL. Also check for a dial or slider that paints a colour procedurally. Then screenshot. Canvases read colours through a helper that calls `getComputedStyle`, so they cannot drift from the sheet. Alias tokens, never copy them, and map literals by the property they sit on.

**Console structure.**
- Scaffold renders some tabs itself. The matching folder of the same name is a standalone page, and a fix there never reaches the console. Grep for `id="tab-<name>"` in the scaffold first. Tabs with a manifest load from their own folder.
- Scoping rewrites `:root` to a per-tab attribute, so each tab has its own palette.
- The tab registry is live at an API route, and tabs are served under an `ext` path.

**Template traps** (each yields a page that loads and is wrong, with no error):
- The integrate script's idempotency check keys on its marker comment. Renaming the markers makes the next run insert a second copy and fail at boot. The backup files predate every later integration, so restoring them removes work.
- The loader auto-discovers templates from their manifests, so the integrate script rarely needs a second run.
- Only the contents of the manifest's panel selector survive. A modal, toast or slide-over declared as a sibling is missing at runtime.
- The scaffold owns ids such as the brand name, header and main. Detect "inside the console" by the injected content container, not by those ids.
- After any change, restart and drive every tab headlessly, asserting on console errors and failed requests, not on a 200 for the root.

**Accessibility.** Expose existing titles as aria labels. Never remove the focus ring: the shared focus rule has zero specificity and loses to any class, so delete the offending `outline:none`. A canvas ignores reduced-motion media queries, so pin its clock in code. Keep status hues distinct; do not collapse them into the token set.

Related: [[y5am-system-map]].
