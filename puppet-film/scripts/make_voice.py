"""Kokoro narration + exact mouth-shape timing.

Reads script.json, writes public/audio/<id>.wav and src/film/voice.json.
The stock Kokoro ONNX graph computes per-phoneme durations internally but does
not return them; the first run patches the graph so it does (1 unit = 600
samples at 24 kHz = 25 ms). Pass --audition to also write a voice comparison.
"""
import json, sys, urllib.request
from pathlib import Path
import numpy as np, onnxruntime as ort, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
CACHE, AUDIO = ROOT / ".cache", ROOT / "public/audio"
REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SR, UNIT = 24000, 600


def model():
    CACHE.mkdir(exist_ok=True)
    voices, timed, raw = CACHE / "voices-v1.0.bin", CACHE / "kokoro-timed.onnx", CACHE / "kokoro-v1.0.onnx"
    if not voices.exists():
        urllib.request.urlretrieve(REL + voices.name, voices)
    if not timed.exists():
        import onnx
        from onnx import TensorProto, helper
        if not raw.exists():
            urllib.request.urlretrieve(REL + raw.name, raw)
        m = onnx.load(raw)
        clip = next(n for n in m.graph.node if n.name == "/encoder/Clip")
        m.graph.output.append(helper.make_tensor_value_info(clip.output[0], TensorProto.FLOAT, None))
        onnx.save(m, timed)
    sess = ort.InferenceSession(str(timed), providers=["CPUExecutionProvider"])
    return sess, Kokoro.from_session(sess, str(voices))


# phoneme -> replacement mouth
VISEME = {}
for chars, v in [("mbp", "M"), ("fv", "F"), ("aɑæʌɐɒ", "A"), ("eɛɪiᵻj", "E"), ("oɔ", "O"), ("uʊwɹɝɚɜ", "U"),
                 ("lnθðtdT", "L"), ("szʃʒkɡŋhəʔɾ", "S")]:
    for c in chars:
        VISEME[c] = v


def speak(sess, k, text, voice, speed):
    lang = "en-gb" if voice[0] == "b" else "en-us"
    ph = k.tokenizer.known(k.tokenizer.phonemize(text, lang))
    tok = k.tokenizer.tokenize(ph)
    style = k.get_voice_style(voice)[len(tok)].reshape(1, 256).astype(np.float32)
    audio, dur = sess.run(None, {"tokens": np.array([[0, *tok, 0]], np.int64), "style": style,
                                 "speed": np.array([speed], np.float32)})
    audio, dur = audio.ravel(), dur.ravel().astype(float)
    t, track = dur[0] * UNIT / SR, []
    for c, d in zip(ph, dur[1:-1]):
        d = d * UNIT / SR
        v = VISEME.get(c)
        if v is None and c in " ˈˌː" and track:   # stress/length marks hold the previous mouth
            v = track[-1]["v"]
        v = v or "rest"
        if track and track[-1]["v"] == v:
            track[-1]["e"] = round(t + d, 3)
        else:
            track.append({"s": round(float(t), 3), "e": round(float(t + d), 3), "v": v})
        t += d
    return audio, track


if __name__ == "__main__":
    AUDIO.mkdir(parents=True, exist_ok=True)
    script = json.loads((ROOT / "script.json").read_text())
    sess, k = model()
    out = {}
    for l in script["lines"]:
        a, tr = speak(sess, k, l["text"], script["voices"][l["speaker"]], l.get("speed", 1))
        a = a / np.abs(a).max() * 0.85
        sf.write(AUDIO / f"{l['id']}.wav", a, SR)
        out[l["id"]] = {"speaker": l["speaker"], "text": l["text"], "duration": round(len(a) / SR, 3), "visemes": tr}
        print(l["id"], out[l["id"]]["duration"], [x["v"] for x in tr])
    (ROOT / "src/film/voice.json").write_text(json.dumps(out, indent=1, default=float))
    if "--audition" in sys.argv:
        parts = []
        for name, v in [("George", "bm_george"), ("Onyx", "am_onyx"), ("Michael", "am_michael"), ("Fenrir", "am_fenrir"),
                        ("Emma", "bf_emma"), ("Heart", "af_heart"), ("Bella", "af_bella")]:
            a, _ = speak(sess, k, f"{name}. {script['lines'][0]['text']}", v, 0.9)
            parts += [a / np.abs(a).max() * 0.85, np.zeros(int(SR * 0.5))]
        (ROOT / "out").mkdir(exist_ok=True)
        sf.write(ROOT / "out/voice-audition.wav", np.concatenate(parts), SR)
