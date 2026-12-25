"""Character sheets: sheet.py <group> <out.png>"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); t0 = time.time()
from beasts import *; from stage import *
g, out = sys.argv[1], sys.argv[2]; sc = reset(1500, 1000, 12, 60); sc.cycles.use_light_tree = False; world((.12, .13, .16), .6); L = hlib(library())
v, f = rbox((60, 60, .1), .01, 1); make_mesh("fl", v - [0, 0, .05], f, L.floor); c = Cam(50, 11); key = 160
def row(P, dx, x0=None):
    for i, q in enumerate(P):
        q.neutral(); q.hand("R", "relax"); q.hand("L", "relax"); q.place((i - (len(P) - 1) / 2) * dx, 0, rz=8)
        q.aim_strings(lambda k: None)
if g == "heroes": P = [Fig("gandalf", L), Fig("bilbo", L), Fig("dwarf", L, "thorin", hood=HOODS[0][1], beard=HOODS[0][2], blen=.34, thorin=1), Fig("dwarf", L, "balin", hood=HOODS[2][1], beard=HOODS[2][2], blen=.33, i=1), Fig("dwarf", L, "bombur", hood=HOODS[12][1], beard=HOODS[12][2], blen=.24, i=2, fat=.12)]; row(P, .62); P[0].hand("R", "grip"); P[0].place(-1.35, .1, rz=14); c.shoot((0, -5.2, 1.1), (0, 0, .92), lens=70)
elif g == "folk": P = [Fig("bard", L), Fig("king", L), Fig("elf", L), Fig("goblin", L), Fig("gollum", L), Fig("bilbo", L, "frodo", frodo=1)]; row(P, .60); c.shoot((0, -5.2, 1.1), (0, 0, .92), lens=66)
elif g == "troll": P = [Fig("troll", L)]; row(P, 1); P[0].look(jaw=.5); c.shoot((0, -5.6, 1.4), (0, 0, 1.0), lens=60)
elif g == "smaug":
    s = Dragon("smaug", L); s.spine([(0, 0, 2.2), (.3, 1.0, 1.9), (1.2, 2.3, 1.0), (1.0, 4.2, 1.15), (-1.0, 5.8, 1.0), (-3.4, 4.6, .4), (-3.8, 2.4, .25), (-2.6, 1.0, .2)]); s.headpose(1.35, rx=8, rz=-28, jaw=.5); s.wings(1.0, 10, up=48, fold=.15, outer=12); s.legs(1.0, 9, 17); c.shoot((-1.6, -7.5, 2.4), (-.4, 1.5, 1.7), lens=36); key = 900
elif g == "beasts":
    e = Eagle("eagle", L); e.place(-1.2, .4, 1.5, 25); e.flap(18, 12); w = Quad("wolf", L); w.place(.55, 0, .56, 50); w.run(.3); w.set("jaw", rx=18); b = Quad("bear", L, bear=1); b.place(1.55, .7, .62, 40, k=1.35); b.run(0, amp=.4); q = Spider("spider", L); q.place(-.5, -.5, .42, 20); q.legs(0); t = Thrush("thrush", L); t.place(.05, -1.9, .95, 40); c.shoot((0, -5.4, 1.5), (0, 0, .95), lens=52)
k = 5 if g == "smaug" else 1; light('AREA', (-2.4 * k, -3 * k, 3.4 * k), (0, 0, 1), key * k, (1, .86, .68), 1.2 * k); light('AREA', (2.8 * k, 1.8 * k, 2.6 * k), (0, 0, 1), key * k, (.55, .7, 1), 1.0 * k); light('AREA', (2.2 * k, -3 * k, 1.2 * k), (0, 0, .9), key * k * .2, (1, .9, .8), 2 * k)
print(g, "built", round(time.time() - t0, 1), sum(len(o.data.polygons) for o in sc.objects if o.type == 'MESH'), flush=True); sc.render.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print("render", time.time() - t)
