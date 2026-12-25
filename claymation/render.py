"""Render shots: render.py --shots s01,s02 --out DIR [--size 720x1280] [--spp 12] [--threads 4] [--at 0.5,2.0]

One exposure per 1/12 s. Finished exposures are skipped, so a render can be
stopped and resumed. --at renders only the exposures nearest those times.
"""
import argparse, os, sys, time

ap = argparse.ArgumentParser()
ap.add_argument("--shots", default="all")
ap.add_argument("--out", required=True)
ap.add_argument("--size", default="720x1280")
ap.add_argument("--spp", type=int, default=12)
ap.add_argument("--threads", type=int, default=4)
ap.add_argument("--at", default="")
ap.add_argument("--part", default="0/1", help="k/n: render every n-th exposure starting at k")
a = ap.parse_args()

import bpy
from clay import studio as T
from film import shots as F

w, h = map(int, a.size.split("x"))
k, n = map(int, a.part.split("/"))
want = None if a.shots == "all" else a.shots.split(",")
cur = None
for sid, kind, length, _ in F.SHOTS:
    if want and sid not in want:
        continue
    os.makedirs(os.path.join(a.out, sid), exist_ok=True)
    frames = range(int(round(length * F.FPS)))
    if a.at:
        frames = [min(len(frames) - 1, int(float(x) * F.FPS)) for x in a.at.split(",")]
    frames = [i for i in frames if i % n == k and not os.path.exists(os.path.join(a.out, sid, f"{i:04d}.png"))]
    if not frames:
        continue
    # A fresh set per shot keeps props and lights from leaking between shots.
    s = T.reset(a.threads)
    T.FOG = None
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples = w, h, a.spp
    F.SET_BUILD[kind]()
    for i in frames:
        t0 = time.time()
        getattr(F, sid)(i / F.FPS, i)
        t1 = time.time()
        s.cycles.seed = i
        path = os.path.join(a.out, sid, f"{i:04d}.png")
        s.render.filepath = path + ".part.png"
        bpy.ops.render.render(write_still=True)
        os.replace(path + ".part.png", path)
        print(f"FRAME {sid} {i} pose {t1 - t0:.1f}s render {time.time() - t1:.1f}s", flush=True)
