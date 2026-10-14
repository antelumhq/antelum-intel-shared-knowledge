---
name: generation-budget
description: "Budget and free-first ladder before any image, video, element, motion graphic, product kit or website-visual generation, and any Higgsfield, Codex image or fal call. Quote, ask the owner, log every credit."
---

Updated: 2026-10-06

# Generation budget

Every generated asset spends the owner's credits or plan quota. This skill decides the route before
anything is generated: free first, paid last, quoted, asked and logged. Costs here are indicative
and the live quote always wins. Figures and sources: [costs.md](references/costs.md).

The route per job type, the conditions that change it and the pre-flight sheet template live in `creative-toolchain`; this skill stays the authority on credits, caps and the owner's yes. Tool versions, costs and routes: `creative-toolchain/references/tools-register.md` (source: `y5am-os/data/tools-register.json`).

Scope: website visuals and site motion graphics, video, product promotion kits, elements and
animated elements for the animate library, social posts, brand stills.

## Rules

1. **Y5AM OS first.** Paid generation goes through Studio (`http://localhost:5050/studio`, API
   `/api/generations/*`), which quotes first and logs. A direct CLI or MCP paid call is allowed only
   for what Studio cannot do yet, only after the owner's yes, and it is logged by hand.
2. **Tied to a ticket.** Every output carries a ticket id and lands in Studio, Library or Refs the
   same day (`y5am-os/tools/y5-register-work.mjs`).
3. **Free first.** Walk the ladder for the use case below, top to bottom. The paid step is last.
3a. **Final only, never a try** (owner, 2026-10-06). Paid tools receive only locked, approved work.
   All exploration, prompt tuning and iteration happen on free tools (Codex stills, SVG and code
   previz, HyperFrames previews, storyboards). Before a paid call, the ticket carries a pre-flight
   sheet: the approved free draft it reproduces with the owner's yes; the locked prompt, reference
   images, model and settings (duration, resolution, aspect, seed); why this tool beats the free
   route; the live quote and bucket; and what done looks like. A miss stops and is reported; a retry
   needs a new pre-flight and a new yes.
4. **Ask before every paid call.** Send the owner one message with: ticket, use case, why the free
   steps do not fit, model, settings, the live quote, the bucket and the credits left. Wait for the
   yes. An earlier yes covers only that call.
5. **Hard caps for agents.** At most 10 credits per call and 40 a day. A call above that needs the
   owner's yes on that exact amount. A batch needs one quote for the whole batch. The caps are the
   owner's guard against agents spending alone, not a Higgsfield limit: the owner's explicit yes on a
   quoted batch lifts the daily cap for that batch, which may then run in one day. A failure is
   reported and stops; no automatic retry.
6. **Client material stays off Higgsfield** on the Plus plan (no indemnity listed). The owner
   decides per client; see `client-safe-agents` in the shared knowledge for the data rules.
7. **Own projects are cleared for Higgsfield** (owner, 2026-10-06): the Antelum website and Y5AM OS
   may use Higgsfield where it makes them better, such as 3D, textures, hero clips or stills that
   free tools cannot match. "A bit", not a default. Rules 1 to 5 still apply: free first, a live
   quote, the bucket, the caps of 10 per call and 40 a day, and the guard hook's ask on every call.
   Codex carries what it can to save credits: stills, textures, image references for 3D, prompt
   drafting and critique all go to Codex first; Higgsfield is kept for video and 3D models.
8. **The three Higgsfield rules** (owner, 2026-10-06; website and Y5AM OS):
   1. **Motion and depth only.** Higgsfield makes video (hero clips, product in motion, film shots
      with real camera moves, the final upscale) and 3D models that code and Codex cannot reach.
      Stills and textures come from Codex, vectors and the mark from SVG, motion graphics and UI
      from code (HyperFrames, GSAP), web 3D scenes from Three.js, sound from free tools.
   2. **Start from an approved Codex still.** Every clip is image-to-video and every 3D model
      image-to-3D (or a locked text prompt checked against a Codex style sheet). The look is locked
      for free; credits pay once for motion or depth.
   3. **The owner explores, agents finish.** Trying ideas happens in the owner's own unlimited web
      windows on higgsfield.ai. Agents spend credits only on the final, through `creative-producer`
      and the pre-flight sheet (rule 3a).
   Rough monthly scale on Plus (1,200 credits): about 30 to 40 final 5-second 720p clips, or the
   equivalent in models; anything outside these rules wastes them.

## Ladder per use case

| Use case | 1. Free | 2. Free, next | 3. Paid, last |
|---|---|---|---|
| Vector, icons, diagrams, UI elements, animated elements | SVG and code: HyperFrames, GSAP, Lottie, CSS | Reuse `libraries/animate` (217 items), `libraries/y5am-ui`; Open Animate presets as grammar | None. A raster texture, if truly needed, follows the stills row |
| Stills: hero images, product shots, textures, brand stills | Reuse Studio and Library | Codex GPT Image on the owner's ChatGPT plan (`codex-partner`); free Hugging Face spaces | Higgsfield cheap models: Soul 2.0, Nano Banana 2 |
| Motion graphics and site motion | HyperFrames, GSAP, Three.js, Lottie | Generated footage only as a layer inside them | Footage per the video row |
| Video clips: site hero, film shots, product launch | The owner's own runs in the higgsfield.ai web app during unlimited windows (web only, not CLI, MCP or Studio; agents ask the owner) | Paid drafts on cheap settings: Kling 3.0 720p, Seedance 2.5 480p | Finals (Seedance 2.5 720p, 1080p, 4K) only for an owner-approved draft |
| Product promotion kit | Product sheet and stills on the stills ladder | Stills approved by the owner | Marketing Studio or launch clips, only after the stills are approved |
| Audio | Code-synthesised effects and beds, Kokoro, Chatterbox, ACE-Step | | Never Higgsfield audio |

## Draft, then final

1. Lock the references first: style block, product sheet, character sheet, environment still.
2. Video prompts describe motion and camera only; the look comes from the locked references.
3. Change one variable per test.
4. Draft at the lowest resolution that shows the idea.
5. Upscale or re-render only the keepers. Every edit of an asset costs quality, so go back to the
   source reference instead of editing an edit.

## Monthly budget

Plus plan, 1,200 credits, reset monthly.

| Bucket | Credits | Covers |
|---|---|---|
| Website and site motion | 250 | Hero sets, textures, footage layers |
| Video and social | 350 | Short videos, social posts |
| Product promotion kits | 350 | Product sheet, stills, launch clips |
| Reserve | 250 | Locked. Only the owner releases it |

Sizing from the research: a product kit about 250 to 300, a website hero set 150 to 250, a short
video 200 to 350, plus about 20% for failures. A job that does not fit its bucket goes back to the
owner before it starts.

## Ledger

Check `higgsfield account status` before and after every paid call, and compare with the quote.
Record each call: date, who, ticket, bucket, model, settings, credits, result, output path. Studio
logs its own calls; until its ledger ships (W-0026), append one JSON line per call to
`C:/antelumhq/y5am-os/data/credits/ledger.jsonl`. Format in [costs.md](references/costs.md).

## Weekly

In the Friday sprint look, report spend per bucket, credits per approved asset and wasted drafts.
Source: the ledger.

## Lessons

- 2026-10-06: the same model and shot cost 15 credits on one setting and 110 on another in the
  research. Read the quote line by line before asking the owner.
- 2026-10-06: unlimited and free Higgsfield models exist only in the web app. An agent cannot use
  them; ask the owner to run those prompts.
