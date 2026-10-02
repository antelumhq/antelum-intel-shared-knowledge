---
version: 1.0
name: Antelum-design-system
description: "Before the light. A restrained, technical and human identity for an AI and data consultancy: ink navy grounds, paper and white surfaces, one action blue for everything a reader acts on, and a single thin horizon of light at the edge of the page."

colors:
  ink: "#021529"
  navy: "#0B2D4F"
  slate: "#4A5B70"
  paper: "#F7F7F7"
  white: "#FFFFFF"
  wash: "#EEF4FA"
  line: "#D9DEE5"
  control: "#718398"
  action: "#006BC7"
  action-hover: "#0055A3"
  on-action: "#FFFFFF"
  beam: "#0C91F6"
  sky: "#6FC3F7"
  inverse-ink: "#FFFFFF"
  inverse-ink-muted: "#A9C2DA"
  inverse-line: "#45627E"
  semantic-success: "#176B4B"
  semantic-warning: "#855600"
  semantic-error: "#B42318"
  semantic-error-on-dark: "#FFB4AB"

typography:
  display-xl:
    fontFamily: Outfit
    fontSize: clamp(40px, 6vw, 76px)
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.035em
  display-lg:
    fontFamily: Outfit
    fontSize: clamp(32px, 4vw, 48px)
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: -0.025em
  statement:
    fontFamily: Outfit
    fontSize: clamp(32px, 4vw, 48px)
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: -0.025em
  card-title:
    fontFamily: Outfit
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  body:
    fontFamily: IBM Plex Sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  label:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0
  eyebrow:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0.16em
    textTransform: uppercase
  button:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0

rounded:
  none: 0px
  control: 8px
  card: 12px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  xxxl: 64px
  section: 96px
  section-mobile: 56px

components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    minHeight: 48px
    padding: 12px 20px
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
    textColor: "{colors.on-action}"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    border: 1px solid {colors.control}
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    minHeight: 48px
    padding: 12px 20px
  button-disabled:
    backgroundColor: "{colors.line}"
    textColor: "{colors.slate}"
  card:
    backgroundColor: "{colors.white}"
    border: 1px solid {colors.line}
    rounded: "{rounded.card}"
    padding: 32px
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    border: 1px solid {colors.control}
    rounded: "{rounded.control}"
    minHeight: 48px
    padding: 12px 16px
  link:
    textColor: "{colors.action}"
    textDecoration: underline
    textUnderlineOffset: 0.2em
  link-on-dark:
    textColor: "{colors.sky}"
  focus-ring:
    outline: 3px solid {colors.action}
    outlineOffset: 4px
---

# Antelum design system

Canonical source: `antelum.css` and `README.md` in this folder. This file restates them in the agent-readable DESIGN.md format so any tool can apply the charter from a single file. Where this file and `antelum.css` disagree, `antelum.css` wins.

## Overview

Antelum is an AI and data consultancy. Its line is "Before the light": the moment just before something becomes clear. The identity is restrained, technical and human. Pages rest on paper and white surfaces with ink text, switch to navy for the hero and one or two inverted bands, and use blue sparingly and with intent.

**Key characteristics**
- **Two blues with two jobs.** Action `#006BC7` carries every link, label, eyebrow and button on light surfaces. Beam `#0C91F6` is decoration only: curves, chart strokes, thin rules. Beam on paper measures 3.06:1 and fails WCAG AA for text. Action measures 4.99:1 and passes.
- **One horizon per page.** A single thin curve entering from the lower edge of a dark section, moving from beam to sky, with the light kept at the edge.
- **Outfit for display, IBM Plex Sans for everything else.** Weights 300 to 600 only.
- **Hairlines over shadows.** 1px line borders and surface changes carry hierarchy. One subtle shadow is allowed on genuinely raised surfaces.
- **Real content first.** No invented metrics, testimonials, client logos or dashboards.
- **Proportions:** roughly 65% light surfaces, 25% navy, 10% blue across a page. A hero can be fully navy.

## Colors

### Brand and accent
- **Action** ({colors.action}): links, eyebrows, labels, primary buttons and focus rings on light surfaces.
- **Action hover** ({colors.action-hover}): primary button hover.
- **Beam** ({colors.beam}): decoration only. Horizon curve, chart strokes, progress hairlines. Never small text on light.
- **Sky** ({colors.sky}): links and accents on navy, the light end of the horizon gradient.

### Surface
- **Paper** ({colors.paper}): default page ground.
- **White** ({colors.white}): cards, inputs, panels.
- **Wash** ({colors.wash}): quiet callout panels and the ground for contour texture.
- **Ink** ({colors.ink}): dark page ground, hero, footer.
- **Navy** ({colors.navy}): secondary dark surface and dark cards.
- **Line** ({colors.line}): decorative separators. Never the only boundary of an input.
- **Control** ({colors.control}): input and secondary button borders.

### Text
- **Ink** ({colors.ink}): headings and body on light.
- **Slate** ({colors.slate}): secondary text on light.
- **Inverse ink** ({colors.inverse-ink}): headings on navy.
- **Inverse ink muted** ({colors.inverse-ink-muted}): body on navy.

### Semantic
Success {colors.semantic-success}, warning {colors.semantic-warning} and error {colors.semantic-error} are text colours on white and always appear with a written label. On navy, errors use {colors.semantic-error-on-dark}.

## Typography

### Font family
- **Outfit**: display, headings and large editorial statements.
- **IBM Plex Sans**: body, UI, labels, eyebrows and buttons.

No serif, no mono and no third family. Use Google Fonts for previews. In production, self-host WOFF2 with `font-display: swap` and load only the weights you need.

### Hierarchy

| Token | Size | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `{typography.display-xl}` | 40 to 76px | 500 | 1.05 | -0.035em | One H1 per page |
| `{typography.display-lg}` | 32 to 48px | 500 | 1.15 | -0.025em | Section headings |
| `{typography.statement}` | 32 to 48px | 400 | 1.15 | -0.025em | Large editorial lines |
| `{typography.card-title}` | 24px | 500 | 1.2 | -0.02em | Card and row titles |
| `{typography.body}` | 17px | 400 | 1.65 | 0 | Default body, 55 to 65 characters |
| `{typography.body-sm}` | 14px | 400 | 1.5 | 0 | Help text, captions |
| `{typography.eyebrow}` | 12px | 600 | 1.4 | 0.16em | Uppercase section labels in action blue |
| `{typography.button}` | 16px | 500 | 1.4 | 0 | Button labels |

### Principles
- The logo lettering is artwork. Never set "ANTELUM" in Outfit and present it as the logo.
- Avoid paragraph-wide uppercase, thin body text and tiny grey captions.
- Where a reference design uses mono labels or section numbers, use Plex Sans small caps or tabular numerals instead.

## Layout

### Spacing system
4px base. Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96. Sections use 96px on desktop and 56px on mobile.

### Grid and container
Max container 1200px. 12 columns with 24px gutters on desktop. Outer padding 24 to 48px, 16px on small screens. Three-column grids collapse to one column at 768px. Review at 320, 375, 768, 1024 and 1440px.

### Whitespace philosophy
Calm and even. Text areas stay clear of decoration with at least 24px between any graphic and the text it sits near.

## Elevation and depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat | Body, hero text |
| 1 | 1px {colors.line} border | Cards, rows, grid cells |
| 2 | Surface change to {colors.wash} or {colors.white} | Callouts, hovered cards |
| 3 | `0 12px 36px rgb(2 21 41 / 6%)` | The one genuinely raised surface on a page |

### Decorative depth
The horizon light is the only gradient. It sits at the lower edge of a dark section and never behind text. Contour texture (`pattern-contours.svg`) sits on quiet light panels at low opacity, never behind dense text or charts.

## Shapes

### Border radius scale
Controls 8px, cards 12px, rules and grid cells 0px. Avoid excessive pills.

### Graphic grammar
1. The apex belongs to the logo. Never scatter triangles as decoration.
2. The horizon is the supporting graphic. One curve per page, maximum.
3. Contours are secondary, at low opacity, on light panels.
4. Light stays at the edge. No glows around text or buttons.
5. Decorative assets carry `aria-hidden="true"` or an empty alt.

### Logo
`antelum_logo_full_300.png` is the original and has an opaque background, so it sits only on a white or paper band. On navy, use `antelum-symbol-reconstructed-reversed.svg`. Keep a clear zone of 25% of the symbol height. Never stretch, outline, shadow or rotate it.

The apex sits on the horizon with one thin, even gap that follows the arc; its feet never end on a flat line. The colour and reversed symbols carry a sky-blue gradient on the apex, clear at the top and 50% at the feet, as if the horizon lights it from below. This apex glow belongs to the logo only and is the single exception to "light stays at the edge": nothing else gets a glow. The mono symbol has no glow, and favicons keep the gap without it.

## Components

### Buttons
48px minimum height, 16px label, one primary action per group. Primary uses action with white text. Secondary is transparent with a control border. Hover, focus, disabled and loading states must all look different. Loading labels are explicit, for example "Sending…".

### Cards and containers
White, 1px line border, 12px radius, 32px padding (24px on mobile). A card is clickable only when it has a single destination. Hover effects stay subtle with no vertical jump.

### Inputs and forms
Visible labels, 48px minimum height, 16px text, control border. Help and errors connect through `aria-describedby`, and invalid fields set `aria-invalid`. Errors use words, not only red. Placeholder text is never the label.

### Navigation
Underline the current page and set `aria-current="page"`. The mobile menu is a real labelled button with `aria-expanded`, keeps focus correct and closes on Escape. A sticky header switches to a solid fill on scroll, never a blur.

### Motion
UI transitions take 180ms with `cubic-bezier(.2,.7,.2,1)`. Reveals take 300ms at most and move 8px at most. Line drawing (the horizon, contours, diagrams) runs once on entering view. Everything respects `prefers-reduced-motion` and stays visible without JavaScript. No scroll hijacking, autoplay hero video or endlessly pulsing gradients.

## Do's and Don'ts

### Do
- Use action for every piece of text a reader acts on or scans as a label on light surfaces.
- Keep the horizon to the hero or the final contact block, once.
- Show real screenshots, architecture diagrams with readable labels, and candid team photos.
- Use one 24px outline icon family with a 1.5 to 2px stroke.
- Label any illustrative chart or placeholder as such.

### Don't
- Use beam for text on light surfaces.
- Add purple AI gradients, glassmorphism, `backdrop-filter`, neon glows or text shadows.
- Invent client names, testimonials, metrics or live dashboards.
- Use robot heads, glowing brains, matrix code or stock handshakes.
- Add marquees, tickers, floating particles or scattered triangles.
- Place the opaque PNG logo on navy, or typeset a fake wordmark.
