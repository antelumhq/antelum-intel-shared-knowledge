---
name: y5am-console-and-palette
description: The Y5AM visual palette, how to recolour it completely, and the silent failure modes when editing console tabs and templates.
metadata:
  type: project
---

**Palette.** Y5AM wears the Antelum charter (2026-10-02 reskin): Outfit for titles, IBM Plex Sans for text, ink #021529 and navy #0B2D4F grounds, paper #F7F7F7 on the console, one blue family as accent. Work mode uses sky #6FC3F7 on dark and action #006BC7 on light; personal mode uses sand so the two differ at a glance. No glows, blur, glass or purple. Panels and the frame take border-radius 0, buttons, chips and the reader 8px. Canonical values live in the shared tokens stylesheet served by the console, set by `_install/antelum-reskin-tokens.js`. Measure a reference from the live site, never from a screenshot.

**Recolouring sweeps four forms**, because each hides from a search for the others: `#rrggbb`, `rgb()/rgba()` triplets, `%23rrggbb` inside URL-encoded SVG data URIs, and `0xrrggbb` in WebGL. Also check for a dial or slider that paints a colour procedurally. Then screenshot. Canvases read colours through a helper that calls `getComputedStyle`, so they cannot drift from the sheet. Alias tokens, never copy them, and map literals by the property they sit on.

**Console structure.**
- Scaffold renders some tabs itself. The matching folder of the same name is a standalone page, and a fix there never reaches the console. Grep for `id="tab-<name>"` in the scaffold first. Tabs with a manifest load from their own folder.
- Scoping rewrites `:root` to a per-tab attribute, so each tab has its own palette.
- The tab registry is live at an API route, and tabs are served under an `ext` path.
- Tabs open by hash: `http://localhost:5050/#library` (`_install/antelum-deeplinks.js`). Panels load asynchronously, so the hash handler retries until `#tab-<name>` exists.

**Template traps** (each yields a page that loads and is wrong, with no error):
- The integrate script's idempotency check keys on its marker comment. Renaming the markers makes the next run insert a second copy and fail at boot. The backup files predate every later integration, so restoring them removes work.
- The loader auto-discovers templates from their manifests, so the integrate script rarely needs a second run.
- Only the contents of the manifest's panel selector survive. A modal, toast or slide-over declared as a sibling is missing at runtime.
- The scaffold owns ids such as the brand name, header and main. Detect "inside the console" by the injected content container, not by those ids.
- After any change, restart and drive every tab headlessly, asserting on console errors and failed requests, not on a 200 for the root.

**Accessibility.** Expose existing titles as aria labels. Never remove the focus ring: the shared focus rule has zero specificity and loses to any class, so delete the offending `outline:none`. A canvas ignores reduced-motion media queries, so pin its clock in code. Keep status hues distinct; do not collapse them into the token set.

Related: [[y5am-system-map]].
