"""Mixes index.html's audio clips to a wav, so sound changes don't need a new picture render.  mix.py OUT.wav"""
import re, subprocess, sys, os, numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; out = np.zeros((360*SR, 2)); cache = {}
for m in re.finditer(r"<audio [^>]*>", open(R + "/index.html").read()):
    g = lambda k: re.search(k + r'="([^"]*)"', m[0])[1]
    f = g("src")
    if f not in cache: cache[f] = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{R}/{f}", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]), np.float32).reshape(-1, 2)
    a = int(float(g("data-start"))*SR); x = cache[f][:int(float(g("data-duration"))*SR)][:len(out)-a]; out[a:a+len(x)] += x*float(g("data-volume"))
print("peak", np.abs(out).max().round(3)); sf.write(sys.argv[1], out, SR, subtype="FLOAT")
