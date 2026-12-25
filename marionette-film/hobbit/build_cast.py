"""Carve one group of the cast and save it: build_cast.py <group> <out.blend>"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); t0 = time.time()
from beasts import *; from stage import reset
g, out = sys.argv[1], sys.argv[2]; reset(); L = hlib(library())
def dw(i, **k): nm, h, b, l = HOODS[i]; return Fig("dwarf", L, nm, hood=h, beard=b, blen=l, i=i, **k)
if g == "a": Fig("bilbo", L); Fig("bilbo", L, "frodo", frodo=1); Fig("gollum", L)
elif g == "b": Fig("gandalf", L); Fig("bard", L)
elif g == "c": Fig("king", L); Fig("elf", L, tint=0); Fig("elf", L, "elf2", tint=1)
elif g == "d":
    dw(0, thorin=1); dw(1); dw(2, fork=True)
    for i in range(3, 12): dwarf_from(HOODS[1 + i % 2][0], i, L)
    dw(12, fat=.13)
elif g == "e": Fig("goblin", L); [Fig("goblin", L, f"goblin{i}", i=i) for i in (1, 2)]; [Fig("troll", L, f"troll{i}", i=i) for i in range(3)]
elif g == "f": Dragon("smaug", L); Eagle("eagle", L); Spider("spider", L); Quad("wolf", L); Quad("wolf2", L, i=1); Quad("bear", L, bear=1); Thrush("thrush", L)
for o in bpy.data.objects: o.use_fake_user = True
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out), compress=False); print("CAST", g, round(time.time() - t0, 1), sum(len(m.polygons) for m in bpy.data.meshes))
