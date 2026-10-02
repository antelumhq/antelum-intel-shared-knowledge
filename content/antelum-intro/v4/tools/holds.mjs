// Antelum intro v4: hold-time table, read from assets/schedule.js (the same numbers that drive the picture).
// Rule (brief section 3): every text block stays fully visible and still for at least 1.0 s + words / 3 after its entrance has finished.
// Usage: node tools/holds.mjs [--md]
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../assets/schedule.js');
const r2 = x => Math.round(x * 100) / 100, need = w => r2(1 + w / 3);
const rows = [];
let bad = 0;
for (const sh of S.shots) {
  // shot-level row: the script's own word count against the worst-case block (the last text to finish entering)
  const blocks = sh.groups.map(g => {
    const enter = g.static ? sh.start : g.endAt ?? Math.max(...g.items.map(i => i.t + S.REVEAL));
    return { name: g.name, words: g.words, enter: r2(enter), hold: r2(sh.end - enter), need: need(g.words), ok: sh.end - enter >= need(g.words) - 1e-9 };
  });
  const lastEnter = Math.max(...blocks.map(b => b.enter));
  const recount = blocks.reduce((a, b) => a + b.words, 0);
  rows.push({ shot: sh.n, name: sh.name, scriptWords: sh.scriptWords, scriptNeed: need(sh.scriptWords), worstHold: r2(sh.end - lastEnter), blocks, recount });
  blocks.forEach(b => { if (!b.ok) bad++; });
}
if (process.argv.includes('--md')) {
  console.log('| Shot | Words (script) | Required hold | Actual hold, text blocks | Per-block check |\n|---|---|---|---|---|');
  rows.forEach(r => console.log(`| ${r.shot} ${r.name} | ${r.scriptWords} | ${r.scriptNeed.toFixed(2)} s | ${r.blocks.filter(b => !b.static).map(b => b.hold.toFixed(2)).join(' / ') || r.worstHold.toFixed(2)} s | ${r.blocks.map(b => `${b.name} ${b.words}w need ${b.need.toFixed(2)} hold ${b.hold.toFixed(2)} ${b.ok ? 'ok' : 'SHORT'}`).join('; ')} |`));
} else {
  console.log('shot  words(script)  need   worst-hold   blocks (words, need, hold)');
  rows.forEach(r => console.log(String(r.shot).padStart(3), String(r.scriptWords).padStart(8), r.scriptNeed.toFixed(2).padStart(10), r.worstHold.toFixed(2).padStart(10), '   ', r.blocks.map(b => `${b.name}[${b.words}w ${b.need.toFixed(2)} ${b.hold.toFixed(2)}${b.ok ? '' : ' SHORT'}]`).join(' ')));
}
console.log(bad ? `\n${bad} block(s) short of the rule` : '\nEvery text block meets 1.0 s + words / 3.');
