"""
Image sourcing toolkit for the Cape Verde travel book.

Searches free image providers, downloads full-resolution files into the project
asset folder, and records the licence and attribution of every file it saves.

Providers
---------
openverse  no key   CC-licensed aggregate (Flickr, museums, NASA, ...)
wikimedia  no key   Wikimedia Commons, public domain and CC
pexels     free key https://www.pexels.com/api/
unsplash   free key https://unsplash.com/developers
gemini     free key https://aistudio.google.com/apikey  (generation, not search)

Credentials are read from tools/config.json or from the environment
(PEXELS_API_KEY, UNSPLASH_ACCESS_KEY, GEMINI_API_KEY). Never hard-code them.

Commands
--------
    python imgtool.py search "sal island beach" --limit 12
    python imgtool.py download 3 --name sal-beach-hero
    python imgtool.py download-all --top 5
    python imgtool.py generate "abstract morna sheet music, indigo" --aspect 16:9
    python imgtool.py credits
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Callable

PROJECT_ROOT = Path(os.environ.get("IMGTOOL_PROJECT") or Path(__file__).resolve().parent.parent)
IMAGES_DIR = PROJECT_ROOT / "assets" / "images"
GENERATED_DIR = PROJECT_ROOT / "assets" / "generated"
CACHE_DIR = PROJECT_ROOT / ".cache"
CONFIG_PATH = Path(__file__).resolve().parent / "config.json"
CREDITS_PATH = PROJECT_ROOT / "assets" / "credits.json"
LAST_SEARCH_PATH = CACHE_DIR / "last_search.json"

USER_AGENT = "cape-verde-travelbook/1.0 (personal travel book project)"
HTTP_TIMEOUT_SECONDS = 30

NO_KEY_PROVIDERS = ("openverse", "wikimedia")
KEYED_PROVIDERS = ("pexels", "unsplash")


# --------------------------------------------------------------------------- #
# Result model
# --------------------------------------------------------------------------- #


@dataclass
class ImageResult:
    """One searchable image, normalised across every provider."""

    provider: str
    title: str
    full_url: str
    thumb_url: str
    page_url: str
    creator: str
    licence: str
    licence_url: str
    width: int | None = None
    height: int | None = None
    tags: list[str] = field(default_factory=list)

    @property
    def orientation(self) -> str:
        """Return landscape, portrait or square, or unknown when size is missing."""
        if not self.width or not self.height:
            return "unknown"
        ratio = self.width / self.height
        if ratio > 1.15:
            return "landscape"
        if ratio < 0.87:
            return "portrait"
        return "square"


# --------------------------------------------------------------------------- #
# Config and HTTP helpers
# --------------------------------------------------------------------------- #


def load_config() -> dict[str, str]:
    """Load API keys from config.json, letting environment variables win."""
    config: dict[str, str] = {}
    if CONFIG_PATH.is_file():
        config.update(json.loads(CONFIG_PATH.read_text(encoding="utf-8")))
    for key in ("PEXELS_API_KEY", "UNSPLASH_ACCESS_KEY", "GEMINI_API_KEY"):
        if os.environ.get(key):
            config[key] = os.environ[key]
    return {k: v for k, v in config.items() if v and not v.startswith("<")}


def http_get_json(url: str, headers: dict[str, str] | None = None) -> dict[str, Any]:
    """GET a URL and parse the response as JSON."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, **(headers or {})})
    with urllib.request.urlopen(request, timeout=HTTP_TIMEOUT_SECONDS) as response:
        return json.loads(response.read().decode("utf-8"))


def http_get_bytes(url: str) -> tuple[bytes, str]:
    """GET a URL and return its body together with the reported content type."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=HTTP_TIMEOUT_SECONDS) as response:
        return response.read(), response.headers.get("Content-Type", "")


def slugify(text: str, limit: int = 50) -> str:
    """Turn arbitrary text into a filesystem-safe lowercase slug."""
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug[:limit] or "image"


# --------------------------------------------------------------------------- #
# Providers
# --------------------------------------------------------------------------- #


def search_openverse(query: str, limit: int, config: dict[str, str]) -> list[ImageResult]:
    """Search Openverse for openly licensed images. No credentials required."""
    params = urllib.parse.urlencode(
        {"q": query, "page_size": min(limit, 20), "mature": "false", "license_type": "all"}
    )
    payload = http_get_json(f"https://api.openverse.org/v1/images/?{params}")
    results: list[ImageResult] = []
    for item in payload.get("results", []):
        results.append(
            ImageResult(
                provider="openverse",
                title=item.get("title") or query,
                full_url=item.get("url") or "",
                thumb_url=item.get("thumbnail") or item.get("url") or "",
                page_url=item.get("foreign_landing_url") or "",
                creator=item.get("creator") or "unknown",
                licence=f"{item.get('license', '')} {item.get('license_version', '')}".strip().upper(),
                licence_url=item.get("license_url") or "",
                width=item.get("width"),
                height=item.get("height"),
                tags=[t.get("name", "") for t in (item.get("tags") or [])][:8],
            )
        )
    return [r for r in results if r.full_url]


def search_wikimedia(query: str, limit: int, config: dict[str, str]) -> list[ImageResult]:
    """Search Wikimedia Commons bitmap files. No credentials required."""
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {query}",
            "gsrnamespace": "6",
            "gsrlimit": str(min(limit, 30)),
            "prop": "imageinfo",
            "iiprop": "url|size|extmetadata",
            "iiurlwidth": "1600",
        }
    )
    payload = http_get_json(f"https://commons.wikimedia.org/w/api.php?{params}")
    pages = (payload.get("query") or {}).get("pages", {})
    results: list[ImageResult] = []
    for page in pages.values():
        info_list = page.get("imageinfo") or []
        if not info_list:
            continue
        info = info_list[0]
        meta = info.get("extmetadata") or {}
        results.append(
            ImageResult(
                provider="wikimedia",
                title=re.sub(r"^File:|\.\w+$", "", page.get("title", query)),
                full_url=info.get("url", ""),
                thumb_url=info.get("thumburl") or info.get("url", ""),
                page_url=info.get("descriptionurl", ""),
                creator=re.sub(r"<[^>]+>", "", (meta.get("Artist") or {}).get("value", "unknown")),
                licence=(meta.get("LicenseShortName") or {}).get("value", "see page"),
                licence_url=(meta.get("LicenseUrl") or {}).get("value", ""),
                width=info.get("width"),
                height=info.get("height"),
            )
        )
    return [r for r in results if r.full_url]


def search_pexels(query: str, limit: int, config: dict[str, str]) -> list[ImageResult]:
    """Search Pexels stock photography. Requires a free PEXELS_API_KEY."""
    api_key = config.get("PEXELS_API_KEY")
    if not api_key:
        raise RuntimeError("PEXELS_API_KEY missing - add it to tools/config.json")
    params = urllib.parse.urlencode({"query": query, "per_page": min(limit, 40)})
    payload = http_get_json(
        f"https://api.pexels.com/v1/search?{params}", headers={"Authorization": api_key}
    )
    return [
        ImageResult(
            provider="pexels",
            title=item.get("alt") or query,
            full_url=(item.get("src") or {}).get("original", ""),
            thumb_url=(item.get("src") or {}).get("medium", ""),
            page_url=item.get("url", ""),
            creator=item.get("photographer", "unknown"),
            licence="Pexels License (free, commercial use)",
            licence_url="https://www.pexels.com/license/",
            width=item.get("width"),
            height=item.get("height"),
        )
        for item in payload.get("photos", [])
    ]


def search_unsplash(query: str, limit: int, config: dict[str, str]) -> list[ImageResult]:
    """Search Unsplash stock photography. Requires a free UNSPLASH_ACCESS_KEY."""
    api_key = config.get("UNSPLASH_ACCESS_KEY")
    if not api_key:
        raise RuntimeError("UNSPLASH_ACCESS_KEY missing - add it to tools/config.json")
    params = urllib.parse.urlencode({"query": query, "per_page": min(limit, 30)})
    payload = http_get_json(
        f"https://api.unsplash.com/search/photos?{params}",
        headers={"Authorization": f"Client-ID {api_key}"},
    )
    return [
        ImageResult(
            provider="unsplash",
            title=item.get("description") or item.get("alt_description") or query,
            full_url=(item.get("urls") or {}).get("raw", "") + "&w=2400&q=85",
            thumb_url=(item.get("urls") or {}).get("small", ""),
            page_url=(item.get("links") or {}).get("html", ""),
            creator=((item.get("user") or {}).get("name")) or "unknown",
            licence="Unsplash License (free, commercial use)",
            licence_url="https://unsplash.com/license",
            width=item.get("width"),
            height=item.get("height"),
        )
        for item in payload.get("results", [])
    ]


PROVIDER_SEARCHERS: dict[str, Callable[[str, int, dict[str, str]], list[ImageResult]]] = {
    "openverse": search_openverse,
    "wikimedia": search_wikimedia,
    "pexels": search_pexels,
    "unsplash": search_unsplash,
}


# --------------------------------------------------------------------------- #
# Search, download, credits
# --------------------------------------------------------------------------- #


def run_search(
    query: str, providers: list[str], limit: int, orientation: str | None
) -> list[ImageResult]:
    """Query every requested provider, interleave the hits, and cache them."""
    config = load_config()
    per_provider: dict[str, list[ImageResult]] = {}

    for provider in providers:
        searcher = PROVIDER_SEARCHERS.get(provider)
        if searcher is None:
            print(f"  ! unknown provider: {provider}", file=sys.stderr)
            continue
        try:
            hits = searcher(query, limit, config)
        except Exception as error:  # provider outage or missing key must not abort the run
            print(f"  ! {provider}: {error}", file=sys.stderr)
            continue
        if orientation:
            hits = [h for h in hits if h.orientation in (orientation, "unknown")]
        per_provider[provider] = hits

    interleaved: list[ImageResult] = []
    for index in range(max((len(v) for v in per_provider.values()), default=0)):
        for provider in providers:
            hits = per_provider.get(provider, [])
            if index < len(hits):
                interleaved.append(hits[index])

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    LAST_SEARCH_PATH.write_text(
        json.dumps({"query": query, "results": [asdict(r) for r in interleaved]}, indent=2),
        encoding="utf-8",
    )
    return interleaved


def load_last_search() -> tuple[str, list[ImageResult]]:
    """Reload the cached result set so download can address hits by index."""
    if not LAST_SEARCH_PATH.is_file():
        raise RuntimeError("No cached search - run `imgtool.py search` first")
    payload = json.loads(LAST_SEARCH_PATH.read_text(encoding="utf-8"))
    return payload["query"], [ImageResult(**r) for r in payload["results"]]


def record_credit(entry: dict[str, str]) -> None:
    """Append one attribution record to assets/credits.json, keyed by filename."""
    credits: dict[str, dict[str, str]] = {}
    if CREDITS_PATH.is_file():
        credits = json.loads(CREDITS_PATH.read_text(encoding="utf-8"))
    credits[entry["file"]] = entry
    CREDITS_PATH.parent.mkdir(parents=True, exist_ok=True)
    CREDITS_PATH.write_text(json.dumps(credits, indent=2, ensure_ascii=False), encoding="utf-8")


def download_result(result: ImageResult, name: str | None) -> Path:
    """Download one search hit to assets/images and record its attribution."""
    body, content_type = http_get_bytes(result.full_url)
    extension = mimetypes.guess_extension(content_type.split(";")[0].strip()) or ".jpg"
    if extension == ".jpe":
        extension = ".jpg"

    filename = f"{slugify(name or result.title)}-{result.provider}{extension}"
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    destination = IMAGES_DIR / filename
    destination.write_bytes(body)

    record_credit(
        {
            "file": filename,
            "title": result.title,
            "creator": result.creator,
            "provider": result.provider,
            "licence": result.licence,
            "licence_url": result.licence_url,
            "source_page": result.page_url,
            "downloaded": datetime.now().isoformat(timespec="seconds"),
        }
    )
    return destination


def generate_image(prompt: str, aspect_ratio: str, image_size: str) -> Path:
    """Generate an image with Gemini and save it to assets/generated."""
    config = load_config()
    api_key = config.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY missing - add it to tools/config.json")

    from google import genai  # imported lazily so search works without the SDK

    client = genai.Client(api_key=api_key)
    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash-image")
    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config={"response_modalities": ["IMAGE"], "image_config": {"aspect_ratio": aspect_ratio}},
    )

    parts = response.candidates[0].content.parts
    blobs = [p.inline_data.data for p in parts if getattr(p, "inline_data", None)]
    if not blobs:
        raise RuntimeError("Gemini returned no image - the prompt may have been filtered")

    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    destination = GENERATED_DIR / f"{slugify(prompt)}.png"
    destination.write_bytes(blobs[0])
    record_credit(
        {
            "file": destination.name,
            "title": prompt,
            "creator": f"Generated with Google {model}",
            "provider": "gemini",
            "licence": "AI-generated, SynthID watermarked",
            "licence_url": "",
            "source_page": "",
            "downloaded": datetime.now().isoformat(timespec="seconds"),
        }
    )
    return destination


def write_credits_markdown() -> Path:
    """Render assets/credits.json as a human-readable CREDITS.md table."""
    if not CREDITS_PATH.is_file():
        raise RuntimeError("No credits recorded yet")
    credits = json.loads(CREDITS_PATH.read_text(encoding="utf-8"))
    lines = ["# Image credits", "", "| File | Title | Creator | Licence | Source |", "|---|---|---|---|---|"]
    for entry in sorted(credits.values(), key=lambda e: e["file"]):
        source = f"[link]({entry['source_page']})" if entry.get("source_page") else "-"
        lines.append(
            f"| `{entry['file']}` | {entry['title'][:60]} | {entry['creator'][:40]} "
            f"| {entry['licence']} | {source} |"
        )
    destination = PROJECT_ROOT / "assets" / "CREDITS.md"
    destination.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return destination


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #


def print_results(results: list[ImageResult]) -> None:
    """Print a compact, indexed table of search hits."""
    if not results:
        print("No results.")
        return
    for index, result in enumerate(results):
        size = f"{result.width}x{result.height}" if result.width else "?"
        print(
            f"[{index:>2}] {result.provider:<9} {size:>11} {result.orientation:<9} "
            f"{result.licence[:22]:<22} {result.title[:58]}"
        )
    print(f"\n{len(results)} results cached. Download with: imgtool.py download <index> --name <slug>")


def build_parser() -> argparse.ArgumentParser:
    """Define the command line interface."""
    parser = argparse.ArgumentParser(prog="imgtool", description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    search_parser = subparsers.add_parser("search", help="search image providers")
    search_parser.add_argument("query")
    search_parser.add_argument("--providers", default=",".join(NO_KEY_PROVIDERS))
    search_parser.add_argument("--limit", type=int, default=12)
    search_parser.add_argument("--orientation", choices=["landscape", "portrait", "square"])
    search_parser.add_argument("--json", action="store_true", help="emit raw JSON")

    download_parser = subparsers.add_parser("download", help="download a cached search hit")
    download_parser.add_argument("index", type=int)
    download_parser.add_argument("--name", help="filename slug; defaults to the image title")

    download_all_parser = subparsers.add_parser("download-all", help="download the top N hits")
    download_all_parser.add_argument("--top", type=int, default=5)
    download_all_parser.add_argument("--name", help="slug prefix; index is appended")

    generate_parser = subparsers.add_parser("generate", help="generate an image with Gemini")
    generate_parser.add_argument("prompt")
    generate_parser.add_argument("--aspect", default="16:9")
    generate_parser.add_argument("--size", default="2K")

    subparsers.add_parser("credits", help="render assets/CREDITS.md")
    subparsers.add_parser("providers", help="show which providers are usable right now")
    return parser


def main() -> int:
    """Dispatch the requested command and return a process exit code."""
    args = build_parser().parse_args()

    if args.command == "search":
        results = run_search(
            args.query, [p.strip() for p in args.providers.split(",")], args.limit, args.orientation
        )
        if args.json:
            print(json.dumps([asdict(r) for r in results], indent=2))
        else:
            print_results(results)

    elif args.command == "download":
        _, results = load_last_search()
        if not 0 <= args.index < len(results):
            print(f"Index out of range (0-{len(results) - 1})", file=sys.stderr)
            return 1
        print(f"Saved {download_result(results[args.index], args.name)}")

    elif args.command == "download-all":
        query, results = load_last_search()
        for index, result in enumerate(results[: args.top]):
            slug = f"{args.name}-{index}" if args.name else f"{slugify(query)}-{index}"
            try:
                print(f"Saved {download_result(result, slug)}")
            except Exception as error:
                print(f"  ! [{index}] {error}", file=sys.stderr)

    elif args.command == "generate":
        print(f"Saved {generate_image(args.prompt, args.aspect, args.size)}")

    elif args.command == "credits":
        print(f"Wrote {write_credits_markdown()}")

    elif args.command == "providers":
        config = load_config()
        for provider in NO_KEY_PROVIDERS:
            print(f"  ready    {provider:<10} (no key needed)")
        for provider, env_var in (("pexels", "PEXELS_API_KEY"), ("unsplash", "UNSPLASH_ACCESS_KEY")):
            state = "ready   " if config.get(env_var) else "no key  "
            print(f"  {state} {provider:<10} ({env_var})")
        state = "ready   " if config.get("GEMINI_API_KEY") else "no key  "
        print(f"  {state} gemini     (GEMINI_API_KEY, generation only)")

    return 0


if __name__ == "__main__":
    sys.exit(main())
