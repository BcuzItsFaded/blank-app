#!/usr/bin/env python3
"""Bramble vs Ember (original mascots), vertical 1080x1920 voxel battle with narration.

    python3 build.py bramble.json [--snap 5,20,45]
"""
import sys, json
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

V = json.load(open(HERE / 'audio' / 'voice.json'))
DUR = round(V[-1]['t'] + V[-1]['dur'] + 2.0, 2)

if __name__ == '__main__':
    spec = {'v': [{'t': v['t'], 'dur': v['dur'], 'text': v['text']} for v in V], 'dur': DUR}
    anim.build(HERE / 'fight.html', spec, duration=lambda s: DUR, three=True)
