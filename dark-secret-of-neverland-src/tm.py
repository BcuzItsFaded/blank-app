import json
R=json.load(open('../kok/vo45/raw.json'))
ST=[0,25.6,48.2,74.6,103,130.2,159.6,183.6,218,243.4,269.6,301.6]; TOT=331
s='''1a 1.0 1b 6.8 1c 10.5 1d 19.5 2a 27.3 2b 31.2 2c 34.2 2d 40.2 2e 45.2 3a 50.4 3b 55.9 3c 60.6 3d 63.3 3e 69.6 4a 75.4 4b 83.0 4c 87.2 4d 90.4 4e 95.3
5a 109.6 5b 113.5 5c 124.3 6a 130.9 6b 136.2 6c 141.3 6d 142.7 6e 148.7 6f 155.0 7a 165.8 7b 168.0 7c 170.8 7d 174.2 7e 177.4
8a 186.3 8b 190.3 8c 202.6 8d 212.0 8e 214.6 9a 221.9 9b 231.4 9c 234.6 9d 241.7 10a 244.8 10b 247.2 10c 250.1 10d 252.2 10e 255.0 10f 256.4 10g 258.0 10h 264.9
11a 284.0 11b 289.6 11c 291.7 12a 302.8 12b 312.3 12c 317.8'''.split()
A={k:float(v) for k,v in zip(s[::2],s[1::2])}
assert set(A)==set(R),set(R)^set(A)
T={'s':ST,'l':A,'d':{k:R[k][1] for k in A},'t':{k:R[k][2] for k in A},'w':{k:R[k][0] for k in A},'total':TOT}
ks=list(A)
for a,b in zip(ks,ks[1:]): assert A[a]+T['d'][a]+.15<A[b],(a,b)
json.dump(T,open('../kok/vo45/timing.json','w'),indent=1); print('ok')
