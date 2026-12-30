import sys,importlib
if len(sys.argv)>5: importlib.import_module(sys.argv[5])
from film import *; import cv2
from multiprocessing import Pool
V=sys.argv[1]=='v'; ts=[float(x) for x in sys.argv[3].split(',')]; 
def go(ts):
    S=Stock(*((1080,1920) if V else (1920,1080))); return [cv2.resize(render(S,int(t*24),V),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA) for t in ts]
if __name__=='__main__':
    n=int(sys.argv[4]); 
    with Pool(4) as p: r=sum(p.map(go,[ts[i::4] for i in range(4)]),[])
    o=sorted(range(len(ts)),key=lambda j:(j%4,j)); d=dict(zip(o,r)); r=[d[i] for i in range(len(ts))]
    while len(r)%n: r.append(r[0]*0)
    cv2.imwrite(sys.argv[2],np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
