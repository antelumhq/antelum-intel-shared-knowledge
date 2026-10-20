# Routers — master index

One hop to the right place. Start here rather than searching.

| Router | What it points at |
| --- | --- |
| `ANTELUM.md` | Work: the Antelum site, client projects (LAI Studio) and Y5AM OS as Antelum's internal OS |
| `WAY-OF-WORKING.md` | House rules, the ten steps, the skill estate and how skills and subagents are managed |
| `Y5AM.md` | The local system: the board, the second brain and the console (data runbook: `C:/antelumhq/y5am-os/data/README.md`) |
| `C:/antelumhq/y5am-os/AGENTS.md` | Not a router, the OS map: layout, hard rules, shared helpers. `Y5AM.md` lists where each OS fact lives |
| `PERSONAL.md` | Things done for fun (the Cabo Verde journal, design experiments), kept apart from work |
| `SKILLS.md` | Every agent with its preloaded and on-demand skills, and one line per skill on when to use it (generated: `python C:/antelumhq/y5am-os/tools/skills-index.py`) |

Local tools, not routers:

| Where | What it is |
| --- | --- |
| `~/.claude/skills/craft-apps/SKILL.md` | The free ArtCraft apps (PhotoCraft, FilmCraft, EffectCraft, VectorCraft, LightCraft, PrintCraft, DesignCraft): when to use, the CLI loop, one reference per app, install and update. Seven `*-operator` agents in `~/.claude/agents/` |
| `C:/antelumhq/y5am-os/data/tools-register.json` | Tools register: every tool with version, licence, cost, privacy and owner, plus routes per job. Readable twin: `~/.claude/skills/creative-toolchain/references/tools-register.md` (generated) |
| `~/.claude/skills/subtitles-and-dubbing/SKILL.md` | Captions (SRT, VTT, burned, Reels safe zones), translation prep with the human review gate, Kokoro or Chatterbox dubbing. Agent: `localisation-operator` |
| `~/.claude/skills/local-media-models/SKILL.md` | Local music, voice and transcription: ACE-Step (`scripts/render_bed.py`, `references/music-bed-recipe.md`), Kokoro, Chatterbox (signed consent only), faster-whisper, WhisperX |
| `~/.claude/skills/shaders/SKILL.md` | Shader work with the house adaptations (brand shaders: `C:/antelumhq/y5am-os/assets/brand-shaders`, vendor: `y5am-os/vendor/shaders`) |
| `~/.claude/skills/outside-intake/SKILL.md` | Taking anything from outside: licence gate (`y5am-os/data/core/app/licence.py`, `tools/licence-guard`), radar reviews, `tools/refs-download.mjs` |
| `~/.claude/agents/localisation-operator.md` | Localisation agent (captions, translation prep, dubbing); on the roster in `y5am-os/console/team/config.json` |
| `C:/tools/` | Local tool folders and venvs: whisperx, manim, brand-check, yt-dlp, chatterbox-rocm, ace-step (venv-rocm), gapfill (faster-whisper), craft-apps, logs. Versions and routes: the tools register; `y5am-os/data/check-routes.py` and `check-updates.py` verify them |
| `C:/antelumhq/y5am-os/tools/` | OS tools: `subtitles/` (subtitle, whisperx_align, dub, voice_consent), `brand-check/`, `licence-guard/`, `run-tag.mjs`, `run-lookup.mjs`, `refs-download.mjs`; records in `data/voice-consent` and `data/brand-check` |
| `C:/tools/craft-apps` | The installed portable builds (versioned folders, CLIs on the user PATH), `_downloads` with checksums, `_smoke` with one test file and preview per app |

A `PLATFORM.md` and an `INFRASTRUCTURE.md` are added when a platform project starts.

Routers are pointers, not documentation. When a file moves or a project starts, update the router in the same turn.
