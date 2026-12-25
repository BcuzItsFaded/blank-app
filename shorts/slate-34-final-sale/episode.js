// "Final Sale": Episode 2. Loaded after Episode 1's episode.js, which holds the cast, acting and captions.
for(const k of Object.keys(SCENES)) if(!['black','news'].includes(k)) delete SCENES[k];
SPOT.d=9;
// Mannequins: ordinary people who, between turns, go stiff and plastic (the "plas" filter). The kids get the same filter later.
const cheeks=fx=>[-1,1].map(d=>`<circle cx="${d*98+fx*.8}" cy="48" r="19" fill="#e58f86"/>`).join('');
const mold=c=>fx=>cheeks(fx)+`<path d="M-148 -22C-150 -172 150 -172 148 -22C120 -70 70 -96 20 -88C-20 -50 -100 -50 -148 -22Z" fill="${c}" ${st()}/>`;
const tag=`<g transform="translate(34 -62) rotate(8)"><rect x="-20" y="-14" width="40" height="28" fill="#f6efd9" ${st(4)}/><circle cx="-12" r="3" fill="${INK}"/></g>`;
const dum=(skin,coat,hair,leg,x={})=>({skin,coat,hair,leg,mitt:skin,shoe:'#2a2430',front:mold(hair),deco:tag,...x});
Object.assign(CAST,{
  d1:dum('#e9b48c','#b8407a','#5a2f28','#3d4f86',{hat:()=>`<path d="M-128 -96Q-150 -176 10 -186T140 -92Q0 -128 -128 -96Z" fill="#c23b2e" ${st()}/><circle cx="14" cy="-188" r="11" fill="#c23b2e" ${st()}/>`,deco:`<path d="M-100 -76H100M-100 -46H100" ${st(9,'#f3c3d8')}/>`+tag}),
  d2:dum('#7d4e33','#4a6fb0','#1f1a1c','#5d5140'), d3:dum('#d79a6c','#5a8f7a','#8a4a22','#4a4a58',{deco:`<path d="M-40 -120L0 -70L40 -120Z" fill="#f6efd9" ${st(4)}/>`+tag}),
  d4:dum('#f0c8a4','#8a6ab0','#c8952e','#7b4f33'),
  newkid:{...CAST.rider2,front:mold('#251a1c'),coat:'#d9783a'}});
const PLAS=`<defs><filter id="plas" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix values=".44 .30 .08 0 .19  .15 .55 .08 0 .165  .15 .28 .28 0 .15  0 0 0 1 0"/></filter></defs>`;
const plas=s=>`<g filter="url(#plas)">${s}</g>`;
const STIFF=[[14,96],[78,20],[20,64],[104,30],[40,40]];
const stiff=(i,x={})=>({pin:1,lid:0,eye:1.03,mouth:'smile',armL:STIFF[i%5][0],armR:STIFF[i%5][1],...x});
const dummy=(i,x,y,s,o={},live)=>{const p=puppet('d'+i,{x,y,s,...(live?{}:stiff(i)),...o}); return live?p:plas(`<ellipse cx="${x}" cy="${y+2}" rx="${100*s}" ry="${17*s}" fill="#8f8b82" ${st()}/>`+p)};
const NAME={w:'walt',o:'otis',u:'gus',r:'roz',b:'bea'}, KIDS=['w','o','u','r','b'], RX={w:140,o:335,u:530,r:725,b:920};
// the five kids. o: x (per kid), y, s, all (shared face), w/o/u/r/b, walk, frozen (how many have gone plastic)
function kids(f,o={}){ const order={w:0,o:1,u:2,r:3,b:4,d:9,m:9,c:2.4,v:2.5,h:2.01,q:2.01,l:9,e:9,y:9,s:9,t:9}, n=(f>>1)%2;
  return KIDS.map((k,i)=>{ let a={mouth:M(k),...(k==='w'?{lid:.36,holdL:'can',armL:12}:{}),...(k==='u'?{holdR:'sock',armR:14}:{}),...o.all,...o[k]};
    const fz=(o.frozen||[]).includes(k);
    if(fz) a={...stiff(i,{pupil:[0,0]}),...(k==='w'?{holdL:'can'}:{}),...(k==='u'?{holdR:'sock'}:{}),...o['z'+k]};
    else { act(k,a,f,order); if(!a.pin&&(f+[20,12,33,26,5][i])%43<2)a.blink=1; if(o.walk){const m=(n+i)%2; a.tilt=m?5:-5; a.hop=(a.hop||0)+(m?o.walk:0)} }
    const p=puppet(NAME[k],{x:(o.x||RX)[k],y:(o.ys||{})[k]||o.y||1330,s:o.s||.68,...a}); return fz?plas(p):p }).join('')}
const at=(k,z=2.4)=>[RX[k],1150,z];
const who=(list,def)=>{let r=def; for(const [n,k] of list) if(NOW>SP[n][0]-.14) r=at(k); return r};

const NIGHT='#a7a3d6';
function floor(sc=0){ let s=`<rect x="-900" y="1196" width="3200" height="1700" fill="#d8c6a6" ${st()}/><rect x="-900" y="1180" width="3200" height="22" fill="#8d5a3a" ${st()}/>`;
  for(let i=0;i<16;i++){const x=(((i*230-sc)%3680)+3680)%3680-1000; s+=`<path d="M${x} 1202h115l-46 150h-115zM${x+69} 1352h115l-90 300h-115z" fill="#c9a97c"/>`} return s+`<path d="M-900 1352H2300M-900 1652H2300" ${st(4,'#94764c')}/>`}
function hall(sc=0){ const W=2600,w=x=>((x-sc)%W+W)%W-850; let s=`<rect x="-900" y="-900" width="3200" height="2200" fill="#efd9ae"/><rect x="-900" y="420" width="3200" height="52" fill="#c98f5a" ${st()}/><path d="M-900 330H2300" ${st(12,'#8d5a3a')}/>`;
  for(let i=0;i<14;i++) s+=`<path d="M${w(i*186)} 330v90" ${st(8,'#8d5a3a')}/>`;
  [['TOYS','#d9783a',P.cream,'#c23b2e'],['HATS','#5a8f7a',P.cream,'#2d8f8a'],['PRETZELS','#a8553f',P.cream,'#8d5a3a'],['SHOES','#6f8fa8',P.cream,'#2b4a7c']].forEach(([n,c,b,tc],i)=>{const x=w(i*650);
    s+=paper(`<rect x="${x}" y="560" width="520" height="630" fill="${c}" ${st()}/><rect x="${x+30}" y="590" width="460" height="96" fill="${b}" ${st()}/><text x="${x+260}" y="664" text-anchor="middle" font-family="Lilita" font-size="70" fill="${tc}">${n}</text><rect x="${x+36}" y="730" width="280" height="330" fill="${P.win}" ${st()}/><rect x="${x+350}" y="730" width="136" height="460" fill="#3a3040" ${st()}/>${[0,1,2].map(q=>`<rect x="${x+62+q*84}" y="${960-q*22}" width="60" height="${100+q*22}" fill="${['#e8b32a','#c23b2e','#7a3b66'][(q+i)%3]}" ${st(4)}/>`).join('')}`)
    +g(`translate(${x+585} 1196)`,`<path d="M-34 0L-44 -90H44L34 0Z" fill="#c23b2e" ${st()}/><path d="${scallop(7,62,70,34)}" transform="translate(0 -150)" fill="#7d9444" ${st()}/>`)});
  return s+floor(sc)}
function shop(){ let s=`<rect x="-900" y="-900" width="3200" height="2200" fill="#8fb0b8"/>`; for(let x=-840;x<2300;x+=150) s+=`<rect x="${x}" y="-900" width="70" height="2100" fill="#9cbcc3"/>`;
  s+=paper(`<rect x="120" y="470" width="560" height="110" fill="${P.red}" ${st()}/><text x="400" y="550" text-anchor="middle" font-family="Lilita" font-size="78" fill="${P.cream}">KIDS WEAR</text>`);
  s+=[-420,60,430].map((x,j)=>`<path d="M${x} 1190V760H${x+300}V1190" fill="none" ${st(13,'#6b6470')}/>`+[0,1,2,3].map(i=>`<path d="M${x+36+i*64} 772l34 34v170h-68v-170z" fill="${['#e8b32a','#c23b2e','#5a8f7a','#7a3b66','#d9783a'][(i+j*2)%5]}" ${st()}/>`).join('')).join('');
  return s+floor()}
const podium=(x,w)=>paper(`<rect x="${x}" y="1218" width="${w}" height="66" fill="#b07a45" ${st()}/><rect x="${x-16}" y="1200" width="${w+32}" height="26" fill="#c98f5a" ${st()}/>`);
// the display window seen from the hall
const display=(inside,card)=>`<rect x="-900" y="-900" width="3200" height="2200" fill="#efd9ae"/>`+paper(`<rect x="-10" y="370" width="1100" height="826" fill="#7a3b66" ${st()}/><rect x="180" y="398" width="720" height="118" fill="${P.cream}" ${st()}/><text x="540" y="486" text-anchor="middle" font-family="Lilita" font-size="86" fill="${P.red}">FINAL SALE</text>`)
  +`<rect x="40" y="556" width="1000" height="560" fill="#f3c86a" ${st()}/><circle cx="540" cy="860" r="250" fill="#f7dd98"/><rect x="40" y="1050" width="1000" height="66" fill="#c98f5a" ${st()}/>${inside}<path d="M90 1090L330 580H410L170 1090ZM470 1090L710 580H740L500 1090Z" fill="#fff" opacity=".16"/><rect x="40" y="556" width="1000" height="560" fill="none" ${st(16)}/><rect x="40" y="556" width="1000" height="560" fill="none" ${st(7,P.cream)}/>`+(card||'')+floor();
// mall exit. shut 0..1, red alarm light
const exit=(shut,red)=>{ let s=`<rect x="-900" y="-900" width="3200" height="2200" fill="#efd9ae"/>`+paper(`<rect x="400" y="440" width="280" height="104" fill="#2f7d55" ${st()}/><text x="540" y="519" text-anchor="middle" font-family="Lilita" font-size="80" fill="#fff">EXIT</text>`)
  +`<rect x="230" y="580" width="620" height="616" fill="#3a3568" ${st(8)}/><circle cx="700" cy="690" r="40" fill="#fff3cf" ${st(4)}/><path d="M230 1080Q540 1010 850 1080V1196H230Z" fill="#6a6a4a" ${st()}/><path d="M540 580V1196" ${st(14)}/><path d="M540 580V1196" ${st(6,'#cfc9bb')}/>`;
  if(shut>0){const h=616*shut; s+=`<rect x="230" y="580" width="620" height="${h}" fill="#a9a59c" ${st(8)}/>`; for(let y=580+h-34;y>584;y-=44)s+=`<path d="M232 ${y}H848" ${st(5,'#6d6a66')}/>`}
  s+=`<rect x="230" y="580" width="620" height="616" fill="none" ${st(20,'#8d5a3a')}/>`+floor();
  return s+[40,1040].map(x=>paper(`<rect x="${x-34}" y="800" width="68" height="470" rx="26" fill="#d9d5cb" ${st()}/><rect x="${x-16}" y="850" width="32" height="370" rx="14" fill="#b9b5ab" ${st(4)}/><circle cx="${x}" cy="786" r="30" fill="${red?'#ff3b2e':'#7a3b3b'}" ${st()}/>`)).join('')};
const receipt=(L,n=9)=>`<path d="M-250 -160H250V${150}${[...Array(10)].map((_,i)=>`l-25 ${i%2?-22:22}l-25 ${i%2?22:-22}`).join('')}Z" fill="#fffaf0" ${st()}/><text y="-102" text-anchor="middle" font-family="Lilita" font-size="40" fill="#8f8b82">THE MALL</text><path d="M-215 -80H215" ${st(4)} stroke-dasharray="14 12"/>`+L.map((l,i)=>`<text y="${-12+i*66}" text-anchor="middle" font-family="Lilita" font-size="${i?52:64}" fill="${l[0]==='!'?P.red:INK}">${l.replace('!','')}</text>`).join('');
const clockArt=(deg,m,shake=0)=>`<rect width="1080" height="1920" fill="#3a3568"/>`+g(`translate(${540+shake} 860)`,`<circle r="400" fill="#8d5a3a" ${st(9)}/><circle r="350" fill="${P.cream}" ${st(7)}/>${[...Array(12)].map((_,i)=>`<text x="${Math.sin((i+1)*Math.PI/6)*285}" y="${-Math.cos((i+1)*Math.PI/6)*285+26}" text-anchor="middle" font-family="Lilita" font-size="74" fill="${INK}">${i+1}</text>`).join('')}<path d="M0 30V-170" transform="rotate(${deg})" ${st(32)}/><path d="M0 40V-262" transform="rotate(${m})" ${st(19)}/><circle r="24" fill="${P.red}" ${st(6)}/>`);
const FEAR={eye:1.12,lid:0,brow:[16,-18],pin:1,mouth:'wobble'};
// four mannequins in a line; o.x, o.gap, per-mannequin extras in o[i]
const gang=(x,gap,y,s,o={})=>[4,3,2,1].map(i=>dummy(i,x+(i-1)*gap,y,s,{...o.all,...o[i]},o.live)).join('');

Object.assign(NEWS,{head:'MALL CLOSED',tick:'DAD TRIES CONVERSATION  *  TEEN SEES SUN  *  PRETZELS FEARED LOST  *  ',pic:f=>`<rect x="-150" y="-90" width="300" height="240" fill="#d9783a" ${st()}/><text y="-30" text-anchor="middle" font-family="Lilita" font-size="70" fill="#f6efd9">MALL</text><rect x="-40" y="40" width="80" height="110" fill="#3a3040" ${st()}/>`+(f%8<5?`<path d="M-130 -110L130 150M130 -110L-130 150" ${st(26,'#c23b2e')}/>`:'')});
Object.assign(SCENES,{
 hook(f,t){ const bl=NOW>SP.w1[1]+.2, X={w:120+Math.min(1,t/.8)*60-60,o:315,u:530,r:745,b:945}, p=t<.6?0:-.1;
   return {art:display(gang(180,240,1062,.8,{all:{pupil:[p,.6]},2:bl?{pupil:[0,.6],blink:f%12>5&&f%12<9,headTilt:12}:{},3:bl?{headTilt:-12,pupil:[-.3,.7]}:{}}))+kids(f,{y:1366,s:.66,u:{brow:[14,-10],...(bl?FEAR:{})},r:{mouth:M('r')}}),
     cam:NOW>SP.w1[1]+.12?[540,890,1.45]:[540,890,1],over:bl?'':outline(540,372,92,'#ff5a48','THEY TAKE TURNS.',22)}},
 title(f,t){ const n=Math.min(3,Math.floor(t*4)+1), sh=(x,y,r,w,z,col,tc)=>g(`translate(540 ${y}) rotate(${r})`,`<rect x="${-w/2}" y="-84" width="${w}" height="124" fill="${col}" ${st()}/><text text-anchor="middle" y="${z*.18}" font-family="Lilita" font-size="${z}" fill="${tc}">${x}</text>`);
   return {raw:`<rect width="1080" height="1920" fill="#7a3b66"/><circle cx="540" cy="880" r="420" fill="#f3c86a" ${st()}/><path d="M0 1240H1080V1920H0Z" fill="#c98f5a" ${st()}/>`+sh('EPISODE 2',640,2,330,58,P.red,P.cream)+sh('FINAL',800,-4,480,120,P.cream,P.red)+(n>1?sh('SALE',960,3,420,120,P.red,P.cream):'')}},
 walk(f,t){ const x=1500-t*430; return {art:hall(f*30)+adult('mom',{x:1900-t*380,y:1262,s:.62,look:-.5,armR:120,mouth:f%10<5?'open':'small',tilt:f%4<2?3:-3})+puppet('slice',{x:620-t*380,y:1250,s:.52,mouth:'frown',brow:[10,-18],pupil:[0,.5]})+puppet('e3',{x:1200-t*380,y:1256,s:.55,armL:70,holdL:'pizza',mouth:f%8<4?'open':'rest',tilt:f%4<2?-4:4})+g(`translate(${x} 1260)`,`<path d="M-60 0L0 -200L60 0" fill="none" ${st(12)}/><rect x="-120" y="-420" width="240" height="250" fill="${P.cream}" ${st(7)}/><text y="-350" text-anchor="middle" font-family="Lilita" font-size="50" fill="${P.red}">PLEASE</text><text y="-292" text-anchor="middle" font-family="Lilita" font-size="66" fill="${P.red}">READ</text><path d="M-86 -262H86M-86 -238H86M-86 -214H40" ${st(5,'#8f8b82')}/>`)+kids(f,{walk:15,all:{look:.6,pupil:[.3,0]},r:{armL:70,armR:80,mouth:'smile'}}),cam:[540,1050,1]}},
 died(f,t){ return {art:hall(f*30)+kids(f,{walk:12,all:{look:.5}}),cam:who([['r1','r']],at('o'))}},
 close(f,t){ const dark=NOW>SP.a1[1]+.1, x=dark?Math.min(3,Math.floor((NOW-SP.a1[1]-.1)/.16)+1):0;
   return {art:hall(5200)+tint(['#fff','#e6dff0','#c8c2e2',NIGHT][x])+kids(f,{all:dark?{}:{look:.1,pupil:[0,-.7],brow:[10,0]},u:NOW>SP.u2[0]-.2?{hop:f%4<2?8:0,brow:[12,-18]}:{},b:on('b2')?{lid:.42}:{}})
     +(dark?'':g('translate(540 560)',`<path d="M-90 -50H20L90 -110V110L20 50H-90Z" fill="#8f8b82" ${st(7)}/>${f%6<3?`<path d="M120 -50Q160 0 120 50M155 -84Q215 0 155 84" fill="none" ${st(10)}/>`:''}`)),
     cam:NOW<SP.r2[0]-.14?[540,960,1]:who([['r2','r'],['b1','b'],['u2','u'],['b2','b']])}},
 shop(f,t){ const m=NOW>SP.o2[1]+.05?2:NOW>SP.w2[1]+.1?1:0, z=NOW>SP.u3[0]-.12;
   return {art:shop()+tint(NIGHT)+podium(760,1100)+gang(860-m*0,215,1206,.86,{all:{pupil:[m?-.8:0,m?.5:0],look:m?-.5:0,headTilt:m?-8:0},1:{armL:m>1?84:14}})+kids(f,{x:{w:560,o:400,u:235,r:80,b:-70},y:1372,all:{look:.4,pupil:[.3,0]},w:{look:.7,armR:on('w2')?80:10}}),
     cam:t<.9?[620,1050,.92]:z?[235,1190,2.3]:NOW>SP.w2[1]+.25&&NOW<SP.o2[0]-.12?[980,1010,1.7]:NOW>SP.o2[0]-.12?[400,1190,2.3]:[660,1130,1.6]}},
 alive(f,t){ const q=NOW<SP.d1[0]-.9?0:NOW<SP.d1[0]-.5?1:2; return {art:shop()+tint(NIGHT)+podium(300,1500)+gang(540,300,1206,1,{1:{look:[-.0,-.3,0][q],pupil:[[.0,-.7,0][q],0],headTilt:[0,-14,q===2?[4,-6,2,-3][Math.floor(f/3)%4]:0][q],mouth:on('d1')?M('d'):'smile',armL:q===2?88:14,blink:q===1&&f%8<2}}),cam:q<2?[540,1010,1.9]:[540,1000,2.3]}},
 scream(f,t){ const n=f%2; return {art:shop()+tint(NIGHT)+kids(f,{all:{...FEAR,mouth:'gasp',armL:n?130:104,armR:n?104:130,hop:n?26:0,tilt:n?4:-4},w:{...FEAR,lid:0,mouth:t>.9?'small':'gasp',armR:n?104:130,hop:n?14:0},u:{...FEAR,mouth:'gasp',armL:n?130:104,armR:100,hop:n?26:0}}),cam:t<.8?[540,1100,1.02]:[540,1130,1.35]}},
 rule(f,t){ const D=NOW<SP.b3[0]-.14||NOW>SP.d3[0]-.14; return {art:shop()+tint(NIGHT)+podium(1010,1000)+gang(1130,215,1206,.86,{all:{pupil:[-.7,.3],look:-.4},1:{look:-.4,pupil:[-.5,.2],mouth:on('d2')||on('d3')?M('d'):'smile',armL:[60,84,48,96][Math.floor(f/4)%4],armR:20,headTilt:[-6,4,-3,6][Math.floor(f/4)%4]}})+kids(f,{all:{look:.6,pupil:[.5,0],brow:[12,-12]}}),cam:D?[1130,1010,2.1]:at('b',2.2)}},
 rcpt(f,t){ const i=NOW>SP.o3[0]-.3?2:NOW>SP.u4[0]-.3?1:0, k=['w','u','o'][i], n=['w3','u4','o3'][i], up=NOW<SP[n][0]-.18, L=[['1 BOY','SOUP INCLUDED','NO REFUNDS'],['1 BOY','SLIGHTLY DENTED','50% OFF'],['1 BOY','RETURN BY','!9:00 TONIGHT']][i];
   const o={mouth:M(k),lid:k==='w'?.36:0,brow:i===2?[16,-18]:[8,0]}; act(k,o,f,{w:0,o:1,u:2}); o.armL=o.armR=30; o.front=undefined; if(!on(n)||f%10<4)o.pupil=[0,.8]; if(i===2&&after('o3'))Object.assign(o,FEAR);
   return {art:shop()+tint(NIGHT)+puppet(NAME[k],{x:540,y:1105,s:1.75,...o,hop:(o.hop||0)*.6})+g(`translate(540 ${up?1330:1130}) rotate(${[-3,3,-2][i]})`,receipt(L)+[-1,1].map(d=>`<circle cx="${d*250}" cy="0" r="38" fill="${CAST[NAME[k]].mitt}" ${st()}/>`).join('')),cam:[540,960,1]}},
 clock(f,t){ const d=SH.clock[1]-SH.clock[0], s=Math.min(1,t/d); return {raw:clockArt(269.5,354+(Math.floor(t*2)%2?.6:0))+outline(540,1400,92,'#ff5a48','8:59',20)}},
 run(f,t){ return {art:hall(f*78)+tint(NIGHT)+kids(f,{walk:26,all:{...FEAR,look:.8,mouth:'gasp',armL:f%4<2?96:40,armR:f%4<2?40:96},w:{...FEAR,mouth:'small',lid:.15,look:.8,armR:70},b:{...FEAR,look:.8,mouth:on('b4')?M('b'):'ee',armL:f%4<2?96:40,armR:f%4<2?40:96}}),cam:[540+(f%2?6:-6),1080,on('b4')&&t<.7?1.25:1.02]}},
 gate(f,t){ const h=t<.45; return {art:exit(1)+tint(NIGHT)+kids(f,{all:{...FEAR,mouth:'wobble',hop:h?(f%2?14:0):0},w:NOW>SP.w4[0]-.14?{lid:.4,mouth:M('w')}:{...FEAR,hop:h?(f%2?14:0):0},b:{...FEAR,mouth:on('b5')?M('b'):'wobble',armL:f%4<2?100:70,armR:f%4<2?70:100}}),cam:t<.6?[540+(h&&f%2?9:0),1000,1]:NOW>SP.w4[0]-.14?at('w',2.3):at('b',2.1)}},
 near(f,t){ const d=SH.near[1]-SH.near[0], q=Math.min(3,Math.floor(t/d*4)); return {art:hall(5200)+tint(NIGHT)+tint('#c9b4e0')+[3,4,2,1].map((i,j)=>dummy(i,540+[330,-330,-150,150][j]*(1+q*.12),1250+q*34+(j>1?30:0),[.55,.72,.95,1.2][q]*(j>1?1.1:.95),{pupil:[0,0],armL:[90,20,60,100][(i+q)%4],armR:[20,90,100,60][(i+q)%4],headTilt:[-12,10,-6,14][(i+q)%4],tilt:[-3,3,2,-4][(i+q)%4]})).join(''),cam:[540,1010,1]}},
 eat(f,t){ const E=NOW>SP.r3[1]+.12, n=Math.floor(f/2), len=Math.max(0,1-(NOW-SP.r3[1]-.3)/3.1), ch=i=>['ee','small','rest','ee'][(n+i)%4];
   const a=i=>E?{mouth:ch(i),brow:[6,10],headTilt:(n+i)%2?4:-4,hop:(n+i)%2?5:0,armL:44,pupil:[0,.3]}:{pin:1,eye:1.1,mouth:'wobble',brow:[14,-16]};
   const strip=(k,i)=>E&&len>.05&&!(k==='u'&&on('u5'))?`<path d="M${RX[k]-20} ${1330-90}h40v${10+len*92}l-10 -8l-10 8l-10 -8l-10 8z" fill="#fffaf0" ${st(5)}/>`:'';
   return {art:exit(1)+tint(NIGHT)+kids(f,{w:a(0),o:a(1),u:on('u5')?{mouth:M('u'),brow:[10,-4]}:a(2),r:E?a(3):{mouth:M('r'),brow:[4,14]},b:a(4)})+KIDS.map(strip).join(''),cam:!E?at('r',2.3):NOW>SP.u5[0]-.14?at('u',2.3):[540,1120,1.05]}},
 nine(f,t){ if(t<1.0) return {raw:clockArt(270,360,t<.7?(f%2?9:-9):0)+outline(540,1400,92,'#ff5a48','9:00',20)};
   const c=NOW>SP.r4[0]-.1, op=NOW>SP.r4[0]-.75, n=f%4<2; return {art:exit(1)+tint(NIGHT)+kids(f,{all:c?{mouth:'smile',brow:[10,0],armL:n?120:90,armR:n?90:120,hop:n?20:0}:op?{pin:1,eye:1.08,mouth:'small',pupil:[f%8<4?-.6:.6,0],brow:[12,-8]}:{pin:1,blink:1,mouth:'wobble',brow:[4,-16]},...(c?{r:{mouth:M('r')==='rest'?'smile':M('r'),armL:n?120:90,armR:n?90:120,hop:n?20:0},w:{lid:.36,mouth:'smile',armR:20}}:{})}),cam:c&&NOW<SP.r4[1]?at('r',2.0):[540,1110,1.05]}},
 exit(f,t){ const d=SH.exit[1]-SH.exit[0], al=t>d*.7, u=Math.max(0,1-t/.9), rd=al&&f%6<3; return {art:exit(u,rd)+tint(rd?'#f0a0a0':NIGHT)+kids(f,al?{all:{...FEAR,mouth:'small'}}:{walk:t>.7?14:0,all:{mouth:'smile',armL:30,armR:30}}),cam:[540,al?1010:1040,al?1.0:1.08]}},
 alarm(f,t){ const rd=f%8<4, r=NOW>SP.r5[0]-.14; return {art:exit(0,rd)+tint(rd?'#f0a0a0':NIGHT)+kids(f,{all:{pin:1,eye:1.08,mouth:'wobble',pupil:NOW<SP.b6[0]-.2?[0,-.7]:[NOW>SP.r5[1]+.2?0:.4,0],brow:[14,-14]},b:NOW>SP.b6[0]-.2?{look:-.6,pupil:[-.6,0],lid:.2,lidA:14,mouth:M('b')}:{...FEAR,pupil:[0,-.7]},r:NOW>SP.b6[0]-.2?{mouth:NOW>SP.r5[1]+.1?'wobble':M('r'),brow:[14,-14],pupil:r?[.2,0]:[.5,0]}:{...FEAR,pupil:[0,-.7]}}),cam:NOW<SP.b6[0]-.14?[540,1010,1]:r?at('r'):at('b')}},
 turn(f,t){ const d=(SH.turn[1]-SH.turn[0])/6, O=['b','w','o','u','r'], c=O.filter((k,i)=>t>d*(i+.55)), i=Math.min(5,Math.floor(t/d)), rd=f%12<6, k=O[Math.min(4,i)], sh=t%d>d*.3&&t%d<d*.55?(f%2?3:-3):0;
   const a={all:{...FEAR,mouth:'gasp',pupil:[0,0]},frozen:c}; if(i<5&&!c.includes(k)) a[k]={...FEAR,mouth:k==='w'?'small':'gasp',tilt:sh,armL:60,armR:60}; if(i>4) KIDS.forEach(q=>a['z'+q]={pupil:[f%16<8?-.5:.5,0]});
   return {art:exit(0,rd)+tint(rd?'#f0a0a0':NIGHT)+kids(f,a),cam:i>4?[540,1100,1.03]:at(k,2.2)}},
 leave(f,t){ const go=after('d4')?NOW-SP.d4[1]:0, L=Math.max(840,1420-t*420)-Math.max(0,go-.1)*360, m=f%4<2; const live=[4,3,2,1].map(i=>{const x=L+(i-1)*190, mv=x>842||go>.1; return x<545?'':dummy(i,x,1215,.88,{look:-.5,pupil:[-.3,0],mouth:i===1&&on('d4')?M('d'):'smile',brow:[8,0],hop:mv&&(m^i%2)?14:0,tilt:mv?(m^i%2?4:-4):0,armL:i===1&&on('d4')?[90,120][m?0:1]:20,armR:20,blink:(f+i*13)%40<2},1)}).join('');
   return {art:exit(0,0)+tint(NIGHT)+live+kids(f,{y:1400,frozen:KIDS,...Object.fromEntries(KIDS.map((k,i)=>['z'+k,{pupil:[Math.max(-.9,Math.min(.9,(Math.max(545,L)-RX[k])/420)),-.3]}]))}),cam:on('d4')||(NOW>SP.d4[0]-.15&&go<.1)?[830,1060,1.9]:[540,1070,1]}},
 loop(f,t){ const X={w:150,o:345,u:540,r:735,b:930}, go=NOW-SP.u6[1]-.1, tk=on('o4')?'o':on('r6')?'r':on('u6')?'u':null, z=(k,x)=>({pupil:[tk&&tk!==k?Math.sign(X[tk]-X[k])*.7:0,.2],...x});
   const zz=Object.fromEntries(KIDS.map(k=>['z'+k,z(k,k===tk?{headY:f%4<2?-5:0,pupil:[0,0]}:{})])); if(tk==='u'||(NOW>SP.u6[0]-.3&&go<0))zz.zu={...zz.zu,hop:f%4<2?7:0};
   const card=g('translate(540 640) rotate(-2)',`<rect x="-190" y="-44" width="380" height="80" fill="${P.cream}" ${st()}/><text y="16" text-anchor="middle" font-family="Lilita" font-size="52" fill="${INK}">NEW ARRIVALS</text>`);
   let s=display(card+kids(f,{x:X,y:1062,s:.76,frozen:KIDS,...zz})); if(go>0){const x=Math.min(640,-120+go*620), m=f%4<2&&x<640; s+=puppet('newkid',{x,y:1390,s:.72,look:x<640?.6:0,pupil:[x<640?.3:0,x<640?0:-.8],mouth:x<640?'rest':'small',brow:[8,-4],hop:m?14:0,tilt:x<640?(m?5:-5):0,headTilt:x<640?0:-8})}
   const C=k=>[X[k],930,2.1]; return {art:s,cam:NOW<SP.o4[0]-.3||go>-.02?[540,890,1]:NOW<SP.r6[0]-.2?C('o'):NOW<SP.u6[0]-.25?C('r'):C('u'),over:go>.5?outline(540,372,92,'#ff5a48','KEEP YOUR RECEIPT.',22):''}},
});
const frame1=frame; frame=f=>frame1(f).replace('<defs>',PLAS+'<defs>');
