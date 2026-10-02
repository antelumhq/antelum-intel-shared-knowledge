/* Antelum intro v5: every animation, every text reveal and every sound, in beats. One list per cut.
   index.html builds the picture from it, tools/mix.mjs places the sounds from it, tools/beatmap.mjs prints the
   beat-map and hold tables from it. Times are film beats (beats.js); a cue starts at `start` and settles at `land`.
   The sound of a cue sits on the frame of its visual hit: `sfx.at` names which end that is ('start' for an
   entrance, whose first visible frame is the hit; 'land' for a merge, an arrival or a reveal that resolves).
   Every on-screen line is the English site's own wording (antelum-website/content/en.mjs), except
   "Illustrative" and "antelum.com".
   Reading rule (owner): a line stays fully visible at least 0.8 s + 1 s per 4 words after its last word lands. */
(function (root) {
  const B = root.BEATS || (typeof require !== 'undefined' ? require('./beats.js') : null);

  /* ---- text: one source for the composition (which splits words into spans) and for the hold check ---- */
  const TEXT = {
    hook: { h: 'Nobody trusts the numbers.', emph: 'numbers.' },
    connect: { l1: 'Keep your tools.', l2: 'We connect them.', emph: 'connect' },
    numbers: { h: 'One place, the same numbers for everyone.', p1: 'One place,', p2: 'the same numbers for everyone.', emph: 'the same numbers' },
    work: { h: 'Better decisions, less repeat work.', emph: 'less repeat work.' },
    promise: { l1: 'The work is done', l2: 'before the day starts.' },
    proof: { rows: ['The quote holds', 'You own it', 'Results you can check', 'Secure from day one'] },
    cta: { h: 'Free data check', meta: '45 minutes, free, no commitment', btn: 'Plan a first conversation', url: 'antelum.com', emph: 'Free' },
    logo: { t1: 'Before the light', t2: 'antelum.com' },
    tiles: ['Accounting', 'CRM', 'ERP', 'Documents', 'Mail', 'Machines and sensors'],
    outs: ['Clear answers', 'Live reports', 'Early warnings', 'AI assistants']
  };
  const words = s => s.split(' ');
  const wc = s => words(s).length;

  /* ---- cue builders ---- */
  const cue = (scene, id, kind, start, land, o = {}) => Object.assign({ scene, id, sel: '#' + scene + '-' + id, kind, start, land }, o);
  const sfx = (name, at, extra) => Object.assign({ name, at }, extra || {});
  /** A line revealed word by word: word i starts at first + i * step and settles one step later. */
  function wordLine(scene, key, text, first, step, out, lines, end) {
    const w = words(text);
    w.forEach((_, i) => out.push(cue(scene, key + '-w' + i, 'word', first + i * step, first + (i + 1) * step, { sfx: sfx('word', 'start', { pitch: i }) })));
    lines.push({ scene, key, text, unit: 'word', step, start: first, land: first + w.length * step, words: w.length, end });
  }
  /** A line revealed as one piece (mask rise or fade-up). */
  function wholeLine(scene, key, text, start, land, out, lines, end, kind = 'line', s = sfx('rise', 'start')) {
    out.push(cue(scene, key, kind, start, land, { sfx: s }));
    lines.push({ scene, key, text, unit: kind === 'line' ? 'line' : kind, start, land, words: wc(text), end });
  }

  /* ---- scenes: each takes its first beat S and its last beat E, pushes cues and text lines ---- */
  const SCENES = {
    /* Hook: three apps, three revenue figures, one question of trust. Cards on eighths, headline word by word. */
    hook(S, E, c, L) {
      [0, 0.5, 1].forEach((d, i) => c.push(cue('hook', 'card' + i, 'pop', S + d, S + d + 0.5, { sfx: sfx('tick', 'start', { pitch: [0, 2, 4][i] }) })));
      wordLine('hook', 'h', TEXT.hook.h, S + 2, 0.5, c, L, E);
      c.push(cue('hook', 'h-w3', 'emph', S + 4, S + 4.5, { color: 'sky', sfx: sfx('accent', 'start') }));
    },
    /* Step 1: the six apps appear one per sixteenth, the platform arrives, six connectors draw in 2 beats,
       then data travels app to platform once per beat (4 beats); on the downbeat the platform lights up. */
    connect(S, E, c, L, o) {
      c.push(cue('connect', 'cut', 'cut', S, S, { sfx: sfx('whoosh', 'start', { duck: true }) }));
      TEXT.tiles.forEach((_, i) => c.push(cue('connect', 't' + i, 'pop', S + i * 0.25, S + i * 0.25 + 0.5, { sfx: sfx('tick', 'start', { pitch: i }) })));
      wordLine('connect', 'l1', TEXT.connect.l1, S + 1.5, 0.5, c, L, E);
      c.push(cue('connect', 'plat', 'pop', S + 3, S + 3.5, { sfx: sfx('pop', 'start') }));
      wordLine('connect', 'l2', TEXT.connect.l2, S + 3.5, 0.5, c, L, E);
      c.push(cue('connect', 'ci', 'draw', S + 4, S + 6, { sfx: sfx('shimmer', 'start', { beats: 2 }) }));
      [6, 7, 8, 9].forEach((d, k) => c.push(cue('connect', 'seg' + k, 'segment', S + d, S + d + 1, { paths: 'in', sfx: sfx('blip', 'land', { pitch: k }) })));
      c.push(cue('connect', 'plat-hl', 'highlight', S + 8, S + 8.5, { sfx: sfx('accent', 'start') }));
      c.push(cue('connect', 'l2-w1', 'emph', S + 8, S + 8.5, { color: 'action' }));
    },
    /* Step 2, the proof moment: three different figures for the same month become one agreed figure, landing
       on a downbeat with the confirm sound, while "the same numbers" turns action blue. */
    numbers(S, E, c, L, o) {
      c.push(cue('numbers', 'cut', 'cut', S, S, { sfx: sfx('whoosh', 'start', { duck: true }) }));
      const chipStep = o.short ? 0.25 : 0.5;
      [0, 1, 2].forEach(i => c.push(cue('numbers', 'c' + i, 'pop', S + i * chipStep, S + i * chipStep + 0.5, { sfx: sfx('tick', 'start', { pitch: i + 1 }) })));
      let mergeAt;
      if (o.short) {
        wholeLine('numbers', 'p1', TEXT.numbers.p1, S + 0.5, S + 1, c, L, E, 'line', sfx('word', 'start'));
        wholeLine('numbers', 'p2', TEXT.numbers.p2, S + 1.5, S + 2, c, L, E, 'line', sfx('word', 'start', { pitch: 2 }));
        mergeAt = S + 2;
      } else {
        wordLine('numbers', 'h', TEXT.numbers.h, S + 1.5, 0.5, c, L, E);
        mergeAt = S + 6;
      }
      c.push(cue('numbers', 'merge', 'merge', mergeAt, mergeAt + 2, { sfx: sfx('move', 'land') }));
      c.push(cue('numbers', 'card', 'swap', mergeAt + 2, mergeAt + 2.5, { sfx: sfx('confirm', 'start', { duck: true }) }));
      c.push(cue('numbers', 'emph', 'emph', mergeAt + 2, mergeAt + 2.5, { color: 'action' }));
    },
    /* Step 3: four connectors draw from the platform in 2 beats, the outputs step in one per eighth,
       answers travel out on the next two beats. */
    work(S, E, c, L) {
      c.push(cue('work', 'cut', 'cut', S, S, { sfx: sfx('whoosh', 'start', { duck: true }) }));
      c.push(cue('work', 'co', 'draw', S, S + 2, { sfx: sfx('shimmer', 'start', { beats: 2 }) }));
      wordLine('work', 'h', TEXT.work.h, S + 0.5, 0.5, c, L, E);
      TEXT.outs.forEach((t, i) => {
        c.push(cue('work', 'o' + i, 'pop', S + 2 + i * 0.5, S + 2.5 + i * 0.5, { sfx: sfx('tick', 'start', { pitch: i + 2 }) }));
        L.push({ scene: 'work', key: 'o' + i, text: t, unit: 'card', start: S + 2 + i * 0.5, land: S + 2.5 + i * 0.5, words: wc(t), end: E });
      });
      [4, 5].forEach((d, k) => c.push(cue('work', 'seg' + k, 'segment', S + d, S + d + 1, { paths: 'out', sfx: sfx('blip', 'land', { pitch: k + 2 }) })));
      c.push(cue('work', 'emph', 'emph', S + 4, S + 4.5, { color: 'action', sfx: sfx('accent', 'start') }));
    },
    /* The promise, line by line (a statement reads better whole), its second line lit on the downbeat. */
    promise(S, E, c, L) {
      c.push(cue('promise', 'cut', 'cut', S, S, { sfx: sfx('whoosh', 'start', { duck: true }) }));
      wholeLine('promise', 'l1', TEXT.promise.l1, S, S + 1, c, L, E);
      wholeLine('promise', 'l2', TEXT.promise.l2, S + 1, S + 2, c, L, E);
      c.push(cue('promise', 'l2', 'emph', S + 4, S + 4.5, { sel: '#promise-l2', color: 'sky', sfx: sfx('accent', 'start') }));
    },
    /* What you can count on: one row per beat. */
    proof(S, E, c, L) {
      c.push(cue('proof', 'cut', 'cut', S, S, { sfx: sfx('whoosh', 'start', { duck: true }) }));
      TEXT.proof.rows.forEach((t, i) => {
        c.push(cue('proof', 'r' + i, 'row', S + i, S + i + 1, { sfx: sfx('tick', 'start', { pitch: i }) }));
        L.push({ scene: 'proof', key: 'r' + i, text: t, unit: 'row', start: S + i, land: S + i + 1, words: wc(t), end: E });
      });
    },
    /* The call to action from the site: free data check, its terms, the button, the address. */
    cta(S, E, c, L, o) {
      c.push(cue('cta', 'cut', 'cut', S, S, { sfx: sfx('whoosh', 'start', { duck: true }) }));
      if (o.short) {
        wholeLine('cta', 'h', TEXT.cta.h, S, S + 1, c, L, E, 'line', sfx('word', 'start'));
        c.push(cue('cta', 'btn', 'pop', S + 1, S + 2, { sfx: sfx('pop', 'start') }));
        L.push({ scene: 'cta', key: 'btn', text: TEXT.cta.btn, unit: 'button', start: S + 1, land: S + 2, words: wc(TEXT.cta.btn), end: E });
        wholeLine('cta', 'url', TEXT.cta.url, S + 2, S + 3, c, L, E, 'line', sfx('word', 'start', { pitch: 3 }));
        c.push(cue('cta', 'h-w0', 'emph', S + 4, S + 4.5, { color: 'sky', sfx: sfx('accent', 'start') }));
      } else {
        wordLine('cta', 'h', TEXT.cta.h, S + 0.5, 0.5, c, L, E);
        wholeLine('cta', 'meta', TEXT.cta.meta, S + 2, S + 3, c, L, E);
        c.push(cue('cta', 'btn', 'pop', S + 3, S + 4, { sfx: sfx('pop', 'start') }));
        L.push({ scene: 'cta', key: 'btn', text: TEXT.cta.btn, unit: 'button', start: S + 3, land: S + 4, words: wc(TEXT.cta.btn), end: E });
        wholeLine('cta', 'url', TEXT.cta.url, S + 4, S + 5, c, L, E, 'line', sfx('word', 'start', { pitch: 3 }));
        c.push(cue('cta', 'h-w0', 'emph', S + 8, S + 8.5, { color: 'sky', sfx: sfx('accent', 'start') }));
      }
    },
    /* The logo: the arch reveals left to right, the apex's own glow rises from the feet and lands on the
       track's final hit; a rising swoosh carries into it. Then the line and the address. */
    logo(S, E, c, L, o) {
      const H = o.hit;                       // the final hit of the track, a downbeat
      c.push(cue('logo', 'riser', 'cut', H - (o.short ? 2 : 4), H, { sfx: sfx('riser', 'land', { beats: o.short ? 2 : 4 }) }));
      const G = o.short ? H - 1 : H - 2;     // arch until G, glow from G to the hit
      c.push(cue('logo', 'arch', 'arch', S, G));
      c.push(cue('logo', 'glow', 'glow', G, H, { sfx: sfx('hit', 'land', { duck: true }) }));
      wholeLine('logo', 't1', TEXT.logo.t1, H + 0.5, H + 1, c, L, E, 'line', sfx('word', 'start', { pitch: 1 }));
      wholeLine('logo', 't2', TEXT.logo.t2, H + 1.5, H + 2, c, L, E, 'line', sfx('word', 'start', { pitch: 3 }));
    }
  };

  /* ---- the cuts: scenes and their first beats ---- */
  const PLAN = {
    main: [['hook', 0, 'ink'], ['connect', 8, 'paper'], ['numbers', 20, 'paper'], ['work', 32, 'paper'], ['promise', 40, 'ink'], ['proof', 48, 'ink'], ['cta', 56, 'ink'], ['logo', 68, 'ink']],
    '15s': [['hook', 0, 'ink'], ['numbers', 8, 'paper'], ['cta', 16, 'ink'], ['logo', 22, 'ink']]
  };
  /** Build the cue list, shot list and text lines for one cut. */
  function build(cutName) {
    const cut = B.CUTS[cutName], plan = PLAN[cutName], cues = [], lines = [], shots = [];
    plan.forEach(([scene, S, ground], i) => {
      const E = i + 1 < plan.length ? plan[i + 1][1] : cut.beats;
      shots.push({ n: i + 1, scene, start: S, end: E, ground });
      SCENES[scene](S, E, cues, lines, { short: cutName === '15s', hit: cut.logoHitBeat });
    });
    cues.sort((a, b) => a.start - b.start);
    return { cut: cutName, ...cut, shots, cues, lines };
  }
  root.CUES = { TEXT, build, PLAN };
  if (typeof module !== 'undefined') module.exports = root.CUES;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
