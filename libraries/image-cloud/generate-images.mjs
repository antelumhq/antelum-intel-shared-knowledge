import fs from 'node:fs';
import path from 'node:path';

// OPTIONAL. Generate an image set with GPT Image 2 (via Fal) instead of dropping your own in.
// 1) cp env.example env.local  and add your FAL_KEY  (https://fal.ai/dashboard/keys)
// 2) edit the PROMPTS below
// 3) node generate-images.mjs   then   node build.mjs
// Costs money per image (low quality is cheapest). Your key is only read from env.local.

const env = fs.existsSync('env.local') ? fs.readFileSync('env.local', 'utf8') : '';
const FAL_KEY = (env.match(/FAL_KEY=(.+)/) || [])[1]?.trim();
if (!FAL_KEY) { console.error('No FAL_KEY found. Copy env.example to env.local and add your Fal key.'); process.exit(1); }

const PROMPTS = [
  'A bold minimal abstract gradient poster, vivid colors, geometric shapes',
  'A clean product photo of a simple object on a soft neutral background, studio light',
  'A retro travel poster of a mountain landscape at sunset, flat illustration',
  'A playful 3D render of a friendly mascot character, bright colors',
];

const IMG = path.join(process.cwd(), 'images');
fs.mkdirSync(IMG, { recursive: true });

async function gen(prompt, i) {
  const res = await fetch('https://fal.run/openai/gpt-image-2', {
    method: 'POST',
    headers: { 'Authorization': 'Key ' + FAL_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, image_size: 'square_hd', quality: 'low', num_images: 1, output_format: 'png' }),
  });
  const json = await res.json();
  if (!json.images?.length) { console.error('FAIL ' + (i + 1) + ':', JSON.stringify(json).slice(0, 200)); return; }
  const buf = Buffer.from(await (await fetch(json.images[0].url)).arrayBuffer());
  const name = 'gen-' + String(i + 1).padStart(2, '0') + '.png';
  fs.writeFileSync(path.join(IMG, name), buf);
  console.log('OK   ' + name);
}
for (let i = 0; i < PROMPTS.length; i++) { await gen(PROMPTS[i], i); }
console.log('\nDone. Now run:  node build.mjs');
