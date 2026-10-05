---
name: png-to-svg
description: "Turn a raster logo, mark or flat graphic (PNG, JPG, screenshot) into a clean SVG with exact brand colours: optional Codex high-resolution redraw, then a per-colour vtracer trace in Python. Triggers: \"vectorize\", \"png to svg\", \"trace this logo\", \"make it vector\", \"svg from screenshot\"."
---

Updated: 2026-10-05

# PNG to SVG

Use when a logo or flat graphic exists only as a raster. For a new drawing, build the SVG by hand on Opus instead; this skill reproduces an existing one faithfully.

## Steps

1. **Crop** the source to the graphic with a small margin (Pillow).
2. **Clean redraw (when the source is small, textured or a mockup photo):** send the crop to Codex (GPT Image) with the image attached and a prompt to recreate it exactly, flat, uniform line weight, exact hex colours, plain flat background, no texture, shadow or mockup. Run Codex jobs one at a time. Pattern: `codex exec ... -i reference.png -` with the Y5AM Studio runner helpers (`y5am-os/data/host/studio.py`: `codex_launcher`, `codex_args`, `codex_prompt`, `find_codex_image`). Example: `clients/lai-studio/tools/codex_logo_hires.py`.
3. **Trace:** `pip install vtracer`, then `python scripts/trace_flat.py <clean.png> <out.svg>`. Edit `LAYERS` (hex to the RGB seen in the PNG) and `BACKGROUND` first. The script upscales, makes one mask per colour, traces each mask in binary spline mode, recolours the paths to the exact hex and crops the view box. It also writes `<out>-mark.svg` from the first layer.
4. **Check:** render at 64 px and 900 px (`clients/lai-studio/tools/render_svg.py`), look for wobble and lost details, and compare side by side with the source. Aim for under 100 KB; tracing at a lower scale shrinks files a lot with little visible loss.
5. **Register** the result in Studio or Library (`y5am-os/tools/y5-register-work.mjs`) and record which version is the master in the brand folder's README.

## Notes

- Text traced this way is outlines in the drawn letterforms; keep a separate typeset lockup if the type must be editable.
- Image models cannot reproduce a third party's logo legally for our use; trace only the client's own marks.
- Worked example: `clients/lai-studio/brand/logo-v2/trace/` (62 KB logo, 12 KB mark from a 1179 px screenshot).
