"""Places every VO line on the 6:00 timeline -> build/timeline.json.  Pauses absorb whatever speech leaves over."""
import os, json, subprocess
from lines import SCENES
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOTAL = 360.0
LEAD, TAIL, GAP = 0.7, 0.55, 0.28
# fixed dramatic pauses, seconds BEFORE line j of scene i
BEFORE = {(1, 3): .5, (1, 4): .45, (1, 5): 1.0, (4, 5): .5, (5, 7): .55, (6, 2): .35, (9, 2): .6, (10, 3): .45, (11, 2): 1.1, (11, 3): 3.2, (4, 6): .8, (9, 3): .6, (12, 11): 1.0}
END = {1: 2.2, 12: 3.2}     # longer holds after the last line
def dur(i, j):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{ROOT}/assets/vo/s{i:02d}-{j:02d}.wav"]))
D = [[dur(i, j) for j in range(len(sc))] for i, sc in enumerate(SCENES, 1)]
fixed = sum(BEFORE.values()) + sum(END.values()) + sum(map(sum, D))
flex = [(LEAD if j == 0 else GAP) for i, sc in enumerate(SCENES, 1) for j in range(len(sc)) if (i, j) not in BEFORE] + [TAIL for i in range(1, 13) if i not in END]
k = (TOTAL - fixed) / sum(flex)
print("speech", round(sum(map(sum, D)), 1), "pause scale", round(k, 2))
out, t = [], 0.0
for i, sc in enumerate(SCENES, 1):
    c, L = 0.0, []
    for j, (who, text) in enumerate(sc):
        c += BEFORE.get((i, j), (LEAD if j == 0 else GAP) * k)
        L.append({"who": who, "text": text, "t": round(c, 3), "dur": round(D[i-1][j], 3)})
        c += D[i-1][j]
    c += END.get(i, TAIL * k)
    out.append({"i": i, "start": round(t, 2), "dur": round(round(t + c, 2) - round(t, 2), 2), "lines": L})
    t += c
out[-1]["dur"] = round(TOTAL - out[-1]["start"], 2)
json.dump(out, open(f"{ROOT}/build/timeline.json", "w"), indent=1)
for s in out:
    print(s["i"], f'{int(s["start"]//60)}:{s["start"]%60:05.2f}', s["dur"], [(l["t"], " ".join(l["text"].split()[:3])) for l in s["lines"]])
