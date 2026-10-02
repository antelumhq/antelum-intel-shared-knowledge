# Design defaults, colour and fixed UI

These are the shipped defaults — override them in `template.html` to match your brand.

**Typography (paper style):**
- `'Instrument Serif'` 400 for display `h1` (italic for accent words)
- `'Outfit'` 300-700 for body, kickers, utility
- `'JetBrains Mono'` 400-500 for labels, kickers, specs, numbers
- Orange highlight sweep animating across `<span class="hl">` keywords on slide enter
- Italic `<em>` or `<span class="italic">` for accent words in h1

**Colors (CSS variables in `template.html`):**
- `--bg: #000`
- `--surface: #0a0a0a`
- `--border: #1a1a1a`
- `--text: #e0e0e0`
- `--text-paper: #f1ece0` (display text)
- `--text-dim: #888`
- `--accent: #ff6b1a` (primary — swap for your brand color)
- `--teal: #50e3c2` (success / evergreen / pattern-holds)
- `--amber: #f5a623` (warning / in-progress / scarcity)
- `--violet: #8b5cf6` (abstraction / meta / systems-of-systems)
- `--cyan: #22d3ee` (data / observation / signals)
- `--red: #ef4444` (error / blocked / stop)

### Color variety rule

**The accent color is primary — use it on title words, picks, active states, main accents.** But **don't make every element the accent**. Every slide and graphic should use at least one *non-accent* color from the palette above. Multi-color is on-brand; mono-accent reads monotonous.

Semantic mapping (when the concept has an obvious match):
| Color | Semantic | Typical concepts |
|---|---|---|
| Accent `--accent` | Primary / brand / energy | Hooks, CTAs, hero graphics, picks, active states |
| Teal `--teal` | Evergreen / success / "this works" | Evergreen slides, done states, patterns-that-hold, autonomy % |
| Amber `--amber` | Warning / ceiling / scarcity | Rate limits, costs climbing, "in progress," approaching failure |
| Violet `--violet` | Abstraction / meta / formal | Rules, contracts, instructions, specs, definitions |
| Cyan `--cyan` | Data / signals / observation | Metrics, logs, readings, input streams |
| Red `--red` | Error / stop / blocked | Failure modes, gates, destructive actions, stopping |

**Practical applications:**
- **Multi-item graphics** (tower, lineup, pipeline, hub-spokes): don't paint them all in the accent. Color each item by semantic — model=cyan (brain), harness=accent (body), instructions=violet (personality). Each tells a story via its hue.
- **Kicker labels**: accent is default. Vary to teal/amber/cyan/violet per concept where it fits.
- **Highlight sweeps** (`.hl`): accent by default. Use `.hl.teal-hl` for evergreen keywords. Build `.hl.amber-hl` etc. as needed.
- **Metric cards**: deltas green/red, values accent, labels muted. Charts use 2-3 colors minimum.
- **Isometric cubes**: theme palette per scene — one cube in the accent (hero), others in complementary colors.

If you find yourself reaching for the accent on more than 60% of a graphic's colored elements, step back and re-color. Monochrome is the failure mode.

**Motion:**
- Reveal: `opacity 0→1` + `blur(4px)→0` + `scale(0.98→1)` + `translateY(30px→0)` with children staggered
- Per-slide radial spotlight fades in on `.visible`
- Accent underline draws beneath `h1 .accent` spans
- `.hl` highlight sweep 5s loop (paused until slide is visible)

**Fixed UI on every deck:**
- Progress bar top (accent gradient, width = scroll %)
- Nav dots right center (one per slide, active = accent)
- Slide counter bottom-right (`01 / N`)
- **Prev / Next arrows bottom-center** — floating pill buttons, keyboard + click
- **Brand watermark bottom-left** — swap for your own brand in `template.html`
- Favicon (customize)
- **Hexagon mesh canvas background** (slowly rotating)
- **Scattered pixel decorations** (12 pixels at low opacity, tilted)
- Cursor-follow accent glow (subtle)

**Navigation (must all work):**
- Keyboard: ↑↓←→, Space, PgUp/PgDn, j/k, Home/End
- Touch swipe (mobile)
- Click any nav dot to jump
- **Click prev / next arrow buttons at bottom-center** (auto-disabled at deck ends)
- Scroll-snap handles smooth transitions

Future style variants (blueprint, terminal, neon) can be added as `--style=` flags. For now, paper+iso+accent is the supported default.
