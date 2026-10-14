---
name: creative-toolchain
description: "Which tools, in what order, for any creative job (still, vector, motion, 3D, video, reel, film, deck, sound): the generation chain from route to register, pre-flight, one paid call. Triggers: which tool, route this, final only."
---

Updated: 2026-10-14

# Creative toolchain

One router for design, image, element, animation, 3D, video and sound work. It answers two questions before anything is made: which tools, in what order, for this job's conditions; and what must be locked before a paid tool is touched. `generation-budget` stays the authority on credits, caps and the owner's yes; `motion-director` stays the authority on direction and critique. This skill sits between them and picks the route.

Detail: [routes.md](references/routes.md) (why each row), [preflight-template.md](references/preflight-template.md),
[worked-examples.md](references/worked-examples.md) (six jobs), [sources.md](references/sources.md) (how others work),
[ranked-options.md](references/ranked-options.md) (ranked options per job), [generation-chain.md](references/generation-chain.md) (the chain, step by step).

**Source of truth for tools and routes:** `C:/antelumhq/y5am-os/data/tools-register.json` (readable twin: [tools-register.md](references/tools-register.md), generated, never hand-edited). Check it for versions, licences, costs and what is proposed. Other agents edit it too: re-read it just before a targeted edit, validate the JSON, then run `python C:/antelumhq/y5am-os/data/build-tools-register.py` and `python C:/antelumhq/y5am-os/data/check-routes.py`.

## The generation chain

Every generated output runs these steps in order, quality first, with Claude orchestrating. Commands, rules and paths per step: [generation-chain.md](references/generation-chain.md). Which agent holds which skill: `~/.claude/routers/SKILLS.md`.

1. **Route**: this skill and `tools-register.json`. Codex (GPT Image) for raster, SVG first for vector, Higgsfield for approved paid finals only, Craft apps for editing and layout, local models only for music (ACE-Step), voice (Kokoro, Chatterbox) and transcription (faster-whisper, WhisperX).
2. **Direct**: `motion-director` by tier S, M or L: reference grammar, beat grid, bans.
3. **Pre-flight and budget**: `generation-budget` and `creative-producer`; free iterations, a pre-flight sheet, the owner's yes, one paid call.
4. **Make**: HyperFrames, the animate library, `antelum-d3-bars` and `antelum-d3-line`, Manim (`C:/tools/manim`, brand config), `shaders`, Craft apps; beds with `local-media-models/scripts/render_bed.py`; voice on Kokoro with the Antelum pronunciation override.
5. **Captions and dub**: `subtitles-and-dubbing`: `tools/subtitles/subtitle.py` (`--align words`, `--preset social-9x16`), `dub.py`, `voice_consent.py` (no clone without a signed record).
6. **Brand check**: `C:/tools/brand-check/Scripts/python.exe tools/brand-check/brand_check.py <file> --type still|illustration|social_9x16|deck_slide` on every output; it warns only, aim for 10.
7. **Critique**: `motion-director` scoring, 8+ on every applicable axis, three rounds at most, then report the gap; Codex blind critique through `codex-partner`.
8. **Register**: `node tools/y5-register-work.mjs --items` with `project`, `source_tool`, `commercial_ok`, `provenance_note`; licence gate `data/core/app/licence.py`; run tag `tools/run-tag.mjs`, lookup `tools/run-lookup.mjs <file>`; attach to its Production (`productions`).
9. **Publish**: `node tools/publish.mjs --master <16x9.mp4> --title "..." --out <dir> --checks` exports web, Reels 9:16, 1:1, 4:5, LinkedIn, GIF preview and ring copy with loudness and duration checked (`data/publish-presets.json`); portrait cuts use the designed title band, never a stretch.
10. **Ring and brain**: the page in its ring folder with a `.json` beside it; brain and routers updated the same day.
11. **Guards**: GSAP licence guard in pre-commit (`tools/licence-guard`); outside references through `tools/refs-download.mjs`, plan only until approved, pinned yt-dlp.
12. **Run it as a recipe** when one exists: `recipes-and-runs` (dry run with quotes, idempotent start, schedules, the owner gate for paid steps on `/decisions` and `/runs`).

## 1. Read the conditions first

Name each before choosing a row. Any change below moves the route; the effects are in routes.md.

| Condition | Values | Effect |
|---|---|---|
| Owner | own project (website, Y5AM OS) or client | Client material stays off Higgsfield; send it to a provider only if the client approved it in writing |
| Tier | S, M, L (`motion-director`) | S: free tools, one critique. M: plus reference and grid. L: plus owner gate, sound, full loop |
| Quality bar | internal, public, hero, client film | Hero and film bars may justify a paid final; internal never does |
| Deadline | same day, this week, open | Same day rules out paid queues and retries |
| Credits | balance and bucket (`higgsfield account status`) | A job that does not fit its bucket goes to the owner first |
| Target | web, OS, film, social, deck | Sets format, loop or hold, aspect, file weight, sound or silence |
| Device and speed | phone, desktop, LCP, INP, draw calls, KB | A budget miss means a lighter route or a poster, never a waiver |

## 2. Route table

Tools in order, left to right; stop at the first that meets the bar. Free tools come first.

| Job | Route, in order | Load |
|---|---|---|
| Still (hero, product, brand) | Reuse Studio or Library; SVG if vector; Codex GPT Image first for every image; Soul 2.0 or Nano Banana 2 only after a pre-flight; Z-Image (local) only for confidential material or volume past the Codex limits | codex-partner, imagegen-frontend-web |
| Texture | CSS or SVG noise; Shaders or a shader; Codex tileable still; KTX2 | imagegen-frontend-web, threejs-webgl |
| Vector element or icon | `libraries/animate`, `y5am-ui`; hand SVG; png-to-svg; Opus high for fixes | icon-system, better-icons, png-to-svg |
| Motion graphic | `libraries/animate`; HyperFrames; Lottie; D3 for data scenes, Manim only for equations; Codex layer only if a still is needed | hyperframes-*, motion-graphics, open-animate |
| Web motion | CSS; GSAP with ScrollTrigger and SplitText; dotLottie for loops; Shaders; Anime.js where the GSAP clause applies; Three.js only for depth | gsap-*, emil-design-eng, hallmark, core-web-vitals |
| 3D model | code primitives or extruded SVG; free CC0 pack; Codex style sheet; TripoSR (local, image to 3D; replaces Hunyuan, licence not cleared) | threejs-webgl, codex-partner |
| 3D web scene | Three.js with one shared canvas and a baked poster; R3F only in React | threejs-webgl, web3d-integration-patterns, react-three-fiber |
| Video clip | HyperFrames clip; Codex still; owner tests in the web app; Kling 3.0 std; Seedance last | higgsfield-generate, hyperframes |
| Film (over 15 s) | brief, grid, animatic, HyperFrames with stills and clips as layers, sound to the beat | motion-director, hyperframes, storyboards, video-editor |
| Deck or infographic | master-slides, antelum-infographic; DeckCraft for pptx; carousel kit (Render Studio as fallback); SVG diagrams; Codex images; no paid tool | master-slides, antelum-infographic, deck-images |
| Sound effect or UI sound | code-synthesised (Web Audio, ffmpeg); media-use library | hyperframes-audio, media-use |
| Music bed | ACE-Step; media-use library; never Higgsfield audio; musicgen is blocked (CC-BY-NC) | media-use, hyperframes-audio |
| Voiceover draft | Kokoro; Chatterbox | media-use, hyperframes-audio |
| Voiceover final | Chatterbox (short lines, consented clones); ElevenLabs only if it falls short, after a pre-flight; HeyGen free path is cloud, so not for client work | text-to-speech, media-use |
| Captions | faster-whisper through `subtitle.py`; client glossary pass; `subtitle.py --burn --preset social-9x16` for reels; HyperFrames or FilmCraft for designed captions | media-use, hyperframes, craft-apps |
| Word timing | faster-whisper word timestamps; WhisperX alignment (`subtitle.py --align words`) | media-use |
| Video search | Studio media index and core search; local segment index (proposed) | video-editor |
| File-format job (WordCraft docx, GridCraft xlsx, print layout with HTML to PDF through Playwright as fallback, layered PSD, XML timeline, scripted After Effects-style comp or Lottie, SVG or PDF conversion, raw grade, PDF review, print layout) | Craft apps, free and local: `photocraft-operator`, `filmcraft-operator`, `effectcraft-operator`, `vectorcraft-operator`, `lightcraft-operator`, `printcraft-operator`, `designcraft-operator`; our route first for web motion, films over 15 s and generated images | craft-apps |

Higgsfield is for motion and depth only (video and 3D models). Every paid item starts from an approved Codex still or style sheet. The owner explores in the web app; agents spend only on the final (`generation-budget` rule 8).

### Quality tiers and gates

| Tier | Stack | Gate |
|---|---|---|
| Good | Free and local: Craft apps, HyperFrames, animate library, Kokoro, Chatterbox, ACE-Step, faster-whisper, Z-Image | Brand check, bans lint, no non-commercial weights on client work |
| Better | Good plus Codex for stills, storyboards, edits and critique | Client permission before Codex touches client material; Codex blind critique |
| Best | Better plus Higgsfield clips or 3D and ElevenLabs on approved finals | Free first; pre-flight sheet, live quote, owner yes, one paid call |

### When to use what, and how

| Case | Route | How to run it |
|---|---|---|
| Internal drafts | Codex stills; HyperFrames grey-box animatic; Kokoro; transcribe | One variable per test, low size, scratch voice |
| Antelum's own social and marketing | Codex stills, carousel kit, PhotoCraft type; HyperFrames with animate and GSAP; Chatterbox lines, ACE-Step bed, SoundCraft mix | Tier S or M; 9:16 and 1:1 presets; bans lint |
| Client work, standard | Codex stills with approval, Craft apps for files; HyperFrames and FilmCraft, Editor review; Chatterbox or Kokoro; ACE-Step | Approval logged; client tokens; one Editor round; licence gate |
| Client work, best | Codex still, then Higgsfield or Nano Banana 2; HyperFrames film with Higgsfield layers; ElevenLabs if Chatterbox falls short | Tier L; pre-flight, quote, owner yes, one paid call |
| Confidential client material | Z-Image locally, Craft apps, HyperFrames, Kokoro or Chatterbox, local transcribe; no Codex | Local only; no cloud without written approval; no clone without signed consent |
| Volume batches | Codex batches on the plan; Z-Image overnight past the limits; HyperFrames variables; Kokoro for bulk | Plan limits first; one composition, a variables file per variant |
| Rush jobs | Reuse Studio or Library, then Codex; animate library template; Kokoro and a library bed | No paid queues the same day; skip alignment |

## 3. The method

Brief, explore free, lock, one paid call, gate: nothing paid happens before the lock is signed. The rules per step, who does it and what the owner decides are in [generation-chain.md](references/generation-chain.md), steps 1 to 3 ("The method in detail") and step 7. The gate is section 4.

## 4. The shared gate

Every route ends here, whatever the tool.

- `review-animations` reaches Approve on the code.
- Brand check run on every output: `C:/tools/brand-check/Scripts/python.exe tools/brand-check/brand_check.py <file> --type still|illustration|social_9x16|deck_slide`; warns only, score goes in the evidence.
- Bans lint passes: `node C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/tokens/lint.mjs --root <project>` exits 0 (bans B1, B3, B4, B5 in `rules/bans.md` are checked by eye).
- Reduced motion shows the designed poster or static state.
- Speed budget held: weight per section, LCP and INP on a mid-range phone, draw calls and frame time.
- Codex blind critique (`codex-partner`) scores 8 or more on every applicable axis; three rounds at most.
- Screenshots at 1440 px and 390 px, light and dark, attached to the ticket.

Pages also go to `ui-ux-reviewer`. Outputs register in Studio, Library or Refs the same day.

## 5. Film to the Editor (every film and ad set, at delivery)

A delivered film is not finished until it is an Editor project, so it shows on the Videos page with its versions and full output and opens from Studio. After the deliver folder exists (`C:/antelumhq/y5am-os/artifacts/work/<ticket>/deliver/`), run `node C:/antelumhq/y5am-os/tools/film-to-editor.mjs <film folder> <ticket> [--title "..."] [--dry-run]`. It makes the project from the delivered cuts, imports it, links the Studio videos and tells the Videos page. Re-run it after a re-deliver: the changed cut becomes the next version. The 15-minute scan of `y5-register-work.mjs` does the same for anything missed. Check the ticket evidence includes the Videos card or the Editor screenshot. Film builders: N-0031 (Y5AM OS tour) and N-0036 (Bauhaus film) next. Details: `y5am-os/AGENTS.md`, "Films in the Editor (Y-0075)".

## 6. Ranked options (always offer three)

Every job type has a ranked list in [ranked-options.md](references/ranked-options.md) (machine copy:
`ranked-options.json`), scored on feasibility, quality, editability, cost and speed. Always offer the
top 3 ranked options for the job; recommend rank 1; re-rank when a version changes (re-test the bug a
row names, then edit the scores in the same turn). Craft apps rank first only where they truly win:
photo set grading, PDF review and file-format conversion.

## Lessons

- A Codex critique of the portraits found four faults; the fixes went into the text prompts, free,
  not into paid tries. Critique before the pre-flight is cheaper than any retry.
- The same shot quoted 7.5 credits on Kling and 35 on Seedance. Compare quotes for the cheapest
  model that meets the done checks; the dearest one is not the default.
- Models without a seed parameter cannot reproduce a run. Plan for no retry and say so on the sheet.
- 2026-10-14: step 12 still said recipes were not available after A-0003 shipped → a shipped capability replaces its "coming" line the same day.
