// Antelum motion blocks (GSAP, seek-safe, from the intro v2). Paste into a composition script that defines `tl` and loads gsap.
// slam(el,t,from,dur)       word slam: scale from >1 and opacity 0 to rest.
// lineIn(sel,t,step)        line reveal through a mask: wrap each line as <div class="m"><div class="l">..</div></div> (.m overflow hidden).
// punch(el,t,to)            scale punch with colour to sky.
// push(id,t0,dur,to,ox,oy)  camera push-in on "#id .cam"; put whip, zoom and exit transitions on an inner .fx so they do not clash.
// blurPass(sel,t,peak)      moving blur up then down, 0.4 s, for whips.
// comet(svg,x1,y1,x2,y2,color,t,dur,w)  a short dash of light travelling along a line; returns the arrival time of its head.
// Transitions, each ending on the cut: zoom-through (.fx scale 2.4 plus blur out, next scene in from 0.55), wipe (clip-path inset),
// whip (section x +-1920 with blurPass), iris match (clip-path circle from a node centre), exit (.fx scale 1.25, opacity 0, blur).
// Never use immediateRender:false on a from state that must hold before the tween starts.
const OUT = "power3.out";
const slam = (el, t, from, dur) => tl.fromTo(el, { scale: from || 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: dur || 0.16, ease: OUT }, t);
const lineIn = (sel, t, step) => [...document.querySelectorAll(sel + " .l")].forEach((l, i) => tl.fromTo(l, { yPercent: 115 }, { yPercent: 0, duration: 0.45, ease: OUT }, t + i * (step || 0.18)));
const punch = (el, t, to) => { tl.to(el, { scale: to || 1.16, color: "#6FC3F7", duration: 0.1, ease: "power2.out" }, t); tl.to(el, { scale: 1, duration: 0.3, ease: OUT }, t + 0.1); };
const push = (id, t0, dur, to, ox, oy) => { gsap.set("#" + id + " .cam", { transformOrigin: (ox || 50) + "% " + (oy || 50) + "%" }); tl.fromTo("#" + id + " .cam", { scale: 1 }, { scale: to, duration: dur, ease: "none" }, t0); };
const blurPass = (sel, t, peak) => { tl.fromTo(sel, { filter: "blur(0px)" }, { filter: "blur(" + peak + "px)", duration: 0.2, ease: "power2.in" }, t); tl.to(sel, { filter: "blur(0px)", duration: 0.2, ease: "power2.out" }, t + 0.2); };
function comet(svg, x1, y1, x2, y2, color, t, dur, w) {
  const len = 0.14, ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
  const a = { x1, y1, x2, y2, stroke: color, "stroke-width": w || 6, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": len + " 3", "stroke-dashoffset": len };
  for (const k in a) ln.setAttribute(k, a[k]);
  ln.style.opacity = 0; svg.appendChild(ln);
  tl.set(ln, { opacity: 1 }, t);
  tl.fromTo(ln, { strokeDashoffset: len }, { strokeDashoffset: -1, duration: dur, ease: "none" }, t);
  tl.set(ln, { opacity: 0 }, t + dur);
  return t + dur / (1 + len);
}
