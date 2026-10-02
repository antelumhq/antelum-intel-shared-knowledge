// Antelum mesh gradient background. Charter colours only (ink, navy, action, beam, sky; paper for the light variant).
// Slow drift (position shifts, no hue change) plus a film-grain tile that steps at 10 fps to avoid banding.
// Pure function of t: window.AntelumMesh.create({container, width, height, config}).renderAt(t)
// Rules: keep sky and beam blobs away from small text (contrast); set calmAt so they fade out before the logo ending.
window.AntelumMesh = {
  defaults: { variant: "dark", speed: 1, grain: 0.5, grainUrl: "assets/grain.png", calmAt: null, calmFor: 1.4 },
  create({ container, width = 1920, height = 1080, config = {} }) {
    const c = Object.assign({}, window.AntelumMesh.defaults, config), dark = c.variant !== "light";
    const W = width, H = height, s = W / 1920;
    const root = document.createElement("div");
    root.style.cssText = "position:absolute;inset:0;overflow:hidden;background:" + (dark ? "linear-gradient(165deg,#021529 0%,#04203a 55%,#0B2D4F 130%)" : "linear-gradient(160deg,#F7F7F7 0%,#EEF4FA 100%)");
    // [left, top, w, h, rgba, drift x, drift y, keeps its alpha after calmAt]
    const spec = dark ? [
      [-300, -420, 1500, 1300, "11,45,79,.95", 120, 90, 1], [1100, 430, 1300, 1100, "0,107,199,.50", -160, -90, 0],
      [1250, -420, 1100, 1000, "12,145,246,.30", -120, 110, 0], [-420, 640, 1200, 900, "11,45,79,.90", 140, -70, 1],
      [760, 60, 900, 800, "111,195,247,.12", -120, 80, 0]
    ] : [
      [1100, -380, 1100, 1000, "111,195,247,.28", -120, 100, 0], [-400, 560, 1100, 900, "0,107,199,.10", 120, -60, 0]
    ];
    const blobs = spec.map(b => {
      const d = document.createElement("div"), col = b[4];
      d.style.cssText = "position:absolute;border-radius:50%;left:" + b[0] * s + "px;top:" + b[1] * s + "px;width:" + b[2] * s + "px;height:" + b[3] * s + "px;background:radial-gradient(closest-side,rgba(" + col + "),rgba(" + col.split(",").slice(0, 3).join(",") + ",0))";
      root.appendChild(d); return { d, b };
    });
    const grain = document.createElement("div");
    grain.style.cssText = "position:absolute;left:-512px;top:-512px;width:" + (W + 1024) + "px;height:" + (H + 1024) + "px;background:url(" + c.grainUrl + ");background-size:512px 512px;mix-blend-mode:soft-light;pointer-events:none;opacity:" + c.grain;
    root.appendChild(grain); container.appendChild(root);
    const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
    return {
      renderAt(t) {
        const u = t * c.speed / 10, leg = Math.floor(u), k = ease(u - leg), pos = leg % 2 ? 1 - k : k; // one drift leg per 10 s, back and forth
        blobs.forEach(({ d, b }) => {
          d.style.transform = "translate(" + pos * b[5] * s + "px," + pos * b[6] * s + "px)";
          d.style.opacity = c.calmAt != null && !b[7] ? Math.max(0, Math.min(1, 1 - (t - c.calmAt) / c.calmFor)) : 1;
        });
        const f = Math.floor(t * 10);
        grain.style.transform = "translate(" + ((f * 37) % 480) + "px," + ((f * 23) % 300) + "px)";
      },
      resize() {}, dispose() { root.remove(); }
    };
  }
};
