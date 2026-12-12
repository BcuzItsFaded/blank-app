#!/usr/bin/env python3
"""usage: contact_sheet.py <projectDir> -> build/sheet.png from build/test_*.png (sorted by time) for quick visual QA"""
import sys, os, glob, re
from PIL import Image
b = os.path.join(sys.argv[1], "build"); fs = sorted(glob.glob(os.path.join(b, "test_*.png")), key=lambda f: float(re.findall(r"test_([\d.]+)\.png", f)[0]))
ims = [Image.open(f) for f in fs]; h = 420; ims = [i.resize((int(i.width * h / i.height), h)) for i in ims]; per = 6
rows = [ims[i:i + per] for i in range(0, len(ims), per)]; W = max(sum(i.width for i in r) for r in rows); sheet = Image.new("RGB", (W, h * len(rows)))
for ri, r in enumerate(rows):
    x = 0
    for i in r: sheet.paste(i, (x, ri * h)); x += i.width
sheet.save(os.path.join(b, "sheet.png")); print(os.path.join(b, "sheet.png"))
