---
name: outside-intake
description: "Review outside repos, tools and models: queue, licence and fit check, verdict (adopt, adapt, watch, drop), fold-in. Triggers: \"check this repo\", \"new tool\", \"is there a better model\", \"update check\"."
---

Updated: 2026-10-21

# Outside intake

One path for anything from outside: a repo, an npm package, a Hugging Face model, a tool, a technique. Owner rule: keep Hugging Face, Codex, Higgsfield and every tool we pick up to date, always for quality, the owner's preference and the optimal way with the best quality. Quality beats convenience; cost only breaks a tie.

Sources of truth: `C:/antelumhq/y5am-os/data/tools-register.json` (what we run), `C:/antelumhq/y5am-os/data/radar.json` (what we reviewed; twin `creative-toolchain/references/radar.md`), `C:/antelumhq/y5am-os/references/queue.txt` (intake).

## The path

Done means the radar row exists and every fold-in step below ran or is marked not needed.

1. **Intake** (lead). Append `URL | title | radar,<kind> | one-line why` to `queue.txt`. The librarian runs `node tools/y5-register-work.mjs --scan` and the Refs card appears, link only. The librarian never opens the site; the lead reads it with `gh`, the npm and Hugging Face APIs or `hf-mcp-server`, read-only. Nothing is cloned or run at this stage.
2. **Review** (ai-engineer; solution-architect for a big call). Fill the fact sheet in [references/fact-sheet.md](references/fact-sheet.md): exact licence for code and weights and whether commercial use is OK, maturity (stars, contributors, last release, downloads), trust, hardware fit on this machine, overlap with `tools-register.json`, fit with the bans and the quality rule. Check the current tool first: a newcomer must beat what the register names for that job, on quality.
3. **Test** (ai-engineer). Where the item runs free and local, a small test on an Antelum case (the real voiceover, film bed or key visual), in its own folder, with a timeout, stopping any server after. Record input, expected output, result and failures. Too heavy for the machine or paid: say so in the reason. Never a paid call; a paid tool goes to the owner with a pre-flight sheet (`generation-budget`, `creative-toolchain`).
   - **Mods, plugins, hooks and browser extensions** get a vetting pass before any install, because they run on every session or every page: unpack into a quarantine folder, read every file, list each hook event and what it runs, every network call, every file it writes, and the permissions it asks for (`manifest.json` for an extension). Note the licence and any members-only terms (those never go into a git repository). Run its own tests (`claude plugin test <folder>`) before it is loaded, and never load a modified copy beside its original.
4. **Verdict** (lead proposes, owner decides on paid tools, solution-architect for architecture).
   - **adopt**: use as is, pinned.
   - **adapt**: a piece goes in after brand adaptation, or only the ideas.
   - **watch**: good, not needed now; name the trigger.
   - **drop**: reject, keep the reason.
   - A low-trust repo (unknown author, few contributors, no releases, odd licence) is **ideas only**: `trust: low`, never a dependency, never run, no code copied.
   - Licence gate: non-commercial or unread weights never reach client work (`commercial_ok: no` or `conditional` with the condition in the reason).
5. **Record** (lead). Add one entry to `radar.json` with item, url, kind, reviewed, verdict, reason, licence, commercial_ok, owner_skill, next_check, trust, source. Then `python C:/antelumhq/y5am-os/data/build-radar.py`. Next check: adopt/adapt one month, watch three, drop six, sooner for a licence in flux.
6. **Fold-in** (adopt or adapt only):
   - ai-engineer: update `tools-register.json` (version, licence, commercial_ok, measured, check_for_updates, last_checked, owner skill and agent), then run `python data/build-tools-register.py` and `python data/check-routes.py`. A local install follows `local-media-models`.
   - Owning skill and agent file: add a pointer or House adaptations section the same day, following `skill-writer`; third-party skills go through `npx skills add` and the lock file; a new kind of specialist gets an agent file and a roster entry.
   - Librarian: `--scan` so Refs, Library and the ring page are current; the brain indexes the register and radar as workspace files, confirm with `brain_find`.
   - Lead: a ticket in the tracker if work remains, with the radar row as evidence.

## Video references: the downloader

For a video reference the librarian or lead may save a local copy with `node tools/refs-download.mjs` (pinned yt-dlp at `C:/tools/yt-dlp`, version and sha256 in `tools-register.json`; the tool refuses to run if the exe hash differs). The copy is for study only: files go to `references/media/<video id>/` with a `.ref.json` sidecar that says "Reference only, not for reuse in deliverables".

- `--formats <url>` prints the format table, licence field and English caption availability. Nothing is downloaded.
- `--get <url> --format <id>` prints the plan (title, format, size, captions) and stops. Report that plan to the owner. Only after the owner's yes, repeat with `--approved`. A merged pick looks like `136+140`.
- `--queue [--include-done]` does the same for video URLs in `queue.txt`; it never downloads without `--approved`.
- English platform captions are saved when they exist; transcription is not run (the sidecar says so). Run `transcribe` separately only if the owner asks.
- Update the pin by hand (new exe, sha256 against the release's `SHA2-256SUMS`, register edit); never `yt-dlp -U`.

## Update check

`python C:/antelumhq/y5am-os/data/check-updates.py` (add `--all` to list current tools). It is read-only: PyPI, npm and GitHub release feeds, `pip show` in the local venvs, and "manual" for Codex, Higgsfield, ElevenLabs, ffmpeg and apps without a feed. Run it monthly, or when a result is worse than expected, or when the owner asks "is there a better model". A newer version is a prompt to review, not to install: read the release notes, then follow `local-media-models` (rerun the i-0015 benches after any change) or this path. Radar rows past `next_check` get a fresh look at the same time.

## Who

Lead session: intake, record, tickets. Librarian: Refs registration, ring page. ai-engineer: fact sheet, tests, register, installs. solution-architect: big calls and anything that changes architecture. Owner: paid tools, gated model terms, licences to accept.

## Lessons

- A "drop" with its reason saves the next review; keep dropped rows.
- A repo's own README claims are not evidence; read the licence file and the release list.
- A newer sibling often supersedes the item (a `-2511` model beside the original): review the successor, not the old one.
