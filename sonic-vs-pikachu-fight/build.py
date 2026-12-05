#!/usr/bin/env python3
"""Sonic vs Pikachu: fight to the death, 2-min narrated voxel battle, vertical 1080x1920.

    python3 build.py fight.minecraft.json [--snap 1,20,40]
"""
import sys, json
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

V = json.load(open(HERE / 'audio' / 'voice.json'))
DUR = round(V[-1]['t'] + V[-1]['dur'] + 1.2, 2)
if __name__ == '__main__':
    anim.build(HERE / 'fight.html', {'lines': ['', ''], 'v': [{'t': v['t'], 'dur': v['dur'], 'text': v['text']} for v in V], 'dur': DUR}, duration=lambda s: DUR, three=True)
