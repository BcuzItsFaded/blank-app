import json
R=json.load(open('../kok/vo42/raw.json'))
ST=[0,25,50,75,107,132,163.2,190.2,211,248,272.5,295]; TOT=308.5
A=dict(zip("1a 1b 2a 2b 2c 2d 2e 2f 3a 3b 3c 3d 4a 4b 4c 4d 4e 4f 4g 4h 5a 5b 5c 5d 6a 6b 6c 6d 6e 7a 7b 7c 7d 7e 8a 8b 8c 9a 9b 9c 9d 9e 9f 9g 10a 10b 11a 11b 11c 12a 12b".split(),
[7.2,10.7,28.0,29.6,32.9,36.6,39.4,42.6,51.2,65.4,68.7,70.7,75.8,80.6,82.6,84.4,88.4,90.0,91.6,98.9,119.6,121.7,124.4,128.6,133.6,140.9,144.5,146.2,157.6,169.2,173.2,178.0,184.6,186.8,194.6,196.4,204.2,212.0,218.8,220.9,226.4,231.4,233.9,241.0,252.4,257.6,280.4,286.8,292.0,299.4,304.4]))
assert set(A)==set(R)
T={'s':ST,'l':A,'d':{k:R[k][1] for k in A},'t':{k:R[k][2] for k in A},'w':{k:R[k][0] for k in A},'total':TOT}
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+T['d'][a]+.15<A[b],(a,b)
json.dump(T,open('../kok/vo42/timing.json','w'),indent=1); print('ok')
