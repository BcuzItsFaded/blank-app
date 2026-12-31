/* 1876 farm kit: Mrs. Crouch, neighbours, vultures, the yard, the jar, the microscope. */
(() => {
const { C, INK, clamp, lerp, at, line, poly, rect, sp, ell, ink, shape, tube, text, hash } = WB;
const { face, arm, M0 } = CAST;
const SKY="#bfe4ff", GRASS="#bcd98c", WOOD="#b07c4f", DARK="#7a4c2c", SKIN="#f3bd98", MEAT="#d9606b";

/* a small cartoon piece: pink, rounded, with one pale streak */
function chunk(x,y,s,r=0,seed=1) { at(x,y,{s,r},()=>{ const p=[]; for(let i=0;i<7;i++){ const a=i*Math.PI*2/7, q=30+hash(seed*7+i)*16; p.push([Math.cos(a)*q*1.2,Math.sin(a)*q*.8]); } shape(sp(p,true),{fill:MEAT,w:5,solid:true}); ink(sp([[-20,-4],[-2,6],[18,-6]]),{w:6,c:"#ffd3d3"}); }); }

/* origin at hips; long skirt reaches y=+190. Same pose keys as Maya */
function crouch(t,p) { p={...M0,...p}; const br=Math.sin(t*2.2)*.008, DRESS="#7d5fa8", H="#6a4330";
  at(p.x,p.y,{s:p.s,r:p.lean*.25},()=>{
    for(const s of [-1,1]) shape(sp([[s*20,178],[s*60,180],[s*70,194],[s*18,194]],true),{fill:DARK});
    shape(sp([[-58,-20],[-78,40],[-108,120],[-122,182],[0,190],[122,182],[108,120],[78,40],[58,-20]],true),{fill:DRESS});
    shape(sp([[-40,-22],[-52,60],[-66,150],[0,158],[66,150],[52,60],[40,-22]],true),{fill:"#fdf6e3"});
    at(0,0,{sx:1-(p.sq-br)*.7,sy:1+p.sq+br},()=>{ const hx=p.lean*20, hr=p.tilt*.3;
      at(hx,-272+p.hy,{r:hr},()=>shape(ell(0,-88,46,38),{fill:H}));
      shape(sp([[-24,-186],[-62,-170],[-66,-110],[-48,-40],[-56,-10],[0,-4],[56,-10],[48,-40],[66,-110],[62,-170],[24,-186]],true),{fill:DRESS});
      shape(poly([-34,-184],[0,-150],[34,-184],[20,-190],[-20,-190]),{fill:"#fdf6e3",w:4}); for(const y of [-126,-96,-66]) ink(ell(0,y,5),{w:4}); ink(line([-52,-28],[52,-28]),{w:10,c:"#fdf6e3"});
      at(hx,-272+p.hy,{r:hr},()=>{
        shape(sp([[-16,62],[-16,96],[16,96],[16,62]]),{fill:SKIN});
        shape(sp([[-84,-10],[-70,-64],[0,-86],[70,-64],[84,-10],[78,42],[42,82],[0,92],[-42,82],[-78,42]],true),{fill:SKIN});
        at(0,8,()=>face(t,p,{turn:p.turn,browc:H,s:6}));
        shape(sp([[-90,30],[-96,-48],[-54,-96],[0,-104],[54,-96],[96,-48],[90,30],[74,-20],[44,-52],[4,-66],[-4,-66],[-44,-52],[-74,-20]],true),{fill:H}); ink(line([0,-102],[0,-66]),{w:3.5,c:"#c49a7c"});
      });
      for(const [k,s] of [["l",-1],["r",1]]) arm(s*60,-150,p[k+"x"],p[k+"y"],p[k+"b"],{len:192,fill:DRESS,skin:SKIN,hand:p[k+"h"]});
    });
  }); }

/* a neighbour: origin at hips, legs to y=+150. o: shirt, pants, hat, beard */
function man(t,p,o={}) { p={...M0,...p}; const br=Math.sin(t*2.1+(o.seed||0))*.008, SH=o.shirt||"#3fa796", PA=o.pants||"#6b5a48", H=o.hair||"#5a3b28";
  at(p.x,p.y,{s:p.s,r:p.lean*.25},()=>{
    for(const s of [-1,1]) { const kx=s*38+p.step*s*20; tube(sp([[s*32,-10],[s*36,75],[kx,136]]),25,20,{fill:PA}); shape(sp([[kx-20,130],[kx+16,128],[kx+(s>0?44:20),146],[kx+(s>0?46:20),156],[kx-(s>0?20:46),156],[kx-(s>0?22:44),144]],true),{fill:"#3d3a3a"}); }
    at(0,0,{sx:1-(p.sq-br)*.7,sy:1+p.sq+br},()=>{
      shape(sp([[-28,-190],[-70,-172],[-82,-100],[-74,4],[0,12],[74,4],[82,-100],[70,-172],[28,-190]],true),{fill:SH});
      ink(line([0,-180],[0,4]),{w:4}); for(const y of [-130,-90,-50]) ink(ell(10,y,4),{w:4}); ink(line([-72,-6],[72,-6]),{w:12,c:DARK});
      at(p.lean*20,-272+p.hy,{r:p.tilt*.3},()=>{
        shape(sp([[-16,60],[-16,96],[16,96],[16,60]]),{fill:SKIN}); for(const s of [-1,1]) shape(ell(s*84,10,15,20),{fill:SKIN});
        shape(sp([[-82,-10],[-70,-62],[0,-82],[70,-62],[82,-10],[78,44],[46,84],[0,92],[-46,84],[-78,44]],true),{fill:SKIN});
        if(o.beard) shape(sp([[-80,20],[-60,44],[0,30],[60,44],[80,20],[72,86],[30,124],[0,132],[-30,124],[-72,86]],true),{fill:H});
        at(0,0,()=>face(t,p,{turn:p.turn,browc:H,s:o.seed||8,nose:false,my:o.beard?62:50,gap:33,cheek:!o.beard}));
        shape(ell(p.turn*16,24,15,13),{fill:"#ee9b7c",w:4.5});
        if(!o.beard) shape(sp([[0,38],[-30,34],[-52,48],[-20,48],[0,44],[20,48],[52,48],[30,34]],true),{fill:H,w:4});
        shape(sp([[-70,-52],[-58,-122],[0,-134],[58,-122],[70,-52]],true),{fill:o.hat||"#c9974f"}); ink(line([-66,-70],[66,-70]),{w:12,c:DARK}); shape(ell(0,-50,128,22),{fill:o.hat||"#c9974f"});
      });
      for(const [k,s] of [["l",-1],["r",1]]) arm(s*70,-150,p[k+"x"],p[k+"y"],p[k+"b"],{len:192,fill:SH,skin:SKIN,hand:p[k+"h"],w0:22,w1:16});
    });
  }); }

/* a turkey vulture, about 420 wide. flap -1..1. f: face. d=-1 faces left */
function vulture(t,x,y,s,flap=0,f={},o={}) { at(x,y,{sx:s*(o.d||1),sy:s,r:o.r||0},()=>{ const B=o.sil?"#4a4550":"#5b4636";
  for(const k of [-1,1]) at(k*46,-10,{r:-k*flap*.5,sx:k},()=>{ shape(sp([[0,-28],[70,-62],[150,-66],[214,-40],[186,-24],[206,-2],[168,4],[178,30],[134,26],[132,50],[80,34],[0,36]],true),{fill:B}); ink(line([40,-20],[150,-30]),{w:4,c:"#2e241d"}); });
  shape(sp([[-70,-6],[-44,-52],[20,-58],[68,-28],[72,24],[30,58],[-30,56],[-66,30]],true),{fill:B});
  shape(poly([-62,26],[-118,56],[-102,66],[-112,80],[-48,52]),{fill:B});
  for(const q of [-18,22]) ink(line([q,54],[q,80],[q+14,86]),{w:7,c:"#c9974f"});
  at(62,-70,()=>{ shape(sp([[-28,44],[-34,4],[0,-4],[20,30],[10,48]],true),{fill:"#efe6d6",w:4.5}); shape(ell(14,-20,50,44),{fill:o.sil?"#8a6a74":"#e8837a"});
    shape(sp([[50,-34],[92,-24],[100,-4],[86,14],[82,-6],[54,-2]],true),{fill:"#f2dca2",w:4.5});
    at(12,-28,{s:.62},()=>face(t,f,{gap:30,s:9,nose:false,cheek:false,my:66,turn:.6,browc:"#7a2f2f",mw:18})); });
}); }

/* sky and grass, drawn complete so a new shot never opens blank */
function farmBg(o={}) { const g=o.g||1180; shape(rect(36,o.top??36,1008,g-(o.top??36)),{fill:o.sky||SKY,solid:true,line:false}); shape([...sp([[36,g],[300,g-26],[620,g+6],[880,g-20],[1044,g]]),[1044,1886],[36,1886]],{fill:GRASS,solid:true,line:false}); ink(sp([[36,g],[300,g-26],[620,g+6],[880,g-20],[1044,g]]),{w:6}); }
function house(x,y,s) { at(x,y,{s},()=>{ shape(rect(-170,-200,340,200),{fill:"#e9c9a0"}); shape(rect(100,-330,44,90),{fill:"#b5574c"}); shape(poly([-200,-195],[0,-330],[200,-195]),{fill:"#b5574c"}); shape(rect(-40,-112,80,112),{fill:DARK}); for(const q of [-130,66]) { shape(rect(q,-140,64,66),{fill:"#fff3b8",w:5}); ink(line([q+32,-140],[q+32,-74]),{w:4}); ink(line([q,-107],[q+64,-107]),{w:4}); } for(const q of [-168,-132,-24]) ink(line([-168,q],[-52,q]),{w:3,c:"#b08a5c"}); }); }
function fence(y,x0=60,x1=1020) { for(const dy of [-92,-40]) tube(line([x0,y+dy],[(x0+x1)/2,y+dy+6],[x1,y+dy]),13,13,{fill:WOOD,w:5}); for(let x=x0+20;x<x1;x+=190) shape(poly([x-18,y+14],[x-18,y-122],[x,y-142],[x+18,y-122],[x+18,y+14]),{fill:WOOD,w:5.5}); }
function tree(x,y,s) { at(x,y,{s},()=>{ shape(poly([-24,0],[-14,-150],[14,-150],[24,0]),{fill:DARK}); shape(sp([[-30,-130],[-110,-160],[-96,-250],[-40,-300],[36,-296],[104,-246],[112,-168],[40,-130]],true),{fill:"#79b86a"}); }); }
function cauldron(x,y,s,t) { at(x,y,{s},()=>{ for(const q of [-44,0,44]) { const h=40+Math.sin(t*9+q)*12; shape(sp([[q-24,40],[q-12,40-h*.6],[q,40-h],[q+14,40-h*.55],[q+24,40]],true),{fill:"#ff9a3c",w:4}); }
  for(const q of [-90,90]) ink(line([q*.8,-10],[q,44]),{w:14}); shape(sp([[-108,-110],[-118,-50],[-80,4],[0,18],[80,4],[118,-50],[108,-110]],true),{fill:"#5a6070",w:7}); shape(ell(0,-110,112,24),{fill:"#8b95a5"}); shape(ell(0,-108,86,15),{fill:"#d8e7c0",w:4});
  for(let i=0;i<3;i++){ const u=(t*.6+i/3)%1; ink(ell(-50+i*50+Math.sin(t*2+i)*14,-140-u*130,10+u*16),{w:4,c:"#8b95a5",a:1-u}); } }); }
/* glass specimen jar; k = 0..1 how solid the contents look. sil draws it as a dark shape */
function jar(x,y,s,o={}) { at(x,y,{s},()=>{ const sil=o.sil;
  shape(rect(-96,-330,192,44),{fill:sil||"#8b95a5"}); shape(sp([[-86,-288],[-118,-250],[-120,-40],[-96,-4],[0,4],[96,-4],[120,-40],[118,-250],[86,-288]],true),{fill:sil||"#e8f6ff",w:7});
  if(sil) return; shape(sp([[-108,-200],[-40,-208],[40,-192],[108,-202],[108,-40],[88,-16],[0,-10],[-88,-16],[-108,-40]],true),{fill:"#f4e3a6",w:4,solid:true,fa:.8}); chunk(0,-140,1.5,.2,4);
  shape(rect(-74,-76,148,54),{fill:"#fffdf4",w:4}); text("1876",0,-36,44,{w:5}); ink(sp([[-92,-236],[-96,-150],[-92,-100]]),{w:9,c:"#ffffff"}); }); }
function microscope(x,y,s) { at(x,y,{s},()=>{ const M="#3f63b5"; shape(sp([[-150,0],[-150,-40],[110,-44],[124,0]],true),{fill:M,w:7}); tube(sp([[60,-30],[130,-150],[108,-290],[30,-340]]),32,26,{fill:M,w:7}); shape(rect(-130,-150,170,24),{fill:"#8b95a5"}); ink(line([-40,-126],[20,-60]),{w:16});
  at(-20,-300,{r:-.5},()=>{ shape(rect(-34,-130,68,170),{fill:"#5a6070",w:7}); shape(rect(-44,-166,88,40),{fill:"#3a3f4a"}); shape(rect(-18,40,36,54),{fill:"#8b95a5"}); }); shape(rect(-90,-168,90,18),{fill:"#d8f0ff",w:4}); chunk(-46,-166,.5,0,2); }); }
/* tissue drawings inside a round view */
function tissue(kind,x,y,r) { shape(ell(x,y,r),{fill:{muscle:"#ffd1d1",cartilage:"#dcecff",lung:"#ffe6d6"}[kind],w:9,c:"#35508f",solid:true});
  at(x,y,{s:r/110},()=>{ if(kind==="muscle") for(let i=-2;i<=2;i++){ ink(sp([[-78,i*30+8],[-24,i*30-6],[28,i*30+6],[78,i*30-8]]),{w:15,c:"#d9606b"}); for(const q of [-44,0,44]) ink(line([q,i*30-10],[q+4,i*30+8]),{w:3,c:"#8a2f3c"}); }
    else if(kind==="cartilage") [[-48,-38],[20,-52],[54,0],[-6,0],[-58,34],[14,50]].forEach(([a,b],i)=>{ shape(ell(a,b,24,18),{fill:"#ffffff",w:4}); shape(ell(a+3,b,7,6),{fill:"#5f7ec4",w:3,solid:true}); });
    else [[-40,-34,30],[20,-46,26],[50,4,30],[-6,8,32],[-52,30,24],[18,52,28]].forEach(([a,b,c])=>shape(ell(a,b,c),{fill:"#ffffff",w:5,c:"#d9606b"})); }); }
function newspaper(x,y,s,r=0) { at(x,y,{s,r},()=>{ shape(poly([-390,-480],[390,-468],[384,486],[-384,474]),{fill:"#f6eed8",w:8}); text("NEWSPAPER",0,-362,100,{w:11}); ink(line([-340,-326],[340,-322]),{w:7}); text("MARCH 1876",0,-270,54,{w:5.5}); ink(line([-340,-240],[340,-236]),{w:4});
  text("MEAT FROM",0,-130,108,{w:11}); text("A CLEAR SKY",0,0,108,{w:11}); for(let c=0;c<2;c++) for(let i=0;i<8;i++) ink(line([-340+c*360,80+i*48],[-20+c*360-(i%3)*46,80+i*48]),{w:5,c:"#9a927e"}); }); }
/* Kentucky, roughly: 960 x 420, Bath County near (690,175) */
const KY=[[0,330],[40,268],[96,282],[136,238],[206,258],[262,208],[312,224],[362,176],[428,188],[474,98],[540,62],[596,26],[612,82],[668,92],[712,130],[772,112],[812,142],[866,132],[902,206],[960,262],[872,330],[790,388],[718,404],[196,408],[188,430],[20,420]];
window.FARM={chunk,crouch,man,vulture,farmBg,house,fence,tree,cauldron,jar,microscope,tissue,newspaper,KY,SKY,GRASS};
})();
