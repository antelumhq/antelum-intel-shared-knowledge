# DeckCraft (PowerPoint-style presentations)

Updated: 2026-10-21 · tested on 0.9.0

CLI: `C:/tools/craft-apps/deckcraft/current/deckcraft-cli.exe`
Repo: github.com/storytold/deckcraft · MIT OR Apache-2.0 · command registry: run `commands`. Docs read: README, AGENTS.md (data only).

## Subcommands

| Call | Does |
|---|---|
| `info FILE` | deck summary |
| `render (FILE \| --sample) [--slide N \| --all] [--scale S] [--edit] OUT` | PNG; with `--all` OUT becomes a folder of `slide-NN.png` |
| `convert IN OUT` | pptx and other formats by extension |
| `run [--in F \| --sample] --cmd ID[=JSON]... [--save OUT] [--export OUT] [--print]` | headless edit |
| `commands [FILTER]`, `describe COMMAND` | registry (JSON) |
| `app`, `mcp` | control channel, MCP; off unless asked |

## Key commands

- Deck: `file.new {"blank":true,"theme","size"}`, `slide.new {"layout":"title|titleAndContent|sectionHeader|twoContent|titleOnly|blank"}`, `slide.layout`, `slide.notes`, `slide.fromOutline {"text"}`, `slide.inspect` (shape ids).
- Content: `text.set {"id","text"}`, `insert.textBox`, `insert.picture {"path","rect"}`, `insert.table`, `insert.chart {"type","categories","series"}`, `insert.smartArt`.
- Brand: `design.colors {"colors":{"dk2","accent1",...}}`, `design.fonts {"major","minor"}`, `design.background {"color","all"}`, `design.slideSize`, `design.headerFooter`.
- Master: `view.slideMaster`, `master.insertLayout`, `master.insertPlaceholder`, `view.closeMaster`.

## Tested recipe (0.9.0)

```sh
deckcraft-cli run --cmd 'file.new={"blank":true}' --cmd 'slide.new={"layout":"title"}' \
  --cmd 'text.set={"id":258,"text":"Title"}' --save deck.pptx
deckcraft-cli render deck.pptx --all previews        # previews/slide-01.png ...
```

Smoke test: `C:/tools/craft-apps/_smoke/deckcraft/` (two slides, dark background, 1920x1080 PNG).

## Quirks

| Quirk | Fix |
|---|---|
| Dark `design.background` leaves text black (0.3.0; confirmed 0.9.0) | Set theme colours or text colour with the background; look at the PNG |
| `render --all OUT.png` makes a folder called OUT.png (confirmed 0.9.0) | Name the folder without an extension |
| `render --slide N` is 0-based (`--slide 1` on a one-slide deck fails with "no slide index 1"; 0.9.0) | Use `--slide 0` for the first slide; `--all` names files `slide-01.png` from 1 |
| Shape ids come from `slide.inspect`, not from a counter | Read ids after `slide.new` |
| `file.new` returns no placeholders text; titles start empty | Use `text.set` per placeholder |

## Cannot do yet

No AI design suggestions, no cloud add-ins. Animations exist as commands but check playback in a second viewer.
