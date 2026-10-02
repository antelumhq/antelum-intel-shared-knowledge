---
name: embedded-page-animations
description: Scroll animations break inside embedded viewers (claude.ai artifact frame) — drive them from visibility and input instead
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2062cccb-d120-48f4-ac9a-b0eef25bc253
  modified: 2026-09-22T18:44:18.327Z
---

A standalone HTML page that is also read inside an embedded viewer must not rely on the
`load` event or on window scroll events. In the claude.ai artifact frame the page is
injected after `load` fires, and the viewer scrolls the frame rather than the page, so
`window.addEventListener('load', ...)` never runs and ScrollTrigger never advances.

Build it this way instead: poll until GSAP exists (give up after ~15 s), start effects
from IntersectionObserver, and take movement from wheel, touch and pointer events, which
still reach a framed page. Anything mapped to "how visible is this box" freezes once the
box is fully on screen, so use continuous motion there. Always leave a correct final
state if the effects never run: the number shown, the drawing complete, never an empty box.

**Why:** three rounds of "the demo is not working" on the Skander proposal came from
exactly these two causes, and neither is visible when testing the file locally.

**How to apply:** when a page will be shared through a viewer, test it by injecting the
markup into a blank page after load and by putting it in a full-height iframe with
`scrolling="no"`. Both reproduce the failure in seconds.

Related: [[skander-tlili-project]].
