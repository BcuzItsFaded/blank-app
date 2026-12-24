s=open('/home/user/blank-app/captain-hooks-warning-src/vertical-thumb/poster.js').read()
k=s[:s.index('const P=[560,862')]
def r(a,b):
    global k
    assert a in k,a; k=k.replace(a,b)
r('const heye=x=>','const heye=(x,lx=13,ly=-56)=>')
r('cx="${x+13}" cy="-56"','cx="${x+lx}" cy="${ly}"'); r('cx="${x+20}" cy="-64" r="6"','cx="${x+lx+7}" cy="${ly-8}" r="6"')
r('const hook1=`','const hookH=(lx,ly)=>`'); r('${heye(-80)}${heye(80)}<path d="M-150 -96','${heye(-80,lx,ly)}${heye(80,lx,ly)}<path d="M-150 -96')
r("[[0,'#050a24'],[.45,'#14306a'],[.8,'#1c4a78'],[1,'#071226']]","[[0,'#0c0420'],[.45,'#4a1a5e'],[.8,'#a03a72'],[1,'#1a0826']]")
k+=open('new.js').read()
open('p2.js','w').write(k)
