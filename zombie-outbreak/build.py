#!/usr/bin/env python3
"""/minecraft outbreak: a 60 s horizontal (1920x1080) voxel escape from a zombie outbreak.

    python3 build.py outbreak.minecraft.json [--snap 5,15,33]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

DEFAULTS = {'lines': []}
DURATION = 60.0

if __name__ == '__main__':
    anim.build(HERE / 'outbreak.html', DEFAULTS, duration=lambda spec: DURATION, three=True)
