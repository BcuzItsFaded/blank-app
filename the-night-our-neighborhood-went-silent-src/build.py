import subprocess,json
R=json.load(open('../kok/voK/raw.json')); open('raw.js','w').write('const RAW='+json.dumps(R)+';')
s=open('base.js').read()+open('sets.js').read()
s=s.replace("+(o.nomoon?''","+(o.nomoon?''")
open('allsets.js','w').write(s)
j=''.join(open(f).read()+'\n' for f in ('raw.js','art.js','allsets.js','shots.js'))
open('/home/user/blank-app/the-night-our-neighborhood-went-silent.html','w').write('<!doctype html><meta charset=utf8><title>The Night Our Neighborhood Went Silent</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}svg#v{display:block;height:100vh;width:100vw}</style><svg id="v" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600"></svg><script>'+j+"if(!location.search.includes('render')){const a=performance.now();(function f(n){draw(((n-a)/1000)%TOT);requestAnimationFrame(f)})(a)}</script>")
open('t.js','w').write(j+"require('fs').writeFileSync('tm.json',JSON.stringify({l:Object.fromEntries(Object.entries(LN).map(([k,v])=>[k,+v.t.toFixed(3)])),d:Object.fromEntries(Object.entries(LN).map(([k,v])=>[k,v.d])),total:TOT,m:M}));const ks=Object.keys(LN);ks.forEach((k,i)=>{const q=LN[ks[i+1]];if(q&&LN[k].t+LN[k].d+.15>q.t)console.log('OVERLAP',k)});console.log(TOT,SH.length)")
print(subprocess.run(['node','t.js'],capture_output=True,text=True))
