![RUBRIC Editor (beta)](assets/banner.png)

# RUBRIC Editor (beta)

A review app for your video cuts that runs on your own computer. Open a cut, click the picture to pin a comment on any spot, mark what's missing, drag a clip's edge on the raw-footage timeline to bring back something the cut removed, and approve a version when it's right. Everything saves to a file in the project folder. When you're done, one button copies all of it as a clean list your agent can act on: every comment with its time, spot, the words being said, and the exact new ranges to re-cut.

Made by Jay E at [RoboNuggets](https://www.skool.com/robonuggets). Members-only license: use it for your own and your clients' work; please don't share or resell the kit (see LICENSE).

> **Beta release (v0.1).** It works, it's the editor I review my own videos in, and it will change. If something breaks or feels wrong, post it in the RoboNuggets community with a screenshot and I'll fold it into the next release.

## What's inside

```
rubric-editor-beta/
├── server.mjs              # the local server (Node.js, no dependencies)
├── app/                    # the editor page, its timeline, the homepage, the save script
├── tools/make-project.mjs  # turns your own cut into a project (needs ffmpeg)
├── projects/               # one folder per project; comes with the sample
│   └── sample-pinewick/    # the sample: a talking cut plus an animated teaser, ready to review
├── samples/pinewick/       # the sample's source files and spec.json, to try make-project on
├── skills/rubric-editor/   # a skill for your agent: make projects, read and apply your comments
├── env.example             # settings. Copy it to env.local
├── assets/banner.png
└── LICENSE
```

The sample is fictional: a made-up candle brand called Pinewick, read by a synthetic voice, with a retake, a filler word and long pauses the sample cut removes. It's there so you can try every feature before you bring your own footage.

## Quick start (2 minutes)

You need Node.js 18 or newer (check with `node --version`, get it at https://nodejs.org). There is nothing to `npm install`.

1. Unzip the folder anywhere you like.
2. Open a terminal in the `rubric-editor-beta` folder and run `node server.mjs`. Leave that window open.
3. Open http://127.0.0.1:50002/ in Chrome, Edge or another Chromium browser.
4. Click the **Pinewick spring update** card.

Port 50002 is taken? Run `node server.mjs --port 50010` (any free port), or set `PORT` in `env.local`.

## Try it on the sample (5 minutes)

1. **Play.** Press Space or the Play button. The left card is the clip, the big window is the finished cut, the Script panel follows the words.
2. **Pin a comment.** Pause, then click anywhere on the picture. A numbered pin lands on that spot and a comment card opens on the right. Type what's wrong and why.
3. **Mark something to add.** Press `A` (or the `+` on the orange playhead). Drag from the `+` to mark a span of the raw recording instead of one moment.
4. **Bring back footage.** On the timeline, the V1 track shows every part the cut kept, sitting on the raw recording, with the removed parts hatched between them. Drag the left edge of Clip 2 to the left. Press Space: the cut now plays the extra footage straight from the raw recording.
5. **Cut a clip in two.** Put the playhead inside a clip and press `C`. Delete or trim either half. `Ctrl+Z` undoes anything.
6. **Sound layers.** Click the second card (Launch teaser). It has two versions (V1, V2) and a Music lane and an SFX lane under the mix. Click inside a lane to comment on that layer only. The **M** button on a lane mutes it, **S** plays it alone.
7. **Approve.** Happy with a version? Click Approve. Your agent sees it and leaves that clip alone.
8. **Hand it over.** Click **Copy comments for ALL clips** and paste it to your agent.

Close the tab, open it again, even in another browser: your comments are still there, because they live on disk.

## Make a project from your own cut

You need **ffmpeg** (it includes ffprobe) on your PATH: https://ffmpeg.org/download.html. Check with `ffmpeg -version`.

1. Write a small `spec.json` anywhere (next to your videos is easiest). Paths in it are relative to the spec file.
2. Run `node tools/make-project.mjs path/to/spec.json` from the `rubric-editor-beta` folder.
3. Refresh the homepage. Your project is there.

Try the tool on the sample first: `node tools/make-project.mjs samples/pinewick/spec.json` rebuilds the sample project and keeps anything you already did in it.

### The smallest spec: one finished video

```json
{
  "title": "Launch video",
  "clips": [
    { "title": "Full cut", "video": "launch-video-v1.mp4" }
  ]
}
```

That's enough to pin comments, mark adds, approve and export. The timeline shows the clip's filmstrip and waveform.

### A talking cut with its raw recording

Add the raw recording and the parts of it your cut uses (`keeps`, in seconds, in order). Now the timeline shows the raw recording under your cut, and you can bring footage back or trim more.

```json
{
  "title": "Weekly update",
  "clips": [
    {
      "title": "Intro",
      "video": "intro-cut.mp4",
      "raw": "raw-take.mp4",
      "keeps": [[3.2, 10.8], [12.1, 20.0], [24.5, 31.0]],
      "rawWords": "raw-take-words.json",
      "removed": [{ "from": 10.8, "to": 12.1, "why": "retake" }]
    }
  ]
}
```

### Every field

| Field | Where | What it is |
|---|---|---|
| `title` | project, clip | The name you see. Required for the project. |
| `id` | project, clip | Optional. The folder name (project) or the clip's id. Made from the title when left out. Keep it the same between runs so your comments stay attached. |
| `kicker` | project | Optional short line shown next to the title. |
| `orientation` | project | Optional: `"landscape"` or `"vertical"`. Worked out from the first video when left out. |
| `video` | clip | Your finished cut of this clip. mp4 or webm plays as it is; anything else is converted to mp4. |
| `versions` | clip | Instead of `video`: a list of versions, oldest first, each `{ "video", "note", "words", "layers", "fixes" }`. The newest opens first. |
| `note` | clip or version | What this version is, shown on its V1 / V2 button. |
| `words` | clip or version | Optional: word timings of the cut itself, for the Script panel. |
| `raw` | clip | Optional: the raw recording this clip was cut from. Needs `keeps`. |
| `keeps` | clip | The raw seconds your cut uses, in order: `[[start, end], ...]`. |
| `rawWords` | clip | Optional: word timings of the raw recording. The cut's words are worked out from these when the clip has no `words`. |
| `removed` | clip | Optional notes on what the cut took out: `{ "from", "to", "why" }`. Shown when you hover the removed parts. |
| `rawPadding` | project, clip | Seconds of raw footage kept before the first and after the last kept part (default 5), so you can extend at both ends. |
| `layers` | clip or version | Optional sound layers: `[{ "name": "Music", "file": "music.wav" }]`. Each gets its own lane with Mute and Solo. Give files the same length as the video, lined up with it. |
| `scenes` | clip | Optional: `[{ "s": 0, "e": 3, "title": "Hook" }]`, shown on the SCENE lane and in the export. |
| `fixes` | version | Optional: what this version changed, `[{ "t": 9.6, "label": "Chime moved" }]`, shown as "Fixed in V2". |
| `wordsUnit` | project, clip or version | `"s"` or `"ms"`. Worked out by itself when left out. |

**Word files** can be any of these shapes (any transcription tool that gives word timings works):
`[{"text": "Hello", "start": 1.2, "end": 1.5}, ...]`, `{"words": [...]}`, or `{"segments": [{"words": [{"word": "Hello", "start": 1.2, "end": 1.5}]}]}`.

**Where `keeps` come from:** if an autocut tool made your cut, it usually lists the parts it kept. If you cut by hand, your video editor's export (an EDL or XML) holds the same thing, and your agent can turn it into `keeps` for you. With no words, the timeline assumes your cut plays the kept parts back to back, which is exactly what a straight cut does.

**New version of a clip?** Add it to the clip's `versions` list and run make-project again. Your comments stay on the version you made them on, and your trims stay on the clip (they reset only if you change its `keeps`).

## How your work is saved

- Everything you do on a project (comments, notes, trims, approvals) is saved to `projects/<project>/rubric-state.json` a moment after you do it.
- If the server isn't running, a red note appears bottom left. Your changes wait in the browser and save as soon as the server is back.
- Opening the project in another browser shows the same work, because it comes from that file.
- Rebuilding a project with make-project never touches `rubric-state.json`.
- To start a project over, stop the server and delete its `rubric-state.json`.

## Hand your comments to your agent

**The easy way:** click **Copy comments for this clip** (the clip and version on screen) or **Copy comments for ALL clips**, and paste the text to your agent. Each item says what it is and where:

- `PIN 7.50s at centre of the frame` plus the words being said at that moment and your reason
- `ADD at 1.19s` (or `ADD raw 12.95s to 14.45s`) plus what you want added
- `EXTEND`, `TRIM`, `DELETE` on the raw recording, followed by the clip's new kept ranges as JSON, ready to re-cut
- `[MUSIC]` or another layer name: change that sound layer only
- `APPROVED` / `NOT APPROVED` per clip

**The automatic way:** your agent can read the saved work directly, from `projects/<project>/rubric-state.json` or from `GET http://127.0.0.1:50002/api/state/<project>`. The layout is in "How it's built" below. The copied text is usually the better input, because it already names the words, scenes and new ranges.

**The skill:** copy `skills/rubric-editor/` into your agent's skills folder. It teaches your agent to make projects from your cuts, start the editor, read your comments and apply them, then add the next version.

## Let your agent set it up (recommended)

Paste this to your agent from inside the `rubric-editor-beta` folder:

> Read the README of this kit and set up the RUBRIC Editor for me. Check Node.js and ffmpeg, start the server, and give me the link to the sample project. Then ask me where my own video cuts live and make a project from the one I pick. Install the skill from skills/rubric-editor so you can read my comments later.

## Keyboard shortcuts

| Key | What it does |
|---|---|
| Space | Play or pause your edit (the raw recording when **Raw footage** is ticked) |
| Click the picture | Pin a comment on that spot |
| `A` or `+` on the playhead | Mark something to add (drag the `+` for a span) |
| Drag a clip edge | Bring footage back or trim more (double-click the edge to put it back) |
| `C` | Cut the clip under the playhead in two |
| `Del` | Delete the selected comment or clip |
| `H` | Hide the removed parts, so the clips sit back to back |
| `Ctrl+Z`, `Ctrl+Shift+Z` or `Ctrl+Y` | Undo, redo |
| `F` | Full screen |
| `S` / `D` | Slower / faster (or click 1.0x for a slider) |
| `P` | Play around the selected comment |
| `1` to `9`, `V` | Switch clip, switch version |
| Left / Right | Nudge 0.1 s (Shift: 1 s) |
| `+` / `-`, Ctrl + wheel | Zoom the timeline |
| Right-click a comment | Remove it |

## Settings (env.local)

Copy `env.example` to `env.local`. Every line is optional.

| Key | Default | What it does |
|---|---|---|
| `PORT` | 50002 | Where the server listens. `node server.mjs --port 50010` overrides it for one run. |
| `PROJECTS_DIR` | `projects` | Where your projects live. make-project writes there too. |
| `RUBRIC_TOKEN` | blank (off) | Optional shared secret for the API. See the Security model. |

## Keep it running (optional)

`node server.mjs` is all you need while you review. To start it with your computer, any process manager works. With pm2, for example: `npm install -g pm2`, then in the `rubric-editor-beta` folder `pm2 start server.mjs --name rubric-editor`, `pm2 save`, and `pm2 startup` once. Or ask your agent to set up an autostart that fits your computer.

## Security model

- The server listens on `127.0.0.1` only, so nothing else on your network can reach it.
- It sends no CORS headers, so other websites can't call its API from your browser.
- It answers only to the names `127.0.0.1`, `localhost` and `[::1]` on its own port. Any other host name gets a 403. This blocks DNS rebinding, a trick where a website points its own name at your computer.
- Saves must be JSON (`Content-Type: application/json`), so a plain web form on another site can't post to it. Every request body is capped at 1 MB; bigger requests get a 413.
- Optional `RUBRIC_TOKEN`: when set, every `/api` call needs the matching `x-rubric-token` header (401 otherwise). The pages the server serves get the token automatically. The editor pages and your project media are still served without it, to anything on your computer that can reach `127.0.0.1`.
- It serves the pages in `app/` and the files inside each project folder, only with media and data file types it knows. Hidden files, anything outside a project folder, and `rubric-state.json` itself are never served as files (your saved work goes through the API). Paths are checked after they are resolved, so `..` tricks don't get out.
- Titles, words, notes and comments are escaped before they are shown on a page.
- It reads `env.local`, `app/` and your projects folder, and writes only `projects/<project>/rubric-state.json`. It stores no credentials; the only secret is `RUBRIC_TOKEN`, if you set one, in `env.local`.
- The server makes no network calls and starts no other programs. The pages load the Outfit and Doto fonts from Google Fonts. The RoboNuggets links open only when you click them.
- `tools/make-project.mjs` runs only when you run it. It reads your spec, the files it names and `env.local`, starts `ffmpeg` and `ffprobe` on those files, and writes only inside `projects/<id>/`.

## How it's built (for your agent)

```
your cut + spec.json
   │  node tools/make-project.mjs spec.json   (ffmpeg: copies, posters, waveforms, filmstrips, a raw proxy)
   ▼
projects/<id>/
   reels-data.js     window.REEL_BATCH + window.REELS: one entry per clip version (id "<clip>@v1"), with its video,
                     poster, words (tokens), waveform (peaks), scenes, filmstrip, and sound layers
   source-data.js    window.SOURCE: per clip with a raw recording: kept parts (keeps), removed parts, raw words,
                     waveform, the proxy video and filmstrip
   fixes.js          window.FIXES: what each version changed (from "fixes" in the spec)
   approvals.js      window.APPROVED: clips signed off outside the editor (written once, yours to edit)
   resolutions.js    window.RESOLVED: comments a later version applied, shown as "Applied in V2" (written once, yours to edit)
   rubric.json       title, kicker, orientation, dates, and the two storage keys
   media/            the copies the page plays
   rubric-state.json your saved work (written by the server)
   │
   ▼  node server.mjs
http://127.0.0.1:50002/projects/<id>/   app/editor.html + app/editor-timeline.js/.css, built on every request
```

| Route | What it does |
|---|---|
| `GET /` | The homepage: every project as a card or a row |
| `GET /projects/<id>/` | The editor for that project |
| `GET /projects/<id>/<file>` | A file inside that project (media, data files) |
| `GET /api/health` | `{ ok, app, version, projects }` |
| `GET /api/projects` | Every project, with its length, dates, comment and approval counts |
| `GET /api/state/<id>` | The project's saved work (`rubric-state.json`) |
| `POST /api/state/<id>` | Save changes: `{ "set": { key: value }, "del": [key] }`, only keys that belong to the project |

**Saved work** (`rubric-state.json`): `keys` holds the page's storage entries as JSON strings, under the project's storage key (`rubric-editor-<id>` unless `rubric.json` says otherwise):

- `keys["rubric-editor-<id>"]`: `{ global, reels: { "<clip>@v1": { note, marks: [...] } }, approvals: { "<clip>": { version, date } } }`. A mark is `{ id, type, t, note }` plus `x`, `y` (0 to 1 from top-left) for a `pin`, `raw`, `rawEnd` (raw seconds) for an `add`, and `layer` for a `layer` comment. `t` is seconds into that version.
- `keys["rubric-editor-<id>:srcTrim"]`: `{ "<clip>": { keeps, v: 2, clips: [[start, end, originalStart, originalEnd, deleted, keptPart]] } }`, the timeline as you left it, in raw seconds.
- The other `:` keys are view settings (current clip, speed, layout).

To change saved comments, use the editor. An edit to `rubric-state.json` made while the project is open can be overwritten by the page.

## Troubleshooting

- **"Port 50002 is already in use":** `node server.mjs --port 50010`, or set `PORT` in `env.local`.
- **A red "Can't reach the RUBRIC Editor server" note:** the server stopped. Start it again; your changes save by themselves.
- **"ffmpeg was not found":** install ffmpeg and open a new terminal so your PATH updates.
- **A video won't play:** make-project converts anything that isn't mp4 or webm. If you replaced a file by hand, run make-project again.
- **Timeline and cut don't line up:** check `keeps` against your cut. make-project prints a note when the cut's length and the kept parts differ by more than half a second. Adding `rawWords` lets the timeline line them up by the words they share.
- **A project doesn't show on the homepage:** it needs a `reels-data.js` in its folder. Run make-project on its spec again, then refresh.

## License

Members-only license: use it for your own and your clients' work; please don't share or resell the kit. The full terms are in LICENSE. The videos and other work you make with it are yours.
