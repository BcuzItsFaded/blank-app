"""Quick look at a set: setcheck.py <in|front|ex|dawn> <out.png> <w> <h> <spp> <threads>"""
import sys, time
import bpy
from clay import cast, sets, studio as T
from clay.sculpt import move, rot
which, out = sys.argv[1:3]
w, h, spp, th = map(int, sys.argv[3:7])
t = time.time()
s = T.reset(th)
s.render.resolution_x, s.render.resolution_y, s.cycles.samples = w, h, spp
if which in ("in", "front"):
    T.world((0.10, 0.14, 0.26), 0.35)
    sets.interior(); sets.pendulum(8); sets.ovenlight(); sets.sky(y=8.0)
    sets.plate("plate", move(0.1, 0.52, 0.90))
    T.light("moon", "AREA", (1.6, 5.2, 4.6), 420, (.45, .62, 1), 1.2, (0.0, 0.3, 0.8))
    T.light("fill", "AREA", (-1.2, -2.2, 3.9), 30, (.75, .62, .75), 2.0, (0, 0.8, 1))
    if which == "in":
        cast.otto(dict(x=-0.35, y=1.35, yaw=8, hr=(-0.55, -0.5, 1.15), curl_r=0.9))
        sets.lantern("lan", move(-0.85, 0.82, 1.2), 34)
        T.camera((-0.2, -2.35, 1.75), (0.0, 1.6, 1.85), 62, focus=(0, 1.2, 1.6), fstop=8)
    else:
        sets.stool(move(0.35, -0.18, 0))
        cast.pip(dict(x=0.35, y=-0.18, z=0.48, yaw=180, mouth="ee", hr=(0.0, -0.36, 0.33)))
        sets.lantern("lan", move(-0.45, 0.95, 1.5), 34)
        T.camera((-0.45, 2.1, 1.75), (0.25, -0.6, 1.15), 50, focus=(.35, .05, 1.0), fstop=5)
else:
    dawn = which == "dawn"
    T.FOG = ((.62, .42, .36) if dawn else (.05, .085, .19), 9, 24, 0.75)
    T.world((.55, .5, .6) if dawn else (0.10, 0.15, 0.32), 0.55 if dawn else 0.35)
    sets.exterior(dawn); sets.sign(4); sets.smoke(1.0); sets.sky(0, dawn)
    cast.mum(dict(x=0.4, y=6.3, z=-0.1, lid=0.1 if dawn else 1.0, look=(0, 14)))
    T.light("moon", "SUN", (0, 0, 9), 3.0 if dawn else 1.1, (1, .72, .5) if dawn else (.5, .66, 1), 0.09, (3.2, 5.5, 0) if not dawn else (-6, 5, 5))
    T.camera((-0.7, -8.6, 1.9), (0.1, 1.5, 2.75), 47, focus=(0, 0.2, 1.4), fstop=4)
print("BUILD", round(time.time() - t, 1), flush=True)
t = time.time(); s.render.filepath = out; bpy.ops.render.render(write_still=True)
print("RENDER", which, round(time.time() - t, 1), flush=True)
