import json
R=json.load(open('../kok/voS/raw.json'))
A=dict(zip(R,[2.2,5.2,13.6,26.2,27.7,30.4,32.9,40.7,44.6,49.9,54.8,59.4,62.7,66.3,71.2,78,84,87.2,98.9,106,110.3,113.9,125.2,129.5,140.8,144.6,147.2,151.6,164.3,169.4]))
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+R[a][1]<A[b],(a,b)
open('tm.js','w').write('const LN='+json.dumps({k:{'t':A[k],'d':R[k][1],'e':R[k][3]} for k in A})+',TOT=184.5;')
json.dump({'l':A,'d':{k:R[k][1] for k in A},'total':184.5},open('tm.json','w')); print('ok')
