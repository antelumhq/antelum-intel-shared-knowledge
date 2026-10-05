"""Trace a flat logo PNG into a clean SVG with exact brand colours (house skill png-to-svg).

Steps: upscale 3x (Lanczos), split the image into colour layers by distance to each brand colour, smooth each mask,
trace each layer separately with vtracer in binary mode, then recolour and merge the paths into one SVG with a
transparent background. Usage: python tools/trace_logo.py <input.png> <output.svg>
"""
import re, sys, tempfile
from pathlib import Path
from PIL import Image, ImageFilter
import vtracer

LAYERS = {"#B08D57": (176, 141, 87), "#3A332D": (58, 51, 45)}   # edit: brand colour hex -> RGB as it appears in the PNG
BACKGROUND = (248, 244, 237)


def layer_mask(im: Image.Image, target: tuple[int, int, int]) -> Image.Image:
    """Black where a pixel is closer to the target colour than to the background and the other layers."""
    others = [c for c in LAYERS.values() if c != target] + [BACKGROUND]
    px = im.load(); w, h = im.size
    mask = Image.new("L", im.size, 255); mp = mask.load()
    dist = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            if dist(p, target) < min(dist(p, o) for o in others):
                mp[x, y] = 0
    return mask.filter(ImageFilter.MedianFilter(5))


def trace(mask: Image.Image, colour: str) -> list[str]:
    """Trace a binary mask and return its <path> elements recoloured."""
    with tempfile.TemporaryDirectory() as tmp:
        src, out = Path(tmp) / "m.png", Path(tmp) / "m.svg"
        mask.convert("RGB").save(src)
        vtracer.convert_image_to_svg_py(str(src), str(out), colormode="binary", mode="spline", filter_speckle=8,
                                        corner_threshold=60, length_threshold=4.0, splice_threshold=45, path_precision=1)
        svg = out.read_text()
    paths = re.findall(r"<path[^>]*/>", svg)
    return [re.sub(r'fill="[^"]*"', f'fill="{colour}"', p) for p in paths]


def main(src: str, dst: str) -> None:
    """Build the traced SVG."""
    im = Image.open(src).convert("RGB")
    im = im.resize((im.width * 3, im.height * 3), Image.LANCZOS)
    small = im.resize((im.width // 2, im.height // 2))  # mask at 1.5x keeps the pure-Python pass quick
    layers, boxes = {}, {}
    for colour, rgb in LAYERS.items():
        mask = layer_mask(small, rgb).point(lambda v: 0 if v < 128 else 255)
        boxes[colour] = Image.eval(mask, lambda v: 255 - v).getbbox()
        layers[colour] = trace(mask, colour)
    write(dst, [p for ps in layers.values() for p in ps], union(boxes.values()), "LAI Massage Studio", 12)
    mark = dst.replace(".svg", "-mark.svg")
    write(mark, layers["#B08D57"], boxes["#B08D57"], "LAI", 12)


def union(boxes) -> tuple[int, int, int, int]:
    """The box that holds every box."""
    boxes = list(boxes)
    return min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)


def write(dst: str, paths: list[str], box: tuple[int, int, int, int], label: str, margin: int = 24) -> None:
    """Write paths into an SVG whose viewBox is the content box plus a margin."""
    x0, y0, x1, y1 = box[0] - margin, box[1] - margin, box[2] + margin, box[3] + margin
    Path(dst).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {x1 - x0} {y1 - y0}" role="img" aria-label="{label}">'
                         + "".join(paths) + "</svg>", encoding="utf-8")
    print(dst, len(paths), "paths", Path(dst).stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
