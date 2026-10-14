"""Builds antelum-styles.docx: Normal, Title, Subtitle, Heading 1-3, Caption, Quote in Antelum type and colour.
Tokens: ../antelum-tokens.json. Run: python build.py"""
import json, subprocess, pathlib
here = pathlib.Path(__file__).parent
tok = json.load(open(here.parent / "antelum-tokens.json"))
def rgb(name):
    h = tok["colors"][name].lstrip("#")
    return {"Rgb": [int(h[i:i + 2], 16) for i in (0, 2, 4)]}
OUT, TXT = tok["fonts"]["display"], tok["fonts"]["text"]
styles = {
    "Normal":    ({"font": TXT, "size": 10.5, "color": rgb("ink")}, {"spaceAfter": 8, "lineSpacing": None}),
    "Title":     ({"font": OUT, "size": 34, "color": rgb("ink")}, {"spaceAfter": 12}),
    "Subtitle":  ({"font": TXT, "size": 14, "color": rgb("slate")}, {"spaceAfter": 18}),
    "Heading 1": ({"font": OUT, "size": 22, "color": rgb("ink")}, {"spaceBefore": 24, "spaceAfter": 8}),
    "Heading 2": ({"font": OUT, "size": 16, "color": rgb("navy")}, {"spaceBefore": 18, "spaceAfter": 6}),
    "Heading 3": ({"font": TXT, "size": 12, "bold": True, "color": rgb("action")}, {"spaceBefore": 12, "spaceAfter": 4}),
    "Caption":   ({"font": TXT, "size": 8.5, "color": rgb("slate")}, {"spaceAfter": 6}),
    "Quote":     ({"font": OUT, "size": 14, "color": rgb("navy")}, {"spaceBefore": 12, "spaceAfter": 12, "indentLeft": 18}),
}
args = ["wordcraft-cli", "run", "--template", "blank"]
for name, (chr_, para) in styles.items():
    para = {k: v for k, v in para.items() if v is not None}
    args += ["--cmd", "styles.modify=" + json.dumps({"style": name, "chr": chr_, "para": para})]
args += ["--cmd", "design.themeFonts=" + json.dumps({"heading": OUT, "body": TXT})]
sample = [("Title", "Before the light"), ("Subtitle", "Antelum"), ("Heading 1", "Heading one"),
          ("Normal", "Body text is IBM Plex Sans at 10.5 points in ink. Headings are Outfit."),
          ("Heading 2", "Heading two"), ("Normal", "A second paragraph to show spacing between blocks.")]
for i, (cmd, text) in enumerate(sample):
    if i:
        args += ["--cmd", "text.newParagraph"]
    args += ["--cmd", "para.style=" + json.dumps({"style": cmd}), "--cmd", "text.insert=" + json.dumps({"text": text})]
args += ["--save", str(here / "antelum-styles.docx"), "--print"]
r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
print(r.stdout[-1500:], r.stderr[-800:])
subprocess.run(["wordcraft-cli", "render", str(here / "antelum-styles.docx"), str(here / "antelum-styles-preview.png"), "--scale", "1"])
