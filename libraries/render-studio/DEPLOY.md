# Deploy RENDER Studio online (optional)

You do not need this to use RENDER Studio - it runs fine locally with `python server.py`.
This is here so you can see how to host it for a client or teammate, behind a simple login.

This example uses [Railway](https://railway.app), but any host that runs a Python web process works.
The `Procfile` tells the host how to start it, and a one-password login gate switches on
automatically the moment you set `STUDIO_PASSWORD` (you only set it on the host, never locally).

## One-time setup

```bash
npm i -g @railway/cli     # install the Railway CLI (or use their installer)
cd render-studio          # the extracted folder
railway login             # opens your browser, logs into YOUR Railway account
railway init              # create a new project  (or:  railway link  to attach an existing one)
```

## Every deploy

```bash
railway up                          # 1. uploads this folder, builds, creates the service
bash deploy/push-railway-vars.sh    # 2. sets your API keys + login as Railway env vars
railway up                          # 3. redeploy so the keys + login gate take effect
railway domain                      # 4. creates the public https URL
```

The first `railway up` is what creates the service. Variables can only attach once it exists,
so the order matters: up, push vars, up again.

## The login gate

- The gate is OFF until `STUDIO_PASSWORD` is set, so local use never asks for a login.
- Username + password live in `deploy/studio-password.txt`, which you create yourself. It is
  gitignored and never shipped. Make it two lines:

  ```
  STUDIO_USER=client
  STUDIO_PASSWORD=a-strong-password
  ```

- `push-railway-vars.sh` reads that file and sets them on the host. The moment they are set, the
  whole site and every `/api` route asks for the login, over HTTPS (Railway gives this free).
- To rotate the password later: edit `deploy/studio-password.txt`, then re-run
  `bash deploy/push-railway-vars.sh`.

## Environment variables the host needs (the push script sets these)

| Variable | Source | Purpose |
|---|---|---|
| `FAL_KEY` | `env.local` | GPT Image 2 image generation (required) |
| `OPENROUTER_API_KEY` | `env.local` | ideas + product-photo matching (required) |
| `OPENROUTER_IDEAS_MODEL` | `env.local` | vision model for ideas (optional, has a default) |
| `BLOTATO_API_KEY` | `env.local` | Instagram scheduling (optional) |
| `BLOTATO_IG_ACCOUNT_ID` | `env.local` | your Instagram account ID in Blotato (optional) |
| `STUDIO_USER` | `deploy/studio-password.txt` | login name (turns the gate on with the password) |
| `STUDIO_PASSWORD` | `deploy/studio-password.txt` | login password (turns the gate ON) |
| `PORT` | the host sets this automatically | do not set it yourself |

## Known limitation when hosted

The scrape step uses a local headless Chrome to get past anti-bot pages. Most hosts do not have
Chrome installed, so scraping a heavily protected site can fail when hosted. Generating and rendering
still work. If a hosted scrape is important, add a browser to your host's build.

Rendered images saved by `/api/store-image` land on the host's disk, which many hosts wipe on each
redeploy. Treat saved renders as temporary when hosted, or wire up object storage.
