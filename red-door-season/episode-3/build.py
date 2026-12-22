import json
s=open('../ep2/ep2.js').read();eng=s[:s.index('const G=[];const shots=[];')]
a=eng.index('const DUR=');b=eng.index('\n',a);eng=eng[:a]+'const DUR='+json.dumps(json.load(open('../kokoro/e3/dur.json')))+';'+eng[b:]
tail=s[s.index('const caps=[];'):]
def r(x,y):
    global tail
    assert tail.count(x)==1,x; tail=tail.replace(x,y)
r("'#fbf0d9',14);c.fillStyle='#1b1633'","'#0b0a12',14,.12);c.fillStyle='#e6dcc6'")   # black torn captions
r("'#77708c'","'#4a4560'")                                                            # heavier vignette
r("ns=9+g*42","ns=17+g*42")                                                            # dirtier picture
open('ep3.js','w').write(eng+open('body3.js').read()+tail)
j=open('../ep2/render.js').read().replace('/ep2.js','/ep3.js').replace('({TOTAL,VO,G,','({TOTAL,VO,G,KN,FX,');open('render.js','w').write(j)
