import json,subprocess
R=json.load(open('../kok/voL/raw.json'))
A={'1a':5.7,'1b':8.7,'1c':12.6,'2a':20.0,'2b':23.8,'2c':27.1,'3a':30.9,'3b':38.8,'4a':48.1,'4b':57.9,'5a':61.3,'5b':65.8,'6a':75.3,'6b':82.6,'6c':86.5,'7a':94.0,'7b':100.7,'7c':104.7,'8a':108.0,'8b':112.8,'8c':114.0,'8d':117.1}
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+R[a][1]<A[b]+.05,(a,b)
L={k:{'w':R[k][0],'t':A[k],'d':R[k][1],'e':R[k][3]} for k in A}
open('tm.js','w').write('const LN='+json.dumps(L)+',TOT=124.5;'); json.dump({'l':A,'d':{k:R[k][1] for k in A},'total':124.5},open('tm.json','w')); print('ok')
