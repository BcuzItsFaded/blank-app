#!/usr/bin/env python3
"""Escape Anomaly Stories ep1 - The Last Customer, horizontal 1920x1080, 180 s.

    python3 build.py ep1.json [--snap 5,20,45]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

if __name__ == '__main__':
    anim.build(HERE / 'ep1.html', {'lines': []}, duration=lambda spec: 180.0, three=True)
