# Uploads, prompt logging, file naming, adding a model

## File Upload (Public URLs)

Some APIs need reference images as public URLs. Pick the host based on which API will fetch the URL:

| Job provider | Use this host |
|--------------|---------------|
| **fal.ai** (Seedance, GPT Image 2 edit) | **Fal storage** (below). Fal rejects most third-party file hosts with `file_download_error`. |
| **Kie AI / other** | Kie AI upload (below). |

### Fal storage (for any Fal job)

```js
// 1. Initiate
const initRes = await fetch('https://rest.alpha.fal.ai/storage/upload/initiate', {
  method: 'POST',
  headers: { Authorization: `Key ${FAL_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ content_type: 'image/png', file_name: 'ref.png' }),
});
const { upload_url, file_url } = await initRes.json();

// 2. PUT bytes
await fetch(upload_url, {
  method: 'PUT',
  headers: { 'Content-Type': 'image/png' },
  body: fs.readFileSync(localPath),
});

// 3. Use file_url in image_urls / video_urls
```

### Kie AI upload (for non-Fal jobs)

```bash
curl -s -X POST "https://kieai.redpandaai.co/api/file-stream-upload" \
  -H "Authorization: Bearer {KIE_API_KEY}" \
  -F "file=@/path/to/image.jpg" \
  -F "uploadPath=generations" \
  -F "fileName=my-ref.jpg"
```

**Use `data.downloadUrl`** from the response as the public URL. Do NOT use `fileUrl` - that field is not returned, and passing `undefined` to an image-to-video call silently falls back to text-to-video. Files expire after 3 days.

## Prompt Logging (MANDATORY for every gen)

**Every image and video generation MUST write a sidecar JSON with its prompt, model, refs, and params.** This is what lets you (and your agent) recover exactly what produced any file in `generations/`, weeks later.

Call the shared helper at the end of every gen script:

```js
import { logGen } from './log-gen.mjs'; // adjust the relative path from your script

// after fs.writeFileSync(outputPath, buffer):
logGen({
  outputPath,                    // e.g. 'generations/hero_banner_<ts>.jpg'
  model: 'nano-banana-2-lite',
  prompt,                        // the full text prompt sent to the API
  refs: [refPath1, refPath2],    // every ref image/video path passed to the API
  params: { aspectRatio: '16:9', imageSize: '1K' },
});
```

This writes `hero_banner_<ts>.json` next to the media file with the same basename. Same basename + `.json` is the contract.

Rules:
- ALWAYS call `logGen()` after saving. Never skip it "for a quick one-off" - those are the ones you need later.
- For batches, call `logGen()` once per output file, each with its own prompt variant if they differ.

## File Naming

- Images: `{project}_{description}_{timestamp}.{ext}` - e.g. `launch_hero_1774912000.jpg`
- Videos: `{model}_{description}_{timestamp}.mp4` - e.g. `kling3_product_orbit_1774912000.mp4`

## Adding a New Model

1. **Read the model's API docs** on the aggregator (check Kie AI, fal.ai, WaveSpeed AI - prefer the cheapest working route). Collect: endpoint URL, auth method, request body format, sync vs async (and the polling endpoint if async), output format, supported parameters.
2. **Add the key** to `.env` if it is a new provider.
3. **Create `models/{model-name}.md`** with: a one-line description, a field table (Model ID, Provider, Method, Type, API Key, Docs, Cost), Request Format, Endpoint, Response Handling, Parameters, and Notes (gotchas, rate limits).
4. **Add the model name** to the `description` frontmatter at the top of this file so it triggers correctly.
