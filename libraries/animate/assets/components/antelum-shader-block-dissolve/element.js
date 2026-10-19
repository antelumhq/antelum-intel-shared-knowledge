/* Antelum block dissolve: the Shaders BlockDissolve transition between two shots, in the Antelum brand kit. N-0056.
   Frame-locked and a pure function of time: renderAt(t) draws exactly the frame for host-timeline second t. No clock, no random values
   (the dissolve seed is a config value), no network beyond the two local images.
   Needs the shared engine antelum-shader-transitions/engine.iife.js (WebGPU). The element loads it itself from the folder next to this one
   when window.AntelumShaderEngine is missing; set config.enginePath to load it from elsewhere.
   Without WebGPU the element draws nothing and player.failed says why; the poster and preview.mp4 are the fallback.
   Contract: create({container,width,height,config}) -> { ready, renderAt(t), setConfig, resize, dispose, failed }.
   config: from, to (a local image url, or { token: 'ink' } for a brand colour; default the two Antelum key visuals in antelum-shader-transitions/shots),
   at (s, default 0), dur (s, default 0.4, the scene role), ease (a brand ease name, default 'scene'), settleMs (texture warm-up, default 400),
   and blockSize (fraction of the frame), softness (0 to 1).
   Colours come only from the brand tokens: the shots are Antelum key visuals; { token } names a colour of tokens/antelum.tokens.json. */
(function () {
  var here = (document.currentScript && document.currentScript.src) || '';
  var folder = here ? here.replace(/[^\/]*$/, '') : '';
  var familyDir = folder ? folder.replace(/[^\/]+\/$/, '') + 'antelum-shader-transitions/' : '';
  function resolve(u) {
    if (u && typeof u === 'object') return u;
    if (typeof u !== 'string') return u;
    return /^(https?:|data:|blob:|file:|\/)/.test(u) || !/^shots\//.test(u) ? u : familyDir + u;
  }
  var engineLoading = null;
  function loadEngine(path) {
    if (window.AntelumShaderEngine) return Promise.resolve(window.AntelumShaderEngine);
    if (!engineLoading) engineLoading = new Promise(function (ok, bad) {
      var s = document.createElement('script');
      s.src = path || (familyDir + 'engine.iife.js');
      s.onload = function () { window.AntelumShaderEngine ? ok(window.AntelumShaderEngine) : bad(new Error('engine did not define AntelumShaderEngine')); };
      s.onerror = function () { bad(new Error('engine script not found: ' + s.src)); };
      document.head.appendChild(s);
    });
    return engineLoading;
  }
  window.AntelumBlockDissolve = {
    defaults: Object.assign({ kind: 'BlockDissolve', from: 'shots/horizon.jpg', to: 'shots/hub.jpg', at: 0, dur: 0.4, ease: 'scene', settleMs: 400 }, {"blockSize":0.08,"softness":0.15}),
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      cfg.from = resolve(cfg.from); cfg.to = resolve(cfg.to);
      var inner = null, failed = null, wrap = document.createElement('div');
      wrap.setAttribute('data-antelum', 'shader-block-dissolve');
      wrap.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
      opts.container.appendChild(wrap);
      var ready = loadEngine(cfg.enginePath).then(function (E) {
        inner = E.create({ container: wrap, width: opts.width || 1920, height: opts.height || 1080, config: cfg });
        return inner.ready;
      }).then(function () { failed = inner && inner.failed; }).catch(function (e) { failed = String(e && e.message || e); });
      return {
        ready: ready,
        get failed() { return failed || (inner && inner.failed) || null; },
        renderAt: function (t) { return ready.then(function () { return inner && !failed ? inner.renderAt(t) : undefined; }); },
        setConfig: function (p) { Object.assign(cfg, p || {}); if (inner) inner.setConfig(p); },
        resize: function () {},
        dispose: function () { ready.then(function () { if (inner) inner.dispose(); wrap.remove(); }); }
      };
    }
  };
})();
