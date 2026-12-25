import subprocess
j=''.join(open(f).read()+'\n' for f in ('tm.js','art.js','sets.js','shots.js'))
open('/home/user/blank-app/the-last-present.html','w').write('<!doctype html><meta charset=utf8><title>The Last Present Under the Tree</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}svg#v{display:block;height:100vh;width:100vw}</style><svg id="v" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600"></svg><script>'+j+"if(!location.search.includes('render')){const a=performance.now();(function f(n){draw(((n-a)/1000)%TOT);requestAnimationFrame(f)})(a)}</script>")
