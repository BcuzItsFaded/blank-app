j=''.join(open(f).read()+'\n' for f in ('raw.js','art.js','allsets.js'))
j+=r'''
const H=location.hash==='#h',W=H?1600:900,HH=H?900:1600;let n=0;
const lit=(d,f,o={})=>{const i='k'+n++,[x,y]=o.rim||[-9,9];return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})"><path d="${d}" fill="${o.rc||'#bfe8ff'}"/><path d="${d}" fill="${f}" transform="translate(${x},${y})"/>${o.in||''}</g>`+P(d,'none',o.w||11)};
const lg=(i,a)=>`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1">${a.map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}"/>`).join('')}</linearGradient>`,rg=(i,a,x=.5,y=.5,r=.5)=>`<radialGradient id="${i}" cx="${x}" cy="${y}" r="${r}">${a.map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}" stop-opacity="${q[2]==null?1:q[2]}"/>`).join('')}</radialGradient>`;
const slvR=d=>Ln(d,K,176)+Ln(d,'#ff9a8a',152)+Ln(d,'#8a1c28',140,'transform="translate(4,7)"');const D2='<defs>'+rg('ye',[[0,'#fffbd0'],[.6,'#ffe04a'],[1,'#e88a1a']],.45,.4,.6)+rg('goa',[[0,'#5ac8b8'],[.55,'#2f8a88'],[1,'#155058']],.42,.36,.7)+rg('sk2',[[0,'#3a6aa8'],[.45,'#1c2c5e'],[1,'#060818']],.5,.35,.85)+lg('vl',[[0,'#eef0fa'],[.5,'#a8acc6'],[1,'#5c5e80']])+rg('hol',[[0,'#140a24',.85],[.6,'#241a3c',.6],[1,'#241a3c',0]])+rg('rd',[[0,'#fff0c8'],[.25,'#ff4a2a',.95],[1,'#ff1a1a',0]])+rg('gw2',[[0,'#fff6b8',.95],[1,'#ffb83a',0]])+lg('yy',[[0,'#fff6b0'],[.5,'#ffd23c'],[1,'#ff8a1c']])+rg('sky',[[0,'#3a7ab8'],[.45,'#17336e'],[1,'#050a22']],.5,.35,.85)+rg('por',[[0,'#ffffff'],[.6,'#e4e0ee'],[1,'#8a86a8']],.4,.3,.75)+lg('hood',[[0,'#5a5470'],[1,'#1a1628']])+lg('shr',[[0,'#d8d0bc'],[1,'#5a5468']])+rg('sk',[[0,'#ffe4cc'],[.6,'#f0c0a0'],[1,'#a86a68']],.42,.35,.75)+rg('in',[[0,'#2a6a9a'],[1,'#0a1a44']])+rg('gls',[[.7,'#dff6ff',0],[1,'#dff6ff',.75]])+lg('wd',[[0,'#b8683a'],[1,'#4a2212']])+rg('blu',[[0,'#eaffff'],[.3,'#6ae0ff',.9],[1,'#2a90ff',0]])+rg('dk',[[.55,'#000',0],[1,'#000',.85]],.5,.45,.75)+'</defs>';



const T=(s,x,y,z,f,r=0)=>`<g transform="rotate(${r} ${x} ${y})"><text x="${x+7}" y="${y+12}" font-size="${z}" text-anchor="middle" class="b" fill="#040310" stroke="#040310" stroke-width="50" stroke-linejoin="round">${s}</text><text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" class="b" fill="${f}" stroke="#040310" stroke-width="28" stroke-linejoin="round" paint-order="stroke">${s}</text></g>`;
const ray=(x,y,m)=>rep(m,i=>{const a=i*6.283/m+.1,b=.07+rn(i)*.05;return `<path d="M${x} ${y} L${x+2200*Math.cos(a-b)} ${y+2200*S(a-b)} L${x+2200*Math.cos(a+b)} ${y+2200*S(a+b)}Z" fill="#ff8a7a" opacity=".12"/>`});
const fl=m=>rep(m,i=>`<circle cx="${rn(i+3)*W}" cy="${rn(i+31)*HH}" r="${3+rn(i+8)*13}" fill="#fff" opacity="${(.45+rn(i)*.5).toFixed(2)}"/>`);
const tg=(x,y,s,r)=>tag(x,y,s,r);




const storm=(n,w,y,h)=>rep(n,i=>{const x=rn(i+3)*w,yy=y+rn(i+9)*h;return `<g fill="${i%2?'#26304e':'#34406a'}" opacity=".9"><ellipse cx="${x}" cy="${yy}" rx="${200+rn(i)*120}" ry="70"/><ellipse cx="${x+80}" cy="${yy-50}" rx="120" ry="66"/><ellipse cx="${x-90}" cy="${yy-34}" rx="100" ry="54"/></g>`});
const bolt=(x,y,k)=>Ln(`M${x} ${y} l${-30*k} ${90*k} l${40*k} ${10*k} l${-50*k} ${120*k}`,'#cfeaff',8)+GL(x,y+100*k,170*k,'ice',.7);
const big=(x,y,s)=>orr({x,y,s,t:0,glow:1,m:.75,sh:0,hs:1.35,hy:-600,ly:.5});
const ho=(x,y,z,i)=>hous(x,y,z,i,{l:1});
const c=H?`<rect width="1600" height="900" fill="url(#sk2)"/>`+storm(14,1600,60,260)+bolt(700,60,1)+bolt(1530,300,.8)+GL(1130,150,560,'pur',.9)+eyz(1130,150,1.15,1)+big(430,1010,.92)+[860,1130,1400,1640].map((x,i)=>ho(x,850,.95,i+1)).join('')+ho(40,900,.8,1)+P('M-50 850 H1650 V950 H-50Z','#16302e',9)+T("HE WASN\u2019T",1170,395,150,'#fff',-2)+T('THE ONLY',1170,540,150,'#fff',-2)+T('ONE',1170,740,230,'url(#yy)',-2)
:`<rect width="900" height="1600" fill="url(#sk2)"/>`+storm(16,900,60,520)+bolt(90,420,1)+bolt(840,440,1)+GL(450,530,520,'pur',.9)+eyz(450,500,1.25,1)+big(450,1530,.86)+[70,840].map((x,i)=>ho(x,1400,1.0,i?4:1)).join('')+P('M-50 1400 H950 V1650 H-50Z','#16302e',9)+T("HE WASN\u2019T",450,175,180,'#fff',-3)+T('THE ONLY',450,335,170,'#fff',-3)+T('ONE',450,1560,270,'url(#yy)',-3);
document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">${DEFS}${D2}${c}</svg>`;'''
open('th.html','w').write('<!doctype html><meta charset=utf8><link href="https://fonts.googleapis.com/css2?family=Bangers&display=swap" rel="stylesheet"><style>body{margin:0;background:#000}svg{display:block}.b{font-family:Bangers,Impact;letter-spacing:3px}</style><body></body><script>'+j+'</script>')
