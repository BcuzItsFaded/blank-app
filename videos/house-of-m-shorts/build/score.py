"""Original score for each Short, played on the episode score's synthesized instruments.  score.py short1|short2"""
import json, os, sys, numpy as np
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = f"{B}/{sys.argv[1]}"; TL = json.load(open(R + "/build/timeline.json")); TOTAL = TL[-1]["start"] + TL[-1]["dur"]
src = open(f"{B}/../house-of-m/build/score.py").read(); head, room = src.split("# 1 cold open")[0], src.split("# room\n")[1].split("# hard silences")[0]
head = head.replace('open(f"{R}/build/timeline.json")', f'open("{R}/build/timeline.json")').replace("N = 360 * SR", f"N = int({TOTAL} * SR)").replace("360.0", str(TOTAL)); exec(head); R = f"{B}/{sys.argv[1]}"   # head points R at the wrong folder
L = lambda i, j=0: T[i-1]["start"] + T[i-1]["lines"][j]["t"]
def tension(s, e):
    drone("D1", s, e-s, .11, 1, .4); strings(["D3","G#3","C4"], s, e-s, .028, 2, .4, 1200, 6); t = s+.1
    while t < e-.4: heart(t, .42); t += .95
def piano_sad(s, e):
    for k, n in enumerate(("A4","E4","C5","B4","G4","A4","D4","F4","E4","C4","A4","E4")): (piano(n, s+.2+k*.8, .16, 3.5, .15) if s+.2+k*.8 < e-.4 else None)
    for k, n in enumerate(("A2","F2","C3","G2")): (piano(n, s+.2+k*2.4, .17, 4.5, -.2) if s+.2+k*2.4 < e-.4 else None)
    strings(["A2","E3","C4"], s, e-s+.3, .022, 1.5, .8, 900)
def triumph(s, e):
    P = [["D3","A3","D4","F#4"],["Bb2","F3","Bb3","D4"],["C3","G3","C4","E4"]]; t = s; k = 0; boom(s, .7)
    while t < e-.3:
        brass(P[k%3][1:], t, min(2, e-t), .045); strings(P[k%3], t, min(2.3, e-t+.2), .03, .2, .4, 2200)
        for d in (0, 1, 1.5): (taiko(t+d, .34) if t+d < e-.3 else None)
        t += 2; k += 1
def warm(s, e):
    P = [["F3","A3","C4","E4"],["C3","G3","B3","E4"],["Bb2","F3","A3","D4"]]; t = s; k = 0
    while t < e-.3:
        strings(P[k%3], t, min(3, e-t+.3), .028, .5, .8, 1500)
        for q, n in enumerate(P[k%3]*2): (piano(n[:-1]+str(int(n[-1])+1), t+q*.33, .08, 2, .2) if q < 7 and t+q*.33 < e-.3 else None)
        t += 2.6; k += 1
def motif(s, e, hot=False):
    t = s; k = 0; drone("E2", s, e-s, .07, .5, .4)
    while t < e-.2:
        if k % (4 if hot else 8) == 0: taiko(t, .36)
        if k % 8 in (3, 6): taiko(t, .22, 88, .3)
        tick(t, .06+.05*(k%4 == 0), (-1)**k*.4)
        if k % 2 == 0: piano(["E5","B4","C5","F#4"][(k//2)%4], t, .09, 2, -.3, .8)
        if hot and k % 8 == 0: brass([["D3","F3","A3"],["Bb2","D3","F3"]][(k//8)%2], t, .9, .04)
        t += .2 if hot else .25; k += 1
def sorrow(s, e):
    C = [["A2","E3","A3","C4"],["F2","C3","A3","C4"],["C3","G3","C4","E4"],["E2","B2","G#3","D4"]]; t = s; k = 0
    while t < e-1.2: strings(C[k%4], t, min(3.4, e-t), .034, .8, 1, 1200); t += 2.7; k += 1
    for q, n in enumerate(("E4","C5","B4","A4","G4","E4")): (piano(n, s+.4+q*1.35, .12, 3.5, .1) if s+.4+q*1.35 < e-1.6 else None)
    piano("A2", e-1.15, .28, 1.2, -.1, .8); piano("A4", e-1.15, .2, 1.2, .1, .8)
if sys.argv[1] == "short1":
    W = L(4, 2); tension(0, st[1]); piano_sad(st[1], st[2]); triumph(L(3), L(3, 3)-.1); warm(L(3, 3)-.1, L(3, 4)); motif(L(3, 4), st[3], True); tension(st[3], W-.2); sorrow(L(5)-.1, TOTAL); O = L(5)
else:
    W = L(5, 3); tension(0, st[1]); triumph(L(2)+1.6, L(2, 2)); warm(L(2, 2), st[2]); motif(st[2], L(3, 3)-.1); motif(L(3, 3)-.1, st[3], True)
    strings(["A4"], st[3], L(4, 2)-st[3], .022, .5, .1, 2600); boom(L(4, 2), .7); motif(L(4, 3)-.1, st[4]); tension(st[4], W-.2); sorrow(L(6)-.1, TOTAL); O = L(6)
S = W + .95; noise(W-.2, 1.1, 80, 5000, .13, 1, .1); boom(S, .9); metal(S, .12, 110)
exec(room)
g = np.ones(N); i, f, j = int((S+.4)*SR), int(.3*SR), int((O-.05)*SR); g[i:i+f] *= np.linspace(1, 0, f); g[i+f:j] = 0
f = int(.5*SR); g[-f:] *= np.linspace(1, 0, f); mix = .5*np.tanh(mix*g*1.15)/1.15
os.makedirs(R + "/assets/score", exist_ok=True); w = f"/tmp/claude-0/s/718547039315/scratchpad/{sys.argv[1]}-score.wav"; sf.write(w, mix.T, SR); os.system(f"ffmpeg -v error -y -i {w} -b:a 192k {R}/assets/score/score.mp3"); print(sys.argv[1], "score", round(TOTAL, 1), "s, peak", np.abs(mix).max().round(2))
