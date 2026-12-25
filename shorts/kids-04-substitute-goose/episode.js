// "Substitute Goose": loaded after the shared cast files, kids.js and stage.js.
{
CAST.tina={...base,skin:'#eab893',coat:'#2d8f8a',leg:'#5b4a86',mitt:'#eab893',back:()=>`<path d="M-158 -20C-196 70 -176 130 -150 126Q-120 60 -130 0ZM158 -20C196 70 176 130 150 126Q120 60 130 0Z" fill="#c9622e" ${st()}/>`,front:()=>`<path d="M-150 10C-168 -168 168 -168 150 10L128 -10C122 -60 90 -92 20 -96C-40 -90 -112 -64 -128 -10Z" fill="#c9622e" ${st()}/>`,deco:`<path d="M-30 -120L0 -70L30 -120Z" fill="#fff" ${st(4)}/><circle cx="0" cy="-54" r="6" fill="#f2c230" ${st(3)}/><circle cx="0" cy="-32" r="6" fill="#f2c230" ${st(3)}/>`};
const TIE=`<path d="M-14 -116H14L20 -44L0 -22L-20 -44Z" fill="#c23b2e" ${st(4)}/><path d="M-16 -82L18 -94M-19 -54L20 -68" ${st(6,'#f2c230')}/>`;
const CL={walt:[DX.w,1356,.7],otis:[DX.o,1356,.7],gus:[DX.u,1356,.7],roz:[DX.r,1356,.7],bea:[DX.b,1356,.7]}, WC=[540,1130,1];
const SOUP=`<g transform="translate(-104 -16) scale(.42)">${PROPS.can}</g>`;
const room=(f,o={},all={},ex='')=>rear()+ex+stage(f,put(CL,{...o,walt:{holdL:0,...o.walt}},all))+desks('',{w:SOUP})+(CAST.otis.deco.includes(TIE)?g(`translate(${DX.o} 1392) scale(.95)`,TIE):'');
const eyes=(px,py=0,l=0)=>Object.fromEntries(Object.keys(CL).map(k=>[k,{look:px*.7,pupil:[px,py],pin:1,mouth:'rest'}]));
const L0=[[540,620,96,'SUBSTITUTE','#fff'],[540,740,96,'TODAY','#ffe9a0']], LG=[[540,620,96,'MR. GOOSE','#ffe9a0'],[540,740,60,'NO QUESTIONS','#fff']];
const WB=[540,1080,1], GS=[300,1300,1.8];
const Gz=(f,x,o={},y=1450,s=1.3)=>goose(x,y,s,{lid:.3,...o}), G1=(x,y=1450,s=1.3,z=1.7)=>[x,y-318*s+40,z];
const oneDesk=(x,w=300)=>`<path d="M${x-w*.36} 1420V1600M${x+w*.36} 1420V1600" ${st(16)}/><path d="M${x-w*.36} 1420V1600M${x+w*.36} 1420V1600" ${st(8,'#8f8b82')}/><rect x="${x-w/2}" y="1386" width="${w}" height="40" rx="10" fill="#e8bd7c" ${st(6)}/>`;
const clock=(x,y)=>{const s=Math.floor(NOW); return g(`translate(${x} ${y})`,`<circle r="74" fill="#fff" ${st(8)}/>${[...Array(12)].map((_,i)=>`<path d="M0 -62V-52" transform="rotate(${i*30})" ${st(5)}/>`).join('')}<path d="M0 0V-34" transform="rotate(120)" ${st(9)}/><path d="M0 0V-50" transform="rotate(0)" ${st(6)}/><path d="M0 10V-54" transform="rotate(${s*6})" ${st(3,'#c23b2e')}/>`)};
Object.assign(SCENES,{
 late:f=>({art:room(f),cam:cams(WC,['b1',one(CL,'bea')])}),
 enter(f){ const w=waddle(-190,540,SH.enter[0],B0('h1')-.6);
   if(!aft('h1',.35)) return {art:board(L0)+Gz(f,w.x,{rot:w.go?(w.o.tilt||0):0,hop:w.o.hop||0,px:w.go?.6:0,lid:.3}),cam:WB};
   if(aft('w1',.3)) return {art:board(L0)+Gz(f,540,{}),cam:G1(540)};
   return {art:room(f,bef('o1')?eyes(0,-.1):{}),cam:cams(WC,['o1',one(CL,'otis')],['b2',one(CL,'bea')],['o2',one(CL,'otis')],['b3',one(CL,'bea')],['w1',one(CL,'walt')])}},
 plum(f){ if(isT('o3')&&!isT('q4')) return {art:room(f),cam:one(CL,'otis')}; const A={plum:[780,1440,1.12]}, w=waddle(1420,780,SH.plum[0],B0('q1')-.1), n=cur();
   return {art:board(L0)+Gz(f,300,{px:.7})+stage(f,[['plum',w.x,1440,1.12,{...w.o,look:-.35,pupil:[-.4,0],...(aft('h3')&&bef('q3')||aft('h2')&&bef('q2')?{...BLANK,look:-.35,pupil:[-.4,0],lid:.45}:{}),...(isT('q4')?{look:.2,pupil:[.3,0]}:{})}]]),cam:cams(WB,['h2',G1(300)],['q2',one(A,'plum')],['h3',G1(300)],[E0('h3')+.2,WB],['q3',one(A,'plum')])}},
 bird(f){ const n=cur(); if(!isT('o4')&&!aft('b6',.2)) return n[0]==='h'||(isT('b4')&&aft('b4',.25)&&!isT('b5'))||(isT('b5')&&aft('b5',.25)&&!isT('b6'))?{art:board(L0)+Gz(f,540,{}),cam:G1(540)}:{art:room(f,isT('b6')?{bea:{pupil:[0,.9],look:0}}:{}),cam:one(CL,'bea')};
   if(aft('o4')&&!isT('w2')) return {art:board(aft('h4',.1)?[[540,700,170,'OTIS','#fff'],[540,800,44,'STAYS AFTER SCHOOL','#ffe9a0']]:L0)+Gz(f,aft('h4',.1)?230:540,{lid:aft('h4',.1)?.3:.5}),cam:aft('h4',.1)?WB:G1(540)};
   return {art:room(f,aft('w2')?{otis:{...BLANK,lid:0}}:{}),cam:cams(one(CL,'otis'),['w2',one(CL,'walt')],[E0('w2')+.3,one(CL,'otis')])}},
 detention(f){ const A={otis:[770,1450,.98]}, wow=aft('h5')&&bef('o7'); return {art:board([[540,690,130,'DETENTION','#fff']])+tint('#d9b0a8')+clock(300,330).replace('330)','300)')+Gz(f,290,{px:.6,lid:.36,neck:wow?6:0,wing:aft('o8',.4)?.5:0},1470,1.3)+stage(f,[['otis',...A.otis,{look:bef('o5')?0:-.35,pupil:bef('o5')?[f%60<30?-.5:.5,0]:[-.4,-.1],lid:.2,...(aft('o5')&&bef('o6')?{...BLANK,look:-.3,pupil:[-.4,0],lid:.3}:{}),...(aft('h5')&&!nowLine()?{...BLANK,look:-.2,pupil:[-.2,-.3],lid:.05,brow:[14,-12]}:{}),armL:8}]])+oneDesk(770),
   cam:cams([540,1060,1],['o5',one(A,'otis')],[E0('o5')+.3,G1(290,1470)],['o6',one(A,'otis')],[E0('o6')+.3,[540,1060,1]],['h5',G1(290,1470)],[E0('h5')+.3,one(A,'otis')],['o7',one(A,'otis')],[E0('o8')+.35,[540,1060,1]])}},
 later:laterCard('THE NEXT','MORNING'),
 real(f){ const A={tina:[770,1440,1.1]}, n=cur(), o=isT('t1')&&TL.lines[n][0]==='o', w=waddle(1420,770,SH.real[0],B0('t1')-.1);
   if(o&&!(n==='o12'&&aft('o12',.3))) return {art:dressed('otis',TIE,()=>room(f,{otis:{lid:.36,still:1,...(n==='o12'&&bef('o12')?BLANK:{})}})),cam:one(CL,'otis')};
   return {art:board(LG)+Gz(f,290,{px:.6})+stage(f,[['tina',w.x,1440,1.1,{...w.o,look:isT('t2')?-.4:.1,...(bef('o9')||isT('t2')?{}:{lid:.05}),mouth:bef('o9')?'smile':'rest',...(aft('o12')?{...BLANK,lid:0,look:-.35,pupil:[-.5,0]}:{})}]]),cam:cams(WB,['t2',WB],['t3',one(A,'tina')])}},
 problem(f){ const A={tina:[490,1440,1.0],plum:[850,1440,1.05]}; return {art:board(LG)+Gz(f,165,{px:.6},1450,1.15)+stage(f,put(A,{tina:{look:.35,...(aft('q6')?{...BLANK,look:.2,lid:0}:{})},plum:{look:-.35,pupil:[-.4,0]}})),cam:cams([560,1080,1],['t5',one(A,'tina',1.35)],['q6',one(A,'plum')],[E0('q6')+.3,[560,1080,1]])}},
 fly(f,t){ const d=SH.fly[1]-SH.fly[0], u=t/d, fl=(f>>1)%2?1.15:.35;
   if(u<.36){ const v=Math.max(0,u/.36-.3)/.7; return {art:board(LG)+Gz(f,290+v*120,{wing:u>.05?fl:0,q:0,px:0,py:-.6,lid:.1},1450-v*v*1500,1.3)+stage(f,put({tina:[700,1440,1.05],plum:[930,1440,1.08]},{},{...BLANK,look:-.35,pupil:[-.5,-Math.min(.9,v*1.6)]})),cam:WB} }
   if(u<.7){ const v=(u-.36)/.34; return {art:snowTown(300)+goose(120+v*820,620-v*190,.62-v*.3,{wing:fl,q:0,px:.7,lid:.2,rot:8,case:1}),cam:[540,960,1]} }
   return {art:dressed('otis',TIE,()=>room(f,Object.fromEntries(Object.keys(CL).map(k=>[k,{...BLANK,lid:k==='walt'?.36:.05,look:-.2,pupil:[-.3,-.7],blink:(f+hsh(k))%38<2}])))),cam:WC} },
 tag(f){ const A={tina:[640,1440,1.1]}, o=isT('o13'); const feather=g(`translate(300 1440) rotate(${70})`,`<path d="M0 -50Q26 -20 0 40Q-26 -20 0 -50Z" fill="#fff" ${st(4)}/><path d="M0 -34V56" ${st(3)}/>`);
   if(o) return {art:dressed('otis',TIE,()=>room(f,{otis:{lid:.3,still:1,...(aft('o13')?{...BLANK,lid:.2,pupil:[0,-.5]}:{})}},aft('w3')?BLANK:{})),cam:cams(one(CL,'otis'),['w3',one(CL,'walt')],[E0('w3')+.35,WC])};
   return {art:board(LG)+feather+stage(f,[['tina',...A.tina,bef('t6')?{...BLANK,look:-.35,pupil:[-.5,.6]}:{look:0,mouth:aft('t6')?'smile':'rest',lid:0}]]),cam:cams(WB,['t6',one(A,'tina',1.4)])}},
});
}
