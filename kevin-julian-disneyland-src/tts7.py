import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
K, J, A, G = ('am_puck', 1.05), ('am_liam', 1.0), ('bm_george', 1.08), ('af_nicole', .72)
# (key, voice, text, offset-in-scene seconds)
SC = [
 [('1a', J, "Come on! Go!", 6.6),
  ('1b', A, "Guests must evacuate immediately. Do not approach anyone acting strangely.", 8.6)],
 [('2a', K, "Julian, we need to run!", 4.6),
  ('2b', J, "My popcorn!", 8.2)],
 [('3a', K, "Those aren't decorations anymore!", 8.0)],
 [('4a', G, "Juuulian... Juuulian...", 3.4),
  ('4b', K, "Julian! Wait!", 7.6)],
 [('5a', K, "Hold on tight!", 5.8),
  ('5b', J, "Again! Again!", 11.4)],
 [('6a', K, "That crystal... it's causing the outbreak!", 4.2),
  ('6b', K, "Julian! What did you do?!", 11.2)],
 [('7a', K, "We made it!", 9.0),
  ('7b', J, "Go again?", 10.9),
  ('7c', K, "Absolutely not!", 12.2)],
 [('8a', J, "Mickey?", 6.6),
  ('8b', None, "Shhhhh...", 8.9)],
]
SLEN = 15.0
meta, TM = {}, {'s': [], 'l': {}, 'd': {}}
for si, lines in enumerate(SC):
    s0 = si * SLEN; TM['s'].append(round(s0, 2))
    for key, vs, text, off in lines:
        if vs is None:   # synthetic "shhh" whisper
            sr = 24000; d = 1.7; t = np.arange(int(sr * d)) / sr
            from scipy import signal
            n = np.random.default_rng(7).standard_normal(len(t))
            sos = signal.butter(2, [2200, 7800], 'band', fs=sr, output='sos'); x = signal.sosfilt(sos, n)
            e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * (1 + .25 * np.sin(2 * np.pi * 5 * t)); x = x * e * .6
            voice = 'synthetic-shh'
        else:
            voice, sp = vs
            adj = 1.32 if voice == 'am_liam' else 1.0
            s, sr = k.create(text, voice=voice, speed=sp, lang='en-us'); sr = int(sr * adj); x = s; d = len(s) / sr
        sf.write(f'vo7/{key}.wav', x, sr)
        meta[key] = {'text': text, 'voice': voice, 'dur': round(d, 2)}
        TM['l'][key] = round(s0 + off, 2); TM['d'][key] = round(d, 2)
        assert off + d < SLEN - .2, (key, off + d)
        print(key, round(d, 2), flush=True)
TM['total'] = round(SLEN * len(SC), 2)
json.dump(meta, open('vo7/meta.json', 'w'), indent=1); json.dump(TM, open('vo7/timing.json', 'w'), indent=1)
print('done', TM['s'], TM['total'])
