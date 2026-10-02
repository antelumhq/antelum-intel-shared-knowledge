# Video notes: "25 Tricks to Level Up Claude Design in 13 Mins"

Jay E, RoboNuggets channel, https://www.youtube.com/watch?v=_SVU3oC4JX8. Chapters: intro 0:00, easy 0:33, intermediate 4:22, advanced 10:05, wrap-up 13:07. These notes come from the English auto-captions and are written in our own words. Where the captions mangle a name, the likely spelling is given and marked "verify".

Tags: [design], [workflow], [tooling], [motion]. "Adopt" means it applies to us. "Home" says where it belongs: a design skill, the charter, the way-of-working doc (WoW), or a kit or library.

## Every point, in order

| # | Time | Point | Tag | Adopt | Home |
|---|---|---|---|---|---|
| 1 | 0:33 | Every design starts from a design system. In Claude Design you create one from a description, fonts, logos, or a deck, site or screenshot, and Claude extracts colours, type and components. | design | Yes, already done | Charter; `antelum-design` skill |
| 2 | 1:02 | A gallery of 2,000+ real design systems (Mercury, Linear, Apple) written so an agent can read them. Copy one, ask for tweaks, get a system in one pass. Heard as "styles.referral.design", likely the Refero styles gallery (verify). | tooling | Partly | `libraries/design-systems` reference list |
| 3 | 1:30 | Do not browse galleries yourself. Give Claude the link and ask for the three systems closest to the business. | workflow | Yes | WoW: discovery step; `client-discovery` skill |
| 4 | 1:59 | Build design systems in Claude Code as custom skills, because the web app cannot reach local files. One skill per brand style. | workflow | Yes, already done | Design skills (`antelum-design`, client DESIGN.md) |
| 5 | 2:44 | Fonts are the quickest tell of a vibe-coded page. Pick deliberately; free sources Fontshare and Fontesk; Fontjoy suggests heading and body pairs. Name the fonts in the prompt or upload the files. | design | Yes, already done | Charter (Outfit + IBM Plex Sans) |
| 6 | 3:24 | Copy that sounds AI-written loses readers. Have Claude study the top five players in the niche, note their copy patterns, and bake them into the system. | design | Yes, for client sites | `client-discovery`, `antelum-proposal` skills |
| 7 | 3:52 | Mix design systems: take type from one and colour and motion from another to get something original rather than a copy. | design | Yes | `antelum-design` skill (already borrows layout and motion from refs) |
| 8 | 5:05 | Claude Design cannot make images or video; connect it to a generator. He uses Kie AI (pay per generation). | tooling | No new tool | Already covered by `generate` and `higgsfield-generate` |
| 9 | 5:35 | Start a new project by pointing at a finished one's URL (or a previous Claude Code session) and reuse its system and assets. | workflow | Yes | WoW: "start from the ring", board artifacts |
| 10 | 5:59 | Taste improves with exposure. Keep a personal reference library from Dribbble, Awwwards and X; he built a Chrome extension that saves page, screenshot and note in one click. | workflow | Yes | Library: `libraries/robo-capture` plus `design-systems` |
| 11 | 6:37 | Impeccable, a design skill whose commands audit and fix hierarchy, spacing, type, accessibility and empty states. Polishes a draft. | tooling | Evaluate | Design skill (compare with `ui-ux-pro-max`, `accessibility`) |
| 12 | 6:54 | A tone-of-voice skill with banned words, your phrasing and your lines; seed it with ASD-STE100, Google's developer style guide or Apple's writing style. | workflow | Yes, already done | `humanizer`, `stop-slop`, `documentation` skills |
| 13 | 7:22 | 21st.dev, an open UI component library built to be pasted to an agent. Saves tokens versus designing from scratch. | tooling | Low priority | Reference list (React, so client sites only) |
| 14 | 7:48 | React Bits: edgier animated components (animated text, glass cards, cursor effects); paste into the front end or the design system. | motion | Reference | `animated-component-libraries` skill |
| 15 | 8:07 | Canvas UI: about 35 free standout effects (liquid, glass, shatter, particle reveal). | motion | Optional | `libraries/animate` as inspiration |
| 16 | 8:22 | Claude draws weak icons. Download one consistent pack (Iconify, Flaticon) and hand the folder to Claude; it also becomes a style reference for new icons. | design | Yes, already done | `libraries/icons` (Lucide + Antelum set) |
| 17 | 8:47 | Ask for SVG output for icons, illustrations and diagrams: scalable, hand-editable, animatable. | design | Yes | Charter rule; `antelum-infographic` |
| 18 | 9:14 | Lordicon: thousands of free animated icons exported as Lottie, with motion already built in. | motion | Optional | `lottie-animations` skill |
| 19 | 9:37 | Creator's Toolbox resources section: 150+ free design resources (components, three.js effects, icons, logos, mock-ups). | tooling | Yes, as a bookmark | Reference list in `antelum-design` |
| 20 | 10:15 | Turn Apple's Human Interface Guidelines into a skill so app and UI screens follow Apple's rules on layout, type sizes, tap targets and colour. | design | Yes | New design skill `apple-hig` |
| 21 | 10:37 | GSAP for world-class motion: scroll-driven sections and text reveals; the library many agencies use. | motion | Yes, already done | `gsap-core`, `gsap-scrolltrigger`; `libraries/animate` |
| 22 | 11:04 | `/design` in Claude Code opens editable artboards from an idea or screenshot, with the workspace, rules and memory in context. | tooling | Check | WoW: Design stage of a ticket |
| 23 | 11:32 | A tweak panel of sliders for type, spacing and colour; in Claude Code, a skill that drops sliders onto any HTML page and bakes the values back. | workflow | Yes, already done | `tweak` skill, `y5am-os/toolkits/tweak` |
| 24 | 11:59 | Transcript to motion graphics: word-level timestamps (Whisper), Claude picks the moments, HyperFrames builds clips timed to speech. Use your own system so it does not look generic. | motion | Yes | `hyperframes`, `animate`, `media-use` skills |
| 25 | 12:30 | Build a personal design OS: a micro app where every finished design, image and video is indexed for you and the agent; his includes a reusable library of 3D assets, motion and SVG icons. | workflow | Yes, already done | Y5AM board, `libraries/animate/library` |
| - | 3:10 | A free PDF guide of all tips (behind a Skool community sign-up). | tooling | No | Not needed |

## Recommended to adopt

1. **#20 Apple HIG skill.** New. Build it from developer.apple.com; the material read for U-0017 is the starting point.
2. **#3 Agent shortlists references.** Write it into the WoW Design stage: Claude proposes three references from our libraries before any mock-up.
3. **#10 Reference capture.** Extend `robo-capture` or add a one-click "save page, screenshot, note" into `libraries/design-systems`.
4. **#11 Impeccable.** Evaluate against `ui-ux-pro-max` and `accessibility`. Install only if it covers empty states and spacing better.
5. **#17 SVG by default.** Write it as a charter rule for icons, diagrams and illustrations.
6. **#7 Mix systems.** Make it explicit in `antelum-design`: name which part comes from which reference.
7. **#22 `/design`.** Try it on the U-0017 mock-ups if the installed Claude Code has it.
8. **#19 Creator's Toolbox.** Add it to the reference list.

Already in place and kept as is: #1, #4, #5, #12, #16, #21, #23, #24, #25.

## Setup checklist

Nothing was installed, signed up for or downloaded. "Have" was checked against `~/.claude/skills`, the official plugin marketplace, `C:/antelumhq` libraries and kits, and `package.json` files.

| Step | What is needed | Have | Effort | Needs owner |
|---|---|---|---|---|
| Design system as a skill (#1, #4) | Charter skill | Yes: `~/.claude/skills/antelum-design` | None | No |
| Fonts (#5) | Outfit + IBM Plex Sans | Yes: charter, already loaded in `y5am-os/dashboard.html` | None | No |
| Tone of voice (#12) | Voice skills | Yes: `~/.claude/skills/humanizer`, `stop-slop`, `documentation` | None | No |
| Icons (#16) | One consistent pack | Yes: `antelum-intel-shared-knowledge/libraries/icons` | None | No |
| GSAP (#21) | Library + skills | Yes: `libraries/animate/assets/vendor/gsap.min.js` 3.14.2; `gsap-core`, `gsap-scrolltrigger` | None | No |
| Tweak panel (#23) | Slider skill | Yes: `~/.claude/skills/tweak`, `y5am-os/toolkits/tweak` | None | No |
| Design OS (#25) | Indexed library | Yes: board, `libraries/animate/library/assets.json`, `y5am-os/console/library` | None | No |
| Generators (#8) | Image and video models | Yes: `generate`, `higgsfield-generate` skills. Kie AI: no | None | Only for Kie AI (account, paid); not recommended |
| Apple HIG skill (#20) | New skill from HIG pages | No | Medium (half a day) | No (free, local) |
| Shortlist step (#3) | One paragraph in WoW and `antelum-design` | No | Small | No |
| SVG rule (#17) | One line in the charter | Practice, not written | Small | No |
| Mix-systems step (#7) | Note in `antelum-design` | Partly: the skill borrows from refs | Small | No |
| Creator's Toolbox, Canvas UI, 21st.dev (#13, #15, #19) | Bookmarks in the reference list | No | Small | No (free sites) |
| React Bits (#14) | Component reference | Yes: `~/.claude/skills/animated-component-libraries` | None | No |
| Style gallery (#2) | Refero styles link (verify name) | Partly: `libraries/design-systems` (35 sites) | Small | No |
| Reference capture (#10) | One-click save with note | Partly: `libraries/robo-capture` (element picker, not page save) | Medium | Yes: load the unpacked extension in Chrome |
| Transcript to motion (#24) | Word timestamps + HyperFrames | Partly: HyperFrames CLI 0.8.112 has `transcribe`; Whisper (Python) not installed | Small | Only if the first run fetches a model |
| Impeccable (#11) | Third-party skill | No | Small | Yes: approve installing third-party code |
| Lordicon / Lottie (#18) | Lottie runtime + icon files | Partly: `lottie-animations` skill; no Lottie runtime vendored | Small | Yes: Lordicon licence and attribution terms |
| `/design` command (#22) | Current Claude Code | Not verified in this install | Small (check) | Yes, if it needs a Claude Code update |
| Tips PDF | Skool community account | No | - | Yes (sign-up); not needed |
