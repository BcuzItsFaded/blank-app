import json
TM=json.load(open('kok/vo23/timing.json'))
html=r'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Navy Ship That Vanished</title>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Inter:wght@600;800&display=swap" rel="stylesheet">
<style>html,body{margin:0;height:100%;background:#05080e}svg{display:block;width:100vw;height:100vh}.h{font-family:Oswald,Impact,sans-serif;font-weight:700}.b{font-family:Inter,system-ui,sans-serif;font-weight:800}</style></head><body>
<svg id="stage" viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid meet"><defs>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a44"/><stop offset="1" stop-color="#06141f"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2230"/><stop offset="1" stop-color="#3a4656"/></linearGradient>
<radialGradient id="vg" cx="50%" cy="50%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
<g id="ship"><path d="M-170 0 L170 0 L150 34 L-150 34Z" fill="#c9d2dc"/><rect x="-150" y="-22" width="300" height="22" fill="#aeb8c4"/><g fill="none" stroke="#c9d2dc" stroke-width="6">%s</g><rect x="110" y="-60" width="34" height="38" fill="#c9d2dc"/><rect x="118" y="-92" width="14" height="32" fill="#c9d2dc"/><rect x="-160" y="-46" width="30" height="24" fill="#c9d2dc"/></g>
</defs>
<rect width="900" height="1600" fill="#05080e"/>
<g id="A"></g><g id="B"></g><g id="C"></g><g id="D"></g><g id="E"></g><g id="F"></g>
<g id="cap"></g><rect width="900" height="1600" fill="url(#vg)" pointer-events="none"/><rect id="fade" width="900" height="1600" fill="#000" opacity="0"/>
</svg>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script>(()=>{
const TM=%s, NS='http://www.w3.org/2000/svg', $=s=>document.querySelector(s);
const L=k=>TM.l[k], E=k=>TM.l[k]+TM.d[k];
const H=(p,s)=>{const g=document.createElementNS(NS,'g');g.innerHTML=s;p.appendChild(g);return g;};
const tl=gsap.timeline({paused:false});
let seed=7;const rnd=(a,b)=>{seed=(seed*16807)%%2147483647;return a+seed/2147483647*(b-a)};
const scene=(id,t0,t1)=>{if(t0>0){tl.set('#'+id,{autoAlpha:0},0);tl.to('#'+id,{autoAlpha:1,duration:.4},t0-.2);}if(t1)tl.to('#'+id,{autoAlpha:0,duration:.4},t1-.2);return $('#'+id)};
const pop=(el,t,d=.35)=>tl.fromTo(el,{opacity:0,scale:.6,transformOrigin:'50%% 50%%'},{opacity:1,scale:1,duration:d,ease:'back.out(2.2)',immediateRender:false},t);
const chip=(p,txt,x,y,fill='#f2c14e',col='#10161e',size=46)=>{const w=txt.length*size*.56+60;return H(p,`<g opacity="0"><rect x="${x-w/2}" y="${y-size*.9}" width="${w}" height="${size*1.5}" rx="14" fill="${fill}"/><text x="${x}" y="${y+size*.22}" text-anchor="middle" class="h" font-size="${size}" fill="${col}" letter-spacing="2">${txt}</text></g>`).firstChild};
const stamp=(p,txt,x,y,t,rot=-8,col='#e5383b',size=92)=>{const w=txt.length*size*.55+70;const g=H(p,`<g opacity="0" transform="rotate(${rot} ${x} ${y})"><rect x="${x-w/2}" y="${y-size*.85}" width="${w}" height="${size*1.35}" rx="10" fill="none" stroke="${col}" stroke-width="10"/><text x="${x}" y="${y+size*.25}" text-anchor="middle" class="h" font-size="${size}" fill="${col}" letter-spacing="4">${txt}</text></g>`).firstChild;tl.fromTo(g,{opacity:0,scale:2.2,transformOrigin:'50%% 50%%'},{opacity:1,scale:1,duration:.22,ease:'power3.in',immediateRender:false},t);return g};
const waves=(p,y,amp,col,t0,t1,sp=1.6)=>{const g=H(p,`<path d="${Array.from({length:12},(_,i)=>`${i?'':'M'}${-200+i*120} ${y} q30 ${-amp} 60 0 t60 0`).join(' ')} V1700 H-200Z" fill="${col}"/>`).firstChild;tl.fromTo(g,{x:0},{x:-120,duration:sp,repeat:Math.ceil((t1-t0)/sp),ease:'none',immediateRender:false},t0);return g};
// captions
const capG=$('#cap');const wrap=(s,n=26)=>{const w=s.split(' '),o=[];let c='';w.forEach(x=>{if((c+' '+x).trim().length>n){o.push(c.trim());c=x}else c+=' '+x});o.push(c.trim());return o};
const caps={a:["On March 4, 1918, the USS Cyclops left Barbados for Baltimore,","with about 300 people aboard, carrying manganese ore."],b:["It never arrived.","No distress call was reported.","No wreckage was found."],c:["During World War I, people feared a German attack.","But the U.S. Navy later found no evidence that an enemy ship sank her."],d:["The strongest explanation is less mysterious:","heavy ore, a ship design built for coal,","and rough seas."],e:["That theory fits the evidence,","but no one can prove it."],f:["The ship has never been found.","What do you think happened?"]};
Object.entries(caps).forEach(([k,parts])=>{const tot=parts.join(' ').length;let t=L(k);parts.forEach(pt=>{const d=TM.d[k]*pt.length/tot;const lines=wrap(pt);const g=H(capG,`<g opacity="0"><rect x="60" y="${1240}" width="780" height="${lines.length*62+40}" rx="22" fill="#000" opacity=".55"/>${lines.map((l,i)=>`<text x="450" y="${1300+i*62}" text-anchor="middle" class="b" font-size="46" fill="#fff">${l}</text>`).join('')}</g>`).firstChild;tl.to(g,{opacity:1,duration:.12},t).to(g,{opacity:0,duration:.12},t+d-.05);t+=d;});});
// title card
const ttl=H($('#A'),`<g><text x="450" y="200" text-anchor="middle" class="h" font-size="70" fill="#f2c14e" letter-spacing="3">THE NAVY SHIP</text><text x="450" y="280" text-anchor="middle" class="h" font-size="70" fill="#fff" letter-spacing="3">THAT VANISHED</text></g>`).firstChild;
/* A — route map */
{const A=scene('A',0,E('a')+.4);
 H(A,`<rect width="900" height="1600" fill="#0b2236"/>${Array.from({length:9},(_,i)=>`<path d="M0 ${i*200} H900 M${i*112} 0 V1600" stroke="#123049" stroke-width="2"/>`).join('')}
 <path d="M0 320 L180 330 L260 300 L330 340 L380 420 L360 470 L420 500 L470 560 L430 620 L380 700 L330 780 L300 870 L250 940 L180 1000 L120 1060 L60 1080 L0 1090Z" fill="#2c4a3a" stroke="#4d7a5e" stroke-width="4"/>
 <path d="M0 1160 L80 1140 L170 1150 L240 1170 L210 1190 L120 1185 L40 1200 L0 1195Z" fill="#2c4a3a" stroke="#4d7a5e" stroke-width="3"/><path d="M330 1210 L420 1200 L470 1215 L400 1230 L340 1228Z" fill="#2c4a3a" stroke="#4d7a5e" stroke-width="3"/>
 ${[[560,1228],[600,1248],[640,1270],[670,1300],[700,1340],[720,1380]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#2c4a3a" stroke="#4d7a5e" stroke-width="3"/>`).join('')}
 <text x="140" y="620" class="h" font-size="40" fill="#7fa58c" opacity=".7">UNITED STATES</text><text x="560" y="900" class="h" font-size="40" fill="#3c6a8c" letter-spacing="6" opacity=".7">ATLANTIC OCEAN</text>`);
 const bal=[395,470], bar=[790,1130];
 H(A,`<circle cx="${bal[0]}" cy="${bal[1]}" r="14" fill="#f2c14e"/><text x="${bal[0]+26}" y="${bal[1]+12}" class="h" font-size="40" fill="#fff">BALTIMORE</text><circle cx="${bar[0]}" cy="${bar[1]}" r="14" fill="#f2c14e"/><text x="${bar[0]-24}" y="${bar[1]+60}" text-anchor="end" class="h" font-size="40" fill="#fff">BARBADOS</text>`);
 const route=H(A,`<path d="M${bar[0]} ${bar[1]} C760 950 640 760 ${bal[0]+10} ${bal[1]+10}" fill="none" stroke="#f2c14e" stroke-width="6" stroke-dasharray="16 14"/>`).firstChild;
 const len=route.getTotalLength(); const mask=H(A,`<path d="M${bar[0]} ${bar[1]} C760 950 640 760 ${bal[0]+10} ${bal[1]+10}" fill="none" stroke="#0b2236" stroke-width="12"/>`).firstChild;
 tl.fromTo(mask,{strokeDasharray:len,strokeDashoffset:0},{strokeDashoffset:-len,duration:6,ease:'none',immediateRender:false},2.2);
 const date=stamp(A,'MARCH 4, 1918',310,1010,1.0,-4,'#f2c14e',58);
 const sh=H(A,`<g><use href="#ship" transform="scale(.28)"/></g>`).firstChild; const pt=t=>route.getPointAtLength(len*t);
 const st={u:0};tl.to(st,{u:.62,duration:7.5,ease:'none',onUpdate:()=>{const p=pt(st.u);gsap.set(sh,{x:p.x,y:p.y-10})}},2.2);gsap.set(sh,{x:bar[0],y:bar[1]-10});
 const c1=chip(A,'~300 ABOARD',250,1180);const c2=chip(A,'MANGANESE ORE',560,880,'#9aa8b8');pop(c1,6.2);pop(c2,8.4);
 tl.to(ttl,{opacity:0,duration:.5},2.6); A.appendChild(ttl.parentNode); H(ttl,'');
}
/* B — no call, no wreckage */
{const B=scene('B',L('b')-.2,E('b')+.3);
 H(B,`<rect width="900" height="1600" fill="url(#sea)"/>`); waves(B,820,14,'#0f3150',L('b'),E('b'));
 const sh=H(B,`<g transform="translate(450,800)"><use href="#ship"/></g>`).firstChild; waves(B,840,18,'#0a2238',L('b'),E('b'),1.2);
 tl.fromTo(sh,{rotation:-2,svgOrigin:'450 800'},{rotation:2,svgOrigin:'450 800',duration:1,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},L('b'));
 for(let i=0;i<5;i++){const r=H(B,`<circle cx="575" cy="660" r="20" fill="none" stroke="#7fd1ff" stroke-width="6"/>`).firstChild;tl.fromTo(r,{attr:{r:20},opacity:.9-i*.16},{attr:{r:260},opacity:0,duration:1.2,ease:'power1.out',immediateRender:false},L('b')+.2+i*.7);}
 H(B,`<path d="M575 700 V610 M555 630 L575 610 L595 630" stroke="#c9d2dc" stroke-width="6" fill="none"/>`);
 tl.to(sh,{opacity:0,duration:1.4},L('b')+1.2);
 stamp(B,'NO DISTRESS CALL',450,380,L('b')+1.7,-6); stamp(B,'NO WRECKAGE',450,1080,L('b')+3.3,5);
}
/* C — the German attack theory */
{const C=scene('C',L('c')-.2,E('c')+.3);
 H(C,`<rect width="900" height="1600" fill="#081420"/><rect y="700" width="900" height="900" fill="#0b2236"/>`);
 const ub=H(C,`<g opacity="0"><g transform="translate(450,980)"><path d="M-260 0 Q-240 -40 -150 -44 L200 -44 Q280 -40 300 0 Q280 40 200 44 L-150 44 Q-240 40 -260 0Z" fill="#2a3644"/><path d="M-40 -44 L-20 -120 L70 -120 L90 -44Z" fill="#2a3644"/><path d="M20 -120 V-170 M20 -170 H50" stroke="#2a3644" stroke-width="8"/><text x="30" y="20" text-anchor="middle" class="h" font-size="120" fill="#f2c14e">?</text></g></g>`).firstChild;
 tl.fromTo(ub,{opacity:0,y:80},{opacity:1,y:0,duration:1.4,ease:'power2.out',immediateRender:false},L('c')+.3);
 const wwi=chip(C,'WORLD WAR I · 1918',450,360,'#c9d2dc');pop(wwi,L('c')+.2);
 const hal=L('c')+TM.d.c*.46; stamp(C,'NO EVIDENCE',450,620,hal+.6,-7);tl.to(ub,{opacity:.25,duration:.8},hal+.6);
 const nav=chip(C,'U.S. NAVY FINDING',450,480,'#7fd1ff');pop(nav,hal+.2);
}
/* D — coal vs ore */
{const D=scene('D',L('d')-.2,E('d')+.3);
 H(D,`<rect width="900" height="1600" fill="#0f1822"/><text x="450" y="190" text-anchor="middle" class="h" font-size="64" fill="#f2c14e" letter-spacing="2">THE LIKELIEST THEORY</text>`);
 const mk=(x,lbl,col,txt,tons)=>H(D,`<g opacity="0"><rect x="${x-170}" y="330" width="340" height="360" rx="16" fill="none" stroke="#5a6a7a" stroke-width="6"/><text x="${x}" y="300" text-anchor="middle" class="h" font-size="46" fill="#fff">${lbl}</text>${txt}<text x="${x}" y="760" text-anchor="middle" class="b" font-size="38" fill="${col}">${tons}</text></g>`).firstChild;
 const coalPile=Array.from({length:40},(_,i)=>`<circle cx="${225+ (i%10)*30 + (Math.floor(i/10)%2)*14 - 70}" cy="${670-Math.floor(i/10)*36}" r="18" fill="#1d1d20" stroke="#3a3a40" stroke-width="2"/>`).join('');
 const orePile=Array.from({length:12},(_,i)=>`<circle cx="${675+(i%6)*30-75}" cy="${670-Math.floor(i/6)*34}" r="18" fill="#7a5a4a" stroke="#a88070" stroke-width="2"/>`).join('');
 const coal=mk(225,'BUILT FOR COAL','#c9d2dc',coalPile,'Light · bulky'); const ore=mk(675,'HEAVY ORE','#ff8a5c',orePile,'Dense · heavy');
 pop(coal,L('d')+4.6); pop(ore,L('d')+3.2);
 const sc=H(D,`<g opacity="0"><path d="M450 1000 V880" stroke="#c9d2dc" stroke-width="8"/><path d="M380 1010 L520 1010 L450 980Z" fill="#c9d2dc"/><g class="beam"><rect x="230" y="872" width="440" height="14" rx="7" fill="#c9d2dc"/><rect x="250" y="830" width="80" height="42" fill="#1d1d20"/><rect x="580" y="836" width="56" height="36" fill="#7a5a4a"/></g></g>`).firstChild;
 pop(sc,L('d')+5.2); tl.fromTo(sc.querySelector('.beam'),{rotation:0,svgOrigin:'450 880'},{rotation:12,svgOrigin:'450 880',duration:.8,ease:'bounce.out',immediateRender:false},L('d')+5.8);
 const rough=chip(D,'+ ROUGH SEAS',450,1120,'#7fd1ff');pop(rough,L('d')+7.6);
 const sea=H(D,'<g opacity="0"></g>').firstChild; tl.to(sea,{opacity:1,duration:.4},L('d')+7.6); waves(sea,1180,34,'#14405e',L('d')+7.6,E('d')+.4,.9);
}
/* E — theory vs proof */
{const Eg=scene('E',L('e')-.2,E('e')+.3);
 H(Eg,`<rect width="900" height="1600" fill="#0f1822"/>`);
 const a=H(Eg,`<g opacity="0"><text x="450" y="560" text-anchor="middle" class="h" font-size="88" fill="#fff">FITS THE EVIDENCE</text><path d="M390 640 l40 40 l80 -90" stroke="#4ade80" stroke-width="20" fill="none" stroke-linecap="round"/></g>`).firstChild;
 const b=H(Eg,`<g opacity="0"><text x="450" y="900" text-anchor="middle" class="h" font-size="88" fill="#fff">PROVEN?</text><path d="M405 960 l90 90 M495 960 l-90 90" stroke="#e5383b" stroke-width="20" stroke-linecap="round"/></g>`).firstChild;
 pop(a,L('e')+.1); pop(b,L('e')+1.7);
}
/* F — empty sea */
{const F=scene('F',L('f')-.2,null);
 H(F,`<rect width="900" height="900" fill="url(#sky)"/><rect y="880" width="900" height="720" fill="url(#sea)"/><circle cx="720" cy="760" r="50" fill="#c9cfd6" opacity=".35"/>`);
 waves(F,890,8,'#123049',L('f'),TM.total-2.5,2.4);
 const sh=H(F,`<g transform="translate(450,880) scale(.5)"><use href="#ship" fill="#000"/></g>`).firstChild; tl.fromTo(sh,{opacity:.9},{opacity:0,duration:2.2,ease:'power1.in',immediateRender:false},L('f')+.2);
 const q=H(F,`<g opacity="0"><text x="450" y="420" text-anchor="middle" class="h" font-size="120" fill="#fff" letter-spacing="3">WHAT</text><text x="450" y="550" text-anchor="middle" class="h" font-size="120" fill="#f2c14e" letter-spacing="3">HAPPENED?</text></g>`).firstChild;
 pop(q,L('f')+1.6,.5);
 tl.fromTo('#F',{scale:1,svgOrigin:'450 900'},{scale:1.08,svgOrigin:'450 900',duration:6,ease:'none',immediateRender:false},L('f'));
}
tl.set({},{},TM.total);
window.tl=tl; if(/[?&]render/.test(location.search)){gsap.ticker.lagSmoothing(0);tl.pause(0);}
})();</script></body></html>'''
gantry=''.join(f'<path d="M{x} -22 V-74 M{x-14} -74 H{x+14}"/>' for x in range(-110,100,36))
open('/home/user/blank-app/uss-cyclops.html','w').write(html.replace('>%s</g>','>'+gantry+'</g>',1).replace('const TM=%s,','const TM='+json.dumps(TM)+',').replace('%%','%'))