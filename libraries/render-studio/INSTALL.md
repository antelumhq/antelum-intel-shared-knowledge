# Install RENDER Studio with an agent

Have a coding agent (Claude Code, Hermes, Cursor, etc.) set this up for you.

1. Download and unzip RENDER Studio.
2. Open the extracted `render-studio` folder in your agent / terminal.
3. Paste the prompt below.

---

## Copy-paste this prompt

```
You are setting up "RENDER Studio", a local app that lives in this folder.

Do this, in order:
1. Read README.md and env.example in this folder so you understand it.
2. Check Python is installed:  python --version  (need 3.9 or newer). If it is
   missing, tell me how to install it for my OS and stop.
3. Copy env.example to a new file called env.local.
4. Ask me for my Fal key and my OpenRouter key. When I give them, write them into
   env.local on the FAL_KEY and OPENROUTER_API_KEY lines. The Blotato / Instagram
   keys are optional - skip them unless I bring them up.
5. Start the app:  python server.py
6. Open http://localhost:5056 in my browser.
7. Tell me in one line that it is running, and list any keys still missing.

Rules:
- My keys are private. Only write them into env.local. Never print them back to me,
  never put them in any other file, never commit them.
- Do not change index.html or server.py during setup. Just configure and run.
- If something fails, show me the exact error and what you tried.
```

---

## Or do it by hand (also 2 minutes)

```bash
cd render-studio
cp env.example env.local        # then paste your FAL_KEY and OPENROUTER_API_KEY into env.local
python server.py                # starts the server
# open http://localhost:5056
```

The server uses only the Python standard library, so there is nothing to `pip install`.
