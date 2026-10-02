import fs from 'node:fs';
import path from 'node:path';

// Scan the images/ folder and (re)write data.js. Run this whenever you add/remove images.
//   node build.mjs
const IMG = path.join(process.cwd(), 'images');
const exts = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const files = fs.readdirSync(IMG).filter(f => exts.test(f)).sort();
const out = files.map((f, i) => {
  const slug = f.split('__')[0];
  const m = f.match(/post(\d+)_slide(\d+)(?:_([a-z]+))?/i);
  return { src: 'images/' + f, brand: slug.replace(/[-_]+/g, ' '), post: m ? +m[1] : 1, slide: m ? +m[2] : i + 1, role: m && m[3] ? m[3] : '' };
});
fs.writeFileSync('data.js', 'window.IMAGES = ' + JSON.stringify(out) + ';\n');
console.log('Wrote data.js with ' + out.length + ' images.');
