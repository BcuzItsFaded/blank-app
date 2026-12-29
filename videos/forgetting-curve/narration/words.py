# Word onsets: split each line at measured pauses, then spread words by letter count.
import json,re,numpy as np,soundfile as sf
x,sr=sf.read('assets/audio/narration.wav');h=int(sr*.01)
env=np.array([np.abs(x[i:i+h]).max() for i in range(0,len(x)-h,h)])
out={}
for m in json.load(open('narration/timing.json')):
    a,b=int(m['start']*100),int(m['end']*100);q=env[a:b]<.035
    runs=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]:j+=1
            if i>5 and j<len(q)-6:runs.append((j-i,i,j))
            i=j
        else:i+=1
    ph=[p for p in re.split(r'(?<=[.,?])\s+',m['text']) if p]
    cut=sorted(sorted(runs,reverse=True)[:len(ph)-1],key=lambda r:r[1])
    s=[0]+[c[2] for c in cut];e=[c[1] for c in cut]+[len(q)]
    ws=[]
    for p,s0,e0 in zip(ph,s,e):
        w=p.split();L=[len(re.sub(r'\W','',k))+1.5 for k in w];c=np.cumsum([0]+L)/sum(L)
        ws+=[(k,round(m['start']+(s0+(e0-s0)*f)/100,2)) for k,f in zip(w,c)]
    out[m['id']]=ws;print(m['id'],[c[0] for c in cut],' '.join(f'{k}@{t}' for k,t in ws))
json.dump(out,open('narration/words.json','w'))
