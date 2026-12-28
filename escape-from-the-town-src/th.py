j=''.join(open(f).read()+'\n' for f in ('raw.js','art.js','allsets.js'))
j+=r'''
const H=location.hash==='#h',W=H?1600:900,HH=H?900:1600;let n=0;
const lit=(d,f,o={})=>{const i='k'+n++,[x,y]=o.rim||[-9,9];return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})"><path d="${d}" fill="${o.rc||'#bfe8ff'}"/><path d="${d}" fill="${f}" transform="translate(${x},${y})"/>${o.in||''}</g>`+P(d,'none',o.w||11)};
const lg=(i,a)=>`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1">${a.map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}"/>`).join('')}</linearGradient>`,rg=(i,a,x=.5,y=.5,r=.5)=>`<radialGradient id="${i}" cx="${x}" cy="${y}" r="${r}">${a.map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}" stop-opacity="${q[2]==null?1:q[2]}"/>`).join('')}</radialGradient>`;
const slvR=d=>Ln(d,K,176)+Ln(d,'#ff9a8a',152)+Ln(d,'#8a1c28',140,'transform="translate(4,7)"');const D2='<defs>'+rg('ye',[[0,'#fffbd0'],[.6,'#ffe04a'],[1,'#e88a1a']],.45,.4,.6)+rg('goa',[[0,'#5ac8b8'],[.55,'#2f8a88'],[1,'#155058']],.42,.36,.7)+rg('sk2',[[0,'#8a3a3a'],[.45,'#3a1a3a'],[1,'#060818']],.5,.35,.85)+lg('vl',[[0,'#eef0fa'],[.5,'#a8acc6'],[1,'#5c5e80']])+rg('hol',[[0,'#140a24',.85],[.6,'#241a3c',.6],[1,'#241a3c',0]])+rg('rd',[[0,'#fff0c8'],[.25,'#ff4a2a',.95],[1,'#ff1a1a',0]])+rg('gw2',[[0,'#fff6b8',.95],[1,'#ffb83a',0]])+lg('yy',[[0,'#fff6b0'],[.5,'#ffd23c'],[1,'#ff8a1c']])+rg('sky',[[0,'#3a7ab8'],[.45,'#17336e'],[1,'#050a22']],.5,.35,.85)+rg('por',[[0,'#ffffff'],[.6,'#e4e0ee'],[1,'#8a86a8']],.4,.3,.75)+lg('hood',[[0,'#5a5470'],[1,'#1a1628']])+lg('shr',[[0,'#d8d0bc'],[1,'#5a5468']])+rg('sk',[[0,'#ffe4cc'],[.6,'#f0c0a0'],[1,'#a86a68']],.42,.35,.75)+rg('in',[[0,'#2a6a9a'],[1,'#0a1a44']])+rg('gls',[[.7,'#dff6ff',0],[1,'#dff6ff',.75]])+lg('wd',[[0,'#b8683a'],[1,'#4a2212']])+rg('blu',[[0,'#eaffff'],[.3,'#6ae0ff',.9],[1,'#2a90ff',0]])+rg('dk',[[.55,'#000',0],[1,'#000',.85]],.5,.45,.75)+'</defs>';



const T=(s,x,y,z,f,r=0)=>`<g transform="rotate(${r} ${x} ${y})"><text x="${x+7}" y="${y+12}" font-size="${z}" text-anchor="middle" class="b" fill="#040310" stroke="#040310" stroke-width="50" stroke-linejoin="round">${s}</text><text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" class="b" fill="${f}" stroke="#040310" stroke-width="28" stroke-linejoin="round" paint-order="stroke">${s}</text></g>`;
const ray=(x,y,m)=>rep(m,i=>{const a=i*6.283/m+.1,b=.07+rn(i)*.05;return `<path d="M${x} ${y} L${x+2200*Math.cos(a-b)} ${y+2200*S(a-b)} L${x+2200*Math.cos(a+b)} ${y+2200*S(a+b)}Z" fill="#ff8a7a" opacity=".12"/>`});
const fl=m=>rep(m,i=>`<circle cx="${rn(i+3)*W}" cy="${rn(i+31)*HH}" r="${3+rn(i+8)*13}" fill="#fff" opacity="${(.45+rn(i)*.5).toFixed(2)}"/>`);
const tg=(x,y,s,r)=>tag(x,y,s,r);





const surv=(x,y,s)=>bkk('mike',x-95*s,y,s)+bkk('elen',x+95*s,y,s*.96);
const big=(x,y,s)=>dino({x,y,s,t:.6,glow:1,m:.85,fire:.8,sh:0,ly:.8});
const flm=L=>fires(.4,L);
const T2=(a,x,y,z,f,r)=>T(a,x,y,z,f,r);
const c=H?`<rect width="1600" height="900" fill="url(#sk2)"/>`+clouds(1,'#4a2a34',9)+GL(500,500,900,'red',.8)+GL(1300,700,700,'red',.5)+[[1010,200,430,1],[1230,180,330,3],[1440,220,480,0],[1600,150,300,4]].map(q=>twr(q[0],850,q[1],q[2],q[3],.2,0,{jag:1})).join('')+big(480,1000,.86)+P('M-50 820 H1650 V950 H-50Z','#231a26',9)+flm([[60,840,1.1],[960,840,1.2],[1540,840,1.2]])+carS(180,870,.7,{c:'#4a6aa0'})+carS(1440,880,.75,{c:'#c8a83a'})+surv(1150,930,.62)+T('OUR TOWN',1190,190,190,'#fff',-2)+T('IS NEXT',1200,420,240,'url(#yy)',-2)
:`<rect width="900" height="1600" fill="url(#sk2)"/>`+clouds(1,'#4a2a34',9)+GL(450,850,900,'red',.8)+[[60,190,560,1],[850,200,620,3]].map(q=>twr(q[0],1290,q[1],q[2],q[3],.2,0,{jag:1})).join('')+big(450,1370,.84)+P('M-50 1270 H950 V1650 H-50Z','#231a26',9)+flm([[60,1290,1.3],[850,1290,1.3]])+carS(130,1360,.75,{c:'#4a6aa0'})+carS(790,1370,.75,{c:'#c8a83a'})+surv(450,1400,.62)+T('OUR TOWN',450,180,190,'#fff',-3)+T('IS NEXT',450,1570,235,'url(#yy)',-3);
document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">${DEFS}${D2}${c}</svg>`;'''
open('th.html','w').write('<!doctype html><meta charset=utf8><link href="https://fonts.googleapis.com/css2?family=Bangers&display=swap" rel="stylesheet"><style>body{margin:0;background:#000}svg{display:block}.b{font-family:Bangers,Impact;letter-spacing:3px}</style><body></body><script>'+j+'</script>')
