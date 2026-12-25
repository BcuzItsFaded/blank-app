// Staging helpers, scenery pieces and Milo's bedroom, used by every episode.
const U=n=>NOW-SH[n][0], u2=(t,a,b)=>Math.max(0,Math.min(1,(Math.floor(t*6)/6-a)/(b-a))), mix=(a,b,k)=>a+(b-a)*k, sq=(a,b,z)=>[a,b,z];
const FULL=[540,960,1], LOW=[540,850,1], DUSK=[.86,.70,.78], NIGHT=[.50,.58,.84], ROOM=[.60,.62,.86], X=[-300,1700];
const rc=(y,h,c,w=5)=>`<rect x="-300" y="${y}" width="1700" height="${h}" fill="${c}" ${st(w)}/>`;
const bush=(x,y,k,c='#6f8a45',r=1)=>g(`translate(${x} ${y}) scale(${k})`,`<path d="${scallop(11,150,86,40)}" fill="${c}" ${st()} transform="rotate(${r*7})"/>`+ln('M-70 -20q12 -14 24 0M10 -40q12 -14 24 0M50 14q12 -14 24 0M-30 26q12 -14 24 0',4,'#55703a'));
const treeT=(x,y,k,c)=>g(`translate(${x} ${y}) scale(${k})`,poly('-20 0L-14 -150L-50 -210L-8 -176L4 -240L16 -170L52 -200L16 -140L24 0','#6b4a30')+`<path d="${scallop(9,110,100,46)}" transform="translate(4 -270)" fill="${c}" ${st()}/>`);
const chew=(f,k=5)=>(Math.floor(f/k)%2?'small':'rest');
const house=(x,y,w,h,c,rf,lit=[])=>poly(`${x} ${y}L${x+6} ${y-h}L${x+w-4} ${y-h-6}L${x+w} ${y}`,c)+poly(`${x-26} ${y-h+4}L${x+w*.46} ${y-h-w*.42}L${x+w+24} ${y-h-4}`,rf)+[[.16,.72],[.62,.70],[.18,.30]].map(([a,b],i)=>box(x+w*a,y-h*b,w*.2,h*.2,lit.includes(i)?'#ffd873':'#5c6f7c',4)+ln(`M${x+w*(a+.1)} ${y-h*b}v${h*.2}`,3)).join('')+box(x+w*.6,y-h*.36,w*.22,h*.36,'#6e3f2c',4);
const pillow=(x,y,r)=>g(`translate(${x} ${y}) rotate(${r})`,cutp(6,paper(`<path d="M-110 -50Q-124 -70 -96 -66Q0 -84 96 -66Q124 -70 110 -50Q122 0 110 50Q124 72 96 64Q0 82 -96 64Q-124 72 -110 50Q-122 0 -110 -50Z" fill="#ece6d4" ${st()}/>`+ln('M-70 -40q20 14 6 34M60 40q-20 -14 -6 -30',4,'#b9b09a'))));
const room=(o={})=>sett(7,rc(-300,1500,'#7f93b8')+[...Array(12)].map((_,i)=>poly(`${-280+i*140} -300L${-272+i*140} 1000H${-232+i*140}L${-236+i*140} -300`,'#8b9fc4',0)).join('')
  +box(700,330,280,330,o.day?'#9cc4d2':'#2f4470',8)+(o.day?`<path d="M720 600q50 -60 110 -20t130 -10v76h-240z" fill="#8a9a4a" ${st(4)}/><circle cx="770" cy="400" r="36" fill="#f2d873"/>`:`<circle cx="900" cy="420" r="34" fill="#fff6d0"/>`)+ln('M840 330V660M700 500H980',12,'#e6dcc0')+poly('650 320L690 300L740 310Q730 480 670 640L640 640','#a8553f')+poly('1000 304L1040 320L1050 650L1000 640Q960 470 950 312','#a8553f')
  +g(`rotate(${o.pic||0} 300 360)`,poly('150 330L420 318L428 560L156 566','#f2e6b0')+hand(176,392,54,'MILO #1',INK,-2)+`<circle cx="290" cy="470" r="50" fill="#e2ab7c" ${st(4)}/><path d="M236 460l10 -60l26 24l20 -34l20 34l28 -20l4 56z" fill="#7a3524" ${st(4)}/>`+ln('M272 476h2M306 476h2M268 496q20 14 42 0',6))
  +hand(480,420,34,'to do:','#f2e6b0',-4)+hand(480,462,34,'be awesome','#f2e6b0',-2)+rc(1010,1300,'#8a6a4e')+rc(985,30,'#e6dcc0',4)
  +poly('40 1010L52 820H190L200 1010','#8d5a3a')+ln('M50 912h146',4)+`<path d="M90 820l-12 -14h70l-12 14z" fill="#5a4a3a" ${st(4)}/><path d="M76 806L92 720H136L152 806Z" fill="#e8c860" ${st(4)}/>`
  +`<path d="${scallop(3,1,1,2)}" fill="none"/>`+poly('380 1130L372 800Q640 700 930 800L926 1130','#8d5a3a')+poly('420 1100L414 838Q650 756 890 838L886 1100','#a8724a',4));
const single=(f,who,bg,o={},at=[540,900],y=1420,s=1.75)=>({art:g(`translate(540 900) scale(1.5) translate(${-at[0]} ${-at[1]})`,bg)+actor(f,who,540,y,s,o),cam:FULL});
// running for your life, on twos
const panic=(f,who,x,y,s,d=1,o={})=>{ const m=(Math.floor(NOW*6)+hsh(who))%2; return puppet(who,{x,y,s,mouth:'yell',look:d*.6,lid:0,eye:1.14,tilt:m?8:-8,hop:m?22:0,armL:m?160:130,armR:m?130:160,...o}) };
const sheet=(x,y,r,s=1,label='math',c='#f1ead6')=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,cutp(1+hsh(label)%5,`<path d="M-44 -58L42 -54L46 56L-40 60Z" fill="${c}" ${st(4)}/>`+ln('M-30 -14H30M-30 4H26M-30 22H32M-30 40H10',3,'#9aa3b0')+hand(-32,-26,24,label,'#a63d33',-2)));
const T0=(t,v,...L)=>{ for(const [q,x] of L) if(t>=q) v=x; return v };                      // last value whose time has come
