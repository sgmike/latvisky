#!/usr/bin/env python3
"""
Pre-generate Latvian audio files (MP3) with gTTS for every Latvian text the
app can play: flashcards, interactive lesson blocks and the oral practice.

We do this because Google Translate's TTS endpoint blocks browser-context
requests (returns HTML instead of audio), making in-browser TTS unreliable.
Pre-generating from Python with gTTS works because gTTS calls Google with
a non-browser User-Agent.

Output:
    audio/lv/<sha1-prefix>.mp3   — one MP3 per unique Latvian string
    audio/manifest.json          — { "sha1": true } lookup of what exists

Run after editing content (needs Node for tools/collect-speech.js):
    python3 tools/build-audio.py            # generate what is missing
    python3 tools/build-audio.py --prune    # …and delete audio no longer used
    python3 tools/build-audio.py --dry-run  # only report what would be done
"""
import hashlib
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

try:
    from gtts import gTTS
    from gtts.tts import gTTSError
except ImportError:
    sys.exit("Install gTTS first: pip install gTTS")

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "audio" / "lv"
MANIFEST_PATH = ROOT / "audio" / "manifest.json"

EXTRA_TEXTS = [
    "Sveiki! Mani sauc Latvisky. Es mācu latviešu valodu.",
    "Labrīt", "Labdien", "Labvakar",
    "Paldies", "Lūdzu", "Atvainojiet",
]


def hash_id(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:16]


def parse_csv(path: Path):
    text = path.read_text(encoding="utf-8")
    lines = [l for l in text.strip().split("\n") if l.strip()]
    header = [h.strip() for h in lines[0].split(";")]
    out = []
    for line in lines[1:]:
        cells = line.split(";")
        row = {header[i]: cells[i].strip() if i < len(cells) else "" for i in range(len(header))}
        out.append(row)
    return out


def clean(text: str) -> str:
    """Same cleaning as _cleanSpeech() in js/app.js."""
    return text.replace("*", "").strip()


def collect_texts():
    texts = set()
    for csv in sorted(ROOT.glob("flashcards/*.csv")):
        rows = parse_csv(csv)
        for row in rows:
            for key in ("letón", "ejemplo_letón"):
                v = clean(row.get(key) or "")
                if v:
                    texts.add(v)
    for t in EXTRA_TEXTS:
        texts.add(t)
    # Interactive blocks + oral practice (collected by Node, which shares the
    # block parser with the app so the texts match exactly).
    try:
        out = subprocess.run(
            ["node", str(ROOT / "tools" / "collect-speech.js")],
            check=True, capture_output=True, text=True, encoding="utf-8",
        ).stdout
        for t in json.loads(out):
            t = clean(t)
            if t:
                texts.add(t)
    except (OSError, subprocess.CalledProcessError, ValueError) as e:
        sys.exit(f"Could not collect lesson texts with Node: {e}")
    return texts


def synth(text: str, out_path: Path) -> None:
    last = None
    for attempt in range(4):
        try:
            tmp = out_path.with_suffix(".part")
            gTTS(text, lang="lv", slow=False).save(str(tmp))
            if tmp.stat().st_size < 400:
                raise RuntimeError("empty audio")
            tmp.replace(out_path)
            return
        except Exception as e:  # gTTSError, network errors…
            last = e
            time.sleep(1.5 * (attempt + 1))
    raise last


def main():
    prune = "--prune" in sys.argv
    dry = "--dry-run" in sys.argv
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)

    texts = sorted(collect_texts())
    wanted = {hash_id(t): t for t in texts}
    have = {p.stem for p in AUDIO_DIR.glob("*.mp3")}
    todo = [(h, t) for h, t in wanted.items() if h not in have]
    orphans = sorted(have - set(wanted))

    print(f"🎙  {len(wanted)} unique Latvian strings · {len(todo)} to generate · {len(orphans)} unused files")
    if dry:
        return

    failed = 0
    if todo:
        with ThreadPoolExecutor(max_workers=4) as pool:
            futures = {pool.submit(synth, t, AUDIO_DIR / f"{h}.mp3"): (h, t) for h, t in todo}
            for n, fut in enumerate(as_completed(futures), 1):
                h, t = futures[fut]
                try:
                    fut.result()
                except Exception as e:
                    failed += 1
                    print(f"  ❌ {t[:60]!r}: {e}", file=sys.stderr)
                if n % 100 == 0:
                    print(f"  {n}/{len(todo)}…", flush=True)

    if prune:
        for h in orphans:
            (AUDIO_DIR / f"{h}.mp3").unlink()
    for p in AUDIO_DIR.glob("*.part"):
        p.unlink()

    manifest = {p.stem: True for p in sorted(AUDIO_DIR.glob("*.mp3"))}
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))
    total_size = sum(p.stat().st_size for p in AUDIO_DIR.glob("*.mp3"))
    print(
        f"\n✅ Done.\n"
        f"   new:     {len(todo) - failed}\n"
        f"   failed:  {failed}\n"
        f"   pruned:  {len(orphans) if prune else 0}\n"
        f"   total:   {len(manifest)} files in manifest\n"
        f"   size:    {total_size/1024/1024:.1f} MB"
    )
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
