"""Builds antelum.vcswatches (brand swatches) and antelum-icon.vctemplate (64 px icon artboard with swatches,
graphic style, paragraph style). Tokens: ../antelum-tokens.json. Run: python build.py"""
import json, subprocess, pathlib
here = pathlib.Path(__file__).parent
tok = json.load(open(here.parent / "antelum-tokens.json"))
core = ["ink", "navy", "slate", "paper", "white", "wash", "line", "control", "action", "actionHover", "beam", "sky", "sand"]
args = ["vectorcraft-cli", "run", "--cmd", "file.new", "--params", json.dumps({"width": 64, "height": 64, "units": "Pixels", "name": "Antelum icon"})]
def cmd(c, p):
    args.extend(["--cmd", c, "--params", json.dumps(p)])
for k in core:
    cmd("swatch.new", {"name": "Antelum " + k, "color": tok["colors"][k]})
cmd("swatch.newGroup", {"name": "Antelum", "swatches": ["Antelum " + k for k in core]})
cmd("layer.new", {"name": "Icon"})
cmd("shape.rectangle", {"x": 8, "y": 8, "width": 48, "height": 48, "radius": 8})
cmd("paint.setFill", {"color": tok["colors"]["beam"]})
cmd("paint.setStroke", {"none": True})
cmd("graphicStyle.new", {"name": "Antelum beam fill"})
cmd("text.create", {"x": 8, "y": 100, "text": "Body", "size": 17, "font": "IBM Plex Sans", "color": tok["colors"]["ink"]})
cmd("paraStyle.new", {"name": "Antelum Body"})
cmd("charStyle.new", {"name": "Antelum Body"})
cmd("text.create", {"x": 8, "y": 140, "text": "Display", "size": 48, "font": "Outfit", "color": tok["colors"]["ink"]})
cmd("paraStyle.new", {"name": "Antelum Display"})
cmd("charStyle.new", {"name": "Antelum Display"})
cmd("select.set", {"ids": [4, 5]})
cmd("edit.clear", {})
cmd("swatch.library.save", {"path": str(here / "antelum.vcswatches"), "format": "vcswatches"})
cmd("file.saveAsTemplate", {"path": str(here / "antelum-icon.vctemplate")})
args += ["--export", str(here / "antelum-icon-preview.png"), "--scale", "8"]
r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
print(r.stdout[-1800:], r.stderr[-800:])
