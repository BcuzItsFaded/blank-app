import subprocess,json,sys
from concurrent.futures import ThreadPoolExecutor as T
D=json.load(open('tm.json'));N=list(D['m']);ts=[]
for i,n in enumerate(N[:-1]):
    a=D['m'][n];b=D['m'][N[i+1]]; ts+=[a+.12*(b-a),b-.09]
def f(a):
    i,t=a; subprocess.run(['ffmpeg','-y','-v','error','-ss',f'{t:.3f}','-i',sys.argv[1],'-frames:v','1','-vf','scale=290:-1','-q:v','3',f'rv/{i:03d}.jpg'],check=True)
with T(3) as p: list(p.map(f,enumerate(ts)))
