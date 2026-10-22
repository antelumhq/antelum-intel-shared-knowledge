# House core: emil-design-eng

- Upstream: `~/.claude/skills/emil-design-eng/SKILL.md`
- SHA-256: `da6f49c6cf800b31b95b705b095a92e0def40d7348a798b7666cc702127fef1d`
- Digest date: 2026-10-21
- Read the full skill when you build the motion yourself and need the worked code (springs, clip-path tabs, hold-to-delete, drag dismissal, WAAPI, 3D transforms). This core carries every decision rule and the review checklist.

House: the Antelum charter and brand kit win wherever they disagree (colours, fonts, the W2c mark, spacing, motion tokens, no glass, the motion-director bans). Eases and durations come from the brand kit tokens (`tokens/antelum.tokens.json`, `motion/style-guide.md`); use this skill for polish and judgement, never for new curves. Paid tools only through generation-budget, final work only.

Invoked with no question, answer only: "I'm ready to help you build interfaces that feel right, my knowledge comes from Emil Kowalski's design engineering philosophy." Then wait.

Stance: unseen details compound; good defaults and good motion are a differentiator; study why great interfaces feel right.

## Review format (required)

A review of UI code is one markdown table with the columns `| Before | After | Why |`, one row per issue, the Why column briefly giving the reasoning. Never a list of "Before:" and "After:" lines.

## Animation decisions, in order

1. **Should it animate at all?** By how often the user sees it:

| Frequency | Decision |
| --- | --- |
| 100+ times a day (shortcuts, command palette toggle) | No animation, ever |
| Tens of times a day (hover, list navigation) | Remove or cut hard |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare or first-time (onboarding, feedback, celebration) | Delight allowed |

Never animate keyboard-initiated actions.

2. **What is the purpose?** Every animation needs a stated one; none means no animation. Valid: spatial consistency (a toast leaves the way it came), state indication, explanation (marketing), feedback (press), preventing a jarring change. "It looks cool" on something seen often means no animation.

3. **Which easing?** Entering or exiting: ease-out. Moving or morphing on screen: ease-in-out. Hover or colour change: ease. Constant motion (marquee, progress): linear. Default: ease-out. Built-in CSS curves are too weak; use strong custom curves (upstream examples: ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)`, drawer `cubic-bezier(0.32, 0.72, 0, 1)`; never invent a curve from scratch: find a stronger variant on easing.dev or easings.co; in house work take the brand kit token). Never ease-in on UI: it delays the first movement, the moment the user watches most.

4. **How fast?** Button press 100 to 160 ms; tooltips and small popovers 125 to 200 ms; dropdowns and selects 150 to 250 ms; modals and drawers 200 to 500 ms; marketing may run longer. UI animation stays under 300 ms. Perceived speed counts: a faster spinner and a 180 ms select feel faster; ease-out at 200 ms feels faster than ease-in at 200 ms.

## Springs

Use for drag with momentum, elements that feel alive, gestures interrupted mid-way, decorative mouse tracking (interpolate with `useSpring`; a functional view such as a banking graph gets no animation). Config: Apple style `{ type: "spring", duration: 0.5, bounce: 0.2 }` or physics `{ type: "spring", mass: 1, stiffness: 100, damping: 10 }`. Bounce stays subtle (0.1 to 0.3) and is avoided in most UI; keep it for drag-to-dismiss and playful parts. Springs keep velocity when interrupted; keyframes restart from zero.

## Component rules

- Pressables scale on `:active` to 0.95 to 0.98 (0.97 typical), `transition: transform 160ms ease-out`.
- Never enter from `scale(0)`: start at 0.9 or more, combined with opacity 0.
- Popovers scale from their trigger (`transform-origin: var(--transform-origin)`); modals stay centred.
- Tooltips delay the first open, enter and exit from `opacity: 0; scale(0.97)` over 125 ms ease-out from the trigger origin; once one is open, neighbours open instantly (0 ms).
- Rapidly triggered or interruptible UI uses CSS transitions, never keyframes.
- A crossfade that still looks like two objects swapping after easing and duration were tried can take `filter: blur(2px)` during the change; keep blur under 20 px (Safari cost).
- Enter states with `@starting-style` where supported; fall back to a `data-mounted` attribute.
- Translate by percentages (`translateY(100%)`) over hard pixel values; `scale()` scales children, which is intended; set `transform-origin` where the trigger lives.
- `clip-path: inset()` drives reveals, tab colour transitions (a clipped duplicate list), hold-to-delete overlays, comparison sliders, and scroll image reveals (from `inset(0 0 100% 0)`, triggered once with a -100px margin).

## Gestures

Dismiss on velocity (px per ms above about 0.11) as well as distance; damp drag past a boundary (friction, never a hard stop); capture the pointer once a drag starts; ignore extra touch points after the first.

## Performance

- Animate only `transform` and `opacity`; padding, margin, width and height trigger layout and paint.
- Changing a CSS variable on a parent restyles every child; set `transform` on the element itself.
- Framer Motion `x`, `y` and `scale` shorthands run on the main thread; use a full `transform` string for hardware acceleration.
- CSS animations stay smooth under load; JS (rAF) animations drop frames. CSS for predetermined motion, JS for dynamic and interruptible motion; WAAPI for programmatic control at CSS cost.

## Accessibility

- `prefers-reduced-motion` means fewer and gentler, not zero: keep opacity and colour transitions that aid comprehension, remove movement and position animation.
- Gate hover animation behind `@media (hover: hover) and (pointer: fine)`; touch fires hover on tap.

## Craft principles

- The Sonner principles: developer experience first (no hooks, context or setup: mount once, call from anywhere); good defaults matter more than options; naming creates identity (memorability over discoverability when it fits); handle edge cases invisibly (pause timers on a hidden tab, fill gaps between stacked items to keep hover, capture the pointer during drag); transitions over keyframes for dynamic UI; a documentation site people can touch, with ready-to-use snippets.
- Cohesion: motion matches the component's personality; a playful component may bounce more, a professional dashboard stays crisp and fast.
- Asymmetric timing: slow where the user decides (hold-to-delete 2 s linear), fast where the system responds (release 200 ms ease-out). Exit faster than enter.
- Stagger group entrances by 30 to 80 ms; stagger is decorative and never blocks interaction.
- Opacity with height in list enter and exit is tuned by eye.
- Review motion the next day, in slow motion (2 to 5 times duration) and frame by frame in DevTools: colours blending or two states overlapping, easing starts and stops, transform origin, properties in sync. Test touch on a real device.

## Review checklist

| Issue | Fix |
| --- | --- |
| `transition: all` | Name the properties: `transition: transform 200ms ease-out` |
| `scale(0)` entry | `scale(0.95)` with `opacity: 0` |
| `ease-in` on a UI element | ease-out or a custom curve |
| `transform-origin: center` on a popover | Trigger origin or `var(--transform-origin)` (modals exempt) |
| Animation on a keyboard action | Remove it |
| Duration over 300 ms on UI | 150 to 250 ms |
| Hover animation without the media query | `@media (hover: hover) and (pointer: fine)` |
| Keyframes on a rapidly triggered element | CSS transitions |
| Framer Motion `x`/`y` under load | `transform: "translateX()"` |
| Same enter and exit speed | Exit faster than enter |
| Everything appears at once | Stagger 30 to 80 ms |
