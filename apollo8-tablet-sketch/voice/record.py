"""Narration: Kokoro, untrimmed (its own trimming clips soft first words such as "He" and "It"), then a gentle trim.
Run with the library's python: LIB=... $LIB/.venv/bin/python voice/record.py"""
import json, os, sys, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); H = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(LIB, 'core/tts/')
from kokoro_onnx import Kokoro
k = Kokoro(T + 'kokoro-v1.0.onnx', T + 'voices-v1.0.bin'); dur = {}
for l in json.load(open(os.path.join(H, 'lines.json'))):
    x, sr = k.create(l['text'], voice=l['voice'], speed=l['speed'], lang='en-us', trim=False)
    nz = np.where(np.abs(x) > np.abs(x).max() * .008)[0]; x = x[max(0, nz[0] - int(.03 * sr)): nz[-1] + int(.05 * sr)]
    n = int(.008 * sr); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    sf.write(os.path.join(H, l['id'] + '.wav'), x, sr); dur[l['id']] = round(len(x) / sr, 3)
json.dump(dur, open(os.path.join(H, 'dur.json'), 'w'), indent=1); print(sum(dur.values()))
