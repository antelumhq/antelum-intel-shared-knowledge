# RENDER Studio

Turn any brand's website into a finished, on-brand Instagram carousel.

You paste a brand URL. RENDER Studio scrapes the brand's colours, fonts, voice, and real product
photos, writes carousel ideas that match that brand, renders each slide as a real image using the
brand's actual product shots, saves them to disk, and (optionally) schedules the finished post
straight to Instagram.

It is one HTML file for the interface plus one small Python file for the backend. No framework, no
build step, no database. Any coding agent (Claude Code, Hermes, Cursor) can open it and edit it.

Made by [RoboNuggets](https://robonuggets.com). Free to use and adapt under CC BY 4.0 - see `LICENSE`.

---

## What you need

| Tool | What it does | Required? | Get a key |
|---|---|---|---|
| **Python 3.9+** | runs the local server | yes | python.org |
| **Fal** | renders the slide images (GPT Image 2) | yes | https://fal.ai/dashboard/keys |
| **OpenRouter** | writes the ideas, reads your product photos | yes | https://openrouter.ai/keys |
| **Blotato** | schedules the post to Instagram | optional | https://blotato.com |

Rough cost: about 5 cents per rendered slide on Fal, plus a few cents of OpenRouter per batch of
ideas. A typical 4-slide carousel is roughly 20 to 30 cents. You only pay for what you render.

---

## Quick start (local, 2 minutes)

```bash
# 1. open the extracted folder
cd render-studio

# 2. add your keys
cp env.example env.local
#    then open env.local and paste in your FAL_KEY and OPENROUTER_API_KEY

# 3. run it
python server.py

# 4. open the app
#    http://localhost:5056
```

That is it. No `pip install` - the server uses only the Python standard library.

If you would rather an agent set this up for you, see `INSTALL.md` for a copy-paste prompt.

---

## How to use it

1. **Paste a brand URL** (for example a Shopify store) and click scrape. The left panel fills with
   the brand's palette, fonts, voice, and product photos.
2. **Set a creative direction** (a sentence on the angle you want), then **Generate ideas**. You get
   a batch of carousel ideas, each written to fit the brand. You can edit any idea.
3. **Pick how many slides** and click **Render carousel**. Each slide is generated as a real image,
   built around the brand's real product photo and palette. Renders run in parallel.
4. **Review** in the full-screen viewer. Slides are saved to the `renders/` folder on your disk.
5. **(Optional) Schedule** the post to Instagram via Blotato, now or at a set time.

The app remembers your work in the browser, so a reload does not lose your rows. There is a reset
button in the top bar to clear everything and start fresh, plus a light / dark toggle.

---

## Optional: Instagram scheduling

Scheduling is off until you set it up. To turn it on, add two values to `env.local`:

```
BLOTATO_API_KEY=your-blotato-key
BLOTATO_IG_ACCOUNT_ID=your-instagram-account-id-in-blotato
```

Find your account ID in your Blotato dashboard. Without these, everything else still works - you
just download the slides and post them yourself.

---

## Optional: host it online

You can run this locally forever. If you want to put it online for a client or teammate, behind a
simple username + password login, see `DEPLOY.md`. It walks through a Railway deploy as an example.

---

## How it is built (for the curious or for forking)

```
render-studio/
  index.html      the whole interface: one file, vanilla HTML + CSS + JS
  server.py       the backend: Python standard library only, serves the page + a few /api routes
  data/brand.js   a sample brand so the app shows something before you scrape
  env.example     the keys to copy into env.local
  requirements.txt  (empty of packages - it just signals "this is a Python app" to hosts)
  Procfile        start command for hosting
  deploy/         the optional online-hosting helper
  DEPLOY.md       how to host it
  INSTALL.md      a copy-paste prompt to have an agent set it up
  LICENSE         CC BY 4.0
```

The backend routes, all under `/api`:

- `/api/scrape` - reads a brand URL, returns palette, fonts, voice, imagery, product photos
- `/api/ideas` - asks an OpenRouter vision model to write brand-fit carousel ideas (it actually
  looks at the product photos to pick which product each slide should feature)
- `/api/generate` - renders a slide with GPT Image 2 via Fal, using the real product photo as a
  reference so the product looks right
- `/api/store-image` - saves a rendered slide to the `renders/` folder
- `/api/schedule` - posts the finished carousel to Instagram via Blotato (optional)

Keys are read server-side only and are never sent to the browser, logged, or returned in a response.

### Editing it with an agent

Because the interface is a single self-contained `index.html`, you can tell your agent things like
"change the title", "add a new slide layout", or "make the dark mode warmer" and it can edit one
file. The backend is small and route-based, so adding a feature usually means one new `/api` handler
plus a `fetch` in the page.

---

## A note on keys and safety

- Your keys live only in `env.local`, which is gitignored and is not part of this download.
- The app never prints your keys or sends them to the browser.
- If you host this, set a `STUDIO_PASSWORD` so the site is not open to the public (see `DEPLOY.md`).
- You pay your own API costs. Rendering is the main cost - it only happens when you click render.

---

## License

Creative Commons Attribution 4.0 International (CC BY 4.0). Use it, change it, ship it, even
commercially - just credit RoboNuggets with a link back. Full terms in `LICENSE`.
