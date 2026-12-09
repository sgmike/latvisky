#!/usr/bin/env python3
"""
Genera las audio-lecciones (MP3) a partir de los guiones de audiolecciones/*.txt.

    python3 tools/build-audiolesson.py                      # todos los guiones
    python3 tools/build-audiolesson.py audiolecciones/dia-01.txt
    python3 tools/build-audiolesson.py --juntar salida.mp3 audiolecciones/dia-01.txt audiolecciones/dia-02.txt

La explicación va con voz en español y cada palabra o frase letona con voz letona
(gTTS), con pausas para repetir. Necesita `pip install gTTS numpy` y ffmpeg.

Formato del guion (una instrucción por línea):

    @titulo Texto               título del MP3 (metadatos)
    == Capítulo                 campanita + pausa; el nombre no se lee
    Texto en español {letón}    narración; lo que va entre llaves lo dice la voz letona
    > frase                     letón, una vez
    >> frase                    escucha y repite: letón despacio · pausa · letón · pausa
    >>> español | letón         español · letón despacio · pausa · letón · pausa
    ? español | letón           pregunta · pausa para responder · letón · pausa · letón
    [2.5]                       pausa en segundos
    # comentario

Con una «B» delante (B>, B>>, B>>>), la frase letona suena con una segunda voz,
más grave: sirve para distinguir a los dos hablantes de un diálogo («A>» es la normal).
"""
import argparse
import functools
import hashlib
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from gtts import gTTS

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "audiolecciones"
CACHE = Path.home() / ".cache" / "latvisky-tts"
RATE = 24000

VOICES = {"es": dict(lang="es", tld="com.mx"), "lv": dict(lang="lv", tld="com")}
ES_TEMPO = 1.07        # la voz española, un poco más ágil
SLOW_TEMPO = 0.80      # «despacio» para la primera escucha de una frase
SLOW_TEMPO_WORD = 0.88 # una palabra suelta se frena menos
VOICE_B_PITCH = 0.89   # segunda voz de los diálogos
TARGET_RMS = 0.13      # alto a propósito: se escucha con ruido alrededor

GAP_ES = 0.38          # entre dos frases en español
GAP_SWITCH = 0.22      # al cambiar de idioma
GAP_INLINE = 0.12      # antes/después de una palabra letona dentro de una frase


# ---------------------------------------------------------------- guion → eventos
def parse(path):
    """Devuelve (titulo, eventos). Evento: ('say', lang, texto, variante) | ('gap', s) |
    ('rep', factor, minimo) pausa proporcional al último clip letón | ('chime',)"""
    title, ev = path.stem, []

    def say(lang, text, variant="normal"):
        text = " ".join(text.split())
        if text:
            ev.append(("say", lang, text, variant))

    def narrate(line):
        parts = re.split(r"\{([^{}]+)\}", line)
        for i, part in enumerate(parts):
            if i % 2:                                   # letón entre llaves
                ev.append(("gap", GAP_INLINE))
                say("lv", part)
                ev.append(("gap", GAP_INLINE))
            elif re.search(r"\w", part):
                say("es", part.strip(" ,;"))
            elif part.strip():                          # solo puntuación
                ev.append(("gap", 0.3 if "." in part or ":" in part else 0.12))
        ev.append(("gap", GAP_ES))

    for n, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        try:
            if line.startswith("@titulo"):
                title = line[len("@titulo"):].strip()
            elif line.startswith("=="):
                ev += [("gap", 0.9), ("chime",), ("gap", 0.7)]
            elif re.fullmatch(r"\[\d+(\.\d+)?\]", line):
                ev.append(("gap", float(line[1:-1])))
            elif m := re.match(r"^([AB]?)(>{1,3}|\?)\s+(.*)$", line):
                voice, op, rest = m.groups()
                v = "b" if voice == "B" else "normal"
                if op == ">":
                    ev.append(("gap", GAP_SWITCH)); say("lv", rest, v); ev.append(("gap", 0.45))
                elif op == ">>":
                    ev.append(("gap", GAP_SWITCH)); say("lv", rest, v + "+slow"); ev.append(("rep", 1.2, 1.3))
                    say("lv", rest, v); ev.append(("rep", 0.9, 0.9))
                else:
                    es, lv = [x.strip() for x in rest.split("|")]
                    say("es", es)
                    if op == ">>>":
                        ev.append(("gap", GAP_SWITCH)); say("lv", lv, v + "+slow"); ev.append(("rep", 1.2, 1.4))
                        say("lv", lv, v); ev.append(("rep", 0.9, 0.9))
                    else:                               # pregunta: primero tiempo para responder
                        ev.append(("think", lv, v))
                        say("lv", lv, v); ev.append(("rep", 1.1, 1.2))
                        say("lv", lv, v); ev.append(("gap", 0.8))
            else:
                narrate(line)
        except Exception as e:
            sys.exit(f"{path.name}:{n}: no entiendo la línea «{raw}» ({e})")
    return title, ev


# ---------------------------------------------------------------- voz
def run(cmd, data=None):
    return subprocess.run(cmd, input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True).stdout


def tts_mp3(lang, text):
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / f"{lang}-{hashlib.sha1(text.encode()).hexdigest()[:20]}.mp3"
    if not f.exists() or f.stat().st_size < 500:
        for attempt in range(5):
            try:
                gTTS(text, **VOICES[lang]).save(str(f))
                break
            except Exception:
                if attempt == 4:
                    raise
                time.sleep(2 ** attempt)
    return f


@functools.lru_cache(maxsize=None)
def clip(lang, text, variant):
    """PCM float32 del texto, sin silencios en los extremos y con volumen uniforme."""
    slow = variant.endswith("+slow")
    voice_b = variant.startswith("b")
    trim = "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.03:detection=peak"
    af = [trim, "areverse", trim, "areverse"]
    if voice_b:
        af += [f"asetrate={int(RATE * VOICE_B_PITCH)}", f"aresample={RATE}", f"atempo={1 / VOICE_B_PITCH:.4f}"]
    if lang == "es":
        af.append(f"atempo={ES_TEMPO}")
    if slow:
        short = clip(lang, text, variant[:-5]).size < RATE * 1.4
        af.append(f"atempo={SLOW_TEMPO_WORD if short else SLOW_TEMPO}")
    raw = run(["ffmpeg", "-v", "error", "-i", str(tts_mp3(lang, text)), "-af", ",".join(af),
               "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"])
    x = np.frombuffer(raw, dtype=np.float32).copy()
    if x.size < RATE // 20:
        raise RuntimeError(f"audio vacío para «{text}» ({lang})")
    loud = x[np.abs(x) > 0.01]
    rms = float(np.sqrt(np.mean(loud ** 2))) if loud.size else 0.05
    x *= TARGET_RMS / rms
    knee = 0.6                                          # limitador suave: sin recortes en los picos
    over = np.abs(x) > knee
    x[over] = np.sign(x[over]) * (knee + (0.97 - knee) * np.tanh((np.abs(x[over]) - knee) / (0.97 - knee)))
    fade = min(240, x.size // 4)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x


def chime():
    t = np.arange(int(RATE * 1.1)) / RATE
    a = 0.16 * np.sin(2 * np.pi * 659.25 * t) * np.exp(-5.0 * t)
    b = 0.13 * np.sin(2 * np.pi * 987.77 * t) * np.exp(-4.5 * np.clip(t - 0.16, 0, None)) * (t >= 0.16)
    x = (a + b).astype(np.float32)
    x[:120] *= np.linspace(0, 1, 120)
    return x


def silence(seconds):
    return np.zeros(int(RATE * max(seconds, 0)), dtype=np.float32)


# ---------------------------------------------------------------- montaje
def render(events):
    wanted = sorted({e[1:] for e in events if e[0] == "say"} |
                    {("lv", e[1], e[2]) for e in events if e[0] == "think"})
    with ThreadPoolExecutor(6) as pool:                 # descarga en paralelo, con caché
        list(pool.map(lambda k: tts_mp3(k[0], k[1]), {(k[0], k[1]) for k in wanted}))
    clips = {k: clip(*k) for k in wanted}
    clips.update({(l, t, v[:-5]): clip(l, t, v[:-5]) for l, t, v in wanted if v.endswith("+slow")})

    out, last_lv = [], 1.0
    for e in events:
        if e[0] == "say":
            c = clips[e[1:]]
            out.append(c)
            if e[1] == "lv":
                last_lv = c.size / RATE
        elif e[0] == "gap":
            out.append(silence(e[1]))
        elif e[0] == "rep":                             # tiempo para repetir lo que se acaba de oír
            out.append(silence(max(e[2], last_lv * e[1] + 0.4)))
        elif e[0] == "think":                           # tiempo para pensar y decir la respuesta
            out.append(silence(max(2.6, clips[("lv", e[1], e[2])].size / RATE * 1.5 + 1.4)))
        elif e[0] == "chime":
            out.append(chime())
    return np.concatenate(out)


def write_mp3(pcm, path, title, track=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    meta = ["-metadata", f"title={title}", "-metadata", "artist=Latvisky", "-metadata", "album=Latvisky · Audio-lecciones de letón A2"]
    if track:
        meta += ["-metadata", f"track={track}"]
    data = (np.clip(pcm, -1, 1) * 32767).astype("<i2").tobytes()
    run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
         "-c:a", "libmp3lame", "-b:a", "48k", "-ar", str(RATE), "-ac", "1", "-id3v2_version", "3", *meta, str(path)], data)
    mins = pcm.size / RATE / 60
    print(f"✅ {path.relative_to(ROOT) if path.is_relative_to(ROOT) else path} · {mins:.1f} min · {path.stat().st_size / 1e6:.1f} MB")
    return mins


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("guiones", nargs="*", type=Path, help="por defecto, todos los de audiolecciones/")
    ap.add_argument("--juntar", type=Path, metavar="MP3", help="además, un único MP3 con todos los guiones seguidos")
    args = ap.parse_args()
    files = [p.resolve() for p in args.guiones] or sorted(SRC_DIR.glob("*.txt"))
    if not files:
        sys.exit("No hay guiones en audiolecciones/")
    parts, titles = [], []
    for f in files:
        title, events = parse(f)
        pcm = render(events)
        m = re.search(r"(\d+)", f.stem)
        write_mp3(pcm, f.with_suffix(".mp3"), title, track=int(m.group(1)) if m else None)
        parts.append(pcm); titles.append(title)
    if args.juntar:
        joined = np.concatenate([np.concatenate([p, silence(2.5)]) for p in parts])
        write_mp3(joined, args.juntar.resolve(), "Latvisky · Audio-lecciones " + " + ".join(re.sub(r"^Latvisky · ", "", t).split(" · ")[0] for t in titles))


if __name__ == "__main__":
    main()
