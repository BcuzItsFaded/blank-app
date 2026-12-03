#!/usr/bin/env python3
"""The Screaming Mummy, vertical 1080x1920 PS1 low-poly, 60 s.

    python3 build.py mummy.json [--snap 5,20,45]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

if __name__ == '__main__':
    anim.build(HERE / 'mummy.html', {'lines': []}, duration=lambda spec: 60.0, three=True)
