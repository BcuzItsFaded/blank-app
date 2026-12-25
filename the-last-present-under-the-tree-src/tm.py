import json
R=json.load(open('../kok/voP/raw.json'))
A=dict(zip(R,[1,7.2,12,14.3,20.6,27.7,29.7,35.3,39.6,43,48.2,52,57,62.4,67.6,71.6,75.6,80.8,87,90.8,96.8,101,107.2,112,117.4,122,127.2,133.2,138,146.4,154.6]))
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+R[a][1]+.25<A[b],(a,b)
open('tm.js','w').write('const LN='+json.dumps({k:{'t':A[k],'d':R[k][1],'e':R[k][3]} for k in A})+',TOT=161.5;')
json.dump({'l':A,'d':{k:R[k][1] for k in A},'total':161.5},open('tm.json','w')); print('ok')
