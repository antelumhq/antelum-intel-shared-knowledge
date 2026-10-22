---
name: apple-hig
description: "Apply Apple's Human Interface Guidelines as Antelum rules. Use when designing or reviewing any UI, page, dashboard or app: hierarchy, two layers (solid, no glass), type, 8 pt spacing, motion, navigation, 44 px targets, charter colours."
---

Updated: 2026-10-02

# Apple HIG for Antelum

Apple's Human Interface Guidelines turned into rules for web and app screens. Run it next to `antelum-design`: that skill owns the charter (colours, fonts, graphics); this one owns structure, layering, size, motion and navigation. Where Apple's advice and the charter disagree, the charter wins and the rule below says how it is translated.

## 1. Three principles

- **Hierarchy.** One clear primary thing per screen. Controls sit apart from content. Weight, size and colour rank information; alignment and indentation show what belongs together.
- **Harmony.** Shapes, radii and type feel like one family. Use concentric radii: inner radius equals outer radius minus the padding.
- **Consistency.** The same job looks and behaves the same everywhere. One icon set, one spacing scale, one component per job.

Content leads. Chrome stays quiet.

## 2. Two layers

| Layer | Holds | Surface |
|---|---|---|
| Functional | Sidebar, top bar, command bar, tab bar, toolbars | Solid navy, floating above content |
| Content | Cards, tables, text, charts, forms | Solid paper or white, opaque |

- The charter bans blur and glass everywhere, internal tools included (owner decision 2026-10-06). The layers read through a solid navy functional layer, a hairline edge and elevation from the brand kit, not transparency.
- Content may scroll beneath the functional layer.

## 3. Materials

The charter wins over Apple's Liquid Glass (owner decision 2026-10-06): no `backdrop-filter`, no translucent glass, on the website, client decks and internal tools alike. Use solid navy `#0B2D4F` for the functional layer, white or paper text on it, slate `#4A5B70` on paper only, and the brand kit's elevation (hairlines over shadows).

## 4. Type scale

Outfit for headings, IBM Plex Sans for body, labels and numerals. Two typefaces, no more.

| Role | Font | Size / line | Weight |
|---|---|---|---|
| Display | Outfit | 32 / 40 | 500 to 600 |
| Title | Outfit | 24 / 32 | 500 to 600 |
| Heading | Outfit | 18 / 24 | 500 to 600 |
| Body | Plex Sans | 14 to 16 / 24 | 400 |
| Body strong | Plex Sans | 14 to 16 / 24 | 500 to 600 |
| Label | Plex Sans | 12 to 13 / 16 | 500 |
| Caption | Plex Sans | 12 / 16 | 400 |

- Apple's defaults are 17 pt on iOS and 13 pt on macOS, minimum 11 pt and 10 pt. Antelum floor: 12 px for any text, 14 px for dense dashboard body, 16 px for reading pages and touch.
- Avoid light weights at small sizes. Use 400 to 600 only.
- Rank with weight, size and colour, not with a third typeface.
- Contrast: 4.5:1 up to 17 pt, 3:1 at 18 pt or bold. Beam `#0C91F6` is never text on light.
- Support text zoom: layouts reflow at larger sizes, and nothing truncates to hide content.

## 5. Spacing on an 8 pt grid

- Scale: 4, 8, 12, 16, 24, 32, 48, 64. Components snap to multiples of 8; 4 is for tight internal gaps.
- Group related items tightly and separate unrelated ones with more space, rules or containers.
- Align to a few strong edges. Indent only to show subordination.
- Padding around controls: about 12 px around bordered controls and about 24 px around borderless ones.
- Write the scale as tokens (`--space-1` to `--space-8`). No loose pixel values in component CSS.

## 6. Motion

The charter wins (owner decision 2026-10-06): durations and eases come from the brand kit, `antelum-brand-kit/motion/style-guide.md`, "Eases by role". The main ones:

| Use | Duration | Easing |
|---|---|---|
| UI state change (hover, focus, press, toggle, menus) | 180 ms | `cubic-bezier(.2,.7,.2,1)` |
| Reveal on the web | 300 ms at most, 8 px travel at most | same curve |
| Counter | 0.5 s | expo in-out |

For anything else (panels, scene changes) read the style guide; never add an ease it does not list. Apple's principles below still apply.

- Motion gives feedback or explains a state change. Nothing loops in the content layer.
- Keep it brief and precise. Never block input while it plays. Skip it for frequent actions.
- Motion must match the gesture: what slides in from the top leaves to the top.
- Reduced motion is required. Under `prefers-reduced-motion: reduce`, replace movement and scaling with a fade or an instant change, stop loops, and show a static poster in place of any hero animation.
- Never use motion as the only way to convey information.

## 7. Navigation patterns

- **Sidebar.** At most two levels, short group labels, collapsible, one icon set (`libraries/icons`). Accent colour only on the selected item. Never rely on it alone to show where you are.
- **Tab bar.** For switching sections, not for actions. Keep it visible. Single-word labels. Never hide or disable a tab; explain an empty section instead. Avoid overflow.
- **Search.** Results start as you type. Placeholder names the scope. Recent items show before typing. Scope chips run from broad to narrow.
- **Command bar.** A single entry (for example Cmd+K) that searches everything and runs actions. Keyboard first, with visible shortcuts and an empty state with suggestions.
- Wide screens use a sidebar, narrow screens a tab bar; content does not change between them.

## 8. Touch and click targets

- Minimum 44 x 44 px on touch. Desktop minimum 28 x 28 px (Apple's macOS default). When a mark is smaller, extend the hit area with padding.
- Space targets apart so a miss does not trigger the neighbour.
- Do not place critical controls at the bottom edge of a window or viewport.
- Every interactive element has a visible focus ring and a keyboard path.

## 9. Charter colours

| Token | Hex | Use |
|---|---|---|
| ink | `#021529` | Primary text, deepest surfaces |
| navy | `#0B2D4F` | Functional layer, dark sections |
| slate | `#4A5B70` | Secondary text on paper |
| paper | `#F7F7F7` | Content background |
| line | `#D9DEE5` | Borders, dividers |
| action | `#006BC7` | Buttons, links, selected item |
| sky | `#6FC3F7` | Accents on dark |
| beam | `#0C91F6` | Single horizon light, never text on light |

- One accent per screen region. Colour carries meaning (action, selection, state), never decoration.
- Check contrast in light and dark. Provide a higher-contrast path when a pair falls short.
- Take colours from tokens, not hex values in components.

## 10. Review checklist

- [ ] One primary focus; hierarchy readable at a glance.
- [ ] No glass or blur anywhere; functional layer solid navy; cards opaque.
- [ ] Two typefaces; no text under 12 px; contrast meets 4.5:1 or 3:1.
- [ ] Spacing from the 8 pt tokens; radii concentric.
- [ ] Motion within the table; reduced motion works; nothing loops in content.
- [ ] Navigation: two levels at most, search-first, one icon set.
- [ ] Targets at least 44 px on touch; focus visible.
- [ ] Only charter colours.

## Sources

Fetched 2 October 2026 from developer.apple.com/design:

- Human Interface Guidelines: Materials, https://developer.apple.com/design/human-interface-guidelines/materials
- Typography, https://developer.apple.com/design/human-interface-guidelines/typography
- Layout, https://developer.apple.com/design/human-interface-guidelines/layout
- Motion, https://developer.apple.com/design/human-interface-guidelines/motion
- Sidebars, https://developer.apple.com/design/human-interface-guidelines/sidebars
- Tab bars, https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Search fields, https://developer.apple.com/design/human-interface-guidelines/search-fields
- Accessibility (contrast, target sizes, Reduce Motion), https://developer.apple.com/design/human-interface-guidelines/accessibility
- Color, https://developer.apple.com/design/human-interface-guidelines/color
- WWDC25 "Meet Liquid Glass" (the hierarchy, harmony and consistency principles)

## Lessons

- 2026-10-06: the U-0052 review found this skill's glass and motion table contradicting the charter. Owner ruled the charter wins: no glass anywhere, brand kit eases only.

## Default sort (owner rule, 2026-10-21)

Sort order (owner rule, 2026-10-21): on every page that groups or lists projects or items, the default order is most recently updated first (updated_at, else created_at, shown with date and time). A project counts as updated when anything inside it is. Groups newest first, items newest first inside each group; a name sort is secondary. The newest work is always the easiest to find.
