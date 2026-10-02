#!/usr/bin/env python3
"""
RENDER Studio - local server
The small local helper that makes the app real:
  - serves the static app
  - GET  /api/brand        -> the last saved brand (persisted on disk)
  - POST /api/scrape {url} -> deterministic scrape (fonts, palette, voice, images), saved to disk
  - POST /api/save  {brand}-> persist the current brand to disk (survives reloads + browsers)
  - POST /api/generate     -> GPT Image 2 via Fal (keys stay server-side)

Scraping is plain parsing - no AI, no tokens, instant. Claude Code is for the
creative steps (ideas, captions, prompts) and can fix any field by editing brand-state.json.

Run:   python server.py        (then open http://localhost:5056)
Keys:  read from (1) env var, (2) ./env.local, (3) ./.env, (4) ~/.config/render-studio/.env
Persist: writes data/brand-state.json next to this file.
"""
import os, re, json, base64, hmac, urllib.request, urllib.error, mimetypes, subprocess
from html import unescape
from collections import Counter
from urllib.parse import urlparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
STATE_FILE = os.path.join(ROOT, "data", "brand-state.json")
FAL_ENDPOINT = "https://fal.run/openai/gpt-image-2"
FAL_EDIT_ENDPOINT = "https://fal.run/openai/gpt-image-2/edit"  # image-to-image w/ reference photos
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

def load_key(name):
    if os.environ.get(name):
        return os.environ[name].strip()
    for path in [os.path.join(ROOT, ".env"), os.path.join(ROOT, "env.local"),
                 os.path.expanduser("~/.config/render-studio/.env")]:
        try:
            with open(path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line.startswith(name + "="):
                        return line.split("=", 1)[1].strip().strip('"').strip("'")
        except OSError:
            continue
    return None

FAL_KEY = load_key("FAL_KEY")
BLOTATO_KEY = load_key("BLOTATO_API_KEY")
BLOTATO_IG = load_key("BLOTATO_IG_ACCOUNT_ID") or ""
BLOTATO_BASE = "https://backend.blotato.com"

# ---- Access gate: one shared login for the whole app + API (for client deploys) ----
# OFF until STUDIO_PASSWORD is set, so local dev needs no login. Set it on the host
# (Railway env var) and the whole site + every /api route requires it automatically.
STUDIO_USER = load_key("STUDIO_USER") or "client"
STUDIO_PASS = load_key("STUDIO_PASSWORD")

def blotato_req(path, payload, timeout=120):
    """POST to Blotato. Key stays here, never returned/logged."""
    data = json.dumps(payload).encode("utf-8")
    r = urllib.request.Request(BLOTATO_BASE + path, data=data,
        headers={"blotato-api-key": BLOTATO_KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=timeout) as resp:
        return resp.status, json.loads(resp.read() or b"{}")

# ---- OpenRouter (the "thinking": ideas + captions + photo matching) --------
OPENROUTER_KEY = load_key("OPENROUTER_API_KEY")
OPENROUTER_MODEL = load_key("OPENROUTER_MODEL") or "z-ai/glm-5.2"
# ideas/matching needs VISION (to see product + imagery photos) - GLM is text-only
IDEAS_MODEL = load_key("OPENROUTER_IDEAS_MODEL") or "anthropic/claude-sonnet-4.6"
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

def _img_url(it):
    """A brand image can be a bare URL string or a {url:...} object (scraped or uploaded data URI)."""
    if isinstance(it, str):
        return it
    if isinstance(it, dict):
        return it.get("url") or it.get("src") or ""
    return ""

def _vision_url(u):
    """Vision/render models need a RASTER image URL (https or data:). Upgrade http, drop SVG + the rest."""
    if not u:
        return ""
    base = u.split("?", 1)[0].split("#", 1)[0].lower()
    if base.endswith(".svg") or u.startswith("data:image/svg"):
        return ""   # SVG is not a raster image - GPT Image 2 / the vision model reject it (HTTP 415)
    if u.startswith("https://") or u.startswith("data:"):
        return u
    if u.startswith("http://"):
        return "https://" + u[len("http://"):]
    if u.startswith("//"):
        return "https:" + u
    return ""

def openrouter_chat(messages, max_tokens=2200, temperature=0.85, timeout=180, model=None, provider=None):
    """Call OpenRouter chat completions. Key stays server-side, never returned."""
    body = {"model": model or OPENROUTER_MODEL, "messages": messages,
            "max_tokens": max_tokens, "temperature": temperature}
    if provider:
        body["provider"] = provider
    payload = json.dumps(body).encode("utf-8")
    r = urllib.request.Request(OPENROUTER_URL, data=payload, headers={
        "Authorization": "Bearer %s" % OPENROUTER_KEY, "Content-Type": "application/json",
        "HTTP-Referer": "https://render-studio.app", "X-Title": "RENDER Studio"})
    with urllib.request.urlopen(r, timeout=timeout) as resp:
        out = json.loads(resp.read())
    return out["choices"][0]["message"]["content"]

def ideas_prompt(brand, direction, n, nprod=0):
    name = brand.get("name", "the brand")
    colors = ", ".join((brand.get("colors") or [])[:5])
    voice = brand.get("voice", "")
    vt = ", ".join(brand.get("voiceTags") or [])
    if direction.strip():
        dline = 'Creative direction for this whole batch: "%s". EVERY idea must clearly fit this direction.' % direction.strip()
    else:
        dline = "No specific direction was given - propose a varied, on-brand mix."
    if nprod:
        photo_note = (
            "\nIMPORTANT - you are shown real PRODUCT photo(s) below, each labelled PRODUCT[k] where k is its index number, "
            "plus some IMAGERY mood photo(s). Look at them. For EACH slide, set \"productRef\" to the index number k of the single "
            "product photo that best fits that slide - match the product/colour to the slide (e.g. a slide about the purple product "
            "picks the purple product photo). Use null only when no product photo fits (e.g. a pure text hook). "
            "Let the IMAGERY photos guide the overall vibe of every idea.\n"
        )
        ref_field = '    "productRef": <the index number k of the best-matching PRODUCT photo for this slide, or null>\n'
    else:
        photo_note = ""
        ref_field = '    "productRef": null\n'
    return (
        "Brand: %s\nPalette: %s\nVoice: %s\nVoice tags: %s\n%s\n%s\n"
        "Write %d distinct Instagram carousel post ideas for this brand. Each idea is a multi-slide carousel. "
        "Vary the slide counts across the ideas from 1 to 4 (some single-image, some 2, 3, or 4 slides).\n\n"
        "Return ONLY a JSON array of %d objects, no markdown, no preamble. Each object:\n"
        "{\n"
        '  "tone": "3-5 word label",\n'
        '  "title": "short internal title",\n'
        '  "idea": "ONE short sentence (max 30 words) describing the carousel concept, specific to %s and the direction - keep it tight, not a paragraph. NEVER mention the number of slides or images.",\n'
        '  "caption": "a real Instagram caption in the brand voice: a scroll-stopping hook line, then a short value line, then a clear CTA line, each separated by a blank line. End with exactly 2 relevant hashtags.",\n'
        '  "slides": [ {\n'
        '    "role": "HOOK|LINEUP|PROOF|WHY|SHOP", "headline": "ALL-CAPS headline, max 6 words", "badge": "short sticker text",\n'
        "%s"
        "  } ]\n"
        "}\n"
        "Slides must flow hook -> product/lineup -> proof or why -> shop. Use the brand's real voice and palette. Never use em dashes anywhere - use ' - ' or a comma instead. Do NOT state how many slides or images the carousel has anywhere (caption, idea, or headlines) - the user changes that freely. JSON only."
    ) % (name, colors, voice, vt, dline, photo_note, n, n, name, ref_field)

def parse_ideas(raw):
    txt = raw.strip()
    txt = re.sub(r"^```(?:json)?\s*", "", txt)
    txt = re.sub(r"\s*```$", "", txt).strip()
    try:
        data = json.loads(txt)
    except Exception:
        m = re.search(r"\[.*\]", txt, re.S)
        if not m:
            return None
        try:
            data = json.loads(m.group(0))
        except Exception:
            return None
    return data if isinstance(data, list) else data.get("ideas")

# ----------------------------------------------------------------------------
# DETERMINISTIC BRAND SCRAPER  (no AI - plain parsing)
# ----------------------------------------------------------------------------
def _fetch(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "ignore")

def _chrome_exe():
    for p in (r"C:/Program Files/Google/Chrome/Application/chrome.exe",
              r"C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"):
        if os.path.isfile(p):
            return p
    return None

def _fetch_browser(url, timeout=60):
    """Render the page in headless Chrome - gets past Cloudflare / JS-walled sites."""
    exe = _chrome_exe()
    if not exe:
        raise RuntimeError("no chrome for browser-fetch fallback")
    out = subprocess.run([exe, "--headless=new", "--disable-gpu", "--virtual-time-budget=6000",
                          "--dump-dom", url], capture_output=True, timeout=timeout)
    html = out.stdout.decode("utf-8", "ignore")
    if len(html) < 500:
        raise RuntimeError("browser-fetch returned empty")
    return html

def _fetch_any(url, timeout=30):
    """Plain fetch first; on a bot wall (403/503/429) or JS-only page, fall back to a real browser."""
    try:
        return _fetch(url, timeout)
    except Exception:
        return _fetch_browser(url)

def _html_products(html, name):
    """Pull product/lifestyle images straight from rendered HTML when there is no Shopify feed."""
    out, seen = [], set()
    for u in re.findall(r'https?://[^"\'\s)]+?\.(?:png|jpg|jpeg|webp)', html):
        u = u.split("?")[0]
        low = u.lower()
        if u in seen or any(k in low for k in ("icon", "logo", "sprite", "favicon", "placeholder", "badge", "flag", "payment")):
            continue
        seen.add(u)
        out.append({"name": name, "url": u})
        if len(out) >= 8:
            break
    return out

def _pretty_font(s):
    s = s.strip().strip('"\'').split(",")[0].strip()
    s = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", s)          # camelCase -> camel Case
    s = re.sub(r"(?<=[A-Z])(?=[A-Z][a-z])", " ", s)      # ITCAvant -> ITC Avant
    return s.strip()

def _meta(html, *keys):
    for k in keys:
        m = re.search(r'(?:property|name)=["\']%s["\'][^>]*content=["\']([^"\']+)' % re.escape(k), html, re.I)
        if not m:
            m = re.search(r'content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']%s["\']' % re.escape(k), html, re.I)
        if m:
            return unescape(m.group(1).strip())  # HTML entities decoded at the source
    return ""

ADJ = ["bold","playful","fun","minimal","clean","modern","luxury","premium","elegant","warm",
       "friendly","cheeky","irreverent","calm","energetic","retro","vintage","sophisticated",
       "quirky","punchy","bright","soft","natural","organic","youthful","wholesome","fresh","real"]

JUNK_HEX = {"#007bff", "#0d6efd", "#0a58ca", "#6610f2", "#0dcaf0"}  # common framework/link defaults
def _colors(html):
    hexes = re.findall(r"#([0-9a-fA-F]{6})\b", html)
    def vivid(h):
        r, g, b = int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16)
        if max(r, g, b) - min(r, g, b) < 22:  # greyscale
            return False
        if ("#" + h.lower()) in JUNK_HEX:      # framework defaults, not brand
            return False
        if all(c in (0, 255) for c in (r, g, b)):  # pure CSS channel colors are usually artifacts
            return False
        return True
    cnt = Counter("#" + h.lower() for h in hexes if vivid(h))
    cols = [c for c, _ in cnt.most_common(6)]
    tc = _meta(html, "theme-color")
    if re.match(r"^#[0-9a-fA-F]{6}$", tc or "") and tc.lower() not in cols:
        cols.insert(0, tc.lower())
    # always carry a dark anchor for text
    if not any(int(c[1:3],16)+int(c[3:5],16)+int(c[5:7],16) < 180 for c in cols):
        cols.append("#161214")
    return cols[:6] or ["#1c1a16", "#6f6a5c", "#d9d3c6", "#f2efe8", "#ff6b1a"]

def _fonts(html):
    cands = []
    m = re.search(r'fontFamily"\s*:\s*\{[^}]*?\[\s*"([^"]+)"', html)
    if m: cands.append(m.group(1))
    m = re.search(r'font_family"\s*:\s*"([^"]+)"', html)
    if m: cands.append(m.group(1))
    cands += re.findall(r"@font-face[^}]*?font-family:\s*[\"']?([^;\"'}]+)", html, re.I)
    cands += re.findall(r"font-family:\s*([^;\"}\n]+)", html, re.I)
    generic = ("sans-serif","serif","monospace","inherit","var(","arial","helvetica","system","apple")
    for c in cands:
        name = c.strip().strip("\"'").split(",")[0].strip()
        if name and not any(g in name.lower() for g in generic) and len(name) > 1:
            return _pretty_font(name)
    return "Inter"

def _images(html, origin):
    imagery = []
    og = _meta(html, "og:image")
    if og: imagery.append(urllib.parse.urljoin(origin, og))
    # condensation / hero-ish single shots on the page
    for u in re.findall(r'https?://[^"\'\s)]+?\.(?:png|jpg|jpeg|webp)', html):
        if any(k in u.lower() for k in ("hero", "condensation", "lifestyle", "banner")) and u not in imagery:
            imagery.append(u)
    return imagery[:4]

def _shopify_products(origin):
    try:
        data = json.loads(_fetch(origin.rstrip("/") + "/products.json?limit=12", timeout=25))
    except Exception:
        return []
    out = []
    for p in data.get("products", [])[:8]:
        imgs = p.get("images") or []
        if imgs and imgs[0].get("src"):
            out.append({"name": (p.get("title") or "").strip()[:40], "url": imgs[0]["src"]})
    return out

def scrape_brand(url):
    url = url.strip()
    if not re.match(r"^https?://", url):
        url = "https://" + url
    html = _fetch_any(url)
    p = urlparse(url)
    origin = "%s://%s" % (p.scheme, p.netloc)
    name = _meta(html, "og:site_name").strip()  # _meta already decodes entities
    if not name:
        t = re.search(r"<title[^>]*>(.*?)</title>", html, re.I | re.S)
        name = unescape(re.split(r"[|\-–]", (t.group(1) if t else ""))[0].strip())  # raw <title>, decode here
    if not name:
        name = p.netloc.replace("www.", "").split(".")[0].title()
    if name and name.islower():
        name = name.title()
    desc = _meta(html, "og:description", "description")
    if len(desc.strip()) < 25:
        kw = _meta(html, "keywords")
        desc = (desc + " " + kw).strip() if kw else desc
    headlines = [unescape(re.sub(r"<[^>]+>", "", h)).strip() for h in re.findall(r"<h1[^>]*>(.*?)</h1>", html, re.I | re.S)]
    headlines = [h for h in headlines if 2 < len(h) < 60][:4]
    tags = [a for a in ADJ if re.search(r"\b" + a + r"\b", (desc + " " + html[:4000]).lower())][:5]
    products = _shopify_products(origin)
    if not products:  # non-Shopify or bot-walled feed: pull product images from the rendered HTML
        products = _html_products(html, name)
    font = _fonts(html)
    imagery = _images(html, origin)
    # if the site's hero imagery is JS-hidden, fall back to product shots so it isn't empty
    if len(imagery) < 3 and products:
        for pr in products:
            if pr["url"] not in imagery:
                imagery.append(pr["url"])
            if len(imagery) >= 4:
                break
    return {
        "name": name[:40], "url": p.netloc.replace("www.", ""), "scrapedReal": True,
        "fonts": {"display": font, "body": font, "note": "pulled from the site - edit in Claude Code if off"},
        "colors": _colors(html),
        "voice": (desc[:180] if len(desc.strip()) >= 12 else ""),
        "voiceTags": tags,
        "taglines": headlines,
        "imagery": imagery[:4],
        "productImages": products,
    }

# ----------------------------------------------------------------------------
def _read_state():
    try:
        with open(STATE_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None

def _write_state(brand):
    os.makedirs(os.path.dirname(STATE_FILE), exist_ok=True)
    with open(STATE_FILE, "w", encoding="utf-8") as f:
        json.dump(brand, f, indent=2)

class Handler(BaseHTTPRequestHandler):
    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _file(self, path):
        rel = path.split("?", 1)[0].lstrip("/") or "index.html"
        full = os.path.normpath(os.path.join(ROOT, rel))
        if not full.startswith(ROOT) or not os.path.isfile(full):
            return self._json(404, {"error": "not found"})
        ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        with open(full, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _body(self):
        length = int(self.headers.get("Content-Length", 0))
        return json.loads(self.rfile.read(length) or b"{}")

    def _authed(self):
        """One shared login gates the whole app + API. Returns True when allowed; on a miss it
        sends a 401 (browser then shows its native login box) and returns False. Constant-time
        compare so a wrong password can't be guessed by timing. Gate is OFF until STUDIO_PASS set."""
        if not STUDIO_PASS:
            return True
        hdr = self.headers.get("Authorization", "")
        if hdr.startswith("Basic "):
            try:
                user, _, pw = base64.b64decode(hdr[6:]).decode("utf-8", "ignore").partition(":")
                if hmac.compare_digest(user, STUDIO_USER) and hmac.compare_digest(pw, STUDIO_PASS):
                    return True
            except Exception:
                pass
        self.send_response(401)
        self.send_header("WWW-Authenticate", 'Basic realm="RENDER Studio"')
        self.send_header("Content-Length", "0")
        self.end_headers()
        return False

    def do_GET(self):
        if not self._authed():
            return
        if self.path.startswith("/api/health"):
            return self._json(200, {"ok": True, "falKey": bool(FAL_KEY), "engine": "GPT Image 2 (Fal)"})
        if self.path.startswith("/api/brand"):
            s = _read_state()
            return self._json(200, {"brand": s}) if s else self._json(404, {"brand": None})
        return self._file(self.path)

    def do_POST(self):
        if not self._authed():
            return
        try:
            if self.path.startswith("/api/scrape"):
                url = (self._body().get("url") or "").strip()
                if not url:
                    return self._json(400, {"error": "no url"})
                try:
                    brand = scrape_brand(url)
                except Exception as e:
                    return self._json(502, {"error": "scrape failed: %s" % e})
                _write_state(brand)
                return self._json(200, {"brand": brand})

            if self.path.startswith("/api/store-image"):
                return self._store_image(self._body())

            if self.path.startswith("/api/save"):
                brand = self._body().get("brand") or self._body()
                _write_state(brand)
                return self._json(200, {"ok": True})

            if self.path.startswith("/api/generate"):
                return self._generate(self._body())

            if self.path.startswith("/api/schedule"):
                return self._schedule(self._body())

            if self.path.startswith("/api/ideas"):
                return self._ideas(self._body())

            return self._json(404, {"error": "unknown route"})
        except Exception as e:
            return self._json(500, {"error": str(e)})

    def _generate(self, req):
        prompt = (req.get("prompt") or "").strip()
        n = max(1, min(5, int(req.get("n", 1))))
        # reference photos (product + mood) - Fal must be able to fetch them, so https only (upgrade http)
        refs = [v for v in (_vision_url(u) for u in (req.get("imageUrls") or [])) if v.startswith("https://")][:3]
        if not prompt:
            return self._json(400, {"error": "empty prompt"})
        if not FAL_KEY:
            return self._json(400, {"error": "No FAL_KEY found. Add it to .env"})
        # with reference photos -> image-to-image (edit) so the REAL product appears; else text-to-image
        endpoint = FAL_EDIT_ENDPOINT if refs else FAL_ENDPOINT
        def fire(image_size):
            body = {"prompt": prompt, "image_size": image_size, "quality": "high",
                    "num_images": n, "output_format": "png"}
            if refs:
                body["image_urls"] = refs
            r = urllib.request.Request(endpoint, data=json.dumps(body).encode("utf-8"),
                headers={"Authorization": "Key %s" % FAL_KEY, "Content-Type": "application/json"})
            with urllib.request.urlopen(r, timeout=240) as resp:
                out = json.loads(resp.read())
            return [img.get("url") for img in out.get("images", []) if img.get("url")]
        # edit endpoint wants multiple-of-16 dims; both accept the portrait_4_3 preset on retry
        first_size = {"width": 1088, "height": 1360} if refs else {"width": 1080, "height": 1350}
        try:
            return self._json(200, {"images": fire(first_size), "mode": "edit" if refs else "text"})
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "ignore")[:400]
            print("[generate] Fal %s (%s, %d refs): %s" % (e.code, "edit" if refs else "text", len(refs), detail), flush=True)
            if e.code == 422 and "image_size" in detail:
                try:
                    return self._json(200, {"images": fire("portrait_4_3"), "mode": "edit" if refs else "text"})
                except Exception as e2:
                    print("[generate] portrait_4_3 retry failed: %s" % e2, flush=True)
                    return self._json(502, {"error": "Fal retry failed: %s" % e2})
            return self._json(e.code, {"error": "Fal error: %s" % detail})
        except Exception as e:
            print("[generate] error: %s" % e, flush=True)
            return self._json(502, {"error": "generate error: %s" % e})

    def _schedule(self, req):
        if not BLOTATO_KEY:
            return self._json(400, {"error": "scheduling not configured: set BLOTATO_API_KEY in env.local"})
        if not BLOTATO_IG:
            return self._json(400, {"error": "scheduling not configured: set BLOTATO_IG_ACCOUNT_ID (your Instagram account ID in Blotato) in env.local"})
        caption = (req.get("caption") or "").strip()
        urls = req.get("imageUrls") or []
        sched = req.get("scheduledTime")
        if not urls:
            return self._json(400, {"error": "no imageUrls"})
        # 1) upload each image to Blotato so the scheduled post keeps stable URLs
        media = []
        for u in urls:
            try:
                st, body = blotato_req("/v2/media", {"url": u})
                if body.get("url"):
                    media.append(body["url"])
            except urllib.error.HTTPError as e:
                return self._json(502, {"error": "media upload failed: %s" % e.read().decode("utf-8", "ignore")[:300]})
            except Exception as e:
                return self._json(502, {"error": "media upload error: %s" % e})
        if not media:
            return self._json(502, {"error": "no media uploaded"})
        # 2) create the scheduled Instagram carousel post (to your configured account)
        post = {"accountId": BLOTATO_IG,
                "content": {"text": caption, "mediaUrls": media, "platform": "instagram"},
                "target": {"targetType": "instagram"}}
        payload = {"post": post}
        if sched:
            payload["scheduledTime"] = sched
        try:
            st, body = blotato_req("/v2/posts", payload)
            return self._json(200, {"ok": True, "httpStatus": st, "account": BLOTATO_IG,
                                    "mediaCount": len(media), "blotato": body})
        except urllib.error.HTTPError as e:
            return self._json(e.code, {"error": "post failed: %s" % e.read().decode("utf-8", "ignore")[:500]})
        except Exception as e:
            return self._json(500, {"error": "post error: %s" % e})

    def _ideas(self, req):
        if not OPENROUTER_KEY:
            return self._json(400, {"error": "no OPENROUTER_API_KEY in env.local"})
        brand = req.get("brand") or {}
        direction = req.get("direction") or ""
        n = max(1, min(8, int(req.get("count", 3))))
        # collect the real product + imagery photos so the vision model can SEE and match them.
        # keep each product's ORIGINAL index so productRef lines up with the UI's brand.productImages.
        prods = (brand.get("productImages") or [])[:6]
        usable = [(idx, p, _vision_url(_img_url(p))) for idx, p in enumerate(prods)]
        usable = [(idx, p, v) for idx, p, v in usable if v]
        moods = [v for v in (_vision_url(_img_url(m)) for m in (brand.get("imagery") or [])[:3]) if v]
        content = [{"type": "text", "text": ideas_prompt(brand, direction, n, len(usable))}]
        for idx, p, v in usable:
            nm = p.get("name", "") if isinstance(p, dict) else ""
            content.append({"type": "text", "text": "PRODUCT[%d]%s:" % (idx, (" - " + nm) if nm else "")})
            content.append({"type": "image_url", "image_url": {"url": v}})
        for v in moods:
            content.append({"type": "text", "text": "IMAGERY (overall mood / vibe reference):"})
            content.append({"type": "image_url", "image_url": {"url": v}})
        msgs = [
            {"role": "system", "content": "You are a world-class DTC creative director who writes scroll-stopping, on-brand Instagram carousels. You always reply with valid JSON only - no markdown fences, no preamble."},
            {"role": "user", "content": content},
        ]
        # prefer the Anthropic provider (handles https URLs + base64 reliably) for the vision call
        try:
            raw = openrouter_chat(msgs, model=IDEAS_MODEL, max_tokens=2600,
                                  provider={"order": ["Anthropic"], "allow_fallbacks": True})
        except urllib.error.HTTPError as e:
            return self._json(e.code, {"error": "openrouter: %s" % e.read().decode("utf-8", "ignore")[:400]})
        except Exception as e:
            return self._json(502, {"error": "openrouter error: %s" % e})
        ideas = parse_ideas(raw)
        if not ideas:
            return self._json(502, {"error": "could not parse ideas JSON", "raw": raw[:400]})
        return self._json(200, {"ideas": ideas[:n], "model": IDEAS_MODEL, "products": len(prods)})

    def _store_image(self, req):
        """Download a rendered slide (Fal URL) to disk so it survives URL expiry + reloads.
        Saves to renders/<brand-slug>/post<id>_slide<n>_<role>.png (override dir with RENDER_OUT)."""
        url = (req.get("url") or "").strip()
        if not url.startswith(("http://", "https://")):
            return self._json(400, {"error": "need an http(s) image url"})
        slug = re.sub(r"[^a-z0-9]+", "-", (req.get("brand") or "brand").lower()).strip("-") or "brand"
        pid = re.sub(r"[^0-9A-Za-z]+", "", str(req.get("postId", "0"))) or "0"
        sn = re.sub(r"[^0-9]+", "", str(req.get("slide", "0"))) or "0"
        role = re.sub(r"[^a-z0-9]+", "", str(req.get("role", "")).lower())
        base = os.environ.get("RENDER_OUT") or os.path.join(ROOT, "renders")
        folder = os.path.join(base, slug)
        os.makedirs(folder, exist_ok=True)
        fname = "post%s_slide%s%s.png" % (pid, sn, ("_" + role) if role else "")
        dest = os.path.join(folder, fname)
        try:
            r = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(r, timeout=120) as resp:
                data = resp.read()
            with open(dest, "wb") as f:
                f.write(data)
        except Exception as e:
            return self._json(502, {"error": "download failed: %s" % e})
        rel = "renders/%s/%s" % (slug, fname) if base == os.path.join(ROOT, "renders") else dest
        return self._json(200, {"ok": True, "path": rel, "bytes": len(data)})

    def log_message(self, *a):
        pass

def main():
    # Local dev binds to localhost (private). On a host (Railway sets PORT) bind 0.0.0.0 so it can route in.
    host = os.environ.get("HOST") or ("0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")
    port = int(os.environ.get("PORT", "5056"))
    print("RENDER Studio -> http://%s:%d" % (host, port))
    print("  scrape: deterministic (no tokens)   FAL_KEY: %s" % ("loaded" if FAL_KEY else "missing (image gen off)"))
    print("  access gate: %s" % ("ON (login required)" if STUDIO_PASS else "OFF (no STUDIO_PASSWORD - open, local only)"))
    ThreadingHTTPServer((host, port), Handler).serve_forever()

if __name__ == "__main__":
    main()
