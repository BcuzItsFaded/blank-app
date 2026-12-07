#!/usr/bin/env python3
"""Original jungle-ruins scene: Bramble spinning and Ember breathing fire, no narration or captions.

    python3 build.py scene.json [--snap 2,6]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '.claude' / 'animation-skills' / 'kit'))
import anim  # noqa: E402

DUR = 12.0
if __name__ == '__main__':
    spec = {'v': [{'t': 0.0, 'dur': DUR, 'text': ''}], 'dur': DUR}
    anim.build(HERE / 'jungle.html', spec, duration=lambda s: DUR, three=True)
