"""Writes antelum-grade.cube: a gentle 33-point grade. Shadows lift toward ink navy (#021529), highlights stay
neutral, midtones get a slight cool shift. Subtle on purpose; strength is set by the clip effect opacity."""
N = 33
lift = (0.008, 0.082, 0.161)   # ink
out = ['TITLE "Antelum grade"', f"LUT_3D_SIZE {N}", "DOMAIN_MIN 0 0 0", "DOMAIN_MAX 1 1 1"]
for b in range(N):
    for g in range(N):
        for r in range(N):
            rgb = [r / (N - 1), g / (N - 1), b / (N - 1)]
            lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
            k = (1 - lum) ** 3 * 0.35          # shadow weight
            mid = 4 * lum * (1 - lum)          # midtone weight
            res = []
            for i, v in enumerate(rgb):
                v = v * (1 - k) + lift[i] * k
                v += mid * (0.012 if i == 2 else (-0.006 if i == 0 else 0))
                res.append(min(1.0, max(0.0, v)))
            out.append("%.6f %.6f %.6f" % tuple(res))
open("antelum-grade.cube", "w").write("\n".join(out) + "\n")
