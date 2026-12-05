#!/usr/bin/env python3
"""Sonic vs Pikachu voxel race, vertical 1080x1920, 11 s (fan parody, all models original voxels).

    python3 build.py pika.minecraft.json [--snap 1,3,5,8,9.5]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

if __name__ == '__main__':
    anim.build(HERE / 'pika.html', {'lines': ['sonic vs pikachu', 'who wins?']}, duration=lambda s: 12.5, three=True)
