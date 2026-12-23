import json
R=json.load(open('../kok/vo43/raw.json'))
ST=[0,15.0,27.8,41.2,60.6,76.3,90.1,104.5]; TOT=120.0
A=dict(zip("1a 1b 1c 2a 2b 3a 3b 3c 3d 4a 4b 4c 4d 5a 5b 5c 6a 6b 6c 7a 7b 8a 8b".split(),
[.9,5.3,10.9,16.7,20.1,29.6,33.9,36.9,38.8,42.3,46.1,52.75,57.5,61.5,68.75,73.0,78.3,82.6,84.5,94.5,98.9,105.3,113.3]))
assert set(A)==set(R)
T={'s':ST,'l':A,'d':{k:R[k][1] for k in A},'t':{k:R[k][2] for k in A},'w':{k:R[k][0] for k in A},'total':TOT}
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+T['d'][a]+.15<A[b],(a,b)
json.dump(T,open('../kok/vo43/timing.json','w'),indent=1); print('ok')
