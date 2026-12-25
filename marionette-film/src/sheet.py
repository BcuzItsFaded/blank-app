"""Character reference sheet."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import time; t0 = time.time()
from sculpt import *; from materials import *; from puppet import *; from stage import *
out = sys.argv[1]; pct = int(sys.argv[2]) if len(sys.argv) > 2 else 50
sc = reset(1200, 1500, 32, pct); world((.10, .11, .13), .5); L = library()
A = Puppet("alder", L, strings=False); P = Puppet("pip", L, strings=False)
print("built", time.time() - t0, sum(len(o.data.polygons) for o in sc.objects if o.type == 'MESH'))
v, f = rbox((6, 6, .1), .01, 1); make_mesh("fl", v[:, [0, 1, 2]] - [0, 0, .05], f, L.floor)
light('AREA', (-2.2, -2.6, 3), (0, 0, 1), 160, (1, .86, .68), 1.0); light('AREA', (2.6, 1.6, 2.4), (0, 0, 1), 170, (.55, .7, 1), .8); light('AREA', (1.8, -3, 1), (0, 0, .9), 25, (1, .9, .8), 2)
for q in (A, P): q.neutral(); q.hand("R", "relax"); q.hand("L", "relax")
A.place(-.42, 0, rz=12); P.place(.48, -.1, rz=-14); P.hand("L", "open"); P.set("uaL", rx=-20, ry=-70); P.set("faL", rx=-60)
c = Cam(50, 8)
def shot(n, *a, **k): c.shoot(*a, **k); sc.render.filepath = f"{out}_{n}.png"; t = time.time(); bpy.ops.render.render(write_still=True); print(n, time.time() - t)
shot("full", (0, -4.6, 1.15), (0, 0, .87), lens=70)
A.place(0, 0); P.place(3, 0)
shot("alder", (-.45, -1.6, 1.55), (0, -.1, 1.50), lens=90)
A.place(3, 0); P.place(0, 0); P.look(jaw=.6, brow=.6, pitch=8, yaw=10)
shot("pip", (.35, -1.35, .92), (0, -.05, .80), lens=90)
