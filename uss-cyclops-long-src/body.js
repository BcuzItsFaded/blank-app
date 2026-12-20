const TM=__TM__, NS='http://www.w3.org/2000/svg', $=s=>document.querySelector(s);
const L=k=>TM.l[k], E=k=>TM.l[k]+TM.d[k], SE=(k,i)=>TM.sent[k][i][0], SD=(k,i)=>TM.sent[k][i][1];
const H=(p,s)=>{const g=document.createElementNS(NS,'g');g.innerHTML=s;p.appendChild(g);return g.firstChild;};
const tl=gsap.timeline();
const st=$('#scenes');
const sec=(k0,k1)=>{const g=H(st,'<g></g>');const t0=L(k0),t1=k1?L(k1):TM.total+1;if(k0!=='p00'){tl.set(g,{autoAlpha:0},0);tl.to(g,{autoAlpha:1,duration:.6},t0-.6);}if(k1)tl.to(g,{autoAlpha:0,duration:.6},t1-.6);return g;};
const pop=(el,t,d=.4)=>tl.fromTo(el,{opacity:0,scale:.7,transformOrigin:'50% 50%'},{opacity:1,scale:1,duration:d,ease:'back.out(2)',immediateRender:false},t);
const fadeIn=(el,t,d=.6)=>tl.fromTo(el,{opacity:0},{opacity:1,duration:d,immediateRender:false},t);
const chip=(p,txt,x,y,fill='#f2c14e',col='#10161e',size=34)=>{const w=txt.length*size*.55+50;return H(p,`<g opacity="0"><rect x="${x-w/2}" y="${y-size*.95}" width="${w}" height="${size*1.5}" rx="10" fill="${fill}"/><text x="${x}" y="${y+size*.2}" text-anchor="middle" class="h" font-size="${size}" fill="${col}" letter-spacing="1.5">${txt}</text></g>`)};
const stamp=(p,txt,x,y,t,rot=-6,col='#e5383b',size=64)=>{const w=txt.length*size*.55+60;const g=H(p,`<g opacity="0"><g transform="rotate(${rot} ${x} ${y})"><rect x="${x-w/2}" y="${y-size*.85}" width="${w}" height="${size*1.35}" rx="8" fill="none" stroke="${col}" stroke-width="8"/><text x="${x}" y="${y+size*.25}" text-anchor="middle" class="h" font-size="${size}" fill="${col}" letter-spacing="3">${txt}</text></g></g>`);tl.fromTo(g,{opacity:0,scale:2,svgOrigin:`${x} ${y}`},{opacity:1,scale:1,svgOrigin:`${x} ${y}`,duration:.22,ease:'power3.in',immediateRender:false},t);return g};
const card=(p,x,y,w,h,title,lines,o={})=>H(p,`<g opacity="0"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${o.bg||'#e9dfc6'}" stroke="${o.st||'#8a7a5a'}" stroke-width="4"/><text x="${x+w/2}" y="${y+56}" text-anchor="middle" class="${o.tc||'s'}" font-size="${o.ts||40}" fill="${o.tf||'#1a1410'}">${title}</text>${lines.map((l,i)=>`<text x="${x+w/2}" y="${y+110+i*(o.ls||44)}" text-anchor="middle" class="${o.lc||'s2'}" font-size="${o.size||30}" fill="${o.lf||'#3a2e22'}">${l}</text>`).join('')}</g>`);
const waves=(p,y,amp,col,t0,t1,sp=2.2,w=1600)=>{const g=H(p,`<path d="${Array.from({length:Math.ceil(w/120)+4},(_,i)=>`${i?'':'M'}${-240+i*120} ${y} q30 ${-amp} 60 0 t60 0`).join(' ')} V1000 H-240Z" fill="${col}"/>`);tl.fromTo(g,{x:0},{x:-120,duration:sp,repeat:Math.max(1,Math.ceil((t1-t0)/sp)),ease:'none',immediateRender:false},t0);return g};
const P=(lat,lon)=>[400+(lon+77)*16, 46+(40-lat)*9.8];
const poly=pts=>pts.map((q,i)=>{const [x,y]=P(...q);return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join(' ')+'Z';
const COAST=[[50,-67],[45,-67],[42,-70],[41,-72],[39.5,-74],[37,-76],[35,-75.5],[32,-80],[30,-81.5],[27,-80],[25,-80.5],[25.5,-81.5],[28,-82.7],[30,-84],[30,-88],[29,-90],[29.5,-94],[26,-97.5],[22,-97.8],[19,-96],[18.5,-92],[21,-87],[18,-88],[16,-88],[15.5,-84],[11,-83.5],[9,-79],[9.5,-76],[11,-74],[12,-72],[10.5,-68],[10.6,-62],[8.5,-60],[6,-57],[5,-52],[2,-50],[0,-50],[-1.5,-48],[-2.5,-44],[-3,-40],[-5,-36],[-8,-35],[-13,-38.5],[-18,-39.5],[-22,-41],[-23,-43.5],[-25,-48],[-30,-51],[-40,-60],[-40,-110],[50,-110]];
const ISL=[[[23,-84],[23.2,-80],[22,-77],[20,-74.2],[20,-77.5],[21.6,-82]],[[19.8,-72.5],[19.6,-69],[18.3,-68.5],[18,-71.5],[18.4,-74.4]]];
const mapArt=(p,o={})=>{H(p,`<rect width="1600" height="900" fill="${o.sea||'#0b2236'}"/>${Array.from({length:17},(_,i)=>`<path d="M${i*100} 0 V900" stroke="#123049" stroke-width="1.5"/>`).join('')}${Array.from({length:10},(_,i)=>`<path d="M0 ${i*100} H1600" stroke="#123049" stroke-width="1.5"/>`).join('')}
 <path d="${poly(COAST)}" fill="${o.land||'#2c4a3a'}" stroke="#4d7a5e" stroke-width="3"/>${ISL.map(q=>`<path d="${poly(q)}" fill="${o.land||'#2c4a3a'}" stroke="#4d7a5e" stroke-width="2"/>`).join('')}
 ${[[18.2,-66.5,16],[18.1,-77.3,14]].map(([a,b,r])=>{const [x,y]=P(a,b);return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="6" fill="${o.land||'#2c4a3a'}" stroke="#4d7a5e" stroke-width="2"/>`}).join('')}
 ${[[17,-62],[16,-61.5],[14.6,-61],[13.9,-61],[12.1,-61.7]].map(([a,b])=>{const [x,y]=P(a,b);return `<circle cx="${x}" cy="${y}" r="4" fill="#4d7a5e"/>`}).join('')}
 <text x="${P(27,-49)[0]}" y="${P(27,-49)[1]}" class="h" font-size="34" fill="#3c6a8c" letter-spacing="8" opacity=".7">ATLANTIC OCEAN</text>`)};
const city=(p,name,lat,lon,dx=18,dy=10,anchor='start')=>{const [x,y]=P(lat,lon);return H(p,`<g opacity="0"><circle cx="${x}" cy="${y}" r="9" fill="#f2c14e" stroke="#10161e" stroke-width="2"/><text x="${x+dx}" y="${y+dy}" text-anchor="${anchor}" class="h" font-size="30" fill="#fff" stroke="#0b2236" stroke-width="6" paint-order="stroke">${name}</text></g>`)};
const SHIP=`<use href="#ship"/>`;
// captions
const capG=$('#cap');const wrap=(s,n=64)=>{const w=s.split(' '),o=[];let c='';w.forEach(x=>{if((c+' '+x).trim().length>n){o.push(c.trim());c=x}else c+=' '+x});o.push(c.trim());return o};
Object.keys(TM.sent).forEach(k=>TM.sent[k].forEach(([t,d,s])=>{s=s.replace('U.S.S.','USS').replace('World War One','World War I');const ls=wrap(s);const parts=[];for(let i=0;i<ls.length;i+=2)parts.push(ls.slice(i,i+2));const tot=ls.join(' ').length;let tt=t;parts.forEach(pl=>{const dd=d*pl.join(' ').length/tot;const g=H(capG,`<g opacity="0"><rect x="${800-Math.max(...pl.map(l=>l.length))*9.6-30}" y="${790-pl.length*42}" width="${Math.max(...pl.map(l=>l.length))*19.2+60}" height="${pl.length*42+22}" rx="10" fill="#000" opacity=".62"/>${pl.map((l,i)=>`<text x="800" y="${810-pl.length*42+i*42}" text-anchor="middle" class="b" font-size="32" fill="#fff">${l.replace(/&/g,'&amp;')}</text>`).join('')}</g>`);tl.set(g,{opacity:1},tt).set(g,{opacity:0},tt+dd);tt+=dd;});}));

/* 0 — opening */
{const g=sec('p00','p01');H(g,`<rect width="1600" height="900" fill="url(#sky)"/><rect y="520" width="1600" height="380" fill="url(#sea)"/>`);
 const ttl=H(g,`<g><text x="800" y="250" text-anchor="middle" class="h" font-size="96" fill="#fff" letter-spacing="4">WHAT HAPPENED TO THE</text><text x="800" y="370" text-anchor="middle" class="h" font-size="130" fill="#f2c14e" letter-spacing="6">USS CYCLOPS?</text></g>`);tl.to(ttl,{opacity:0,duration:.8},3.2);
 waves(g,525,8,'#123049',0,L('p01'));const sh=H(g,`<g><g transform="translate(0,0) scale(.9)">${SHIP}</g></g>`);
 tl.fromTo(sh,{x:-200,y:520},{x:900,y:520,duration:L('p01')-2,ease:'none',immediateRender:false},0);tl.to(sh,{opacity:0,duration:2.4,ease:'power1.in'},SE('p00',2));
 waves(g,560,12,'#0a2238',0,L('p01'),1.6);
}
/* 1 — legend vs record */
{const g=sec('p01','p02');mapArt(g,{sea:'#0a1a28',land:'#22382c'});
 const tri=[[25.8,-80.2],[32.3,-64.8],[18.5,-66.1]].map(q=>P(...q));const T=H(g,`<g opacity="0"><path d="M${tri.map(q=>q.join(' ')).join(' L')}Z" fill="#e5383b" fill-opacity=".12" stroke="#e5383b" stroke-width="4" stroke-dasharray="14 10"/><text x="${tri[1][0]+20}" y="${tri[1][1]-10}" class="h" font-size="34" fill="#ff8a8a">"BERMUDA TRIANGLE"</text></g>`);
 fadeIn(T,SE('p01',1));const yr=chip(g,'1918',200,120,'#e9dfc6','#1a1410',60);pop(yr,L('p01')+.3);
 const rec=card(g,1060,140,460,360,'NAVY RECORD',['Ship design','Unusually dense cargo','Severe conditions'],{bg:'#e9dfc6'});pop(rec,SE('p01',1)+TM.sent.p01[1][1]*.5);
 const a=chip(g,'PLAUSIBLE ✓',1180,600,'#4ade80');const b=chip(g,'PROVEN ✗',1420,600,'#e5383b','#fff');pop(a,SE('p01',2));pop(b,SE('p01',3));tl.to(T,{opacity:.3,duration:.6},SE('p01',2));}
/* 2 — know / suggests / mystery */
{const g=sec('p02','p03');H(g,`<rect width="1600" height="900" fill="#0f1822"/>`);
 [['WHAT WE KNOW','#4ade80'],['WHAT THE EVIDENCE','#f2c14e'],['WHAT REMAINS','#e5383b']].forEach(([t,c],i)=>{const sub=['','SUGGESTS','A MYSTERY'][i];const el=H(g,`<g opacity="0"><rect x="${110+i*480}" y="200" width="420" height="380" rx="14" fill="#16222e" stroke="${c}" stroke-width="5"/><text x="${320+i*480}" y="300" text-anchor="middle" class="h" font-size="44" fill="${c}">${t}</text><text x="${320+i*480}" y="355" text-anchor="middle" class="h" font-size="44" fill="${c}">${sub}</text><text x="${320+i*480}" y="490" text-anchor="middle" class="h" font-size="110" fill="${c}" opacity=".85">${['✓','~','?'][i]}</text></g>`);pop(el,L('p02')+i*1.3);});}
/* 3 — the voyage (p03–p05) */
{const g=sec('p03','p06');mapArt(g);
 const rio=city(g,'RIO DE JANEIRO',-22.9,-43.2,-18,10,'end'),sal=city(g,'SALVADOR',-13,-38.5,18,10),bar=city(g,'BARBADOS',13.1,-59.6,18,8),bal=city(g,'BALTIMORE',39.3,-76.6,18,8);
 const r1=[P(-22.9,-43.2),P(-18,-37),P(-13,-38.5)],r2=[P(-13,-38.5),P(-4,-33),P(6,-48),P(13.1,-59.6)],r3=[P(13.1,-59.6),P(24,-66),P(33,-72),P(39.3,-76.6)];
 const path=(pts,col,dash)=>H(g,`<path d="M${pts[0].join(' ')} ${pts.length===3?'Q':'C'}${pts.slice(1).map(q=>q.join(' ')).join(' ')}" fill="none" stroke="${col}" stroke-width="5" ${dash?'stroke-dasharray="12 10"':''}/>`);
 const draw=(el,t,d)=>{const len=el.getTotalLength();tl.fromTo(el,{strokeDasharray:len+' '+len,strokeDashoffset:len},{strokeDashoffset:0,duration:d,ease:'none',immediateRender:false},t);return len};
 const a1=path(r1,'#f2c14e'),a2=path(r2,'#f2c14e');const a3=H(g,`<path d="M${r3[0].join(' ')} C${r3.slice(1).map(q=>q.join(' ')).join(' ')}" fill="none" stroke="#f2c14e" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`);
 tl.set([a1,a2,a3],{opacity:0},0);
 pop(rio,SE('p03',3)-.3);const c1=card(g,1110,60,440,170,'FEB 1918',['Manganese ore loaded','in Rio de Janeiro'],{ts:44});pop(c1,SE('p03',2));
 tl.set(a1,{opacity:1},SE('p03',4));draw(a1,SE('p03',4),1.4);pop(sal,SE('p03',4)+.6);
 const c2=card(g,1110,260,440,170,'FEB 22, 1918',['Departs Salvador, Brazil','bound for Baltimore'],{ts:44});pop(c2,SE('p03',4)+.4);
 tl.set(a2,{opacity:1},L('p04'));draw(a2,L('p04'),2.2);pop(bar,L('p04')+1.8);
 tl.to([c1,c2],{opacity:0,duration:.5},L('p04'));const c3=card(g,1110,60,440,170,'MARCH 4, 1918',['Brief, unscheduled','stop at Barbados'],{ts:44});pop(c3,L('p04')+.8);
 pop(bal,SE('p04',2));tl.set(a3,{opacity:1},SE('p04',2));const sh=H(g,`<g><g transform="scale(.22)">${SHIP}</g></g>`);
 const pts=[];const tmp=H(g,`<path d="M${r3[0].join(' ')} C${r3.slice(1).map(q=>q.join(' ')).join(' ')}" fill="none" stroke="none"/>`);const ln=tmp.getTotalLength();const o={u:0};tl.set(sh,{opacity:0},0);tl.set(sh,{opacity:1},SE('p04',2));
 tl.to(o,{u:.45,duration:5,ease:'none',onUpdate:()=>{const q=tmp.getPointAtLength(ln*o.u);gsap.set(sh,{x:q.x,y:q.y-8})}},SE('p04',2));gsap.set(sh,{x:r3[0][0],y:r3[0][1]-8});
 const cnt=card(g,1110,260,440,250,'PEOPLE ABOARD',['306 — NHHC account','(250 crew + 56 passengers)','309 lost — Navy','casualty record'],{ts:40,size:26,ls:38});pop(cnt,SE('p04',3));
 const ab=chip(g,'≈ 300 ABOARD',1330,570,'#f2c14e','#10161e',44);pop(ab,SE('p04',5));
 // p05
 tl.to(sh,{opacity:0,duration:1.6},L('p05')+.5);const q=H(g,`<text x="${P(30,-70)[0]}" y="${P(30,-70)[1]}" class="h" font-size="90" fill="#f2c14e" opacity="0">?</text>`);fadeIn(q,L('p05')+1);
 tl.to([c3,cnt,ab],{opacity:0,duration:.5},L('p05'));stamp(g,'NO DISTRESS CALL',1330,180,SE('p05',1),-5);stamp(g,'NO WRECKAGE',1330,320,SE('p05',1)+TM.sent.p05[1][1]*.55,4);
 const lost=card(g,1110,420,440,190,'APRIL 13, 1918',['Officially declared lost'],{bg:'#2a0e10',st:'#e5383b',tf:'#ff8a8a',lf:'#fff',ts:46});pop(lost,SE('p05',2));}
/* 4 — the search (p06–p07) */
{const g=sec('p06','p08');mapArt(g,{sea:'#0a1c2c'});
 const r3=[P(13.1,-59.6),P(24,-66),P(33,-72),P(39.3,-76.6)];H(g,`<path d="M${r3[0].join(' ')} C${r3.slice(1).map(q=>q.join(' ')).join(' ')}" fill="none" stroke="#f2c14e" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round" opacity=".7"/>`);
 [[24,-66],[31,-71],[17,-62],[36,-74]].forEach((q,i)=>{const [x,y]=P(...q);for(let k=0;k<4;k++){const r=H(g,`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#7fd1ff" stroke-width="3"/>`);tl.fromTo(r,{attr:{r:10},opacity:.9},{attr:{r:110},opacity:0,duration:1.6,repeat:5,ease:'power1.out',immediateRender:false},SE('p06',1)+i*.5+k*.4);}});
 for(let i=0;i<5;i++){const v=H(g,`<g><g transform="scale(.12)">${SHIP}</g></g>`);const a=P(15+i*5,-62-i*3),b=P(17+i*5,-58-i*3.4);tl.set(v,{opacity:0},0);tl.fromTo(v,{x:a[0],y:a[1],opacity:1},{x:b[0]+60,y:b[1]+20,duration:8,ease:'sine.inOut',immediateRender:false},SE('p06',1)+i*.3);}
 stamp(g,'NO TRACE',800,240,SE('p06',2),-5);
 const doc=H(g,`<g opacity="0"><rect x="1060" y="70" width="480" height="560" fill="#ece3cc" stroke="#8a7a5a" stroke-width="4"/><text x="1300" y="125" text-anchor="middle" class="s" font-size="30" fill="#1a1410">PROCEEDINGS · 1918</text><text x="1300" y="160" text-anchor="middle" class="s2" font-size="22" fill="#4a3e30">U.S. Naval Institute</text><path d="M1090 180 H1510" stroke="#1a1410" stroke-width="2"/>
  <text x="1300" y="235" text-anchor="middle" class="s2" font-size="25" fill="#2a1e14">Navy Department statement:</text>
  ${['“no well-founded explanation”','“weather known in the area','was not bad”','no reports of an enemy','raider or submarine nearby'].map((l,i)=>`<text x="1300" y="${300+i*50}" text-anchor="middle" class="s" font-size="28" fill="#1a1410">${l}</text>`).join('')}</g>`);
 pop(doc,SE('p06',3));const cav=chip(g,'INFORMATION AVAILABLE AT THE TIME',1300,690,'#7fd1ff','#10161e',26);pop(cav,SE('p06',6));
 tl.to([doc,cav],{opacity:0,duration:.5},L('p07'));const nc=card(g,1060,160,480,300,'LEFT WITH',['A disappearance','—','No confirmed cause'],{bg:'#16222e',st:'#f2c14e',tf:'#f2c14e',lf:'#fff',ts:46,size:34});pop(nc,L('p07')+.6);}
/* 5 — enemy attack (p08) */
{const g=sec('p08','p09');H(g,`<rect width="1600" height="900" fill="#081420"/><rect y="460" width="1600" height="440" fill="#0b2236"/>`);waves(g,462,6,'#0d2a44',L('p08'),L('p09'));
 const ub=H(g,`<g opacity="0"><g transform="translate(420,560)"><path d="M-300 0 Q-280 -46 -170 -50 L230 -50 Q320 -46 340 0 Q320 46 230 50 L-170 50 Q-280 46 -300 0Z" fill="#2a3644"/><path d="M-50 -50 L-26 -140 L80 -140 L104 -50Z" fill="#2a3644"/><path d="M26 -140 V-200 M26 -200 H60" stroke="#2a3644" stroke-width="9"/></g></g>`);tl.fromTo(ub,{opacity:0,y:60},{opacity:1,y:0,duration:1.6,ease:'power2.out',immediateRender:false},L('p08')+.5);
 const ww=chip(g,'WORLD WAR I · U-BOATS & RAIDERS',420,140,'#c9d2dc','#10161e',30);pop(ww,SE('p08',1));
 const c1=card(g,880,130,640,190,'BRITISH INTELLIGENCE',['No evidence of German activity','related to the Cyclops'],{ts:36,size:28,ls:38});const c2=card(g,880,340,640,150,'POSTWAR GERMAN RECORDS',['No sign German forces sank her'],{ts:36,size:28});
 pop(c1,SE('p08',3));pop(c2,SE('p08',3)+TM.sent.p08[3][1]*.55);stamp(g,'ATTACK: NOT SUPPORTED',1200,600,SE('p08',4)+1,-4,'#e5383b',52);tl.to(ub,{opacity:.3,duration:1},SE('p08',4)+1);}
/* 6 — Worley & rumors (p09–p10) */
{const g=sec('p09','p11');H(g,`<rect width="1600" height="900" fill="#14110e"/>`);
 const por=H(g,`<g opacity="0"><rect x="160" y="110" width="380" height="480" fill="#d8ccb0" stroke="#6a5a40" stroke-width="10"/><rect x="190" y="140" width="320" height="380" fill="#8a7e68"/><circle cx="350" cy="280" r="80" fill="#3a3228"/><path d="M220 520 Q240 380 350 370 Q460 380 480 520Z" fill="#3a3228"/><path d="M300 210 Q350 180 400 210 L410 230 L290 230Z" fill="#1e1a14"/><text x="350" y="565" text-anchor="middle" class="s" font-size="28" fill="#1a1410">COMMANDER</text></g>`);pop(por,L('p09')+.2);
 const nm=H(g,`<g opacity="0"><text x="350" y="660" text-anchor="middle" class="h" font-size="46" fill="#fff">GEORGE WORLEY</text><text x="350" y="705" text-anchor="middle" class="s2" font-size="28" fill="#c8b890">Born in Germany</text></g>`);fadeIn(nm,L('p09')+.8);
 const oni=card(g,700,110,780,160,'OFFICE OF NAVAL INTELLIGENCE',['Investigated the commander and crew'],{ts:38,size:28});pop(oni,SE('p09',2));
 stamp(g,'NO EVIDENCE OF DISLOYALTY',1090,370,SE('p09',3)+1.2,-4,'#4ade80',46);stamp(g,'NO EVIDENCE OF PLANNED MUTINY',1090,500,SE('p09',3)+3.6,3,'#4ade80',42);
 tl.to(oni,{opacity:0,duration:.4},L('p10'));const rm=H(g,`<g opacity="0"><text x="1090" y="640" text-anchor="middle" class="h" font-size="58" fill="#f2c14e">RUMORS ≠ EVIDENCE</text></g>`);pop(rm,SE('p10',1));}
/* 7 — design & cargo (p11–p12) */
{const g=sec('p11','p13');H(g,`<rect width="1600" height="900" fill="#0f1822"/><text x="800" y="90" text-anchor="middle" class="h" font-size="54" fill="#f2c14e" letter-spacing="2">THE NAVY HISTORIAN'S LIKELIEST DIRECTION</text>`);
 const hull=H(g,`<g opacity="0"><path d="M180 330 L1420 330 L1360 520 L240 520Z" fill="#3a4654" stroke="#c9d2dc" stroke-width="5"/>${[0,1,2,3,4,5].map(i=>`<rect x="${300+i*170}" y="350" width="140" height="150" fill="#0f1822" stroke="#6a7a8a" stroke-width="3" class="hold"/>`).join('')}<rect x="1310" y="250" width="70" height="80" fill="#c9d2dc"/>${[0,1,2,3,4,5,6,7,8,9].map(i=>`<path d="M${280+i*100} 330 V230 M${262+i*100} 230 H${298+i*100}" stroke="#c9d2dc" stroke-width="7"/>`).join('')}<text x="800" y="580" text-anchor="middle" class="h" font-size="36" fill="#c9d2dc">COLLIER — BUILT TO CARRY COAL</text></g>`);pop(hull,L('p11')+.3);
 const fill=(col,frac,cls)=>H(g,`<g opacity="0">${[0,1,2,3,4,5].map(i=>`<rect x="${303+i*170}" y="${500-147*frac}" width="134" height="${147*frac}" fill="${col}"/>`).join('')}</g>`);
 const coal=fill('#1d1d20',1),ore=fill('#8a5a44',.38);pop(coal,SE('p12',0)+.3);tl.to(coal,{opacity:0,duration:.6},SE('p12',1)+.4);pop(ore,SE('p12',1)+.6);
 const cmp=H(g,`<g opacity="0"><rect x="250" y="640" width="500" height="110" rx="12" fill="#16222e" stroke="#c9d2dc" stroke-width="3"/><text x="500" y="690" text-anchor="middle" class="h" font-size="34" fill="#c9d2dc">SAME VOLUME OF COAL</text><text x="500" y="733" text-anchor="middle" class="b" font-size="26" fill="#9aa8b8">lighter · bulkier</text><rect x="850" y="640" width="500" height="110" rx="12" fill="#2a1a14" stroke="#ff8a5c" stroke-width="3"/><text x="1100" y="690" text-anchor="middle" class="h" font-size="34" fill="#ff8a5c">MANGANESE ORE</text><text x="1100" y="733" text-anchor="middle" class="b" font-size="26" fill="#ffb08c">denser · different stresses</text></g>`);pop(cmp,SE('p12',1)+1.2);
 tl.to(cmp,{opacity:0,duration:.4},SE('p12',2)-.2);const pp=chip(g,'POWER PLANT: REPORTED POOR CONDITION',520,650,'#c9d2dc','#10161e',28);pop(pp,SE('p12',2));
 const cv=chip(g,'DOCUMENTED CONCERNS ≠ PROOF',1180,650,'#e5383b','#fff',28);pop(cv,SE('p12',3));tl.set(cv,{opacity:0},L('p13')-.1);}
/* 8 — theory diagram (p13) */
{const g=sec('p13','p14');H(g,`<rect width="1600" height="900" fill="#0c1520"/>${Array.from({length:33},(_,i)=>`<path d="M${i*50} 0 V900" stroke="#13202e"/>`).join('')}${Array.from({length:19},(_,i)=>`<path d="M0 ${i*50} H1600" stroke="#13202e"/>`).join('')}<text x="800" y="90" text-anchor="middle" class="h" font-size="50" fill="#7fd1ff" letter-spacing="3">THEORY DIAGRAM — POSSIBLE HULL STRESS</text>`);
 const sea=waves(g,560,46,'#123a5a',L('p13'),L('p14'),1.4);
 const hb=H(g,`<g><g class="hullG"><path d="M220 300 L1380 300 L1320 520 L280 520Z" fill="#2a3644" stroke="#c9d2dc" stroke-width="4"/><path d="M250 360 H1350 M260 420 H1340 M270 470 H1330" stroke="#c9d2dc" stroke-width="7" class="beams"/>${[0,1,2,3,4].map(i=>`<rect x="${380+i*190}" y="320" width="130" height="190" fill="#8a5a44" opacity=".5"/>`).join('')}</g></g>`);
 const beams=hb.querySelector('.beams');tl.fromTo(hb,{rotation:-1.6,svgOrigin:'800 420'},{rotation:1.6,svgOrigin:'800 420',duration:1.6,yoyo:true,repeat:14,ease:'sine.inOut',immediateRender:false},L('p13'));
 const lab=chip(g,'LONGITUDINAL SUPPORT BEAMS',800,250,'#c9d2dc','#10161e',28);pop(lab,L('p13')+1);
 for(const [x,dir] of [[300,-1],[800,1],[1300,-1]]){const a=H(g,`<g opacity="0"><path d="M${x} ${dir<0?170:650} V${dir<0?290:540}" stroke="#ff5a5a" stroke-width="10"/><path d="M${x-20} ${dir<0?270:560} L${x} ${dir<0?300:530} L${x+20} ${dir<0?270:560}" fill="#ff5a5a"/></g>`);pop(a,L('p13')+3+(x/800));}
 tl.to(beams,{stroke:'#c06a2a',duration:2.5},SE('p13',1)+1.5);const ac=chip(g,'ACIDIC COAL → CORROSION? (THEORY)',800,620,'#ff8a5c','#10161e',28);pop(ac,SE('p13',1)+1.2);
 const nr=chip(g,'CONSIDERED — NOT A RECOVERED CAUSE',800,680,'#e5383b','#fff',28);pop(nr,SE('p13',2));tl.set(nr,{opacity:0},L('p14')-.1);}
/* 9 — chain, illustration (p14) */
{const g=sec('p14','p15');H(g,`<rect width="1600" height="900" fill="#0c1218"/>`);
 const steps=['DENSE CARGO','DESIGNED FOR A DIFFERENT LOAD','WEAKENED STRUCTURE','ROUGH SEAS','?'];
 steps.forEach((s,i)=>{const x=170+i*315;const el=H(g,`<g opacity="0"><rect x="${x-140}" y="180" width="280" height="140" rx="14" fill="#16222e" stroke="${i===4?'#f2c14e':'#7fd1ff'}" stroke-width="4"/>${wrap(s,16).map((l,j,arr)=>`<text x="${x}" y="${258-(arr.length-1)*20+j*40}" text-anchor="middle" class="h" font-size="${i===4?80:30}" fill="${i===4?'#f2c14e':'#fff'}">${l}</text>`).join('')}${i<4?`<path d="M${x+145} 250 h24 l-8 -10 M${x+169} 250 l-8 10" stroke="#7fd1ff" stroke-width="5" fill="none"/>`:''}</g>`);pop(el,L('p14')+.3+i*.8);});
 const il=H(g,`<g opacity="0"><rect x="250" y="380" width="1100" height="320" fill="#1a222c"/><rect x="250" y="560" width="1100" height="140" fill="#0e2234"/><g transform="translate(800,570) rotate(-6) scale(.9)" opacity=".7">${SHIP}</g>${Array.from({length:30},(_,i)=>`<path d="M${270+i*37} 380 l-20 120" stroke="#6a7a8a" stroke-width="2" opacity=".4"/>`).join('')}<rect x="250" y="380" width="1100" height="320" fill="none" stroke="#f2c14e" stroke-width="4" stroke-dasharray="16 10"/><text x="800" y="490" text-anchor="middle" class="h" font-size="78" fill="#f2c14e" opacity=".35" letter-spacing="10">ILLUSTRATION</text><text x="800" y="545" text-anchor="middle" class="h" font-size="30" fill="#f2c14e" opacity=".6">OF A THEORY — NOT A RECONSTRUCTION</text></g>`);fadeIn(il,SE('p14',4),1);
 const unk=card(g,300,400,1000,280,'THE RECORD DOES NOT TELL US',['What the crew saw in the final minutes','Whether the ship broke apart at once','Whether anyone had time to send a message'],{bg:'#16222e',st:'#e5383b',tf:'#ff8a8a',lf:'#fff',ts:40,size:32});pop(unk,SE('p14',3));tl.to(unk,{opacity:0,duration:.5},SE('p14',4)-.2);}
/* 10 — sister ships (p15) */
{const g=sec('p15','p16');H(g,`<rect width="1600" height="900" fill="#0f1822"/><text x="800" y="100" text-anchor="middle" class="h" font-size="52" fill="#f2c14e" letter-spacing="2">THE SISTER SHIPS</text>`);
 [['USS CYCLOPS','1918 · NAVY','#f2c14e'],['SISTER SHIP','LATER · COMMERCIAL','#9aa8b8'],['SISTER SHIP','LATER · COMMERCIAL','#9aa8b8']].forEach(([a,b,c],i)=>{const el=H(g,`<g opacity="0"><g transform="translate(${300+i*500},340) scale(.75)">${SHIP}</g><text x="${300+i*500}" y="440" text-anchor="middle" class="h" font-size="36" fill="${c}">${a}</text><text x="${300+i*500}" y="485" text-anchor="middle" class="b" font-size="24" fill="#c9d2dc">${b}</text><text x="${300+i*500}" y="530" text-anchor="middle" class="b" font-size="24" fill="#ffb08c">carrying ore · vanished</text></g>`);pop(el,i?SE('p15',1)+i*.6:L('p15')+.3);});
 stamp(g,'SIMILAR ≠ IDENTICAL',800,590,SE('p15',2)+.4,-3,'#e5383b',54);const q=chip(g,'POINTS TO A QUESTION — NOT PROOF',800,672,'#7fd1ff','#10161e',28);pop(q,SE('p15',4));}
/* 11 — factors (p16) */
{const g=sec('p16','p17');H(g,`<rect width="1600" height="900" fill="#0c1218"/>`);
 const f=['DESIGN VULNERABILITY','DAMAGED POWER PLANT','HEAVY WEATHER','CARGO STRESS','SOME OTHER CAUSE?'];const pos=[[400,230],[1200,230],[300,520],[1300,520],[800,140]];
 const ctr=H(g,`<g opacity="0"><circle cx="800" cy="400" r="120" fill="#16222e" stroke="#f2c14e" stroke-width="5"/><text x="800" y="390" text-anchor="middle" class="h" font-size="40" fill="#f2c14e">WHICH</text><text x="800" y="440" text-anchor="middle" class="h" font-size="40" fill="#f2c14e">MATTERED?</text></g>`);
 f.forEach((s,i)=>{const [x,y]=pos[i];const el=H(g,`<g opacity="0"><path d="M${x} ${y} L800 400" stroke="#3a4a5a" stroke-width="4" stroke-dasharray="8 8"/><rect x="${x-190}" y="${y-38}" width="380" height="76" rx="12" fill="${i===4?'#2a1a14':'#16222e'}" stroke="${i===4?'#ff8a5c':'#7fd1ff'}" stroke-width="3"/><text x="${x}" y="${y+12}" text-anchor="middle" class="h" font-size="30" fill="#fff">${s}</text></g>`);g.insertBefore(el.parentNode,ctr.parentNode);pop(el,(i<4?L('p16')+.4:SE('p16',3)+2)+i*.5);});
 pop(ctr,SE('p16',3));const th=stamp(g,'STILL ONLY A THEORY',800,645,SE('p16',1),-3,'#e5383b',50);}
/* 12 — legend vs evidence (p17) */
{const g=sec('p17','p18');mapArt(g,{sea:'#0a1a28',land:'#22382c'});const tri=[[25.8,-80.2],[32.3,-64.8],[18.5,-66.1]].map(q=>P(...q));
 const T=H(g,`<path d="M${tri.map(q=>q.join(' ')).join(' L')}Z" fill="#e5383b" fill-opacity=".14" stroke="#e5383b" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>`);fadeIn(T,L('p17')+.5);
 const hl=H(g,`<g opacity="0"><rect x="1020" y="80" width="520" height="130" fill="#ece3cc" stroke="#8a7a5a" stroke-width="4"/><text x="1280" y="135" text-anchor="middle" class="s" font-size="34" fill="#1a1410">“LOST IN THE</text><text x="1280" y="182" text-anchor="middle" class="s" font-size="34" fill="#1a1410">BERMUDA TRIANGLE”</text></g>`);pop(hl,SE('p17',1));
 const r=[['DISAPPEARANCE','REAL ✓','#4ade80'],['SUPERNATURAL','NOT SUPPORTED ✗','#e5383b'],['ENEMY ACTION','NO EVIDENCE ✗','#e5383b'],['DESIGN & ORE CARGO','MORE LIKELY ~','#f2c14e']];
 r.forEach(([a,b,c],i)=>{const el=H(g,`<g opacity="0"><rect x="1020" y="${250+i*100}" width="520" height="80" rx="10" fill="#0c1218" stroke="${c}" stroke-width="3"/><text x="1040" y="${300+i*100}" class="h" font-size="28" fill="#fff">${a}</text><text x="1520" y="${300+i*100}" text-anchor="end" class="h" font-size="28" fill="${c}">${b}</text></g>`);pop(el,[SE('p17',1)+3.5,SE('p17',1)+5.2,SE('p17',2),SE('p17',3)][i]);});}
/* 13 — summary (p18) */
{const g=sec('p18','p19');H(g,`<rect width="1600" height="900" fill="#0f1822"/><text x="800" y="110" text-anchor="middle" class="h" font-size="56" fill="#f2c14e" letter-spacing="2">WHAT THE EVIDENCE SAYS</text>`);
 ['Designed to carry coal','Vanished carrying dense ore','About 300 people aboard','No distress call reported','No trace ever found'].forEach((s,i)=>{const el=H(g,`<g opacity="0"><circle cx="460" cy="${215+i*95}" r="12" fill="#f2c14e"/><text x="500" y="${228+i*95}" class="h" font-size="46" fill="#fff">${s}</text></g>`);tl.fromTo(el,{opacity:0,x:-30},{opacity:1,x:0,duration:.5,immediateRender:false},[L('p18')+.4,L('p18')+1.4,L('p18')+2.4,SE('p18',4),SE('p18',5)][i]);});}
/* 14 — the open question (p19–end) */
{const g=sec('p19',null);H(g,`<rect width="1600" height="560" fill="url(#sky)"/><rect y="540" width="1600" height="360" fill="url(#sea)"/><circle cx="1420" cy="430" r="50" fill="#c9cfd6" opacity=".3"/>`);waves(g,545,6,'#123049',L('p19'),TM.total-2,2.6);
 const sh=H(g,`<g opacity=".9"><g transform="translate(800,540) scale(.55)">${SHIP}</g></g>`);tl.to(sh,{opacity:0,duration:4,ease:'power1.in'},L('p19')+1);
 const q=H(g,`<g opacity="0"><text x="800" y="230" text-anchor="middle" class="h" font-size="66" fill="#fff">A CHAIN OF ORDINARY FAILURES?</text></g>`);pop(q,SE('p19',1)+1);
 tl.to(q,{opacity:0,duration:.6},L('p20'));const nt=H(g,`<g opacity="0"><text x="800" y="300" text-anchor="middle" class="h" font-size="200" fill="#f2c14e" letter-spacing="12">NO TRACE</text><text x="800" y="380" text-anchor="middle" class="h" font-size="44" fill="#fff" letter-spacing="4">THE QUESTION REMAINS OPEN</text></g>`);pop(nt,E('p20')+.4,.7);}
tl.set({},{},TM.total);
window.tl=tl; if(/[?&]render/.test(location.search)){gsap.ticker.lagSmoothing(0);tl.pause(0);}
