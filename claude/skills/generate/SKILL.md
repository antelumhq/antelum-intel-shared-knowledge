---
name: generate
description: "Media generation via AI model APIs: images and videos, adding models, managing visual styles. Triggers: \"/generate\", \"generate image\", \"generate video\", \"thumbnail\", \"animate\", \"nano banana\", \"kling\", \"veo\", \"seedance\"."
---

Updated: 2026-10-02

# /generate

Generate images and videos via AI model APIs. One command, routed to the cheapest capable model, saved into one folder, with every prompt logged.

## Which tool first

Images: the Y5AM Studio Create panel with Codex on the owner's ChatGPT plan (about 173k input tokens per image, one per click). Video and advanced effects: **Higgsfield** (`higgsfield-generate`), cost stated first. Hugging Face free models (FLUX, Qwen-Image) once volume grows. This skill is the API fallback with the owner's keys.

## Structure

```
generate/
├── SKILL.md              <- this file (process + rules)
├── log-gen.mjs           <- sidecar prompt logger (call after every save)
└── models/               <- one file per model (API recipes)
    ├── nano-banana-2.md   <- NB2 + NB2 Lite (default cheap image model)
    ├── gpt-image-2.md     <- GPT Image 2 (best for typography and text-in-image)
    ├── gpt-image-1.5.md   <- GPT Image 1.5 (older; listed in the Y5AM Generations tab)
    ├── nano-banana-pro.md <- Nano Banana Pro (older; listed in the Y5AM Generations tab)
    ├── kling-3.0.md       <- Kling 3.0 (default video model)
    ├── veo-3.1.md         <- Veo 3.1 (Google video, higher quality, slower)
    └── seedance-2.0-fast.md  <- Seedance 2.0 Fast (reference-to-video)
```

When generating media, read the relevant model file for the API recipe first.

## Quick Reference

| Task | Default Model | Model File |
|------|--------------|------------|
| Image generation (cheap/default) | Nano Banana 2 Lite | `models/nano-banana-2.md` |
| Image generation (balanced quality) | Nano Banana 2 | `models/nano-banana-2.md` |
| Image (typography / fine text) | GPT Image 2 | `models/gpt-image-2.md` |
| Video generation (default) | Kling 3.0 | `models/kling-3.0.md` |
| Video (higher quality, slower) | Veo 3.1 | `models/veo-3.1.md` |
| Video (animate reference images) | Seedance 2.0 Fast | `models/seedance-2.0-fast.md` |

## Provider Routing

Default preference is cost first, then reliability.

1. Check the aggregators when useful: **Kie AI**, **fal.ai**, and **WaveSpeed AI**.
2. Use the cheapest working API first when quality is acceptable and the key exists.
3. If the cheapest route is missing docs, lacks the model, or fails auth, fall back to **fal.ai**.
4. If fal.ai rejects, lacks the model, or has a known policy issue, fall back to **WaveSpeed AI**.
5. Never hide a provider swap. Say which route was used and why.

## API Keys

Store keys in a `.env` file at your workspace root. Never commit them.

```
GOOGLE_AI_STUDIO_KEY=   (Nano Banana 2, Veo 3.1)
KIE_API_KEY=            (Kling 3.0, file uploads)
FAL_KEY=                (GPT Image 2, Seedance 2.0)
WAVESPEED_API_KEY=      (fallback provider)
```

## Output Location

**All generated media goes to one flat folder** - `generations/` at your workspace root (create it once). **No subfolders for outputs.** One flat folder means any gallery, script, or tool can read your whole media library with zero setup.

- Generated media: `generations/`
- Reference images: `generations/refs/`

## Hard Rules for Paid Video Generation

1. **Always quote cost and wait for an EXPLICIT go before submitting. Quoting alone is not approval.** Post the quote (model, resolution, duration, aspect, expected cost), ask "OK to run?", then stop and wait for a clear yes. A change request ("do it in 720p instead") is direction, not approval - re-quote at the new settings and wait again.
2. **One video run = one approval.** Approval for run #1 does not authorize run #2 or a retry.
3. **Never silently fall back to a different generation mode.** If a reference-to-video call is rejected, stop and report the exact reason, then propose options. Text-to-video loses the visual anchor that reference-to-video exists to provide.

## Reference Images (CRITICAL)

**Never generate media containing logos or branded elements by describing them in the prompt.** Text descriptions of logos produce garbage - wrong shapes, wrong colors, hallucinated details. Always pass the actual logo/icon as a reference image.

**If you do not have the logo file:** STOP. Ask the user for it or download it first. Save it to `generations/refs/` before generating.

**Before generating, always:**
1. Check which logos/brands/faces appear in the scene
2. Verify the ref images exist in `generations/refs/`
3. If missing, ask the user for the file. Do not skip this step.
4. Pass refs into the API call and reference them by number in the prompt ("Image 1", "Image 2")

**Smart ref selection - only include what the scene needs.** Passing unnecessary refs muddies the output.

## Iterative Edits - Element Preservation Rule

When iterating on an image ("change X", "make Y bigger"), the prompt MUST list every required element first, then specify the change. A partial prompt gets interpreted as "regenerate around this change" and silently drops elements you did not mention.

**Prompt skeleton:**
> Edit Image 1. The final image MUST contain ALL of these elements: (a) ..., (b) ..., (c) ... unchanged. Now make these changes only: [change list]. Do not remove or alter any other element.

## Operations

- Every generation lands in Studio: after a Higgsfield (or any outside) generation, save it with `node C:/antelumhq/y5am-os/tools/studio-import.mjs --url <result url> --source higgsfield --prompt "<prompt>" --model "<model>" --style <style id>`. Studio Create (Codex, Hugging Face) saves on its own.
- Every saved file gets its prompt logged with `log-gen.mjs` (mandatory).
- Uploads for reference images, file naming and adding a model: `references/operations.md`.
- Prompting tips and content-policy notes: `references/prompting.md`.

## House rules

Cost approval is not a formality here. Quote the model, the count and the total, then wait for an
explicit yes. A change of settings is direction, not approval - re-quote and wait again.

- **Never describe a company logo or brand element in a prompt.** The real assets are in the
  brand skill of the client or company the deliverable is for (its `assets/` folder). Pass them as reference
  images or do not generate the shot.
- **Nothing generated from customer, contract or metering data.** No real names, numbers or
  identifiers from the source system or Gold into a generation prompt.
- Generated media for work deliverables still answers to the brand skill of the client or company the deliverable is for, for palette and type.
- Keys live in `.env` and never reach a commit, a ticket or a wiki page.

## Lessons

- 2026-10-02: a complex isometric subject made Codex draw 4 images in one call and pass the Studio 5-minute limit → keep subjects to one short sentence, ask for exactly one image with no redraws, and look in ~/.codex/generated_images before retrying (the images are usually there).
