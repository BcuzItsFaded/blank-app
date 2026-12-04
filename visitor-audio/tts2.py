import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
N, A, M, W, TV = ('af_heart', .88), ('af_sky', .85), ('am_adam', .9), ('af_nicole', .8), ('bf_emma', .95)
LINES = [
 ('n1a', N, "It's two seventeen in the morning, when a deafening explosion shakes your house."),
 ('n1b', N, "You rush into your backyard... and discover a small spacecraft, buried in your garden."),
 ('n1c', N, "Something inside... is moving."),
 ('n2a', N, "A frightened alien crawls from the wreckage. Pale blue skin. Enormous eyes. An injured shoulder."),
 ('n2b', N, "Instead of attacking, it raises its hands."),
 ('n2c', N, "A strange device around its neck translates its words."),
 ('a2',  A, "Please... help me."),
 ('n3a', N, "You bring the creature into your garage, keeping a cautious distance, while offering water and medical supplies."),
 ('n3b', N, "It examines your belongings with curiosity."),
 ('n3c', N, "And for a moment, you realize... it's just as frightened of you, as you are of it."),
 ('n4a', N, "The alien explains that its spacecraft was attacked while traveling through Earth's atmosphere."),
 ('n4b', N, "Something is hunting it."),
 ('n4c', N, "And whatever destroyed its ship, is coming to finish the job."),
 ('n5a', N, "Three black vehicles suddenly park outside your house. Men in identical suits approach your front door."),
 ('m5',  M, "We're investigating a gas explosion. Have you noticed anything unusual?"),
 ('a5',  W, "Those aren't humans."),
 ('n6a', N, "The alien needs copper wire, a battery, and several electronic components, to repair its emergency escape pod."),
 ('n6b', N, "You gather everything from your garage. Meanwhile, the mysterious visitors begin searching your backyard."),
 ('n7a', N, "The escape pod finally activates. As the strangers break through your back door, the alien climbs inside."),
 ('a7',  A, "If they return... press this."),
 ('n7b', N, "The pod disappears into the night sky."),
 ('n8a', N, "The following morning, everything seems normal. You turn on the television."),
 ('tv8', TV, "Breaking news. Thousands of mysterious objects have entered Earth's atmosphere."),
 ('n8b', N, "Suddenly... the metallic device begins glowing."),
 ('a8a', A, "You helped me. Now let me help you."),
 ('a8b', A, "Get underground. You have six minutes."),
]
meta = {}
for name, (voice, sp), text in LINES:
    s, sr = k.create(text, voice=voice, speed=sp, lang='en-gb' if voice.startswith('b') else 'en-us')
    sf.write(f'vo2/{name}.wav', s, sr)
    meta[name] = {'text': text, 'voice': voice, 'dur': round(len(s) / sr, 2), 'sr': sr}
    print(name, voice, meta[name]['dur'], flush=True)
json.dump(meta, open('vo2/meta.json', 'w'), indent=1)
print('done')
