# Motion for slides (only when the requester asks for motion)

Skip this whole section unless the user wants their slides or principles **animated** - a motion
deck, an interactive page, a landing page, "make it move". By default Slide Principles is just the
rules; bring out the motion stack only on request. When you do, pick the tool by what the motion
needs. The rule: **declarative motion → CSS. Stateful / interactive / physics motion → React.**

### CSS is the default (entrances, idle loops, hovers, reveals)

Zero dependencies, fast, robust. Reach for a framework only when a keyframe genuinely can't do it.

- Drive everything with `@keyframes` + `transition`.
- **Stagger** with an index custom property: `style="--i:3"`, then
  `animation-delay: calc(var(--i) * .1s)` so items cascade in.
- **Spring feel without JS:** overshoot easing, e.g. `cubic-bezier(.34,1.56,.64,1)`.
- **Idle motion** = an `infinite` loop keyframe (a gentle bob, a flicker, a drifting wave).
- **Always** wrap motion in `@media (prefers-reduced-motion: no-preference){ … }` for accessibility.
- **Replay an entrance** by toggling a class and forcing a reflow:
  `el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');`
- Ceiling: CSS is fire-and-forget - no state, no gestures, no logic. When you need those, go React.

### React + Framer Motion when motion needs STATE, GESTURES, or PHYSICS

Drag-to-reorder, click-to-select, a live slider that re-animates, count-ups, list add/remove with
spring physics. Run it in the browser with **no build step** via ESM + `htm` (so any plain `.html`
file works - paste and open):

```html
<script type="module">
import React, { useState, useEffect } from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';
import { motion, AnimatePresence, Reorder, animate }
  from 'https://esm.sh/framer-motion@11?deps=react@18.3.1,react-dom@18.3.1';
import htm from 'https://esm.sh/htm@3.1.1';
const html = htm.bind(React.createElement);   // write components without a JSX build
</script>
```

- `motion.div` with `initial` / `animate` / `transition={{ type:'spring', stiffness, damping }}`
  for physics-based entrance and layout changes.
- `whileHover` / `whileDrag` for gesture feedback; `Reorder.Group` + `Reorder.Item` for draggable
  lists that reflow with `layout`.
- `AnimatePresence` for enter/exit; `animate(0, target, { onUpdate })` for animated count-ups.
- State (`useState`) drives the visuals live - e.g. a "focus" slider that mutes every element
  except the accent in real time. None of that is possible in pure CSS.

### Choosing, in one line

If the motion plays the same every time, it's **CSS**. If the user can change it while it runs
(drag, click, slide, add, remove), it's **React + Framer Motion**. Never fake a state machine in
CSS; never pull in a framework for a fade-in. Whatever brand or design system the deck uses still
applies on top - this section is only about *how the motion is built*.
