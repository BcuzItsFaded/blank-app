/* This film's own cast and props: the clockmaker, the penny, the Great Clock, its pendulum and its tower. */
(() => {
const { C, INK, clamp, lerp, at, line, poly, rect, sp, ell, ink, shape, tube, text } = WB;
const { face, arm, M0 } = CAST;
const COPPER="#d98a4e", STONE="#ecd3a0", GOLD="#ffc633", IRON="#8b95a5";

/* origin at hips, same pose keys as Maya */
function keeper(t, p, o={}) { p={...M0,...p}; const br=Math.sin(t*2.1)*.008, SUIT="#3f63b5", SH="#ffd766", SK="#f3bd98", H="#eef0f3";
  at(p.x,p.y,{s:p.s,r:p.lean*.25},()=>at(0,0,{sx:1-(p.sq-br)*.7,sy:1+p.sq+br},()=>{
    if(o.legs) for(const s of [-1,1]) { const kx=s*38+p.step*s*20; tube(sp([[s*32,-12],[s*36,o.legs*.5],[kx,o.legs-14]]),25,20,{fill:SUIT}); shape(sp([[kx-20,o.legs-20],[kx+16,o.legs-22],[kx+(s>0?44:20),o.legs-5],[kx+(s>0?46:20),o.legs+5],[kx-(s>0?20:46),o.legs+5],[kx-(s>0?22:44),o.legs-6]],true),{fill:"#7a4c2c"}); }
    shape(sp([[-28,-190],[-72,-174],[-88,-110],[-84,-40],[-72,4],[0,12],[72,4],[84,-40],[88,-110],[72,-174],[28,-190]],true),{fill:SH});
    shape(sp([[-52,-128],[0,-122],[52,-128],[58,-70],[84,-40],[74,4],[0,12],[-74,4],[-84,-40],[-58,-70]],true),{fill:SUIT}); ink(line([-50,-126],[-46,-184]),{w:9,c:SUIT}); ink(line([50,-126],[46,-184]),{w:9,c:SUIT}); shape(ell(-48,-120,6),{fill:GOLD,w:3.5}); shape(ell(48,-120,6),{fill:GOLD,w:3.5}); shape(rect(-28,-92,56,42),{fill:"#5b7fd0",w:4}); ink(line([10,-92],[14,-116]),{w:6,c:C.coral});
    at(p.lean*20,-272+p.hy,{r:p.tilt*.3},()=>{
      shape(sp([[-16,60],[-16,96],[16,96],[16,60]]),{fill:SK}); for(const s of [-1,1]) shape(ell(s*86,10,15,20),{fill:SK});
      shape(sp([[-84,-10],[-72,-62],[0,-84],[72,-62],[84,-10],[80,44],[46,84],[0,92],[-46,84],[-80,44]],true),{fill:SK});
      for(const s of [-1,1]) shape(sp([[s*88,-34],[s*96,-10],[s*90,22],[s*74,12],[s*76,-30]],true),{fill:H,w:4});
      at(0,0,()=>face(t,p,{turn:p.turn,browc:"#9aa1ac",s:4,nose:false,my:62,gap:34}));
      const tx=p.turn*18; shape(sp([[tx,40],[tx-34,32],[tx-70,50],[tx-60,64],[tx-24,62],[tx,56],[tx+24,62],[tx+60,64],[tx+70,50],[tx+34,32]],true),{fill:H,w:4.5}); shape(ell(tx,24,17,15),{fill:"#ee9b7c",w:4.5});
      shape(sp([[-94,-34],[-88,-78],[-34,-112],[40,-112],[92,-82],[100,-40],[60,-52],[0,-56],[-60,-48]],true),{fill:"#9a6a44"}); shape(sp([[-98,-34],[-50,-54],[20,-60],[92,-44],[122,-26],[90,-24],[20,-38],[-50,-34]],true),{fill:"#7a4c2c"}); shape(ell(4,-112,9,6),{fill:"#7a4c2c",w:4});
      if(p.sweat>.05) at(106,-14+p.sweat*14,()=>shape(sp([[0,-16],[9,2],[0,11],[-9,2]],true),{fill:"#7cc4ff",w:3.5}));
    });
    for(const [k,s] of [["l",-1],["r",1]]) arm(s*74,-148,p[k+"x"],p[k+"y"],p[k+"b"],{len:198,fill:SH,skin:SK,hand:p[k+"h"],w0:23,w1:17});
  })); }

/* the penny: origin at its feet, about 230 tall */
const PN={ ...M0, lx:-112,ly:-78,rx:112,ry:-78 };
function penny(t, p, o={}) { p={...PN,...p}; const br=Math.sin(t*3+p.x)*.012;
  const fl=p.fl??1; at(p.x,p.y,{sx:p.s*(Math.abs(fl)<.14?.14:Math.abs(fl)),sy:p.s,r:p.lean*.4},()=>{
    if(!o.sit) for(const s of [-1,1]) { const kx=s*28+p.step*s*12, up=Math.max(0,p.step*s)*18; tube(sp([[s*24,-44],[s*28,-24],[kx,-8-up]]),8,7,{fill:COPPER}); shape(sp([[kx-14,-10-up],[kx+8,-13-up],[kx+20,-3-up],[kx+18,5-up],[kx-18,5-up]],true),{fill:"#7a4c2c",w:4.5}); }
    else for(const s of [-1,1]) { tube(sp([[s*24,-26],[s*30,2],[s*30+Math.sin(t*5+s)*7,34]]),8,7,{fill:COPPER}); shape(ell(s*30+Math.sin(t*5+s)*7+5,38,15,9),{fill:"#7a4c2c",w:4.5}); }
    const cy=o.sit?-92:-128;
    at(0,cy,{sx:1-(p.sq-br)*.7,sy:1+p.sq+br,r:p.tilt*.25},()=>{ shape(ell(0,0,100),{fill:COPPER,w:7}); ink(ell(0,0,84),{w:3.5,c:"#a8602c"}); for(let i=0;i<20;i++){const a=i*Math.PI/10+.1; ink(line([Math.cos(a)*89,Math.sin(a)*89],[Math.cos(a)*93,Math.sin(a)*93]),{w:3.5,c:"#a8602c"});} at(0,-8,()=>face(t,p,{turn:p.turn,browc:"#7a3f18",s:5,gap:32,eye:20,nose:false,my:38,cheekc:"#ff6a4d"})); });
    for(const [k,s] of [["l",-1],["r",1]]) arm(s*92,cy+10,p[k+"x"],p[k+"y"]+(cy+128),p[k+"b"],{len:84,fill:COPPER,skin:"#ffffff",hand:p[k+"h"],w0:9,w1:8});
  }); }

const ROM=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];
function hands(x,y,r,h,m,o={}) { const hand=(a,l,w,c)=>at(x,y,{r:a},()=>shape(poly([-w*.6,r*.14],[-w,-l*.55],[0,-l],[w,-l*.55],[w*.6,r*.14]),{fill:c,w:Math.max(3.5,r*.014),solid:true})); hand(h,r*.52,r*.062,"#35508f"); hand(m,r*.88*(o.ml||1),r*.04,"#35508f"); shape(ell(x,y,r*.055),{fill:GOLD,w:4}); }
function dial(x,y,r,h,m,o={}) { const w=Math.max(4,r*.018);
  shape(ell(x,y,r*1.13),{fill:GOLD,w:w+1}); shape(ell(x,y,r),{fill:"#dfeaff",w}); shape(ell(x,y,r*.66),{fill:"#ffffff",w:w*.8,line:true});
  for(let i=0;i<12;i++){ const a=i*Math.PI/6; at(x+Math.sin(a)*r*.82,y-Math.cos(a)*r*.82,{r:a},()=>text(ROM[i],0,r*.06,r*.19,{w:Math.max(2.6,r*.02)})); }
  if(!o.nohands) hands(x,y,r,h,m,o); }

/* pendulum hung at (x,y); ang>0 swings left on screen */
function pend(x,y,L,ang,o={}) { const bw=o.bw||120,bh=o.bh||150,sh=o.shelf||L*.36,rw=o.rw||10; at(x,y,{r:ang},()=>{
    shape(rect(-rw,0,rw*2,L),{fill:"#c9ccd3"}); shape(ell(0,0,rw*1.7),{fill:GOLD});
    shape(sp([[-bw*.5,L-bh*.42],[0,L-bh*.5],[bw*.5,L-bh*.42],[bw*.52,L],[bw*.5,L+bh*.42],[0,L+bh*.5],[-bw*.5,L+bh*.42],[-bw*.52,L]],true),{fill:IRON,w:7}); ink(sp([[-bw*.49,L-bh*.36],[0,L-bh*.28],[bw*.49,L-bh*.36]]),{w:4});
    const s=o.sw||rw*5; shape(poly([-s,sh],[s,sh],[s*.8,sh+rw*1.5],[-s*.8,sh+rw*1.5]),{fill:"#e8b36b"}); if(o.label) text(o.label,0,L+(o.lz||80)*.36,o.lz||80,{c:"#ffffff",w:(o.lz||80)*.1}); }); }
const pendAt=(x,y,ang,l,off=0)=>[x-Math.sin(ang)*l+Math.cos(ang)*off, y+Math.cos(ang)*l+Math.sin(ang)*off];

/* Elizabeth Tower: base at (x,y), 1400 units tall */
function tower(x,y,s,h,m) { at(x,y,{s},()=>{ const T="#7fa39c";
  shape(rect(-104,-770,208,770),{fill:STONE,w:6}); for(const q of [-62,-21,21,62]) ink(line([q,-752],[q,-14]),{w:3.5,c:"#b7955a"}); for(const q of [-150,-300,-450,-600]) ink(line([-104,q],[104,q]),{w:4,c:"#b7955a"});
  shape(rect(-122,-1000,244,232),{fill:"#f4dfb4",w:6}); shape(ell(0,-884,96),{fill:GOLD}); shape(ell(0,-884,82),{fill:"#ffffff"}); for(let i=0;i<12;i++){const a=i*Math.PI/6; ink(line([Math.sin(a)*66,-884-Math.cos(a)*66],[Math.sin(a)*76,-884-Math.cos(a)*76]),{w:4});} ink(line([0,-884],[Math.sin(h)*44,-884-Math.cos(h)*44]),{w:9,c:"#35508f"}); ink(line([0,-884],[Math.sin(m)*68,-884-Math.cos(m)*68]),{w:6,c:"#35508f"});
  shape(rect(-108,-1086,216,86),{fill:STONE,w:6}); for(const q of [-78,-39,0,39,78]) shape(sp([[q-13,-1008],[q-13,-1050],[q,-1070],[q+13,-1050],[q+13,-1008]]),{fill:"#5a5148",solid:true,w:4});
  shape(poly([-126,-1086],[126,-1086],[66,-1190],[-66,-1190]),{fill:T,w:6}); for(const q of [-50,0,50]) ink(line([q*1.6,-1092],[q,-1184]),{w:4,c:"#4f716b"});
  shape(rect(-58,-1226,116,36),{fill:GOLD,w:6}); shape(poly([-68,-1226],[68,-1226],[0,-1388]),{fill:T,w:6}); ink(line([0,-1386],[0,-1430]),{w:6}); shape(ell(0,-1434,8),{fill:GOLD,w:4}); }); }
function bell(x,y,s,r) { at(x,y-90*s,{s,r},()=>{ shape(rect(-24,-14,48,26),{fill:"#7a4c2c"}); shape(ell(0,176,17),{fill:IRON}); shape(sp([[-26,12],[-62,40],[-74,110],[-112,156],[-104,170],[0,176],[104,170],[112,156],[74,110],[62,40],[26,12]],true),{fill:"#d9a441",w:7}); ink(sp([[-76,118],[0,128],[76,118]]),{w:4}); ink(sp([[-42,54],[-48,86]]),{w:7,c:"#fff0c0"}); }); }
function gear(x,y,r,n,a,c) { const p=[]; for(let i=0;i<n;i++) for(const [d,k] of [[0,1],[.28,1],[.36,1.22],[.72,1.22],[.8,1]]) { const b=a+(i+d)*Math.PI*2/n; p.push([x+Math.cos(b)*r*k,y+Math.sin(b)*r*k]); } shape(poly(...p),{fill:c}); shape(ell(x,y,r*.34),{}); }
function cloud(t,x,y,s,f) { at(x,y,{s},()=>{ shape(sp([[-120,56],[-168,20],[-150,-36],[-100,-48],[-70,-104],[0,-112],[52,-78],[110,-76],[140,-24],[132,40],[90,66],[0,72]],true),{fill:"#cfe4ff",w:6}); at(8,-14,()=>face(t,f,{gap:34,s:6,nose:false,my:40,turn:.7,eye:18})); }); }
function lens(x,y,r,a=.8) { tube(line([x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*r*2.1,y+Math.sin(a)*r*2.1]),r*.16,r*.19,{fill:"#7a4c2c"}); ink(ell(x,y,r),{w:10,c:"#35508f"}); }
const arrowUp=0;
window.PROPS={keeper,penny,dial,hands,pend,pendAt,tower,bell,gear,cloud,lens};
})();
