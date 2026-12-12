import json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
LINES = [
  ('l1a', 'Four friends. One ordinary afternoon.'),
  ('l1b', 'And a store that was never really open.'),
  ('l2a', 'Something in the dark has been waiting.'),
  ('l2b', 'It has chosen them.'),
  ('l3',  'Slick oil. Rolling steel. Carts with no one pushing.'),
  ('l4',  'One swing. One surge. And the glass gives way.'),
  ('l5',  'The world goes quiet. Except for a heartbeat... beneath their feet.'),
  ('l6',  'The doors were never doors.'),
  ('l7',  'Installation... complete.'),
]
meta = {}
for name, text in LINES:
    s, sr = k.create(text, voice='af_heart', speed=0.88, lang='en-us')
    sf.write(f'vo/{name}.wav', s, sr)
    meta[name] = {'text': text, 'dur': len(s) / sr, 'sr': sr}
    print(name, round(len(s) / sr, 2), flush=True)
json.dump(meta, open('vo/meta.json', 'w'), indent=1)
print('done')
