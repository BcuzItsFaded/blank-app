"""Cut the exposures together: assemble.py <frames_dir> <mix.wav> <out.mp4> [--size 1080x1920] [--step 1]

Finishing (grain, vignette, sharpening) is applied per exposure at 12 poses a
second, then each exposure is held for 2-3 frames to make a true 30 FPS file.
"""
import argparse
import os
import subprocess
import sys
import tempfile

from audio.mix import shot_table

ap = argparse.ArgumentParser()
ap.add_argument("frames")
ap.add_argument("audio")
ap.add_argument("out")
ap.add_argument("--size", default="1080x1920")
ap.add_argument("--step", type=int, default=1, help="rough cuts: only every n-th exposure exists")
a = ap.parse_args()
w, h = a.size.split("x")

S, total = shot_table()
missing, files = [], []
for sid, (_, n, _) in S.items():
    for i in range(0, int(round(n * 12)), a.step):
        p = os.path.abspath(os.path.join(a.frames, sid, f"{i:04d}.png"))
        (files if os.path.exists(p) else missing).append(p)
if missing:
    sys.exit(f"{len(missing)} exposures missing, first: {missing[0]}")

with tempfile.TemporaryDirectory() as tmp:
    for k, p in enumerate(files):
        os.symlink(p, os.path.join(tmp, f"{k:05d}.png"))
    vf = (f"scale={w}:{h}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv444p,unsharp=5:5:0.45:3:3:0,"
          "eq=contrast=1.03:saturation=1.04,vignette=PI/11,noise=alls=5:allf=t,"
          f"fps=30,fade=t=in:st=0:d=0.5,fade=t=out:st={total - 0.8}:d=0.8,format=yuv420p")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", f"12/{a.step}", "-i", os.path.join(tmp, "%05d.png"), "-i", a.audio,
                    "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-profile:v", "high", "-r", "30", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                    "-c:a", "aac", "-b:a", "256k", "-t", str(total), "-movflags", "+faststart", a.out], check=True)
print("wrote", a.out, "exposures", len(files), "length", total)
