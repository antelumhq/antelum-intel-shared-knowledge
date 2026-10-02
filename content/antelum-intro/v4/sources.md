# Antelum intro v4: sources

Each source with the one fact `brief.md` or `script.md` takes from it. Web sources were read on 2026-10-02.

## Antelum (internal)

| Source | Fact taken |
|---|---|
| `C:/antelumhq/antelum-website/content/en.mjs` (the English site copy that builds `site/index.html` and `site/os/index.html`) | Every on-screen line in the script, the promise "The work is done before the day starts.", the three steps, the four services, the audience list, the four promises and the free data check |
| `C:/antelumhq/antelum-website/site/sitemap.xml` | The site address is https://antelum.com/ |
| `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md` | Charter colours, Outfit and IBM Plex Sans, motion at 300 ms with 8 px travel and `cubic-bezier(.2,.7,.2,1)`, the apex glow as the only allowed glow, one horizon |
| `C:/antelumhq/antelum-website/CLAUDE.md` | Beam `#0C91F6` never carries text on light; action `#006BC7` does (4.99:1 on paper) |
| `C:/antelumhq/antelum-website/site/assets/antelum-symbol-reconstructed-reversed.svg` | The arch gradient beam to sky (x 12 to 228) and antApexGlow, sky 0% to 50% opacity (y 70 to 103) |
| `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/horizon.svg` | Contains a radial glow and a four-stop line gradient, both excluded from v4 |
| `C:/antelumhq/antelum-intel-shared-knowledge/claude/skills/antelum-design/SKILL.md` | Never import glows, `backdrop-filter`, radial spotlights, particles or scattered shapes; icons are Lucide outlines at 1.5 px, sky on dark, action on light |
| `C:/antelumhq/antelum-intel-shared-knowledge/libraries/animate/skills/animate/references/antelum-brand.md` | Video overrides: ink default ground, one horizon per section, no bloom, "Antelum" may be text beside the symbol but never a fake wordmark |
| `C:/antelumhq/antelum-intel-shared-knowledge/libraries/icons/antelum-set.json` | Icon meanings used in the brief's icon table (for example `layers` = Layers / platform) |
| `C:/antelumhq/antelum-intel-shared-knowledge/claude/PRACTICES.md` | No invented metrics, testimonials or client names across all practices |
| `C:/antelumhq/antelum-intel-shared-knowledge/practices/data/small-company-platform.md` | The internal flow Connect, See, Act; public material shows the outcome, not the method |
| `C:/antelumhq/antelum-intel-shared-knowledge/practices/ai/client-safe-agents.md` | AI answers cite their source; humans approve actions that send, pay, delete or publish |
| `C:/antelumhq/antelum-intel-shared-knowledge/content/antelum-intro/CREDITS.md` | v1 to v3 used synthesised sine beds and Kenney Interface Sounds |
| `C:/antelumhq/antelum-intel-shared-knowledge/content/antelum-intro/storyboard/pitch-v3.json` and `v3/index.html` | v3 used a drifting mesh, grain, glass cards, blur and `backdrop-filter`, word slams and shake |

## Structure, length and reading

| Source | URL | Fact taken |
|---|---|---|
| Google, ABCDs of effective video ads | https://business.google.com/us/resources/articles/abcds-of-effective-video-ads/ | Effective video ads grab attention early, show the brand early, connect through a relatable problem and end with a clear direction (Attention, Branding, Connection, Direction). Page content read through a search summary; the page itself redirects to a consent screen |
| Wistia, optimal video length | https://wistia.com/learn/marketing/optimal-video-length | Videos under a minute average a 52% engagement rate |
| Brysbaert (2019), How many words do we read per minute? Journal of Memory and Language | https://doi.org/10.1016/j.jml.2019.104047 | Adults read English non-fiction silently at about 238 words per minute; oral reading averages 183 |
| Netflix, English (USA) Timed Text Style Guide | https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide | Adult subtitles run at up to 20 characters per second, 42 characters per line |
| Netflix, Subtitle Timing Guidelines | https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines | No subtitle event shorter than 20 frames (0.8 s) |

## Motion

| Source | URL | Fact taken |
|---|---|---|
| Apple Human Interface Guidelines, Motion | https://developer.apple.com/design/human-interface-guidelines/motion | Add motion purposefully; gratuitous animation distracts; keep feedback animation brief and precise; do not make motion the only carrier of meaning |
| IBM Carbon, Motion overview | https://carbondesignsystem.com/elements/motion/overview/ | Productive motion is "subtle and out of the way"; durations run from 70 ms to 700 ms; productive standard easing `cubic-bezier(0.2, 0, 0.38, 0.9)` |
| IBM Carbon, Choreography | https://carbondesignsystem.com/elements/motion/choreography/ | Stagger entrances, start with stable content and end with the most important, give the same motion to elements with the same meaning, move along the grid and never diagonally |
| Material Design motion tokens (Material Components for Android) | https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md | Standard easing `cubic-bezier(0.2, 0, 0, 1)`; duration tokens from 50 ms to 1000 ms |
| W3C, WCAG 2.2 Understanding 2.3.1 Three Flashes or Below Threshold | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | Nothing may flash more than three times in any one second |

## Colour

| Source | URL | Fact taken |
|---|---|---|
| Apple Human Interface Guidelines, Color | https://developer.apple.com/design/human-interface-guidelines/color | Use colour sparingly, never use one colour to mean different things, never rely on colour alone |

## Sound and loudness

| Source | URL | Fact taken |
|---|---|---|
| Material Design, About sound | https://m2.material.io/design/sound/about-sound.html | Sound should be informative, honest to the brand and reassuring; use it with restraint |
| Material Design, Applying sound to UI | https://m2.material.io/design/sound/applying-sound-to-ui.html | Silence is part of sound design; decorative sound is reserved for a few moments |
| Kenney, Interface Sounds | https://kenney.nl/assets/interface-sounds | The pack used in v1 to v3 is CC0 and is a set of interface clicks and buttons made for games |
| Spotify for Artists, Loudness normalization | https://support.spotify.com/us/artists/article/loudness-normalization/ | Target -14 LUFS integrated, true peak below -1 dBTP |
| Meterplugs, YouTube changes loudness reference to -14 LUFS | https://meterplugs.com/blog/2019/09/18/youtube-changes-loudness-reference-to-14-lufs.html | YouTube normalises playback to about -14 LUFS and does not raise quiet uploads (industry measurement; YouTube publishes no figure) |
| AES TD1008, summary by co-author Eelco Grimm | https://www.grimmaudio.com/?p=4698 | AES recommends normalising music on streaming to no more than -16 LUFS to keep dynamics; speech at -18 LUFS |
| Production Advice, AES TD1008 | https://productionadvice.co.uk/td1008/ | Same recommendation, and most services still distribute at -14 LUFS |
| EBU R 128 | https://tech.ebu.ch/publications/r128 | Broadcast programme loudness is -23 LUFS, so it does not apply to web video |

## Music and sound licences

| Source | URL | Fact taken |
|---|---|---|
| Scott Buckley, music library | https://www.scottbuckley.com.au/library/ | All music is under Creative Commons Attribution 4.0, free to use with credit |
| Scott Buckley, Cobalt | https://www.scottbuckley.com.au/library/cobalt/ | "An ambient piano improvisation with shifting synths and atmospheric strings"; Full, Piano Only and No Piano mixes; credit line `'Cobalt' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au` |
| Scott Buckley, Genesis | https://www.scottbuckley.com.au/library/genesis/ | String chords, droning synth and a singing synth melody; a No Synth Melody version is offered |
| Scott Buckley, Permafrost | https://www.scottbuckley.com.au/library/permafrost/ | "A meditative, ebbing ambient work for strings, synth and solo violin" |
| Scott Buckley, Unraveling | https://www.scottbuckley.com.au/library/unraveling/ | Described with grief and suspension; rejected for tone |
| Creative Commons, CC BY 4.0 | https://creativecommons.org/licenses/by/4.0/ | Use, adaptation and commercial use are allowed with credit and an indication of changes |
| Pixabay, Content License summary | https://pixabay.com/service/license-summary/ | Commercial use without attribution is allowed, but some content may carry third-party rights the user must check |
| Pixabay, Terms of Service | https://pixabay.com/service/terms/ | The terms do not address Content ID or claims on music |
| YouTube Help, Audio Library | https://support.google.com/youtube/answer/3376882 | Audio Library tracks are copyright-safe on YouTube; the page does not cover use off YouTube; CC tracks need credit in the description |
| Freesound, FAQ | https://freesound.org/help/faq/ | Sounds are CC0, CC BY or CC BY-NC; CC0 allows any use without credit |
| Free Music Archive, License Guide | https://freemusicarchive.org/License_Guide | Could not be read on 2026-10-02 (server error); FMA licences are set per track, so each would need checking |
