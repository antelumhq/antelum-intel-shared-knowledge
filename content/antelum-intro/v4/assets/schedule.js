/* Antelum intro v4: the one schedule. The composition (index.html) builds every text reveal from these
   numbers, and tools/holds.mjs reads the same file to print the hold-time table, so the table cannot drift
   from the picture. UMD: window.SCHEDULE in the browser, module.exports in node.
   Times are film seconds. A text reveal lasts REVEAL seconds (300 ms, 8 px rise).
   A group is one block of text for the hold rule (1.0 s + words / 3). 'static' groups are on screen from the cut. */
(function (root) {
  const REVEAL = 0.3;
  const f = (sel, t, style) => ({ sel, t, style: style || 'fade' });
  const shots = [
    { n: 1, name: 'The hook', start: 0, end: 5, scriptWords: 4, groups: [
      { name: 'headline', words: 4, items: [f('#s1-h', 0.60)] } ] },
    { n: 2, name: 'Apps that do not talk', start: 5, end: 10.5, scriptWords: 12, groups: [
      { name: 'headline', words: 12, items: [f('#s2-h1', 5.00), f('#s2-h2', 5.12)] },
      { name: 'tile labels', words: 8, items: ['acc', 'crm', 'erp', 'doc', 'mail', 'mach'].map((id, i) => f('#s2-' + id, 5.00 + 0.06 * i)) } ] },
    { n: 3, name: 'The promise', start: 10.5, end: 17, scriptWords: 11, groups: [
      { name: 'eyebrow and headline', words: 11, items: [f('#s3-k', 10.60), f('#s3-h1', 10.72, 'mask'), f('#s3-h2', 10.84, 'mask')] } ] },
    { n: 4, name: 'Step 1, connect', start: 17, end: 23, scriptWords: 9, groups: [
      { name: 'eyebrow and headline', words: 9, items: [f('#s4-k', 17.00), f('#s4-h', 17.12)] },
      { name: 'platform label', words: 2, static: true, items: [] } ] },
    { n: 5, name: 'Step 2, bring together', start: 23, end: 29.75, scriptWords: 10, groups: [
      { name: 'eyebrow and headline', words: 10, items: [f('#s5-k', 23.00), f('#s5-h', 23.12)] },
      { name: 'resolved card', words: 4, endAt: 26.00, items: [] } ] },
    { n: 6, name: 'Step 3, put to work', start: 29.75, end: 36.5, scriptWords: 17, groups: [
      { name: 'eyebrow and headline', words: 8, items: [f('#s6-k', 29.75), f('#s6-h', 29.87)] },
      { name: 'output labels', words: 8, endAt: 31.34, items: [] },
      { name: 'Illustrative tag', words: 1, static: true, items: [] } ] },
    { n: 7, name: 'Answers with the source', start: 36.5, end: 43.25, scriptWords: 16, groups: [
      { name: 'statement', words: 15, items: [f('#s7-h1', 36.50, 'mask'), f('#s7-h2', 36.56, 'mask'), f('#s7-h3', 36.62, 'mask')] },
      { name: 'source chip', words: 1, endAt: 37.70, items: [] },
      { name: 'Illustrative tag', words: 1, static: true, items: [] } ] },
    { n: 8, name: 'Workflows on schedule', start: 43.25, end: 49.25, scriptWords: 17, groups: [
      { name: 'eyebrow and headline', words: 7, items: [f('#s8-k', 43.25), f('#s8-h', 43.37)] },
      { name: 'workflow card', words: 11, static: true, items: [] } ] },
    { n: 9, name: 'What you can count on', start: 49.25, end: 55, scriptWords: 11, groups: [
      { name: 'row 1', words: 3, items: [f('#s9-r0', 49.25)] }, { name: 'row 2', words: 3, items: [f('#s9-r1', 49.37)] },
      { name: 'row 3', words: 4, items: [f('#s9-r2', 49.49)] }, { name: 'row 4', words: 4, items: [f('#s9-r3', 49.61)] } ] },
    { n: 10, name: 'Call to action', start: 55, end: 60.5, scriptWords: 12, groups: [
      { name: 'block', words: 12, items: [f('#s10-b', 55.00)] } ] },
    { n: 11, name: 'Logo', start: 60.5, end: 66.5, scriptWords: 4, groups: [
      { name: 'line and address', words: 4, items: [f('#s11-t1', 62.90), f('#s11-t2', 63.02)] } ] }
  ];
  root.SCHEDULE = { REVEAL, shots, duration: 66.5 };
  if (typeof module !== 'undefined') module.exports = root.SCHEDULE;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
