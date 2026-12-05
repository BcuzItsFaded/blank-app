#!/usr/bin/env python3
"""Sonic vs The Flash: who is actually faster? 2-min narrated voxel breakdown, vertical 1080x1920.

    python3 build.py breakdown.minecraft.json [--snap 1,20,40]
"""
import sys, json
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

V = json.load(open(HERE / 'audio' / 'voice.json'))
DUR = round(V[-1]['t'] + V[-1]['dur'] + 1.2, 2)
if __name__ == '__main__':
    anim.build(HERE / 'breakdown.html', {'lines': ['', ''], 'v': [{'t': v['t'], 'dur': v['dur'], 'text': v['text']} for v in V], 'dur': DUR}, duration=lambda s: DUR, three=True)
