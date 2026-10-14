---
name: deck-images
description: "Search, download, and generate images from free providers (Openverse, Wikimedia Commons, Pexels, Unsplash, Google Gemini) for presentations, travel books, decks, documentation, and web pages — with licence and attribution recorded automatically for every file. Use whenever the user needs pictures, photos, backgrounds, hero images, illustrations, or icons sourced from the internet for a visual deliverable. Triggers: \"find images\", \"search images\", \"download images\", \"get photos for\", \"images for my presentation\", \"hero image\", \"background image\", \"stock photo\", \"generate an image\", \"picture of\", \"need visuals\", \"image credits\", \"attribution\"."
---

# Sourcing images for visual deliverables

Every image used in a deliverable must arrive with its licence attached. This
skill wraps `imgtool.py`, a CLI that searches free providers, downloads
full-resolution files, and writes an attribution record for each one.

## Providers

| Provider | Key | Free tier | Best for |
| --- | --- | --- | --- |
| `openverse` | none | unmetered | Broad CC-licensed pool; noisy relevance |
| `wikimedia` | none | unmetered | Very high resolution, geography, landmarks, maps, satellite, historical |
| `pexels` | free, no card | 200 req/hr | Modern, polished stock photography |
| `unsplash` | free, no card | 50 req/hr | Editorial and lifestyle photography |
| `gemini` | free, no card | free-tier quota | Generation only — abstract, textures, concept art |

Only `openverse` and `wikimedia` are queried by default because they need no
credentials. Pass `--providers` to widen the search.

## Setup

The script lives in this skill folder. Point it at the project that should
receive the downloads:

```bash
export IMGTOOL_PROJECT="/path/to/project"     # PowerShell: $env:IMGTOOL_PROJECT="..."
python "$CLAUDE_SKILL_DIR/imgtool.py" providers
```

It writes into `$IMGTOOL_PROJECT/assets/images`, `assets/generated`, and
`assets/credits.json`. If `IMGTOOL_PROJECT` is unset it falls back to the
parent of the script's own directory.

Requires `pillow` and, for generation only, `google-genai`. Everything else is
standard library. API keys go in `config.json` next to the script, or in the
environment as `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, `GEMINI_API_KEY`.
**Never put a key in chat, in a committed file, or in a command you echo back.**
Copy `config.example.json` to `config.json` and let the user fill it in; add
`config.json` to `.gitignore` first.

## Workflow

Search, then download by index. The search result set is cached so the indices
stay valid until the next search.

```bash
python imgtool.py search "Fogo volcano crater" --limit 12 --orientation landscape
python imgtool.py download 3 --name fogo-crater-hero
python imgtool.py download-all --top 5 --name fogo
python imgtool.py generate "abstract volcanic basalt texture, deep indigo" --aspect 16:9
python imgtool.py credits          # renders assets/CREDITS.md
```

`--json` on `search` emits the full normalised record set, useful when the
choice needs to be made programmatically rather than by reading the table.

## How to search well

Search results are only as good as the query. Apply these in order.

**Be concrete about the subject, not the mood.** `"Pico do Fogo crater village"`
returns the place. `"dramatic volcanic landscape"` returns stock clichés from
anywhere on earth. Named places, named landmarks, and named species work; adjectives do not.

**Query per slide, not per deck.** One search for the whole project produces a
set of images that share a subject but clash in colour, light, and grain. Search
separately for each slide's actual content, then judge the set together.

**Filter by orientation up front.** A full-bleed hero needs `landscape`; a
phone-first section break needs `portrait`. Downloading the wrong shape and
cropping later loses the composition the photographer intended.

**Prefer resolution headroom.** Wikimedia routinely returns 4000px+ files. For a
full-bleed background target at least 2× the display width, so a 1920px hero
wants a 3800px source. Upscaling shows immediately on a projector.

**Read the licence column before downloading, not after.** `BY` needs
attribution. `BY-SA` additionally forces the same licence on the derivative,
which matters if the deck itself is published. `BY-NC` forbids commercial use —
fine for a personal travel book, not for a client deck. `BY-ND` forbids
derivatives, which includes cropping and colour-grading. When the deliverable is
commercial, restrict to Pexels, Unsplash, and `BY`/`BY-SA`/public-domain hits.

**Fall back to generation only when search genuinely fails.** Real photographs
of real places carry authority that generated images do not, and a viewer who
recognises the place will notice. Generate textures, gradients, patterns, and
abstract section-break backgrounds; do not generate a landmark that exists.

## Attribution

`assets/credits.json` is written on every download and holds the file name,
title, creator, provider, licence, licence URL, and source page. Run
`imgtool.py credits` to render it as `assets/CREDITS.md`.

Any deliverable that ships CC-licensed images needs a visible credits slide or
page. Build it from `credits.json` rather than from memory — the licence terms
are per-image and the record is the only reliable source.

## Failure modes

A provider that errors or lacks a key prints a warning to stderr and is skipped;
the search still returns hits from the others. `download` without a prior
`search` fails, because indices come from the cache. Wikimedia occasionally
returns files above 20 MB — check the size before embedding one in a PPTX, since
PowerPoint does not downscale on insert.
