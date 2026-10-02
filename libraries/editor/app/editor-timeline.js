// RUBRIC Editor (beta): the timeline and the one player. Each part the cut kept sits on the raw recording, with the parts
// it removed between them: drag a clip edge out to bring footage back or in to trim more, cut a clip in two (C), delete a
// whole clip, hide the cuts to see the clips back to back. The raw footage plays inside the main preview window (#stVideo
// sits on top of the finished clip in the same box) while you drag an edge, while the new edit or the raw recording plays,
// and when the playhead sits on footage the finished clip does not have. Clip time <-> raw time is one straight line per
// kept part, lined up by the words both share; nothing snaps to words. Comments show as numbered markers.
// A clip with no raw recording (a finished animation) is its own timeline, with its own filmstrip and waveform.
// Sound layers (optional): a clip version that carries `layers` ([{id, name, src, file, peaks, peaksPerSec}]) gets one lane
// per layer under A1, each with its own waveform, Mute and Solo; the video is then muted and the layer files play in step
// with it through Web Audio, so what you hear is exactly the layers left on.
// Data per clip comes from source-data.js and reels-data.js (tools/make-project.mjs writes both). Undo and redo live in the
// editor page (one history for trims and comments); this file asks it for snapshots through api.history.
(function () {
  const SRC = window.SOURCE || {};
  const NS = 'rubric-editor';
  const KEY = NS + ':srcTrim';
  const MIN_CLIP = 0.2;
  const $ = id => document.getElementById(id);
  const panel = $('stPanel'); if (!panel) return;
  const v = $('stVideo'), sc = $('stScroll'), inner = $('stInner'), tlBox = $('stTl'), mainV = $('video');
  const tip = document.createElement('div'); tip.className = 'st-tip'; document.body.appendChild(tip);
  const vbox = document.querySelector('.vbox');
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  let compact = false; try { compact = localStorage.getItem(NS + ':hideCuts') === '1'; } catch (e) {}
  let L = null, R = null, T0 = 0, T1 = 1, clips = [], pps = 100, mode = 'edit', active = 'reel', stopAt = null, img = null;
  let selClip = null, anchors = [], markers = [], selfSeek = 0, lastT = 0, nowW = -1, view = '', kmap = [], P0 = 0, addDrag = null;
  let LY = [], layerKey = '', layerSel = null;   // sound layers on screen (see the sound layers block below)
  const api = window.SrcTrim = { onChange: null, onSeekReel: null, onSelectClip: null, onMarkerDown: null, onMarkerMove: null, onMarkerUp: null, onLayerMark: null, notify: null, history: null };

  // ---------- helpers ----------
  const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };
  const fmtTick = (t, step) => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + (step < 1 ? s.toFixed(1) : Math.round(s)); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clampT = t => Math.min(T1, Math.max(T0, t));
  const sameKeeps = (a, b) => !!a && !!b && a.length === b.length && a.every((k, i) => Math.abs(k[0] - b[i][0]) < 1e-3 && Math.abs(k[1] - b[i][1]) < 1e-3);
  const lenOf = cl => cl.reduce((a, c) => a + (c.del ? 0 : c.e - c.s), 0);
  const act = () => clips.filter(c => !c.del);
  const inKeep = (t, keeps) => keeps.some(k => t >= k[0] && t < k[1]);
  const note = msg => { if (api.notify) api.notify(msg); };
  // the words said in raw a..b, for every label (export, drag tip). Where the builder checked the audio word by word (D.heard
  // over D.checked) those words win; elsewhere the literal words. Never the aligned words: they can sit
  // seconds away from the sound. A word belongs to the span its middle sits in (tested against spans re-heard one by one:
  // the middle names them better than the onset, which pulls in the next word).
  const midOf = w => (w.s + w.e) / 2;
  function spanWords(D, a, b) {
    const inSpan = w => { const m = midOf(w); return m >= a && m < b; };
    const chk = D.checked || [], checked = t => chk.some(([s, e]) => t >= s && t < e);
    const heard = (D.heard || []).filter(w => inSpan(w) && checked(midOf(w)));
    const rest = (D.words || []).filter(w => inSpan(w) && !checked(midOf(w)));
    return heard.concat(rest).sort((x, y) => x.s - y.s).map(w => w.t).join(' ');
  }
  // true when the builder word-checks this section but a..b runs outside what it checked (removed footage): that label rests
  // on the one-pass literal transcript, which skips or mishears retakes, so the export says so and the agent re-hears it
  const UNCHECKED = ' (literal transcript, not word-checked)';
  function unchecked(D, a, b) {
    if (!D.checked) return false;
    let t = a;
    for (const [s, e] of D.checked.slice().sort((x, y) => x[0] - y[0])) { if (e <= t) continue; if (s > t + .01) return true; t = e; if (t >= b - .01) return false; }
    return t < b - .01;
  }
  // raw time <-> time in the new edit (deleted clips and removed parts take no time)
  function rawToEdit(t) { let acc = 0; for (const c of clips) { if (c.del) continue; if (t < c.s) return acc; if (t <= c.e) return acc + (t - c.s); acc += c.e - c.s; } return acc; }
  function editToRaw(e) { let acc = 0, last = null; for (const c of clips) { if (c.del) continue; const len = c.e - c.s; if (e <= acc + len) return c.s + (e - acc); acc += len; last = c; } return last ? last.e : T0; }
  // pixels: with the cuts hidden the timeline is the new edit, clips back to back
  const X = t => compact ? rawToEdit(t) * pps : (t - T0) * pps;
  const Tx = x => compact ? editToRaw(x / pps) : T0 + x / pps;
  const spanNow = () => compact ? lenOf(clips) : T1 - T0;

  function clipsFor(D) {
    const fresh = () => D.keeps.map(([s, e], i) => ({ i, k: i, s, e, os: s, oe: e, del: false }));
    const sv = saved[D.id];
    // trims saved against an older cut of this section no longer line up, so they are dropped
    if (!sv || !sameKeeps(sv.keeps, D.keeps)) return fresh();
    if (sv.v === 2) return sv.clips.map(([s, e, os, oe, del, k], i) => ({ i, k, s, e, os, oe, del: !!del }));
    const cl = fresh();   // older saves: one entry per autocut clip, deleted ones listed by index
    sv.clips.forEach(([s, e], i) => { if (cl[i]) { cl[i].s = s; cl[i].e = e; } }); (sv.del || []).forEach(i => { if (cl[i]) cl[i].del = true; });
    return cl;
  }
  // what changed, as footage: ranges brought back and ranges taken out, measured against the autocut's kept ranges.
  // Cutting a clip in two changes nothing here; only footage in or out counts.
  function merged(list) {
    const r = [];
    list.slice().sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { const p = r[r.length - 1]; if (p && a <= p[1] + 1e-3) p[1] = Math.max(p[1], b); else r.push([a, b]); });
    return r;
  }
  // A minus B, both merged (sorted, no overlaps): one sweep, so a one-clip cut of a long recording (n77: 247 clips, run every
  // frame through hasChanges) costs a few hundred steps instead of the old clip-by-clip 61,000
  function minus(A, B) {
    const out = []; let j = 0;
    for (const [a, b] of A) {
      while (j < B.length && B[j][1] <= a) j++;
      let x = a;
      for (let k = j; k < B.length && B[k][0] < b; k++) {
        if (B[k][0] - x > .004) out.push([x, B[k][0]]);
        x = Math.max(x, B[k][1]);
        if (x >= b) break;
      }
      if (b - x > .004) out.push([x, b]);
    }
    return out;
  }
  function changesOf(cl, D) {
    const orig = merged(D.keeps), now = merged(cl.filter(c => !c.del).map(c => [c.s, c.e]));
    const add = minus(now, orig).map(([a, b]) => ({ add: true, a, b })), rem = minus(orig, now).map(([a, b]) => ({ add: false, a, b }));
    return add.concat(rem).sort((x, y) => x.a - y.a).map(c => {
      const k = D.keeps.findIndex(([s, e]) => Math.abs(s - c.a) < .01 && Math.abs(e - c.b) < .01);
      return Object.assign(c, { d: c.b - c.a, whole: !c.add && k >= 0 ? k + 1 : 0, words: spanWords(D, c.a, c.b), unchecked: unchecked(D, c.a, c.b) });
    });
  }
  const snapshot = () => JSON.stringify(clips.map(c => [c.s, c.e, c.os, c.oe, c.del]));
  const checkpoint = label => { if (api.history) api.history.push(api.history.snap(label)); };
  function persist() {
    if (L.synthetic) return;
    const moved = clips.length !== L.keeps.length || clips.some(c => c.del || Math.abs(c.s - c.os) > .004 || Math.abs(c.e - c.oe) > .004);
    if (moved) saved[L.id] = { keeps: L.keeps, v: 2, clips: clips.map(c => [+c.s.toFixed(3), +c.e.toFixed(3), +c.os.toFixed(3), +c.oe.toFixed(3), c.del ? 1 : 0, c.k]) }; else delete saved[L.id];
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    if (api.onChange) api.onChange();
  }
  function commit() { paint(); persist(); }

  // ---------- reel time <-> raw time, through the words the reel and the recording share ----------
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  function buildAnchors() {
    anchors = [];
    if (!L || L.synthetic || !R) return;
    const A = R.tokens || [], B = L.words.filter(w => inKeep((w.s + w.e) / 2, L.keeps));
    let i = 0, j = 0;
    while (i < A.length && j < B.length) {
      if (norm(A[i].t) === norm(B[j].t)) { anchors.push([A[i].s, B[j].s], [A[i].e, B[j].e]); i++; j++; continue; }
      let found = false;
      for (let d = 1; d <= 6 && !found; d++) for (let a = 0; a <= d; a++) { const b = d - a;
        if (i + a < A.length && j + b < B.length && norm(A[i + a].t) === norm(B[j + b].t)) { i += a; j += b; found = true; break; } }
      if (!found) { i++; j++; }
    }
    const mono = []; anchors.forEach(p => { const q = mono[mono.length - 1]; if (!q || (p[0] >= q[0] && p[1] >= q[1])) mono.push(p); }); anchors = mono;
  }
  function lastAnchor(val, col) { let lo = 0, hi = anchors.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (anchors[m][col] <= val) { k = m; lo = m + 1; } else hi = m - 1; } return k; }
  // reel time <-> raw time: one straight line per clip the autocut kept. Inside a clip the reel runs at the recording's own
  // pace, so the playhead glides and never holds on a word. A clip's offset is the median of
  // the offsets of the words the reel and the recording share; a clip with no shared words sits right after the one before.
  function buildKmap() {
    kmap = [];
    if (!L) return;
    L.keeps.forEach(([s, e]) => {
      const inK = anchors.filter(p => p[1] >= s - .01 && p[1] <= e + .01);
      let sc = 1, rs = null;
      if (inK.length) {
        const offs = inK.map(p => p[0] - p[1]).sort((a, b) => a - b);
        rs = s + offs[offs.length >> 1];
        const f = inK[0], l = inK[inK.length - 1];   // a reel that plays this clip faster or slower (a warped beat)
        if (l[1] - f[1] > 2 && l[0] - f[0] > 0) { const fit = (l[0] - f[0]) / (l[1] - f[1]); if (Math.abs(fit - 1) > .05) { sc = Math.max(.4, Math.min(2.5, fit)); rs = f[0] - (f[1] - s) * sc; } }
      }
      kmap.push({ s, e, rs, sc });
    });
    kmap.forEach((m, k) => { if (m.rs == null) { const p = kmap[k - 1]; m.rs = p ? p.re : 0; } m.re = m.rs + (m.e - m.s) * m.sc; });
  }
  function reelToRaw(t) {
    if (!kmap.length) return T0;
    for (const m of kmap) { if (t < m.rs) return m.s; if (t < m.re) return m.s + (t - m.rs) / m.sc; }
    return kmap[kmap.length - 1].e;
  }
  function rawToReel(t) {
    const dur = R ? R.duration : 0;
    if (!kmap.length) return 0;
    const f = kmap[0];
    if (t < f.s) return Math.max(0, f.rs - (f.s - t));
    for (const m of kmap) { if (t < m.s) return m.rs; if (t <= m.e) return Math.min(dur, m.rs + (t - m.s) * m.sc); }
    const l = kmap[kmap.length - 1]; return Math.min(dur, l.re + (t - l.e));
  }

  // ---------- clip elements (once per section) ----------
  function buildClips() {
    $('stV1').innerHTML = '<div id="stGaps"></div>' + clips.map(cl => '<div class="st-ghost" id="stGs' + cl.i + '"></div><div class="st-ghost" id="stGe' + cl.i + '"></div>' +
      '<div class="st-clip" id="stC' + cl.i + '" data-i="' + cl.i + '"><canvas></canvas><div class="st-rest" id="stRs' + cl.i + '"></div><div class="st-rest" id="stRe' + cl.i + '"></div>' +
      '<div class="st-orig" id="stOs' + cl.i + '"></div><div class="st-orig" id="stOe' + cl.i + '"></div><div class="st-lbl" id="stLb' + cl.i + '"></div>' +
      '<button class="st-del" data-i="' + cl.i + '" id="stDl' + cl.i + '"></button>' +
      '<div class="st-handle s" data-i="' + cl.i + '" data-side="s" title="Drag to move this clip\'s start. Double-click to put it back."></div>' +
      '<div class="st-handle e" data-i="' + cl.i + '" data-side="e" title="Drag to move this clip\'s end. Double-click to put it back."></div></div>').join('');
    wireHandles();
  }

  // ---------- layers that depend on zoom (and, with the cuts hidden, on the clips) ----------
  function statics() {
    const W = Math.max(10, Math.ceil(spanNow() * pps)); inner.style.width = W + 'px';
    tlBox.classList.toggle('compact', compact);
    const base = compact ? 0 : T0, step = pps >= 120 ? .5 : pps >= 50 ? 1 : pps >= 25 ? 2 : pps >= 11 ? 5 : 10; let h = '';
    for (let t = Math.ceil(base / step - 1e-9) * step; t <= base + spanNow() + 1e-6; t += step) {
      const maj = Math.abs(t / (step * 2) - Math.round(t / (step * 2))) < 1e-6;
      h += '<div class="st-tick' + (maj ? ' maj' : '') + '" style="left:' + ((t - base) * pps) + 'px">' + (maj || step >= 2 ? '<span>' + fmtTick(t, step) + '</span>' : '') + '</div>';
    }
    $('stRuler').innerHTML = h;
    let c = '', g = '';
    if (!compact) L.removed.forEach(r => {
      const w = X(r.e) - X(r.s), first = r.why[0].replace(/^earlier take of: .*/, 'earlier take');
      const label = r.why.length > 1 ? first + ' +' + (r.why.length - 1) + ' more' : first;
      const why = esc('Removed ' + (r.e - r.s).toFixed(2) + ' s\n' + r.why.join('\n'));
      c += '<div class="st-gap" title="' + why + '" style="left:' + X(r.s) + 'px;width:' + w + 'px"></div><div class="st-chip dot" title="' + why + '" style="left:' + (X(r.s) + 2) + 'px;max-width:' + Math.max(0, w - 4) + 'px"><i></i></div>';
      g += '<div class="st-gap" style="left:' + X(r.s) + 'px;width:' + w + 'px"></div>';
    });
    $('stCuts').innerHTML = c; $('stGaps').innerHTML = g;
    // what is on screen in the rendered reel, mapped onto this timeline
    $('stScenes').innerHTML = ((R && R.scenes) || []).map(s => {
      const x1 = X(reelToRaw(s.s)), x2 = X(reelToRaw(Math.max(s.s, s.e - .02)));
      return '<div class="st-scene" title="' + esc('S' + s.n + ' ' + s.visual + (s.title ? ' "' + s.title + '"' : '') + ' · ' + s.s.toFixed(2) + '-' + s.e.toFixed(2) + ' s of the reel') + '" style="left:' + x1 + 'px;width:' + Math.max(2, x2 - x1 - 1) + 'px">S' + s.n + '</div>';
    }).join('');
    // a word shows only when it fits its own time span; otherwise a tick with the word on hover, never a chopped word
    const mc = document.createElement('canvas').getContext('2d'); mc.font = "500 11.5px Outfit, sans-serif";
    $('stWords').innerHTML = L.words.map((w, k) => {
      const bw = Math.max(3, X(w.e) - X(w.s)), fits = mc.measureText(w.t).width + 6 <= bw;
      return '<div class="st-word' + (fits ? '' : ' tickw') + '" id="stW' + k + '" title="' + esc(w.t) + '" style="left:' + X(w.s) + 'px;width:' + bw + 'px">' + (fits ? esc(w.t) : '') + '</div>';
    }).join('');
    const wv = $('stWave'); wv.width = W; wv.style.width = W + 'px';
    LY.forEach(l => { l.cv.width = W; l.cv.style.width = W + 'px'; });
  }

  // ---------- layers that change with every edge move ----------
  function drawFilm(cl) {
    const cv = $('stC' + cl.i).querySelector('canvas'), w = Math.max(1, Math.round((cl.e - cl.s) * pps)), h = 54;
    cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.clearRect(0, 0, w, h);
    if (!img || !img.complete || !img.naturalWidth) return;
    const tw = h * 16 / 9;
    for (let x = 0; x < w; x += tw) {
      const sec = Math.min(L.stripSeconds - 1, Math.max(0, Math.floor(cl.s + x / pps - (L.stripT0 != null ? L.stripT0 : T0)))), cols = L.stripCols || 1e9;
      g.drawImage(img, (sec % cols) * L.stripW, Math.floor(sec / cols) * L.stripH, L.stripW, L.stripH, x, 0, tw, h);
    }
  }
  function drawWave() {
    const cv = $('stWave'), g = cv.getContext('2d'), W = cv.width, H = cv.height, cs = getComputedStyle(document.documentElement);
    g.clearRect(0, 0, W, H);
    const colKeep = cs.getPropertyValue('--text').trim(), colCut = cs.getPropertyValue('--wave').trim(), live = act();
    for (let x = 0; x < W; x++) {
      const t = Tx(x + .5), p = (L.peaks[Math.floor((t - T0) * L.peaksPerSec)] || 0) / 99, hh = Math.max(1, p * (H - 10));
      const kept = live.some(c => t >= c.s && t < c.e), was = inKeep(t, L.keeps);
      g.globalAlpha = kept ? .8 : .35; g.fillStyle = kept && !was ? '#ff6b1a' : kept ? colKeep : colCut; g.fillRect(x, (H - hh) / 2, 1, hh);
    }
    g.globalAlpha = 1;
  }
  // an ADD mark is a green pill over the raw seconds it covers (a plain circle while it is a point). Drag an end to change
  // the seconds, the middle to move it, a point to widen it. Right-click any mark for Remove.
  const spanOf = m => { const a = m.raw != null ? m.raw : reelToRaw(m.t); return [a, m.raw2 != null ? Math.max(a, m.raw2) : a]; };
  function addPill(a, b, cls, id, title) {
    const x1 = X(a), x2 = X(b), wide = x2 - x1 >= 16;
    return '<div class="st-mk add' + (b - a > .004 ? ' span' : '') + cls + '"' + (id ? ' data-id="' + id + '"' : '') + ' style="left:' + x1 + 'px;width:' + (x2 - x1 + 18) + 'px"' + (title ? ' title="' + esc(title) + '"' : '') + '><b>+</b>' +
      (wide ? '<i class="st-addh s" data-edge="s"></i><i class="st-addh e" data-edge="e"></i>' : '') + '</div>';
  }
  function renderMarkers() {
    const at = m => X(m.raw != null ? m.raw : reelToRaw(m.t));
    const pin = (m, on) => '<div class="st-mk' + (m.sel ? ' sel' : '') + '" data-id="' + m.id + '" style="left:' + at(m) + 'px" title="Comment ' + m.n + (on ? ' on ' + esc(on) : '') + ' at ' + m.t.toFixed(2) + ' s of the reel. Drag to move it in time. Right-click to remove.">' + m.n + '</div>';
    // a comment on a sound layer sits in that layer's lane
    const laneOf = m => m.kind === 'layer' ? LY.find(l => l.id === m.layer) : null;
    LY.forEach(l => { l.marks.innerHTML = markers.filter(m => laneOf(m) === l).map(m => pin(m, l.name)).join(''); });
    // painted wide spans first, so a narrower span over a wider one stays reachable, and numbered pins on top
    const depth = m => m.kind === 'add' ? spanOf(m)[1] - spanOf(m)[0] : -1;
    $('stPins').innerHTML = markers.filter(m => !laneOf(m)).sort((p, q) => depth(q) - depth(p)).map(m => {
      if (m.kind !== 'add') return pin(m);
      const [a, b] = spanOf(m);
      return addPill(a, b, m.sel ? ' sel' : '', m.id, b - a > .004 ? 'Add: ' + fmt(a) + ' to ' + fmt(b) + ' raw. Drag an end to change the seconds. Right-click to remove.' : 'Add at ' + fmt(a) + ' raw. Drag to mark the seconds to add. Right-click to remove.');
    }).join('') + (addDrag && addDrag.moved ? addPill(addDrag.a, addDrag.b, ' ghost', '', '') : '');
    $('stMkLines').innerHTML = markers.map(m => {
      if (m.kind !== 'add') return '<div class="st-mkline" style="left:' + at(m) + 'px"></div>';
      const [a, b] = spanOf(m);
      return '<div class="st-mkline add' + (b - a > .004 ? ' span' : '') + '" style="left:' + X(a) + 'px;width:' + Math.max(0, X(b) - X(a)) + 'px"></div>';
    }).join('');
  }
  function paintSel() { clips.forEach(cl => $('stC' + cl.i).classList.toggle('sel', cl.i === selClip)); }
  function dynamics() {
    const live = act();
    clips.forEach(cl => {
      const el = $('stC' + cl.i); el.style.left = X(cl.s) + 'px'; el.style.width = ((cl.e - cl.s) * pps) + 'px';
      el.classList.toggle('del', cl.del);
      // orange stripes = footage brought back, red ghosts = footage trimmed away, dashed lines = where the edges were
      const rs = Math.max(0, cl.os - cl.s), re = Math.max(0, cl.e - cl.oe), ts = Math.max(0, cl.s - cl.os), te = Math.max(0, cl.oe - cl.e);
      $('stRs' + cl.i).style.cssText = 'left:0;width:' + rs * pps + 'px';
      $('stRe' + cl.i).style.cssText = 'right:0;width:' + re * pps + 'px';
      $('stGs' + cl.i).style.cssText = 'left:' + X(cl.os) + 'px;width:' + ts * pps + 'px;display:' + (ts > .004 && !cl.del ? 'block' : 'none');
      $('stGe' + cl.i).style.cssText = 'left:' + X(cl.e) + 'px;width:' + te * pps + 'px;display:' + (te > .004 && !cl.del ? 'block' : 'none');
      $('stOs' + cl.i).style.cssText = 'left:' + ((cl.os - cl.s) * pps - 1) + 'px;display:' + (Math.abs(cl.s - cl.os) > .004 ? 'block' : 'none');
      $('stOe' + cl.i).style.cssText = 'left:' + ((cl.oe - cl.s) * pps - 1) + 'px;display:' + (Math.abs(cl.e - cl.oe) > .004 ? 'block' : 'none');
      $('stLb' + cl.i).textContent = 'Clip ' + (cl.i + 1) + ' · ' + (cl.del ? 'deleted' : (cl.e - cl.s).toFixed(2) + ' s');
      const b = $('stDl' + cl.i); b.textContent = cl.del ? '↺ Restore' : '✕'; b.title = cl.del ? 'Bring this clip back' : 'Delete this whole clip (Del)';
      drawFilm(cl);
    });
    L.words.forEach((w, k) => {
      const m = (w.s + w.e) / 2, kept = live.some(c => m >= c.s && m < c.e), was = inKeep(m, L.keeps), el = $('stW' + k);
      el.className = 'st-word' + (el.textContent ? '' : ' tickw') + (kept && !was ? ' back' : !kept && was ? ' gone' : !kept ? ' cut' : '') + (compact && !kept ? ' hid' : '') + (k === nowW ? ' now' : '');
    });
    paintSel(); drawWave(); drawLayers(); renderMarkers();
  }
  function paint() { if (compact) statics(); dynamics(); }
  function rebuild() { statics(); dynamics(); }

  // ---------- select and delete whole clips ----------
  function setSel(i) { if (selClip === i) return; selClip = i; if (i != null && api.onSelectClip) api.onSelectClip(); paintSel(); }
  function toggleDelete(i) {
    const c = clips[i]; if (!c || L.synthetic) return;
    if (!c.del && act().length <= 1) { note('Keep at least one clip'); return; }
    checkpoint((c.del ? 'restore clip ' : 'delete clip ') + (i + 1));
    c.del = !c.del; if (compact && c.del) selClip = null;
    commit();
  }
  $('stV1').addEventListener('click', e => { const b = e.target.closest('.st-del'); if (b) toggleDelete(+b.dataset.i); });
  // C cuts the clip under the playhead in two, like Premiere's razor. Each half gets its own edges, so either half can be
  // trimmed or deleted; the cut alone changes no footage, so the edit plays exactly as before.
  function razor() {
    if (!L || L.synthetic) return;
    const t = lastT, c = act().find(c => t > c.s + MIN_CLIP && t < c.e - MIN_CLIP);
    if (!c) { note('Put the playhead inside a clip, then press C to cut it in two'); return; }
    checkpoint('cut clip ' + (c.i + 1) + ' in two');
    const a = t < c.os ? { os: t, oe: t } : { os: c.os, oe: Math.min(t, c.oe) };
    const b = t > c.oe ? { os: t, oe: t } : { os: Math.max(t, c.os), oe: c.oe };
    const A = Object.assign({ k: c.k, s: c.s, e: t, del: false }, a), B = Object.assign({ k: c.k, s: t, e: c.e, del: false }, b);
    clips.splice(clips.indexOf(c), 1, A, B); clips.forEach((x, i) => { x.i = i; });
    selClip = B.i; buildClips(); rebuild(); persist();
    note('Cut clip ' + (A.i + 1) + ' in two at ' + fmt(t) + ' raw. Delete or trim either half.');
  }


  // ---------- edge dragging ----------
  function bounds(cl, side) {
    const prev = clips[cl.i - 1], next = clips[cl.i + 1];
    return side === 's' ? [prev ? prev.e : T0, cl.e - MIN_CLIP] : [cl.s + MIN_CLIP, next ? next.s : T1];
  }
  function setEdge(cl, side, t) { const [a, b] = bounds(cl, side); cl[side] = Math.min(b, Math.max(a, t)); }
  let drag = null, seekPending = null, seekBusy = false;
  function wireHandles() {
    panel.querySelectorAll('.st-handle').forEach(h => {
      h.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        e.preventDefault(); e.stopPropagation();
        const cl = clips[+h.dataset.i], side = h.dataset.side;
        drag = { h, cl, side, x0: e.clientX, t0: cl[side], snap: snapshot(), pre: api.history ? api.history.snap('move clip ' + (cl.i + 1) + ' ' + (side === 's' ? 'start' : 'end')) : null };
        h.classList.add('drag'); h.setPointerCapture(e.pointerId); stopAll(); setSel(cl.i);
      });
      h.addEventListener('pointermove', e => {
        if (!drag || drag.h !== h) return;
        // the edge goes exactly where the mouse is: nothing snaps to a word
        const cl = drag.cl, side = drag.side;
        setEdge(cl, side, drag.t0 + (e.clientX - drag.x0) / pps);
        const t = cl[side]; paint();
        showTip(e, cl, side); queueSeek(side === 'e' ? t - 1 / 30 : t);
      });
      const end = () => {
        if (!drag || drag.h !== h) return;
        h.classList.remove('drag'); tip.style.display = 'none';
        if (snapshot() !== drag.snap) { if (api.history && drag.pre) api.history.push(drag.pre); persist(); }
        reelToHere(drag.cl[drag.side]);
        drag = null;
      };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('dblclick', e => { e.stopPropagation(); const cl = clips[+h.dataset.i], side = h.dataset.side; checkpoint('put back clip ' + (cl.i + 1) + ' ' + (side === 's' ? 'start' : 'end')); setEdge(cl, side, side === 's' ? cl.os : cl.oe); commit(); });
    });
  }
  function showTip(e, cl, side) {
    const d = side === 's' ? cl.os - cl.s : cl.e - cl.oe;
    const words = d > 0 ? (side === 's' ? spanWords(L, cl.s, cl.os) : spanWords(L, cl.oe, cl.e)) : (side === 's' ? spanWords(L, cl.os, cl.s) : spanWords(L, cl.e, cl.oe));
    const [a, b] = bounds(cl, side), room = side === 's' ? cl.s - a : b - cl.e;
    tip.innerHTML = '<b class="' + (d > .004 ? 'st-plus' : d < -.004 ? 'st-minus' : '') + '">' + (Math.abs(d) < .004 ? '0.00 s' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(2) + ' s ' + (d > 0 ? 'brought back' : 'trimmed')) + '</b>' +
      (words ? '<div>“' + esc(words) + '”</div>' : '') + '<span>' + (side === 's' ? 'start' : 'end') + ' at ' + fmt(cl[side]) + ' raw · ' + room.toFixed(2) + ' s more room this way</span>';
    tip.style.display = 'block'; tip.style.left = Math.min(innerWidth - 330, e.clientX + 14) + 'px'; tip.style.top = Math.max(8, e.clientY - 96) + 'px';
  }
  // while dragging, the monitor shows the raw frame at the edge (one seek per animation frame)
  function queueSeek(t) {
    seekPending = t; if (seekBusy) return; seekBusy = true;
    requestAnimationFrame(() => {
      seekBusy = false; if (seekPending == null) return;
      const vt = Math.max(0, Math.min(v.duration || 1e9, seekPending - P0));
      if (v.fastSeek) v.fastSeek(vt); else v.currentTime = vt;
      seekPending = null; setMode('raw'); active = 'raw';
    });
  }

  // ---------- playback: NEW EDIT skips removed parts and deleted clips, RAW plays everything ----------
  function paintTag() { const tag = $('stTag'); tag.textContent = view === 'raw' ? (mode === 'edit' ? 'NEW EDIT · RAW FOOTAGE' : mode === 'plan' ? 'ADDED FOOTAGE · RAW' : 'RAW FOOTAGE') : 'FINISHED REEL'; tag.className = 'st-tag' + (view === 'raw' ? ' raw' : ''); }
  function setMode(m) { mode = m; paintTag(); }
  // the one player: 'reel' = the finished render, 'raw' = the recording (edge drags, new edit, raw playback, removed footage)
  function setView(which) { if (view === which) return; view = which; vbox.classList.toggle('raw', which === 'raw'); paintTag(); }
  const clipAtOrAfter = t => act().find(c => t < c.e - .01) || null;
  function pauseMain() { if (mainV && !mainV.paused) mainV.pause(); }
  function playEdit(from, until) {
    if (!L || L.synthetic) return;
    plan.on = false; setMode('edit'); stopAt = until == null ? null : until; pauseMain(); active = 'raw';
    let t = from == null ? v.currentTime + P0 : from, c = clipAtOrAfter(t);
    if (!c) { c = act()[0]; t = c.s; }
    if (t < c.s) t = c.s;
    v.currentTime = t - P0; v.play();
  }
  function playRaw() { if (!L || L.synthetic) return; plan.on = false; setMode('raw'); stopAt = null; pauseMain(); active = 'raw'; v.play(); }
  function playEditFromStart() { if (!R) return; stopAll(); plan.segs = buildPlan(); plan.on = true; playSeg(0); }
  function togglePlayEdit() { if (isPlaying()) stopAll(); else playEditFromStart(); }

  // ---------- Play = your edit as it stands. The finished reel plays wherever it still matches your clips; footage you
  // dragged back in plays from the raw recording in the same window; trimmed parts and deleted clips are skipped. With no
  // changes the plan is one segment, the plain reel. Shift+Space (playEdit above) still plays everything from the raw. ----------
  const plan = { on: false, segs: [], i: -1, pre: false };
  // reel time of a raw moment inside clip c: the reel plays each clip at normal speed, pinned to the first word it shares
  function reelAt(c, t) { const m = kmap[c.k]; return m ? m.rs + (t - m.s) * m.sc : rawToReel(t); }
  function buildPlan() {
    const dur = R ? R.duration : 0;
    if (!L || L.synthetic) return [{ src: 'reel', a: 0, b: dur, ra: 0, rb: dur }];
    const live = act(), segs = [], eps = .02;
    live.forEach(c => {
      if (c.s < c.os - eps) segs.push({ src: 'raw', a: c.s, b: Math.min(c.os, c.e) });
      const a = Math.max(c.s, c.os), b = Math.min(c.e, c.oe);
      if (b - a > eps) segs.push({ src: 'reel', a, b, ra: reelAt(c, a), rb: reelAt(c, b), c0: c.i, c1: c.i, open: Math.abs(c.s - c.os) < eps, close: Math.abs(c.e - c.oe) < eps });
      if (c.e > c.oe + eps) segs.push({ src: 'raw', a: Math.max(c.oe, c.s), b: c.e });
    });
    // the reel's own lead-in and tail stay when the first / last clip keeps its original edge
    const f = live[0], l = live[live.length - 1], first = segs[0], last = segs[segs.length - 1];
    if (first && first.src === 'reel' && f.i === 0 && Math.abs(f.s - f.os) < eps) first.ra = 0;
    if (last && last.src === 'reel' && l.i === clips.length - 1 && Math.abs(l.e - l.oe) < eps) last.rb = dur;
    // two neighbouring clips whose shared cut is untouched already sit back to back in the reel: play straight through,
    // no seek, so an unchanged reel is one segment and plays exactly as before
    const out = [];
    segs.forEach(s => {
      const p = out[out.length - 1];
      if (p && p.src === 'reel' && s.src === 'reel' && p.close && s.open && s.c0 === p.c1 + 1) { p.b = s.b; p.rb = s.rb; p.c1 = s.c1; p.close = s.close; }
      else out.push(s);
    });
    out.forEach(s => { if (s.src === 'reel') { s.ra = Math.max(0, s.ra); s.rb = Math.min(dur, s.rb); } });
    return out;
  }
  const isPlaying = () => plan.on || !mainV.paused || !v.paused;
  function stopAll() { plan.on = false; if (!mainV.paused) mainV.pause(); if (!v.paused) v.pause(); }
  function playSeg(i, at) {
    const s = plan.segs[i]; plan.i = i; plan.pre = false;
    // start the new picture before stopping the old one, so the raw footage's pause handler never drags the reel along
    if (s.src === 'reel') { mainV.currentTime = at != null ? at : s.ra; active = 'reel'; mainV.play(); if (!v.paused) v.pause(); }
    else { setMode('plan'); v.currentTime = Math.max(0, (at != null ? at : s.a) - P0); active = 'raw'; v.play(); pauseMain(); }
  }
  function startPlan() {
    if (!R) return;
    // Play at (or within a quarter second of) the end starts over from the top: without this the press found no part left to
    // play, sat on the last frame and looked broken. The fast-seek copy can run a few ms past R.duration.
    const endAt = Math.min(R.duration || Infinity, mainV.duration || Infinity);
    if (active !== 'raw' && isFinite(endAt) && (mainV.ended || (mainV.currentTime || 0) >= endAt - .25)) {
      mainV.currentTime = 0; if (L && !L.synthetic && act()[0]) lastT = act()[0].s;
    }
    plan.segs = buildPlan(); plan.on = true;
    const segs = plan.segs;
    let i = -1, at = null;
    if (active === 'reel' || !L || L.synthetic) {
      const rt = mainV.currentTime || 0;
      i = segs.findIndex(s => s.src === 'reel' && rt >= s.ra - .05 && rt < s.rb - .05);
      if (i >= 0) at = Math.max(segs[i].ra, rt);
    }
    if (i < 0) {
      const t = lastT, c = act().find(c => t >= c.s - .02 && t < c.e);
      i = segs.findIndex(s => t >= s.a - .02 && t < s.b - .05);
      // a reel part that spans several untouched clips also spans the removed footage between them: a playhead parked in that
      // footage plays from where the monitor shows it (the next kept word, rawToReel), never from the part's start (n77 jumped to 0)
      if (i >= 0) at = segs[i].src === 'raw' ? Math.max(segs[i].a, t) : (c ? Math.max(segs[i].ra, reelAt(c, t)) : Math.min(segs[i].rb, Math.max(segs[i].ra, rawToReel(t))));
      else { i = segs.findIndex(s => s.a >= t); if (i < 0) i = 0; at = null; }   // on removed footage: the next part; at the end: from the top
    }
    playSeg(i, at);
  }
  // one Play: the edit as it stands, or the original recording when the Raw footage box is ticked
  let rawOn = false; try { rawOn = localStorage.getItem(NS + ':raw') === '1'; } catch (e) {}
  const rawBox = $('stRawToggle');
  if (rawBox) { rawBox.checked = rawOn; rawBox.addEventListener('change', () => { rawOn = rawBox.checked; try { localStorage.setItem(NS + ':raw', rawOn ? '1' : '0'); } catch (e) {} stopAll(); rawBox.blur(); }); }
  function togglePlay() { if (isPlaying()) stopAll(); else if (rawOn && L && !L.synthetic) playRaw(); else startPlan(); }
  mainV.addEventListener('play', () => { if (!v.paused) v.pause(); active = 'reel'; });
  // the raw monitor follows the reel preview whenever the preview stops somewhere new
  function followReel() { if (!L || L.synthetic || performance.now() < selfSeek || active !== 'reel' || !v.paused || !mainV.paused) return; v.currentTime = Math.max(0, reelToRaw(mainV.currentTime || 0) - P0); }
  mainV.addEventListener('seeked', followReel); mainV.addEventListener('pause', followReel);
  function reelToHere(t) { selfSeek = performance.now() + 400; if (api.onSeekReel) api.onSeekReel(rawToReel(t)); }
  v.addEventListener('pause', () => { if (L && !L.synthetic && !drag && mainV.paused) reelToHere(v.currentTime + P0); });
  let lastBtn = '';
  (function tick() {
    // a card with no raw-footage panel (a tier card) never runs the loop below, so its finished Play stayed "on" and the next
    // press only stopped it: clear it here once the reel has stopped
    if (plan.on && (!L || panel.hidden) && (mainV.paused || mainV.ended)) plan.on = false;
    if (L && !panel.hidden) {
      if (!mainV.paused) active = 'reel'; else if (!v.paused) active = 'raw';
      setView(L.synthetic ? 'reel' : active);
      const t = (active === 'reel' || L.synthetic) ? reelToRaw(mainV.currentTime || 0) : v.currentTime + P0;
      if (plan.on) {
        const s = plan.segs[plan.i], el = s && (s.src === 'reel' ? mainV : v);
        if (!s || el.paused) plan.on = false;   // something else stopped it: a drag, a pin, the end of the video
        else {
          const done = s.src === 'reel' ? (mainV.ended || mainV.currentTime >= s.rb - .04) : (v.currentTime + P0 >= s.b - .03);
          if (done) { if (plan.i + 1 < plan.segs.length) playSeg(plan.i + 1); else stopAll(); }
          else if (!plan.pre && plan.segs[plan.i + 1]) {   // line the other picture up now, so the switch is instant
            const n = plan.segs[plan.i + 1]; plan.pre = true;
            if (n.src === 'raw' && s.src === 'reel') v.currentTime = Math.max(0, n.a - P0);
            if (n.src === 'reel' && s.src === 'raw') mainV.currentTime = n.ra;
          }
        }
      }
      if (!plan.on && !v.paused && mode === 'edit') {
        const live = act(), k = live.findIndex(c => t >= c.s - .02 && t < c.e);
        if (k < 0) { const n = clipAtOrAfter(t); if (n && n.s > t) v.currentTime = n.s - P0; else if (!n) v.pause(); }
        else if (t >= live[k].e - .03) { const n = live[k + 1]; if (n) v.currentTime = n.s - P0; else v.pause(); }
      }
      if (!v.paused && stopAt != null && t >= stopAt) { v.pause(); stopAt = null; }
      lastT = t;
      $('stPh').style.left = X(t) + 'px';
      $('stClkRaw').textContent = fmt(t); $('stClkEdit').textContent = fmt(rawToEdit(t));
      if ((!v.paused || !mainV.paused) && !drag) { const x = X(t); if (x < sc.scrollLeft || x > sc.scrollLeft + sc.clientWidth - 30) sc.scrollLeft = x - 60; }
      // the word being said
      let w = -1; const W = L.words; { let lo = 0, hi = W.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].s <= t) { w = m; lo = m + 1; } else hi = m - 1; } if (w >= 0 && t > W[w].e + .25) w = -1; }
      if (w !== nowW) { const a = $('stW' + nowW), b = $('stW' + w); if (a) a.classList.remove('now'); if (b) b.classList.add('now'); nowW = w; }
    }
    requestAnimationFrame(tick);
  })();

  // ---------- pointer on the tracks: move a comment in time, select a clip, or move the playhead ----------
  let ptr = null;
  function seekBoth(t) {
    selfSeek = performance.now() + 400;
    if (!L.synthetic) { v.currentTime = Math.max(0, t - P0); if (mainV.paused && v.paused) active = inKeep(t, L.keeps) ? 'reel' : 'raw'; }
    if (api.onSeekReel) api.onSeekReel(rawToReel(t));
  }
  const timeAtX = e => clampT(Tx(Math.max(0, e.clientX - inner.getBoundingClientRect().left)));
  const toReel = t => L.synthetic ? t : rawToReel(t);
  // an ADD span being dragged: the tip names the seconds and the words in them, the monitor shows the raw frame at the pointer
  function spanTip(e, a, b) {
    const words = spanWords(L, a, b);
    tip.innerHTML = '<b class="st-okc">' + (b - a).toFixed(2) + ' s</b>' + (words ? '<div>“' + esc(words) + '”</div>' : '') + '<span>' + fmt(a) + ' to ' + fmt(b) + ' raw</span>';
    tip.style.display = 'block'; tip.style.left = Math.min(innerWidth - 330, e.clientX + 14) + 'px'; tip.style.top = Math.max(8, e.clientY - 96) + 'px';
  }
  inner.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !L || e.target.closest('.st-handle, .st-del, .st-ph-add')) return;
    inner.setPointerCapture(e.pointerId);
    const mk = e.target.closest('.st-mk'), m = mk && markers.find(x => x.id === mk.dataset.id);
    if (m && m.kind === 'add') {
      // an end = that end follows the mouse; the middle of a wide span = move it; a point or a thin span = widen it,
      // towards whichever way the mouse goes first
      const [a, b] = spanOf(m), edge = e.target.closest('.st-addh');
      ptr = { kind: 'add', id: m.id, x0: e.clientX, t0: timeAtX(e), a, b, mode: edge ? edge.dataset.edge : mk.querySelector('.st-addh') ? 'move' : 'widen', moved: false };
      if (api.onMarkerDown) api.onMarkerDown(ptr.id); return;
    }
    if (mk) { ptr = { kind: 'marker', id: mk.dataset.id, x0: e.clientX, moved: false }; if (api.onMarkerDown) api.onMarkerDown(ptr.id); return; }
    const clipEl = e.target.closest('.st-clip');
    setSel(clipEl && !L.synthetic ? +clipEl.dataset.i : null);
    // a sound lane: a click comments on that layer at that moment (and picks the lane for A); a drag only scrubs
    const lane = e.target.closest('.st-layer'); if (lane) selectLayer(lane.dataset.layer);
    ptr = { kind: 'scrub', resume: isPlaying(), layer: lane ? lane.dataset.layer : null, x0: e.clientX, moved: false, t: timeAtX(e) };
    if (ptr.resume) stopAll(); seekBoth(ptr.t);
  });
  inner.addEventListener('pointermove', e => {
    if (!ptr) return;
    if (ptr.kind === 'scrub') { if (Math.abs(e.clientX - ptr.x0) > 3) ptr.moved = true; ptr.t = timeAtX(e); seekBoth(ptr.t); return; }
    if (Math.abs(e.clientX - ptr.x0) > 2) ptr.moved = true;
    if (!ptr.moved) return;
    const t = timeAtX(e);
    if (ptr.kind === 'add') {
      if (isPlaying()) stopAll();
      let a, b;
      if (ptr.mode === 'move') { const d = Math.max(T0 - ptr.a, Math.min(T1 - ptr.b, t - ptr.t0)); a = ptr.a + d; b = ptr.b + d; }
      else {
        if (ptr.mode === 'widen') ptr.mode = t >= ptr.t0 ? 'e' : 's';
        const anchor = ptr.mode === 's' ? ptr.b : ptr.a; a = Math.min(anchor, t); b = Math.max(anchor, t);
      }
      spanTip(e, a, b); if (!L.synthetic) queueSeek(ptr.mode === 'move' ? a : t);
      if (api.onAddSpan) api.onAddSpan(ptr.id, a, b, toReel(a));
      return;
    }
    if (api.onMarkerMove) api.onMarkerMove(ptr.id, rawToReel(t), t);
  });
  const endPtr = () => {
    if (!ptr) return; const p = ptr; ptr = null;
    if (p.kind === 'add') { tip.style.display = 'none'; if (api.onMarkerUp) api.onMarkerUp(p.id, p.moved); return; }
    if (p.kind === 'scrub' && p.layer && !p.moved) { if (api.onLayerMark) api.onLayerMark(p.layer, toReel(p.t)); return; }
    if (p.kind === 'marker' && api.onMarkerUp) api.onMarkerUp(p.id, p.moved); if (p.kind === 'scrub' && p.resume) startPlan();
  };
  inner.addEventListener('pointerup', endPtr); inner.addEventListener('pointercancel', endPtr);
  // right-click a mark on the timeline: the editor opens its Remove menu
  inner.addEventListener('contextmenu', e => { const mk = e.target.closest('.st-mk[data-id]'); if (!mk) return; e.preventDefault(); if (api.onMarkerContext) api.onMarkerContext(mk.dataset.id, e.clientX, e.clientY); });

  // ---------- toolbar ----------
  const fitPps = () => Math.max(6, Math.min(260, Math.floor((sc.clientWidth - 8) / Math.max(1, spanNow()))));
  function setZoom(p, keepT, atX) {
    const t = keepT == null ? lastT : keepT, x = atX == null ? sc.clientWidth / 2 : atX;
    pps = Math.max(6, Math.min(260, Math.round(p))); rebuild(); sc.scrollLeft = X(t) - x;
  }
  $('stZoomIn').addEventListener('click', () => setZoom(pps * 1.4));
  $('stZoomOut').addEventListener('click', () => setZoom(pps / 1.4));
  $('stFit').addEventListener('click', () => setZoom(fitPps(), T0, 0));
  sc.addEventListener('wheel', e => {
    if ((!e.ctrlKey && !e.metaKey) || !L) return;
    e.preventDefault(); const r = inner.getBoundingClientRect();
    setZoom(pps * (e.deltaY < 0 ? 1.15 : 1 / 1.15), Tx(e.clientX - r.left), e.clientX - sc.getBoundingClientRect().left);
  }, { passive: false });
  function paintHide() { const b = $('stHideCuts'); b.textContent = compact ? '◧ Show cuts' : '◨ Hide cuts'; b.classList.toggle('primary', compact); }
  function setCompact(on) {
    compact = !!on; try { localStorage.setItem(NS + ':hideCuts', compact ? '1' : '0'); } catch (e) {}
    paintHide(); if (!L) return;
    if (compact && selClip != null && clips[selClip].del) selClip = null;
    rebuild(); sc.scrollLeft = X(lastT) - sc.clientWidth / 2;
  }
  $('stHideCuts').addEventListener('click', () => setCompact(!compact)); paintHide();
  $('stUndo').addEventListener('click', () => { if (api.history) api.history.undo(); });
  $('stRedo').addEventListener('click', () => { if (api.history) api.history.redo(); });
  $('stReset').addEventListener('click', () => {
    if (!L || L.synthetic || (clips.length === L.keeps.length && !changesOf(clips, L).length)) return;
    checkpoint('reset all clips'); clips = L.keeps.map(([s, e], i) => ({ i, k: i, s, e, os: s, oe: e, del: false })); selClip = null; buildClips(); rebuild(); persist();
  });
  new MutationObserver(() => { if (L) { drawWave(); drawLayers(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- sound layers (opt-in) ----------
  // A version's reel, or its section in source-data.js, may carry `layers`. Each gets a lane under A1 (its waveform in reel
  // time; on a raw-footage section only over the footage the reel kept), with Mute (M) and Solo (S) in its head. While layers
  // exist the reel video is muted and the layer files play through Web Audio: started at the video's own time on every play,
  // seek and speed change (the pitch follows the speed), stopped on every pause, and lined up again if they drift apart. The
  // raw recording keeps its own sound. A page opened as a file can't read the layer files (the browser blocks it), so there
  // the lanes still show and take comments while the reel plays its own mix.
  const layerAudio = /^https?:$/.test(location.protocol);
  const mix = {};                              // mute / solo per layer id, kept across versions for this page load
  const bufs = new Map();                      // src -> decoded audio (a promise), only for the layers on screen
  const sync = { on: false, at: 0, ctxAt: 0, rate: 1, hold: 0 };
  let ac = null, master = null, outMeter = null, masterMuted = false, decoder = null;
  const levelOf = an => { if (!an) return 0; const a = new Float32Array(an.fftSize); an.getFloatTimeDomainData(a); let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); return +m.toFixed(4); };
  function layersOf(r) {
    const D = SRC[r.base || r.id], list = r.layers && r.layers.length ? r.layers : D && D.layers;
    return list && list.length ? list : null;
  }
  const audible = l => !mix[l.id].mute && (!LY.some(x => mix[x.id].solo) || mix[l.id].solo);
  const expected = () => sync.at + (ac.currentTime - sync.ctxAt) * sync.rate;
  function paintLayers() {
    LY.forEach(l => {
      const m = mix[l.id], on = audible(l), sel = layerSel === l.id;
      l.head.querySelector('[data-act="mute"]').classList.toggle('on', m.mute);
      l.head.querySelector('[data-act="solo"]').classList.toggle('on', m.solo);
      l.head.classList.toggle('sel', sel); l.lane.classList.toggle('sel', sel);
      l.head.classList.toggle('off', !on); l.lane.classList.toggle('off', !on);
    });
    const add = $('stAdd'), s = LY.find(l => l.id === layerSel);
    if (add) add.title = s ? 'Comment on the ' + s.name + ' layer here (A)' : 'Mark something to add here (A)';
  }
  function applyMute() {
    mainV.muted = masterMuted || (LY.length > 0 && layerAudio);
    v.muted = masterMuted;
    if (master) master.gain.value = masterMuted ? 0 : 1;
    LY.forEach(l => { if (l.gain) l.gain.gain.value = audible(l) ? 1 : 0; });
    paintLayers();
  }
  function selectLayer(id) { layerSel = id && LY.some(l => l.id === id) ? id : null; paintLayers(); }
  function wireLayer(l) {
    if (!ac || l.gain) return;
    l.gain = ac.createGain(); l.meter = ac.createAnalyser(); l.meter.fftSize = 2048;
    l.gain.connect(l.meter); l.meter.connect(master);
  }
  function ensureContext() {
    if (ac || !layerAudio) return ac;
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return null;
    ac = new Ctx(); master = ac.createGain(); outMeter = ac.createAnalyser(); outMeter.fftSize = 2048;
    master.connect(outMeter); outMeter.connect(ac.destination);
    LY.forEach(wireLayer); applyMute();
    return ac;
  }
  function layerStop() {
    LY.forEach(l => { if (l.node) { try { l.node.stop(); } catch (e) {} l.node.disconnect(); l.node = null; } });
    sync.on = false;
  }
  function layerStart() {
    layerStop();
    if (!LY.length || !ac || mainV.paused) return;
    const t = mainV.currentTime || 0, rate = mainV.playbackRate || 1;
    LY.forEach(l => {
      if (!l.buf || !l.gain || t >= l.buf.duration) return;
      const n = ac.createBufferSource(); n.buffer = l.buf; n.playbackRate.value = rate; n.connect(l.gain); n.start(0, t); l.node = n;
    });
    Object.assign(sync, { on: true, at: t, ctxAt: ac.currentTime, rate, hold: performance.now() + 350 });
  }
  function layerPlay() {
    if (!LY.length || !layerAudio || mainV.paused || !ensureContext()) return;
    if (ac.state !== 'running') { ac.resume().then(() => { if (!mainV.paused) layerStart(); }, () => {}); return; }
    if (sync.on && sync.rate === (mainV.playbackRate || 1) && Math.abs(expected() - mainV.currentTime) < .05) return;
    layerStart();
  }
  function loadLayer(l) {
    if (!bufs.has(l.src)) {
      if (!decoder) decoder = new OfflineAudioContext(2, 1, 48000);
      bufs.set(l.src, fetch(l.src).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(b => decoder.decodeAudioData(b)));
    }
    bufs.get(l.src).then(buf => {
      if (!LY.includes(l)) return;
      l.buf = buf;
      if (sync.on) layerStart(); else layerPlay();
    }, () => { l.head.title = 'Could not load ' + l.src; l.head.classList.add('off'); });
  }
  function setLayers(list) {
    const key = list ? list.map(d => d.id + '|' + d.src).join(',') : '';
    if (key === layerKey) return;
    layerStop();
    LY.forEach(l => { l.head.remove(); l.lane.remove(); if (l.meter) { try { l.gain.disconnect(); l.meter.disconnect(); } catch (e) {} } });
    for (const k of [...bufs.keys()]) if (!list || !list.some(d => d.src === k)) bufs.delete(k);
    layerKey = key; LY = [];
    const heads = tlBox.querySelector('.st-heads'), a1h = heads.querySelector('.st-h-a1');
    let hAt = a1h, lAt = $('stWave').parentElement;
    (list || []).forEach(d => {
      const name = d.name || d.id;
      if (!mix[d.id]) mix[d.id] = { mute: false, solo: false };
      const off = layerAudio ? '' : ' disabled title="Mute and Solo play the layers when the page comes from the RUBRIC Editor server (node server.mjs)"';
      const head = document.createElement('div'); head.className = 'st-h-layer st-lhead'; head.dataset.layer = d.id;
      head.title = 'Click to pick this lane: A (or + on the playhead) then comments on ' + name + '.';
      head.innerHTML = '<span class="st-lname">' + esc(name) + '</span><span class="st-lbtns">' +
        '<button class="st-lb" data-act="mute"' + (off || ' title="Mute ' + esc(name) + '"') + '>M</button>' +
        '<button class="st-lb" data-act="solo"' + (off || ' title="Solo: hear only ' + esc(name) + '"') + '>S</button></span>';
      const lane = document.createElement('div'); lane.className = 'st-lane st-h-layer st-layer'; lane.dataset.layer = d.id;
      lane.title = 'Click to comment on ' + name + ' at this moment. Drag to move the playhead.';
      lane.innerHTML = '<canvas class="st-wave" height="42"></canvas><div class="st-lmarks"></div>';
      hAt.after(head); lAt.after(lane); hAt = head; lAt = lane;
      LY.push({ id: d.id, name, src: d.src, file: d.file, peaks: d.peaks || [], pps: d.peaksPerSec || 50, head, lane,
        cv: lane.querySelector('canvas'), marks: lane.querySelector('.st-lmarks'), gain: null, meter: null, node: null, buf: null });
    });
    tlBox.classList.toggle('has-layers', LY.length > 0); document.body.classList.toggle('has-layers', LY.length > 0);
    if (LY.length) { a1h.innerHTML = 'A1<small>MIX</small>'; a1h.title = 'A1: the full mix, every layer together'; } else { a1h.textContent = 'A1'; a1h.removeAttribute('title'); }
    const hints = panel.querySelector('.hints'); let hint = $('stLayerHint');
    if (LY.length && hints && !hint) { hint = document.createElement('span'); hint.id = 'stLayerHint'; hints.appendChild(hint); }
    if (hint) { if (LY.length) hint.innerHTML = ' · click a sound lane to comment on that layer, or click its name and press <kbd>A</kbd> · M mutes a layer, S plays it alone'; else hint.remove(); }
    if (!LY.some(l => l.id === layerSel)) layerSel = null;
    if (ac) LY.forEach(wireLayer);
    if (layerAudio) LY.forEach(loadLayer);
    applyMute();
  }
  function drawLayers() {
    if (!LY.length || !L) return;
    const col = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
    LY.forEach(l => {
      const g = l.cv.getContext('2d'), W = l.cv.width, H = l.cv.height;
      g.clearRect(0, 0, W, H); g.fillStyle = col; g.globalAlpha = .8;
      for (let x = 0; x < W; x++) {
        const t = Tx(x + .5); if (!L.synthetic && !inKeep(t, L.keeps)) continue;
        const p = (l.peaks[Math.floor((L.synthetic ? t - T0 : rawToReel(t)) * l.pps)] || 0) / 99, hh = Math.max(1, p * (H - 8));
        g.fillRect(x, (H - hh) / 2, 1, hh);
      }
      g.globalAlpha = 1;
    });
  }
  tlBox.querySelector('.st-heads').addEventListener('click', e => {
    const head = e.target.closest('.st-lhead'); if (!head) return;
    const id = head.dataset.layer, b = e.target.closest('[data-act]');
    if (b) { mix[id][b.dataset.act] = !mix[id][b.dataset.act]; b.blur(); applyMute(); return; }
    selectLayer(layerSel === id ? null : id);
  });
  ['pause', 'waiting', 'seeking', 'emptied', 'ended'].forEach(ev => mainV.addEventListener(ev, layerStop));
  ['playing', 'seeked'].forEach(ev => mainV.addEventListener(ev, layerPlay));
  mainV.addEventListener('ratechange', () => { if (sync.on) layerStart(); });
  (function layerLoop() {
    if (sync.on && ac) {
      if (mainV.paused) layerStop();
      else if (performance.now() > sync.hold && Math.abs(expected() - (mainV.currentTime || 0)) > .12) layerStart();
    }
    requestAnimationFrame(layerLoop);
  })();

  // ---------- hooks the editor calls ----------
  // a finished animation has no raw footage: the section is the reel itself (its filmstrip, when the reel carries one)
  function synth(r) { return { id: r.id, synthetic: true, title: r.title, t0: 0, t1: r.duration, keeps: [[0, r.duration]], removed: [], words: r.tokens || [], peaks: r.peaks || [], peaksPerSec: r.peaksPerSec || 100,
    strip: r.strip || null, stripW: r.stripW, stripH: r.stripH, stripCols: r.stripCols, stripT0: r.stripT0, stripSeconds: r.stripSeconds || 0, layers: r.layers || null }; }
  api.has = base => !!SRC[base];
  api.show = r => {
    const D = SRC[r.base || r.id] || synth(r), same = L && L.id === D.id && !D.synthetic;
    R = r; L = D; T0 = D.t0; T1 = D.t1; P0 = D.proxyT0 != null ? D.proxyT0 : D.t0; nowW = -1; buildAnchors(); buildKmap();
    panel.classList.toggle('synthetic', !!D.synthetic);
    document.body.classList.toggle('no-raw', !!D.synthetic);  // the raw-footage buttons sit in the player bar, outside this panel
    setLayers(layersOf(r));
    if (same) { rebuild(); return; }  // another version of the same tip: same raw footage, keep the view
    clips = clipsFor(D); selClip = null; stopAt = null; setMode('edit'); active = 'reel'; lastT = T0; v.pause();
    if (D.synthetic) { v.removeAttribute('src'); try { v.load(); } catch (e) {} img = null; if (D.strip) { img = new Image(); img.onload = () => { if (L === D) dynamics(); }; img.src = D.strip; } }
    else { if (v.getAttribute('src') !== D.proxy) v.src = D.proxy; img = new Image(); img.onload = () => { if (L === D) dynamics(); }; img.src = D.strip; }
    buildClips(); pps = fitPps(); rebuild(); sc.scrollLeft = 0;
    if (!D.synthetic) requestAnimationFrame(() => { if (L === D) v.currentTime = clips[0].s - P0; });
  };
  api.setMarkers = list => { markers = list || []; if (L) renderMarkers(); };
  // sound layers: the list for any reel (labels and export), the lanes on screen, the picked lane, and the one Mute button
  api.layersOf = layersOf;
  api.layers = () => LY.map(l => ({ id: l.id, name: l.name, src: l.src, file: l.file, mute: mix[l.id].mute, solo: mix[l.id].solo, audible: audible(l),
    gain: l.gain ? l.gain.gain.value : null, loaded: !!l.buf, playing: !!l.node }));
  api.selectLayer = selectLayer;
  api.selectedLayer = () => layerSel;
  api.setMuted = m => { masterMuted = !!m; if (LY.length) applyMute(); else { mainV.muted = masterMuted; v.muted = masterMuted; } };
  // how loud each layer is right now after its Mute / Solo, and what reaches the speakers after the main Mute (0 = silent)
  api.layerLevels = () => LY.map(l => levelOf(l.meter));
  api.outLevel = () => levelOf(outMeter);
  api.follow = who => { active = who; };
  api.clearSelection = () => setSel(null);
  api.hasSelection = () => selClip != null && !!L && !L.synthetic;
  api.deleteSelected = () => { if (api.hasSelection()) toggleDelete(selClip); };
  api.togglePlayEdit = togglePlayEdit;
  api.togglePlay = togglePlay;
  // + on the playhead / A: an "add something here" mark at the playhead's raw time; with a sound lane picked, a comment on
  // that layer at the playhead instead
  function addMark() {
    if (L && layerSel && LY.some(l => l.id === layerSel) && api.onLayerMark) { api.onLayerMark(layerSel, toReel(lastT)); return; }
    if (L && !L.synthetic && api.onAddMark) api.onAddMark(lastT, rawToReel(lastT)); else if (L && api.onAddMark) api.onAddMark(lastT, lastT);
  }
  // press the + and drag: the span runs from the playhead to the mouse (the + follows the mouse); let go to make the mark.
  // A plain click is a point at the playhead.
  const addBtn = $('stAdd');
  addBtn.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !L) return;
    e.preventDefault(); e.stopPropagation(); addBtn.setPointerCapture(e.pointerId);
    addDrag = { x0: e.clientX, t0: lastT, a: lastT, b: lastT, moved: false };
  });
  addBtn.addEventListener('pointermove', e => {
    if (!addDrag) return;
    if (!addDrag.moved && Math.abs(e.clientX - addDrag.x0) <= 3) return;
    if (!addDrag.moved && isPlaying()) stopAll();
    addDrag.moved = true;
    const t = timeAtX(e); addDrag.a = Math.min(addDrag.t0, t); addDrag.b = Math.max(addDrag.t0, t);
    spanTip(e, addDrag.a, addDrag.b); if (!L.synthetic) queueSeek(t);
    renderMarkers();
  });
  addBtn.addEventListener('pointerup', () => {
    const d = addDrag; addDrag = null; if (!d) return;
    tip.style.display = 'none'; addBtn.blur();
    if (!d.moved) { addMark(); return; }
    renderMarkers();
    if (api.onAddMark) api.onAddMark(d.a, toReel(d.a), d.b);
  });
  addBtn.addEventListener('pointercancel', () => { if (!addDrag) return; addDrag = null; tip.style.display = 'none'; renderMarkers(); });
  addBtn.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) addMark(); });   // Enter / Space on the focused +
  api.addMark = addMark;
  api.stopAll = stopAll;
  api.isPlaying = isPlaying;
  api.planOn = () => plan.on;
  api.hasChanges = () => !!L && !L.synthetic && changesOf(clips, L).length > 0;
  api.razor = razor;
  api.view = () => view;
  api.rawPlaying = () => !v.paused;
  api.pauseRaw = () => v.pause();
  api.backToReel = () => { plan.on = false; if (!v.paused) v.pause(); active = 'reel'; };
  api.reelTimeNow = () => rawToReel(lastT);
  api.editClock = () => ({ t: rawToEdit(lastT), len: lenOf(clips), mode });
  api.zoomBy = f => { if (L) setZoom(pps * f); };
  api.toggleCuts = () => setCompact(!compact);
  api.count = base => { const D = SRC[base]; return D ? changesOf(clipsFor(D), D).length : 0; };
  api.markdown = base => {
    const D = SRC[base]; if (!D) return null;
    const cl = clipsFor(D), ch = changesOf(cl, D); if (!ch.length) return null;
    const was = D.keeps.reduce((a, [s, e]) => a + e - s, 0), now = lenOf(cl), d = now - was;
    const q = c => (c.words ? '"' + c.words + '"' : 'no words, only the pause') + (c.unchecked ? UNCHECKED : '');
    const lines = ['Source trims (changes made on the raw recording):', 'Raw source: ' + D.source,
      'Edit length: ' + was.toFixed(2) + ' s → ' + now.toFixed(2) + ' s (' + (d >= 0 ? '+' : '') + d.toFixed(2) + ' s)'];
    ch.forEach(c => lines.push(c.add
      ? '- EXTEND, bring back ' + c.d.toFixed(2) + ' s: ' + c.a.toFixed(3) + ' → ' + c.b.toFixed(3) + ' s raw. Restores: ' + q(c)
      : c.whole ? '- DELETE the whole clip ' + c.whole + ': ' + c.a.toFixed(3) + ' → ' + c.b.toFixed(3) + ' s raw (' + c.d.toFixed(2) + ' s). Removes: ' + q(c)
      : '- TRIM, remove ' + c.d.toFixed(2) + ' s: ' + c.a.toFixed(3) + ' → ' + c.b.toFixed(3) + ' s raw. Removes: ' + q(c)));
    lines.push(D.applyHint || 'New kept ranges for this clip (raw seconds; replace the old list, then re-cut):', '```json',
      JSON.stringify(merged(cl.filter(c => !c.del).map(c => [c.s, c.e])).map(([s, e]) => [+s.toFixed(3), +e.toFixed(3)])), '```');
    return { lines, count: ch.length };
  };
  // the words in raw a..b of a reel's recording (an ADD span in the export); a reel with no raw footage uses its own words
  api.rawWords = (r, a, b) => spanWords(SRC[r.base || r.id] || synth(r), a, b);
  api.rawUnchecked = (r, a, b) => { const D = SRC[r.base || r.id]; return !!D && unchecked(D, a, b); };
  api.UNCHECKED = UNCHECKED;
  api.state = () => saved;
  api.load = obj => {
    saved = obj || {};
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    if (L && !L.synthetic) { clips = clipsFor(L); selClip = null; buildClips(); rebuild(); }
    if (api.onChange) api.onChange();
  };
  api._debug = () => ({ clips, T0, T1, P0, pps, compact, video: v, anchors, kmap, active, reelToRaw, rawToReel, X, reelAt, buildPlan, plan, view, markers, spanWords: (a, b) => spanWords(L, a, b),
    layerSync: () => ({ on: sync.on, rate: sync.rate, drift: sync.on && ac ? expected() - mainV.currentTime : null, ctx: ac ? ac.state : null, master: master ? master.gain.value : null,
      nodes: LY.map(l => l.node ? l.node.playbackRate.value : null), videoMuted: mainV.muted }) });
  api._playEdit = playEdit;
})();
