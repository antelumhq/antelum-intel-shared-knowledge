# Zones and plate style

Updated: 2026-10-13

- Plate: IBM Plex Sans Medium (Antelum charter body font), navy #021529 at 80%, size fitted so the widest line fits. Client work uses the client's brand font via `--font-file` or `--font-name`.
- 9:16 preset equals `--zone y=1360 --max-width 0.833 --max-size 46`. Instagram Reels safe areas for 1080x1920 (N-0055): caption band y 1360 to 1500; top 220 px and bottom 320 px free of text; right 120 px free below y 1100; every graphic out of the caption band in every beat; logo top at y 1540 or lower, baseline y 1580, right edge x 960, 40 px under the band.
- 16:9: bottom margin 9% of height. 1:1 and 4:5: start from `--zone bottom --max-width 0.86`, then check frames; no preset exists yet.
- Check by frame grab at each cue midpoint (ffmpeg `-ss T -frames:v 1`) and open the images.
- Worked examples: `y5am-os/artifacts/work/i-0016/` (post 3 reel, English, French, burned), `y5am-os/artifacts/work/research/i-0020/` (caption run and French prep).
