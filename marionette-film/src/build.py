"""Build a set (workshop | lane) with its puppets and save it as a .blend."""
import sys, os, time; sys.path.insert(0, os.path.dirname(__file__))
from sets import *; from stage import *
which, out = sys.argv[1], sys.argv[2]; t0 = time.time(); sc = reset(); L = extra(library())
A = Puppet("alder", L)
if which == "workshop":
    world((.05, .07, .12), .18); P = Puppet("pip", L); workshop(L); dust_mesh(L)
    H = giant(L); place(H, (-.30, .1, 4.5), (0, 0, 0))
    lantern(L, "lantern").location = (.62, .10, .741)
    m = mallet(L); m.parent = A.j["haR"]; m.location = (.030 * 1.18, 0, -.092 * 1.18); c = chisel(L); c.parent = A.j["haL"]; c.location = (-.030 * 1.18, 0, -.092 * 1.18)
    dk = [wood("SpareA", (.40, .25, .13), (.19, .095, .04)), wood("SpareB", (.30, .17, .085), (.13, .062, .028)), None]
    for i, (x, y, z, rz) in enumerate([(1.02, 1.35, 1.62, 20), (1.52, 1.10, 1.72, -25), (-1.45, 1.25, 1.70, 30)]):
        q = spare_puppet(P, f"spare{i}", L, dk[i % 2]); q.neutral(); q.hand("R", "relax"); q.hand("L", "relax"); q.place(x, y, z, rz); q.set("head", rx=24, rz=8 - i * 9, ry=6 - 5 * i); q.look(blink=1 if i != 1 else 0); q.set("torso", rx=8)
        q.set("uaR", rx=-6, ry=12 + 5 * i); q.set("uaL", rx=8, ry=-14); q.set("thR", rx=-10); q.set("snR", rx=18); q.set("thL", rx=3); q.set("snL", rx=9)
        for dx in (-.08, .08): make_mesh(f"spareline{i}{dx}", *tube([(x + dx * math.cos(D(rz)), y + dx * math.sin(D(rz)) - .06, z + .54), (x + dx * .4, y, 5.5)], .0017, 5), L.string)
else:
    world((.05, .08, .16), .35); lane(L); m = mallet(L); m.parent = A.j["haR"]; m.location = (.030 * 1.18, 0, -.092 * 1.18)
import bpy
bpy.context.view_layer.update(); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out), compress=True); print("BUILT", which, time.time() - t0)
