let VO={},paper,PATH_SIM={};
function pose(s,id,t){const cid=s.xid?.[id]||id,K=s.act?.[id]||s.xact?.[id],P=evalTrack(K,t),F=s.face?.[id]||s.xface?.[id]||[[0,'neutral']];
 Object.assign(P,evalFace(F,t));if(s.hands?.[id])Object.assign(P,s.hands[id]);
 const ph={stix:0,twig:1.7,gran:3}[cid];if(!P.y)P.h-=.008*(1+Math.sin(t*2.6+ph));P.lean+=.012*Math.sin(t*2.6+ph);
 s.mod&&s.mod(cid,P,t);
 // blink
 const b=(t+s.t0+ph*1.3)%2.7;if(b<.13&&P.eo>.5&&P.eo<1.3&&!P.sp)P.eo*=Math.abs(b-.065)/.065*.9+.05;
 for(const[v,at,who]of s.say||[]){if((who||WHO[v[0]])!==id)continue;const m=VO[v],f=(t-at)*30;if(!m||f<0||f>=m.env.length)continue;const i=Math.floor(f),e=mix(m.env[i],m.env[i+1]??0,f-i),br=m.br[i];
  P.mo=.04+e*(m.big||.62)*(P.eo>1.2?1.25:1);P.mw=mix(P.mw,mix(.36,.82,br),.7);P.mt=Math.min(P.mt,.6);P.ch=0;P.hsq*=1+e*.035;P.hp+=e*.05;P.bh+=e*.1}
 return P}
const actors=s=>Object.keys(s.act||{});
// scarves: simulated deterministically from the start of each shot
function tails(s,t){const S=PATH_SIM;if(S.id!==s.id||S.t>t+1e-6){S.id=s.id;S.t=0;S.c={};for(const id of actors(s))if(id!='gran'){const J=rig(CH[id],pose(s,id,0)),a=tailAnchor(id,J),b=mul(J.hF,-1),L=id=='stix'?.085:.1;const p=[...Array(6)].map((_,i)=>add(a,[b[0]*L*i*.6,-L*i*.8,b[2]*L*i*.6]));S.c[id]={p,o:p.slice(),L,t:0,floor:s.id=='outside'?-99:.03}}}
 const dt=1/60;while(S.t+dt<=t+1e-6){S.t+=dt;for(const id in S.c){const J=rig(CH[id],pose(s,id,S.t));let a=tailAnchor(id,J);const st=S.c[id];if(len(sub(a,st.p[0]))>1.2){const d=sub(a,st.p[0]);st.p=st.p.map(p=>add(p,d));st.o=st.o.map(p=>add(p,d))}stepTail(st,a,dt,mul(J.hF,-1))}}
 return S.c}
function shadow(P,J){if(P.y<-2)return;const g=V(J.pel[0],.012,J.pel[2]);put(depth(g)+3,()=>{const h=clamp(1-(J.pel[1]-.3)/4,.25,1),n=18,c=[...Array(n)].map((_,i)=>add(g,[Math.cos(i/n*TAU)*.42*h,0,Math.sin(i/n*TAU)*.24*h]));poly3(c,'#4a2238',{a:.28*h,w:0})})}
function drawTrail(s,id,k,a,b,t){if(t<a||t>b+.1)return;const Q=[];for(let i=0;i<=9;i++){const q=t-i/75;if(q<a||q>b)continue;Q.push(proj(rig(CH[id],pose(s,id,q))[k]))}if(Q.length<3)return;put(-.2,()=>{const w=i=>.2*(1-i/Q.length);ctx.globalAlpha=.85;ribbon(Q.map((p,i)=>({x:p.x,y:p.y,w:p.s*w(i)+6})),INK);ribbon(Q.map((p,i)=>({x:p.x,y:p.y,w:p.s*w(i)})),'#fff');ctx.globalAlpha=1})}
function world(s,t){s.bg(t);const tl=tails(s,t),sun=s.id=='outside';
 for(const id of actors(s)){if(s.vis&&!s.vis(id,t))continue;const P=pose(s,id,t),J=rig(CH[id],P);if(!sun&&!(s.id=='splits'&&t>1.05&&t<2.3)&&!(s.id=='leap'&&t>1.62))shadow(P,J);
  const z=depth(J.sh);if(tl[id])put(z+.12,()=>drawTail(id,Object.assign(tl[id],{s:proj(J.head).s})));
  put(z,()=>drawChar(id,P,J,{held:s.held&&s.held(id,P,J,t)||[]}))}
 for(const q of s.trail||[])drawTrail(s,...q,t);
 s.fx&&s.fx(t);flush()}
function camAt(K,t){let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],u=a===b?0:EASE[b[5]||'io'](clamp((t-a[0])/(b[0]-a[0])));return[lerp3(a[1],b[1],u),lerp3(a[2],b[2],u),mix(a[3],b[3],u),mix(a[4],b[4],u)]}
function render(g){g=Math.min(g,TOTAL-1e-4);const s=SH.find(s=>g<s.t0+s.d),t=g-s.t0;T=g;BOIL=Math.floor(g*9)%4;LIST=[];
 let kx=0,ky=0;for(const[a,m]of s.shake||[]){const f=t-a;if(f>=0&&f<.45){const k=m*(1-f/.45)**2;kx+=Math.sin(f*95+a)*k;ky+=Math.cos(f*113+a)*k}}
 ctx.save();
 if(s.split){ctx.fillStyle=INK;ctx.fillRect(0,0,W,H);s.cams(t).forEach((c,i)=>{const sl=EASE.snap(clamp(t/.3)),y=i?556:64,x=(i?1:-1)*(1-sl)*W;ctx.save();ctx.beginPath();ctx.rect(x,y,W,460);ctx.clip();setCam(...c,[x,y,W,460]);world(s,t);ctx.restore()})}
 else{const c=camAt(s.cam,t);c[0]=add(c[0],[Math.sin(g*1.1)*.012,Math.sin(g*1.7)*.009,0]);setCam(...c);cam.sx=kx;cam.sy=ky;world(s,t)}
 s.lines&&s.lines(t);
 if(s.id!='end')glowLight(s.id=='title'||s.id=='outside'?'rgba(10,8,40,.45)':0);
 ctx.restore();
 ctx.globalCompositeOperation='multiply';const o=BOIL*37;ctx.drawImage(paper,-o,-o*.6);ctx.globalCompositeOperation='source-over';
 for(const[a,d,x,X,Y,z,c,r]of s.pop||[]){const f=t-a;if(f<0||f>d)continue;const k=f<.1?mix(1.7,1,EASE.out(f/.1)):f>d-.1?mix(1,.0,(f-d+.1)/.1):1+.03*(f/d);letter(x,X+kx*.6,Y+ky*.6,z,c,r,k)}
 s.post&&s.post(t);
 for(const[a,d]of s.inv||[])if(t>=a&&t<a+d){ctx.globalCompositeOperation='difference';ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='saturation';ctx.fillStyle='#777';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
 // hand-lettered captions
 for(const[v,a]of s.say||[]){const m=VO[v];if(!m||t<a-.03||t>a+m.dur+(s.id=='leap'?-.05:.3))continue;const nx=(s.say.find(q=>q[1]>a+.3)||[0,99])[1];if(t>nx)continue;const both=s.say.length>1&&(s.id=='gether'||s.id=='leap');if(both&&v[0]=='b')continue;
  const tx=s.id=='leap'?'DUMPLIIIIING!':s.id=='gether'?'GET HER!':m.text;ctx.font='78px "Patrick Hand"';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.lineWidth=18;const y=s.split?H-20:H-62;ctx.strokeText(tx,W/2,y);ctx.fillStyle=both?'#fff':{a:'#a9d0ff',b:'#ffb3a8',g:'#e3c6f7'}[v[0]];ctx.fillText(tx,W/2,y)}
 // iris-in from the title
 if(s.id=='slurp'&&t<.35){ctx.fillStyle=INK;ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,EASE.io(t/.35)*1150,0,TAU,true);ctx.fill()}
 if(s.id=='title'&&t>3.6){ctx.fillStyle=INK;ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,(1-EASE.io((t-3.6)/.3))*1150,0,TAU,true);ctx.fill()}
}
function makePaper(){paper=document.createElement('canvas');paper.width=W+130;paper.height=H+90;const c=paper.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,9999,9999);
 for(let i=0;i<420;i++){const x=rnd(i)*2050,y=rnd(i+999)*1170,r=60+rnd(i+5)*220,g=c.createRadialGradient(x,y,0,x,y,r);const w=rnd(i+3)>.5;g.addColorStop(0,w?'rgba(205,180,150,.10)':'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 const d=c.getImageData(0,0,paper.width,paper.height),a=d.data;for(let i=0;i<a.length;i+=4){const n=(rnd(i*.0137)-.5)*15;a[i]+=n;a[i+1]+=n;a[i+2]+=n}c.putImageData(d,0,0);}
async function init(vo){VO=vo;for(const k of['a6','b6'])if(VO[k])VO[k].big=1.3;const cv=document.getElementById('c');cv.width=W;cv.height=H;ctx=cv.getContext('2d');await Promise.all([document.fonts.load('50px Knewave'),document.fonts.load('50px "Patrick Hand"')]);makePaper();
 return{total:TOTAL,events:SH.flatMap(s=>[...(s.sfx||[]).map(([n,t,g])=>({k:'sfx',n,t:s.t0+t,g:g??1})),...(s.say||[]).map(([n,t])=>({k:'vo',n,t:s.t0+t}))]),mus:SH.map(s=>({id:s.id,t:s.t0,d:s.d,m:s.mus,mut:s.mut}))}}
