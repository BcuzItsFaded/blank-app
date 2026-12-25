"""render.py <shot,shot|all|set:NAME> [--pct 60] [--samples 6] [--n k (k evenly spaced frames)] [--out dir]   resumable; frames are numbered globally at 15 poses/s"""
import argparse, time, os, sys, traceback; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shots_b import *; import shots_a, shots_b
ap = argparse.ArgumentParser(); ap.add_argument("shot"); ap.add_argument("--pct", type=int, default=60); ap.add_argument("--samples", type=int, default=6); ap.add_argument("--n", type=int, default=0); ap.add_argument("--every", type=int, default=1); ap.add_argument("--out", default=f"{ROOT}/build/hobbit"); a = ap.parse_args()
TLN = timeline(); P = [x for x in TLN if a.shot == "all" or x[0].split("_")[0] in a.shot.split(",") or a.shot == "set:" + x[1]]; P.sort(key=lambda x: [w for _, w, _, _ in TLN].index(x[1])); os.makedirs(a.out, exist_ok=True); st = Stage()
for n, w, f0, f1 in P:
    fr = [f for f in range(f0, f1) if f % a.every == 0] if not a.n else [f0 + int((f1 - f0 - 1) * (i + .5) / a.n) for i in range(a.n)]; todo = [f for f in fr if a.n or not os.path.exists(f"{a.out}/f{f:04d}.png")]
    if not todo: continue
    try:
        t0 = time.time(); st.open(w); st.begin(); bpy.context.scene.world.cycles_visibility.camera = w != 'hall'; T = (f1 - f0) / POSE_FPS; fn = getattr(shots_b, n)(st, T); sc = bpy.context.scene; sc.render.resolution_percentage = a.pct; sc.cycles.samples = a.samples; sc.cycles.use_light_tree = False; sc.cycles.denoising_quality = 'BALANCED'; sc.cycles.denoising_prefilter = 'FAST'; sc.cycles.seed = 3; print("SETUP", n, round(time.time() - t0, 1), flush=True)
        for f in todo:
            c = time.time(); fn((f - f0) / POSE_FPS, (f - f0) / max(1, f1 - f0 - 1)); c1 = time.time(); p = f"{a.out}/f{f:04d}.png" if not a.n else f"{a.out}/{n}_{f:04d}.png"; sc.render.filepath = p + ".tmp.png"; bpy.ops.render.render(write_still=True); os.replace(p + ".tmp.png", p); print("FRAME", n, f, round(c1 - c, 1), round(time.time() - c1, 1), flush=True)
    except Exception: print("FAILED", n, flush=True); traceback.print_exc()
