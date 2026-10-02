# Cards, buttons, icons, marks

## Cards

White surface, 1px `--ant-line` border, 12px radius, 32px padding (24px on mobile). Hover (only when the card has one destination) shifts the border to `--ant-control`; no vertical jump, no coloured shadow. The one raised surface per page may use `--ant-shadow`.

## Buttons

48px minimum height, 16px Plex Sans 500, 8px radius. Primary: action fill, white text, hover `#0055A3`. Secondary: transparent, 1px `--ant-control` border, ink text. Disabled: line fill, slate text. Loading labels are explicit ("Sending...").

## Inputs

Visible label, 48px height, control border, 16px text, help and errors linked with `aria-describedby`.

## Icons

Source: `libraries/icons/antelum/<name>.svg` in the knowledge repo, meanings in `antelum-set.json`; search and rules in `libraries/icons/preview.html`. Inline the SVG with `stroke="currentColor"`: action blue on light, sky on dark, slate for secondary. 16, 20 or 24px, 1.5px stroke, never filled, never recoloured per item. Always beside a label.

## Marks

The logo is the only brand mark: reversed SVG symbol (`antelum-symbol-reconstructed-reversed.svg`) on ink or navy, colour symbol or opaque PNG on white or paper, clear zone 25% of the symbol height. No generated marks, gems, hexagons, mascots or apex triangles.

## Divider and arrow

A divider is a 1px line rule. A link arrow is the `arrow-right` icon at 16px after the label.
