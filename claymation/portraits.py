"""Character reference sheet renders: portraits.py <otto|pip|mum> <out.png> [angle] [w] [h] [spp] [threads]"""
import json, sys, time
import bpy
from clay import cast, studio as T
who, out = sys.argv[1:3]
yaw = float(sys.argv[3]) if len(sys.argv) > 3 else 0
w, h, spp, th = (list(map(int, sys.argv[4:8])) + [420, 640, 24, 2][len(sys.argv[4:8]):])
pose = json.loads(sys.argv[8]) if len(sys.argv) > 8 else {}
t = time.time()
s = T.reset(th)
s.render.resolution_x, s.render.resolution_y = w, h
s.cycles.samples = spp
T.world((0.5, 0.55, 0.65), 0.25)
k = {"otto": 1.0, "pip": 0.42, "mum": 2.9}[who]
bd = T.clay("backdrop", "#8d8378", prints=0, dents=0.4)
T.show("floor", [T.S.box((0, 0, -0.05 * k), (6 * k, 6 * k, 0.05 * k), r=0.02 * k)], bd, res=0.045 * k, lump=0)
pose["yaw"] = yaw
getattr(cast, who)(pose)
print("sculpt", round(time.time() - t, 1), "s")
T.light("key", "AREA", (-2.2 * k, -3 * k, 3.4 * k), 170 * k * k, (1, .88, .72), 1.0 * k, (0, 0, k))
T.light("rim", "AREA", (2.6 * k, 1.8 * k, 3.0 * k), 150 * k * k, (.55, .7, 1), 1.0 * k, (0, 0, 1.2 * k))
T.light("fill", "AREA", (3 * k, -3 * k, 1.5 * k), 40 * k * k, (.8, .85, 1), 2 * k, (0, 0, k))
T.camera((0, -6.6 * k, 1.55 * k), (0, 0, 1.12 * k), 24, focus=(0, -0.35 * k, k), fstop=11)
s.render.filepath = out
bpy.ops.render.render(write_still=True)
print("DONE", who, round(time.time() - t, 1), "s")
