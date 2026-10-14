"""Render an ACE-Step 1.5 music bed to a set length and BPM, trim, fade and loudness-normalise it.

Run from C:/tools/ace-step with the ROCm venv (see local-media-models/SKILL.md):

    ./venv-rocm/Scripts/python C:/Users/ykamm/.claude/skills/local-media-models/scripts/render_bed.py \
        --template film --bpm 100 --length 30 --out OUT_DIR/bed.wav [--device cuda|cpu] [--seed N]

Pipeline: generate length + pad seconds -> trim to length -> fade in/out -> two-pass loudnorm to the
house bed target (default -23 LUFS integrated, bed under voice) -> WAV 48 kHz plus MP3 192k -> measure.
Prints one JSON line with the result (path, lufs, true peak, render seconds).
ACE-Step 1.5 is MIT (code and weights): client work allowed. musicgen is never used here.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ACE_ROOT = Path("C:/tools/ace-step")
BED_TARGET_LUFS = -23.0  # bed under voice; the voice sits near -14 LUFS in the mix
TRUE_PEAK_DB = -2.0

# Prompt templates follow the Antelum palette (sound/music.md): warm, major key, clear pulse,
# bright top, room in the middle for the voice. Keep in step with references/music-bed-recipe.md.
STYLE = ("warm modern electronic instrumental, {mood}, steady four-on-the-floor soft kick, light shaker, "
         "offbeat bass, plucked arpeggio, soft detuned pad, bright airy top, major key, clean and optimistic, "
         "sparse middle so a voiceover sits on top, no vocals, no lead melody")
TEMPLATES = {
    "film": STYLE.format(mood="warm confident forward"),
    "explainer": STYLE.format(mood="calm curious clear, gentle build"),
    "ad": STYLE.format(mood="bright and quick, energetic"),
    "social": STYLE.format(mood="playful punchy"),
    "calm": ("soft ambient instrumental, warm pad, sparse pluck, slow pulse, major key, "
             "spacious, no drums, no vocals, no lead melody"),
}


def run(cmd: list[str]) -> str:
    """Run a command and return its stderr plus stdout text; raise on failure."""
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(f"{cmd[0]} failed: {p.stderr[-600:]}")
    return p.stderr + p.stdout


def generate(prompt: str, bpm: int, seconds: float, device: str, seed: int, steps: int,
             keyscale: str, work: Path) -> Path:
    """Generate a raw instrumental with ACE-Step and return the WAV path."""
    sys.path.insert(0, str(ACE_ROOT))
    from acestep.handler import AceStepHandler
    from acestep.llm_inference import LLMHandler
    from acestep.inference import GenerationConfig, GenerationParams, generate_music

    dit = AceStepHandler()
    status = dit.initialize_service(project_root=str(ACE_ROOT), config_path="acestep-v15-turbo",
                                    device=device, offload_to_cpu=True)  # offload is required on ROCm
    if "Error" in str(status):
        raise RuntimeError(f"model failed to load: {str(status)[:300]}")
    kwargs = dict(caption=prompt, instrumental=True, thinking=False, bpm=bpm, keyscale=keyscale,
                  timesignature="4", duration=seconds, inference_steps=steps, seed=seed)
    if "use_random_seed" in GenerationParams.__dataclass_fields__:
        kwargs["use_random_seed"] = False
    result = generate_music(dit, LLMHandler(), GenerationParams(**kwargs),
                            GenerationConfig(batch_size=1, audio_format="wav"), save_dir=str(work))
    wavs = sorted(work.glob("*.wav"), key=lambda p: p.stat().st_mtime)
    if not getattr(result, "success", True) or not wavs:
        raise RuntimeError(f"generation failed: {str(getattr(result, 'error', ''))[:300]}")
    return wavs[-1]


def loudnorm_filter(src: Path, pre: str, lufs: float) -> str:
    """Two-pass loudnorm: measure the trimmed and faded bed, return the linear second-pass filter."""
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af",
               f"{pre},loudnorm=I={lufs}:TP={TRUE_PEAK_DB}:LRA=7:print_format=json", "-f", "null", "-"])
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", out, re.S).group(0))
    return (f"{pre},loudnorm=I={lufs}:TP={TRUE_PEAK_DB}:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
            f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")


def measure(path: Path) -> dict:
    """Integrated loudness, true peak and loudness range via ffmpeg ebur128."""
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"])
    tail = out[out.rfind("Summary:"):]
    return {"lufs": float(re.search(r"I:\s+(-?[\d.]+) LUFS", tail).group(1)),
            "true_peak_dbtp": float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail).group(1)),
            "lra": float(re.search(r"LRA:\s+([\d.]+) LU", tail).group(1))}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True, help="output .wav path (an .mp3 is written beside it)")
    ap.add_argument("--length", type=float, required=True, help="final length in seconds")
    ap.add_argument("--bpm", type=int, required=True)
    ap.add_argument("--template", choices=sorted(TEMPLATES), default="film")
    ap.add_argument("--prompt", help="full caption; replaces the template")
    ap.add_argument("--extra", default="", help="words appended to the template")
    ap.add_argument("--keyscale", default="E major", help="Antelum palette is E major")
    ap.add_argument("--device", default="cuda", choices=["cuda", "cpu"])
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--steps", type=int, default=8)
    ap.add_argument("--pad", type=float, default=3.0, help="extra seconds generated, then trimmed")
    ap.add_argument("--fade-in", type=float, default=0.4)
    ap.add_argument("--fade-out", type=float, default=2.0)
    ap.add_argument("--lufs", type=float, default=BED_TARGET_LUFS, help="integrated target; bed under voice -23")
    args = ap.parse_args()

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    prompt = args.prompt or f"{TEMPLATES[args.template]}, {args.bpm} BPM {args.extra}".strip(", ")
    t0 = time.perf_counter()
    with tempfile.TemporaryDirectory() as tmp:
        raw = generate(prompt, args.bpm, args.length + args.pad, args.device, args.seed, args.steps,
                       args.keyscale, Path(tmp))
        render_s = time.perf_counter() - t0
        fo = max(args.length - args.fade_out, 0)
        pre = (f"atrim=0:{args.length},asetpts=PTS-STARTPTS,afade=t=in:d={args.fade_in},"
               f"afade=t=out:st={fo}:d={args.fade_out},aresample=48000")
        flt = loudnorm_filter(raw, pre, args.lufs)
        run(["ffmpeg", "-y", "-hide_banner", "-i", str(raw), "-af", flt, "-ar", "48000", "-c:a", "pcm_s24le", str(out)])
        run(["ffmpeg", "-y", "-hide_banner", "-i", str(out), "-b:a", "192k", str(out.with_suffix(".mp3"))])
    m = measure(out)
    print(json.dumps({"path": str(out), "mp3": str(out.with_suffix(".mp3")), "length_s": args.length,
                      "bpm": args.bpm, "seed": args.seed, "prompt": prompt, "render_s": round(render_s, 1),
                      "total_s": round(time.perf_counter() - t0, 1), **m}))


if __name__ == "__main__":
    main()
