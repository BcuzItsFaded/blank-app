#!/usr/bin/env python3
"""PS1-style low-poly survival scene, horizontal 1920x1080, 60 s.

    python3 build.py survival.ps1.json [--snap 5,20,45]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

if __name__ == '__main__':
    anim.build(HERE / 'survival.html', {'lines': []}, duration=lambda spec: 60.0, three=True)
