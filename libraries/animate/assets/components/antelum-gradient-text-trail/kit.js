// Antelum gradient text and light trails (GSAP, seek-safe). Paste into a composition script that defines `tl` and loads gsap.
// CSS to add to the page:
//   .gt{background:linear-gradient(100deg,#0C91F6 0%,#6FC3F7 45%,#0C91F6 90%);background-size:220% 100%;background-position:100% 0;
//       -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;font-weight:700}
//   .paper .gt{background-image:linear-gradient(100deg,#006BC7 0%,#0C91F6 45%,#006BC7 90%)}   (light scenes: action to beam)
//   .h .m{overflow:hidden;display:block;padding:.08em 0 .16em;margin:-.08em 0 -.16em}  .h .w{display:inline-block;white-space:pre}
// buildHeadline(el)  el.dataset.lines = "The work is done *before*|the day *starts.*": masked lines of word spans, *x* = gradient words.
// kin(sel,t,step)    staggered kinetic type: every .w rises through its line mask with a slight rotation.
// sweep(sel,t,dur)   slides the gradient across every .gt inside sel.
// gradLine(svg,x1,y1,x2,y2,c0,c1)  gradient stroke for one straight line (userSpaceOnUse; objectBoundingBox fails on straight lines).
// trail(svg,x1,y1,x2,y2,head,tail,t,dur,w)  bright head dash plus a longer fainter tail travelling along a line; returns head arrival time.
// No blur and no glow: the trail is two dashes, so it stays on the charter.
function buildHeadline(el) {
  let on = false;
  el.innerHTML = el.dataset.lines.split("|").map(line => '<div class="m"><div class="l">' + line.split(" ").map(w => {
    if (w[0] === "*") { on = true; w = w.slice(1); }
    let end = false; if (w[w.length - 1] === "*") { end = true; w = w.slice(0, -1); }
    const h = '<span class="w' + (on ? " gt" : "") + '">' + w + "</span>"; if (end) on = false; return h;
  }).join(" ") + "</div></div>").join("");
}
const kin = (sel, t, step) => [...document.querySelectorAll(sel + " .w")].forEach((w, i) => tl.fromTo(w, { yPercent: 120, rotation: 5, transformOrigin: "0% 100%" }, { yPercent: 0, rotation: 0, duration: 0.55, ease: "power3.out" }, t + i * (step || 0.07)));
const sweep = (sel, t, dur) => [...document.querySelectorAll(sel + " .gt")].forEach((g, i) => tl.fromTo(g, { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", duration: dur || 1.8, ease: "sine.inOut" }, t + i * 0.12));
let gid = 0;
function gradLine(svg, x1, y1, x2, y2, c0, c1) {
  const NS = "http://www.w3.org/2000/svg"; let defs = svg.querySelector("defs");
  if (!defs) { defs = document.createElementNS(NS, "defs"); svg.insertBefore(defs, svg.firstChild); }
  const g = document.createElementNS(NS, "linearGradient"), id = "lg" + (gid++);
  g.setAttribute("id", id); g.setAttribute("gradientUnits", "userSpaceOnUse");
  [["x1", x1], ["y1", y1], ["x2", x2], ["y2", y2]].forEach(([k, v]) => g.setAttribute(k, v));
  g.innerHTML = '<stop offset="0" stop-color="' + c0 + '"/><stop offset="1" stop-color="' + c1 + '"/>';
  defs.appendChild(g); return "url(#" + id + ")";
}
function trail(svg, x1, y1, x2, y2, head, tail, t, dur, w) {
  const NS = "http://www.w3.org/2000/svg", mk = (c, wd, len) => {
    const ln = document.createElementNS(NS, "line");
    [["x1", x1], ["y1", y1], ["x2", x2], ["y2", y2], ["stroke", c], ["stroke-width", wd], ["stroke-linecap", "round"], ["pathLength", 1], ["stroke-dasharray", len + " 3"], ["stroke-dashoffset", len]].forEach(([k, v]) => ln.setAttribute(k, v));
    ln.style.opacity = 0; svg.appendChild(ln); return ln;
  };
  const hl = 0.12, tlen = 0.32, hd = mk(head, w || 6, hl), tr = mk(tail, Math.max(3, (w || 6) - 2), tlen);
  tl.set(hd, { opacity: 1 }, t); tl.set(tr, { opacity: 0.45 }, t);
  tl.fromTo(hd, { strokeDashoffset: hl }, { strokeDashoffset: -1, duration: dur, ease: "none" }, t);
  tl.fromTo(tr, { strokeDashoffset: tlen }, { strokeDashoffset: -1, duration: dur * 1.06, ease: "none" }, t);
  tl.set([hd, tr], { opacity: 0 }, t + dur * 1.08);
  return t + dur / (1 + hl);
}
