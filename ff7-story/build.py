#!/usr/bin/env python3
"""Final Fantasy VII (1997), full story explained. Vertical 1080x1920 PS1 low-poly with narration.

    python3 build.py ff7.lowpoly.json [--snap 5,20,45]
The page is head.html + p1.js (engine, people) + p2.js (environments) + p3.js (shots, text, frame) + tail.html.
"""
import sys, json
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

V = json.load(open(HERE / 'audio' / 'voice.json'))
DUR = round(V[-1]['t'] + V[-1]['dur'] + 2.0, 2)

if __name__ == '__main__':
    (HERE / 'ff7.html').write_text(''.join((HERE / f).read_text() for f in ('head.html', 'p1.js', 'p2.js', 'p3.js', 'tail.html')))
    spec = {'mc': False, 'v': [{'t': v['t'], 'dur': v['dur'], 'text': v['text']} for v in V], 'dur': DUR}
    anim.build(HERE / 'ff7.html', spec, duration=lambda s: DUR, three=True)
