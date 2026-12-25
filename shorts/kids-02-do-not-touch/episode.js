// "Do Not Touch": loaded after the shared cast files, kids.js and stage.js.
{
CAST.dot={...base,skin:'#c68a5e',coat:'#2b3f7c',leg:'#2a2430',mitt:'#c68a5e',back:()=>`<path d="${scallop(11,176,150,56)}" transform="translate(0 -30)" fill="#7a3fa0" ${st()}/>`,front:()=>`<path d="M-148 -10C-166 -160 166 -160 148 -10C120 -60 90 -90 40 -92C-20 -80 -100 -84 -148 -10Z" fill="#7a3fa0" ${st()}/>`,hat:fx=>[-1,1].map(d=>`<path d="M${d*146} 40l9 20l22 2l-17 14l5 22l-19 -12l-19 12l5 -22l-17 -14l22 -2z" fill="#f2c230" ${st(3)}/>`).join(''),deco:`<path d="M0 -104L12 -76L42 -74L18 -54L26 -24L0 -42L-26 -24L-18 -54L-42 -74L-12 -76Z" fill="#f2c230" ${st(4)}/>`};
const burst=(x,y,r,c,n=12)=>`<path d="M${[...Array(n*2)].map((_,i)=>{const a=i*Math.PI/n,k=i%2?r*.66:r;return `${(x+Math.cos(a)*k).toFixed(1)} ${(y+Math.sin(a)*k).toFixed(1)}`}).join('L')}Z" fill="${c}" ${st(4)}/>`;
const TT=[['NAP','MAN'],['DR.','ELBOW'],['SOCK','FORCE'],['HAM','GIRL'],['THE','SNEEZE'],['LOUD','DAVE'],['MOTH','AUNT'],['CAPTAIN','BEIGE']], TC2=['#e2543f','#4a6fb0','#5d9a4a','#e8b32a','#b8407a','#2d8f8a'];
const book=(x,y,i,k=1)=>g(`translate(${x} ${y}) scale(${k})`,`<rect x="-62" y="-90" width="124" height="180" fill="${TC2[i%6]}" ${st()}/>${burst(0,34,44,'#fff')}<circle cx="0" cy="34" r="17" fill="${TC2[(i+2)%6]}" ${st(3)}/>${TT[i%8].map((s,j)=>tx(0,-54+j*32,s.length>5?26:32,s,'#fff')).join('')}`);
const store=bare=>{ let s=`<rect x="-900" y="-900" width="3200" height="2150" fill="#2f8f94"/>`;
  if(!bare) s+=`<rect x="150" y="330" width="780" height="130" rx="16" fill="#e2543f" ${st(8)}/>${tx(540,426,104,"DOT'S COMICS",'#ffe9a0')}`;
  for(let r=0;r<3;r++){ for(let i=-5;i<14;i++) s+=book(-40+i*150+(r%2)*40,600+r*230,(i+7)*3+r*5); s+=`<rect x="-900" y="${690+r*230}" width="3200" height="26" fill="#8d5a3a" ${st()}/>` }
  s+=`<rect x="-900" y="1200" width="3200" height="1700" fill="#4b3f63" ${st()}/>`+[...Array(9)].map((_,i)=>`<path d="M${-900+i*360} 1200L${-1300+i*460} 2000" ${st(4,'#5d5078')}/>`).join('')+[0,1].map(i=>`<path d="M-900 ${1300+i*160}H2300" ${st(4,'#5d5078')}/>`).join(''); return s};
// the rarest comic in the world. state 0 mint, 1 jam, 2 wiped, 3 horse
const SMAN=[[-26,62],[26,62]];
const cover=(k,state=0)=>g(`scale(${k})`,`<rect x="-72" y="-104" width="144" height="208" fill="#ffe28a" ${st()}/>${burst(0,28,66,'#4a6fb0')}<path d="M-34 34L-52 92H52L34 34Z" fill="#c23b2e" ${st(3)}/><path d="M-24 34H24L28 92H-28Z" fill="#5d9a4a" ${st(3)}/>${tx(0,74,30,'S','#ffe9a0')}<ellipse cy="10" rx="34" ry="31" fill="#f3cfae" ${st(3)}/>`
  +(state<2?`<path d="M-33 4Q0 -10 33 4V16Q0 6 -33 16Z" fill="#c23b2e" ${st(2.5)}/><circle cx="-12" cy="6" r="5" fill="#fff"/><circle cx="12" cy="6" r="5" fill="#fff"/><circle cx="-11" cy="6" r="2"/><circle cx="11" cy="6" r="2"/><path d="M-14 22Q0 34 14 22" fill="none" ${st(3)}/>`:'')
  +`<rect x="-72" y="-104" width="144" height="58" fill="#c23b2e" ${st(3)}/>${tx(0,-78,28,'SOUP','#ffe9a0')}${tx(0,-52,28,'MAN','#ffe9a0')}<rect x="42" y="-42" width="26" height="22" fill="#fff" ${st(2)}/>${tx(55,-26,15,'#1')}`
  +(state===1?`<path d="M-44 -8Q-20 -36 14 -22Q56 -14 40 14Q34 44 2 36L-4 66Q-12 72 -14 62L-16 34Q-56 26 -44 -8Z" fill="#c22f4e" ${st(3)}/><path d="M-26 -4Q-8 -16 8 -8" fill="none" ${st(5,'#ee7a92')}/>`:'')
  +(state===2?`<path d="M-24 2q16 -8 30 2t22 -2M-26 14q18 8 30 -2t22 4" fill="none" ${st(5,'#e2a898')}/>`:'')
  +(state===3?`<path d="M-54 14Q-58 -30 -10 -28Q50 -34 54 8Q60 50 10 48Q-50 52 -54 14Z" fill="#b07a45" ${st(4,'#6b4a30')}/><circle cx="-30" cy="0" r="7" fill="#fff" ${st(2)}/><circle cx="-14" cy="-8" r="4" fill="#fff" ${st(2)}/><circle cx="-29" cy="1" r="2.5"/><circle cx="-14" cy="-8" r="1.8"/><path d="M-44 22q12 10 26 2" fill="none" ${st(3)}/><path d="M-30 46v16M-12 48v14M16 48v14M34 44v16" ${st(4,'#6b4a30')}/><path d="M54 6q18 -10 12 10t14 12" fill="none" ${st(4,'#6b4a30')}/><path d="M-22 -28l4 -14l6 12l8 -14l4 14" fill="none" ${st(4,'#6b4a30')}/>`:''));
for(const i of [0,1,2,3]) PROPS['cv'+i]=g('translate(0 -14)',cover(.8,i));
const ped=(x,y,state)=>g(`translate(${x} ${y})`,`<path d="M-90 0L-78 -84H78L90 0Z" fill="#7a5a9c" ${st(6)}/><rect x="-98" y="-104" width="196" height="26" rx="7" fill="#e8b32a" ${st()}/>${tx(0,-46,28,'DO NOT','#fff')}${tx(0,-16,28,'TOUCH','#fff')}${state===undefined?'':g('translate(0 -196)',cover(.88,state))}`);
const bag=(x,y)=>g(`translate(${x} ${y})`,`<path d="M-150 0V-52Q-150 -84 -110 -84H130Q160 -80 160 -44V0Z" fill="#5d9a4a" ${st(6)}/><path d="M-60 -84V0M30 -84V0" ${st(4,'#4d8340')}/><path d="M-196 0Q-206 -70 -176 -72H-116Q-90 -66 -98 0Z" fill="#fff" ${st(6)}/>`)+g(`translate(${x+90} ${y-84})`,`<rect x="-26" y="-46" width="44" height="46" fill="#cfe6ee" ${st(4)}/><path d="M-10 -20L6 -92" ${st(9)}/><path d="M-10 -20L6 -92" ${st(4,'#e2543f')}/>`);
const big1=state=>({art:`<rect x="-900" y="-900" width="3200" height="3800" fill="#4b3f63"/>`+g('translate(540 900)',cover(4.7,state)),cam:[540,960,1]});
const G=[215,1330,.9], F={otis:[150,1560,.66],bea:[405,1560,.66],roz:[665,1560,.66],walt:[925,1560,.66]}, W=[540,1190,1];
const TOUCH={armR:112,holdR:0,holdL:'sock',armL:8,still:1};   // Gus's hand is on it from the very first frame
const shopkeep=(f,who,state,o={},wx,ex='')=>store()+ex+bag(900,1300)+stage(f,[['gus',...G,{...TOUCH,...o.gus}],ped(410,1296,state),[who,wx??700,1320,1.05,o[who]],...((isT('d2')&&!isT('d3'))||(isT('m5')&&!isT('m6'))||(isT('u1')&&!isT('o2'))||(isT('u2')&&!aft('u2',.4))||(isT('u3')&&!aft('u3',.55))?[]:put(F,o))]);
const D={dot:[700,1320,1.05]}, DB={dibble:[700,1320,1.05]};
// after the accident: everybody round the empty stand
const A={walt:[110,1430,.78],gus:[320,1430,.78],bea:[545,1430,.78],roz:[765,1430,.78],otis:[975,1430,.78]}, WA=[540,1130,1];
const gang=(f,o={},all={},ex='',back='')=>store()+back+stage(f,put(A,o,all))+ex;
const solo=(f,w,o={})=>({art:gang(f,{[w]:o}),cam:one(A,w)});
const K5={walt:[95,1580,.66],gus:[290,1580,.66],bea:[480,1580,.66],roz:[675,1580,.66],otis:[870,1580,.66]};
Object.assign(SCENES,{
 case(f){ const w=aft('d3',.25)?waddle(700,1500,E0('d3')+.25,SH.case[1]-.1):{x:700,o:{}}; if(isT('o1')&&!isT('d2')) return solo(f,'otis'); return {art:shopkeep(f,'dot',0,{dot:{look:-.2,...w.o},otis:{look:.2,pupil:[.2,-.8]}},w.x),cam:cams(W,['d2',[770,1060,1.45]],['d3',W])}},
 alone(f){ if(isT('o2')&&!isT('u2')) return solo(f,'otis'); return {art:shopkeep(f,'dot',0,Object.fromEntries(['otis','bea','roz','walt'].map(k=>[k,isT('u1')?{}:{...BLANK,blink:(f+hsh(k))%44<2}])),2400),cam:cams(W,['u1',[290,1150,2.0]],['u2',[290,1150,2.0]],[E0('u2')+.4,W])}},
 oops(f){ const ins=aft('b1',.9)&&NOW<B0('b2')-.3; if(isT('w1')&&!isT('b1')||bef('w1')) return big1(1); if(ins) return big1(2);
   const wipe=isT('b1')&&!isT('b2')&&aft('b1'), cv=aft('b1',.9)?'cv2':'cv1';
   return {art:gang(f,{bea:{front:[1,wipe&&(f>>1)%2?104:80,0],armL:70,holdL:cv,look:-.2,...(wipe?{pupil:[-.5,.8],mouth:'ee',pin:1}:{})},roz:{lid:aft('b3')?.25:0}}),cam:cams(one(A,'bea',1.6),['o3',one(A,'otis')],['b3',WA],[E0('b3')+.2,WA],['r1',one(A,'roz')],['b4',[655,1160,1.6]])}},
 horse(f){ if(!aft('o4',.15)) return big1(3); return {art:gang(f,{roz:{holdL:'cv3',armL:60,lid:.3},bea:{look:.4,pupil:[.4,.4]}}),cam:cams([655,1160,1.55],['b7',one(A,'bea')],[E0('b7')+.2,WA])}},
 home(f){ for(const [n,k,e] of [['u4','gus','b8'],['b8','bea',E0('b8')+.3],['b5','bea','d6'],['w2','walt',E0('w2')+.35],['r4','roz',1e9]]) if(isT(n)&&!(typeof e==='string'?isT(e):NOW>e)) return solo(f,k);
   const w=waddle(1420,700,SH.home[0],B0('d4')+.1), st1=aft('b8')&&!isT('d5'), near=aft('b8'), hug=isT('d7'), N={dot:[w.x,1330,1.05]};
   return {art:store()+bag(900,1300)+stage(f,[ped(330,1296,aft('d6')?undefined:3),['dot',...N.dot,{...w.o,look:-.35,...(st1?{...BLANK,look:-.35,pupil:[-.5,.3],lid:0,blink:f%31<2}:{}),...(aft('d6')?{holdL:'cv3',armL:52,still:1,...(hug?{lid:.45,pupil:[-.4,.6]}:{pupil:[-.4,.5]})}:{}),...(aft('w2')&&bef('d7')?{...BLANK,holdL:'cv3',lid:.1,look:0,pupil:[0,-.3]}:{}),...(isT('d8')&&!nowLine()?{mouth:'smile'}:{})}],...(near?[]:put(K5,{},st1?{...BLANK,look:.3,pupil:[.4,-.6]}:{}))]),
     cam:cams([540,1200,1],[E0('b8')+.3,one({dot:[700,1330,1.05]},'dot')])}},
 sale(f){ const w=waddle(-220,250,SH.sale[0],B0('m1')-.1), z=aft('d11',.1)?waddle(760,1700,E0('d11')+.1,SH.sale[1]-.15):{x:760,o:{}}, gone=aft('d11'), N={dibble:[250,1340,1.05],dot:[760,1330,1.05]}, near=isT('d9')&&!isT('d11');
   return {art:store()+(gone?'':'')+stage(f,[['dibble',w.x,1340,1.05,{...w.o,look:.35,armR:gone?52:8,...(gone?{holdR:'cv3',mouth:'smile'}:{})}],['dot',z.x,1330,1.05,{...z.o,look:gone?.5:-.35,...(gone?{}:{holdL:'cv3',armL:46,still:1}),...(aft('m2')&&bef('d10')?{...BLANK,look:-.35,holdL:'cv3',armL:46,pupil:[0,-.7]}:{})}],...(near?[]:put(K5))]),
     cam:cams([540,1200,1],['d9',one(N,'dot')],['m2',one(N,'dibble')],[E0('m2')+.3,one(N,'dot')],['m3',one(N,'dibble')],['d11',[540,1200,1]])}},
 tell(f){ const N={bea:[380,1500,.85],otis:[620,1500,.85],walt:[860,1500,.85]}; return {art:store()+stage(f,[['dibble',210,1330,1.0,{holdR:'cv3',armR:54,mouth:'smile',look:.2,pupil:[.5,.7],lid:.3,headTilt:(f>>4)%2?5:-5}],...put(N,{})]),cam:cams([540,1170,1],['b6',[620,1290,1.55]],['w3',one(N,'walt')],[E0('w3')+.3,[540,1170,1]])}},
 later:laterCard('ONE WEEK','LATER'),
 again(f){ const w=aft('m6',.25)?waddle(700,1500,E0('m6')+.25,SH.again[1]-.1):{x:700,o:{}}; if(isT('o7')&&!isT('m5')) return solo(f,'otis'); return {art:shopkeep(f,'dibble',3,{dibble:{look:-.2,...w.o}},w.x),cam:cams(W,['m5',[770,1060,1.45]],['m6',W])}},
 tag(f){ return {art:shopkeep(f,'dibble',3,Object.fromEntries(['otis','bea','roz','walt','gus'].map(k=>[k,isT('u3')&&!(k!=='gus')?{...TOUCH,look:0,pupil:[0,0]}:{...BLANK,...(k==='gus'?TOUCH:{}),blink:(f+hsh(k))%44<2}])),2400),cam:cams(W,['u3',[290,1150,2.0]],[E0('u3')+.55,W])}},
});
}
