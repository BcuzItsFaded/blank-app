"""Finds each voiceover inside a finished MP4 and reports how far it sits from where the mouths expect it.
Usage: python tools/check_sync.py out/video.mp4 beats.json"""
import json, subprocess, sys, numpy as np
SR = 8000
load = lambda f: np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout, np.float32)
mix = load(sys.argv[1]); worst = 0
for b in json.load(open(sys.argv[2])):
    v = load("public/" + b["file"]); v = v[int(b["start"]*SR):int(b["end"]*SR)]
    a = max(0, int((b["at"]-.5)*SR)); seg = mix[a:a+len(v)+SR]; n = len(seg)+len(v)
    c = np.fft.irfft(np.fft.rfft(seg,n)*np.conj(np.fft.rfft(v,n)),n)[:SR]
    off = (a+int(c.argmax()))/SR - b["at"]; worst = max(worst, abs(off))
    print(f"{b['line']:10} expected {b['at']:6.2f}s  offset {off*1000:+5.0f} ms  level {20*np.log10(np.sqrt((v**2).mean())):.1f} dB")
print(f"worst offset {worst*1000:.0f} ms"); sys.exit(worst > .06)
