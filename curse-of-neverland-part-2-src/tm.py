import json
R=json.load(open('../kok/vo44/raw.json'))
ST=[0,14.8,33.2,49.2,63.8,78.8,93.6,105.0]; TOT=121.5
A=dict(zip("1a 1b 1c 2a 2b 3a 3b 3c 3d 4a 4b 5a 5b 5c 5d 6a 6b 6c 7a 7b 8a 8b 8c".split(),
[1.2,6.5,9.3,20.9,25.5,33.7,38.2,39.7,45.4,50.0,58.0,66.8,72.4,74.4,76.2,82.6,85.6,90.4,94.2,102.9,105.4,110.6,114.8]))
assert set(A)==set(R)
T={'s':ST,'l':A,'d':{k:R[k][1] for k in A},'t':{k:R[k][2] for k in A},'w':{k:R[k][0] for k in A},'total':TOT}
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+T['d'][a]+.15<A[b],(a,b)
json.dump(T,open('../kok/vo44/timing.json','w'),indent=1); print('ok')
