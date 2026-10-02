/* Antelum intro v5: the beat map. Every time in the film comes from here; nothing is hand-timed in seconds.
   Track: "Inspired" by Kevin MacLeod (incompetech.com), CC BY 4.0. 120.00 BPM, 4/4, C major.
   Measured by tools/analyse-beat.mjs: the kick sits on every beat at track time 0.026 + 0.5 k s (phase stable to
   +/-2 ms from 0 s to 272 s), downbeats on k = 0 mod 4, chord changes every 2 bars, phrases of 4 bars (8 s).
   The track's own final hit (its resolution) is the downbeat at 272.026 s; its tail rings out to about 281 s.

   Film beat b is film time b * BEAT seconds. Film beat 0 is a track downbeat, so film bars are track bars.
   Eighths are b + 0.5, sixteenths b + 0.25. Cue times are quantised to the 30 fps frame grid (frame(b) =
   round(b * BEAT * FPS)); a beat is exactly 15 frames, an eighth 7.5 frames, so off-beat eighths land on the
   nearest frame (at most 16.7 ms from the musical grid). Picture and sound use the same frame.

   Music edit per cut: film [from, to) plays track [track + (t - from)]. Splices sit on downbeats and join two
   points a whole number of 8 s phrases apart, so the chord position is the same on both sides.
   UMD: window.BEATS in the browser, module.exports in node. */
(function (root) {
  const BPM = 120, BEAT = 60 / BPM, FPS = 30, TRACK_PHASE = 0.026;
  const frame = b => Math.round(b * BEAT * FPS);
  const t = b => frame(b) / FPS;               // film seconds on the frame grid
  const exact = b => b * BEAT;                 // film seconds on the musical grid
  const bar = (n, beat = 0) => n * 4 + beat;   // bar n (0-based), beat within the bar
  const CUTS = {
    main: {
      label: 'Main cut', beats: 81, duration: 40.5, logoHitBeat: 72,
      music: [
        { from: 0, to: 32, track: 204.026 },   // bars 103 to 118: two quiet bars, then the lift at film 4.0 s (track 208.026)
        { from: 32, to: 40.5, track: 268.026 } // bars 135 to 137: the last two bars and the final hit at film 36.0 s (track 272.026)
      ],
      fadeOut: 1.0
    },
    '15s': {
      label: '15 s cut', beats: 30, duration: 15, logoHitBeat: 24,
      music: [
        { from: 0, to: 8, track: 212.026 },    // bars 107 to 110, full groove from frame 1
        { from: 8, to: 15, track: 268.026 }    // the same ending: final hit at film 12.0 s
      ],
      fadeOut: 0.8
    }
  };
  root.BEATS = { BPM, BEAT, FPS, TRACK_PHASE, frame, t, exact, bar, CUTS };
  if (typeof module !== 'undefined') module.exports = root.BEATS;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
