let TL=null;
const X={bea:178,walt:540,gus:898}, Y=1330, LINES=[['b1','Guys! The machine knows my name.'],['w1','So? It gave me soup.'],['g1','It gave me a sock! I love this machine.'],['b2a','It’s a photo.'],['b2b','Of us.'],['b2c','Right now.'],['w2','Then who’s taking it?']];
const kids=(b,w,u)=>puppet('gus',{x:X.gus,y:Y,...u})+puppet('walt',{x:X.walt,y:Y,lid:.36,...w})+puppet('bea',{x:X.bea,y:Y,...b});
const PORTRAIT=()=>backdrop()+machine({text:'SMILE!'})+kids({mouth:'smile'},{armL:55,holdL:'can'},{mouth:'smile',front:[1,96,'sock']});
// Poses pop between holds at 12 fps with no easing. Feet never walk: the whole cutout rocks and hops.
function frame(f){
  uid=0; const t=f/12, c=TL.cue, sp=TL.spans, on=n=>t>=sp[n][0]&&t<sp[n][1], after=n=>t>=sp[n][1], M=w=>TL.mouth[w][f]||'rest';
  const b={look:.35,pupil:[.3,0],mouth:M('bea')}, w={look:0,mouth:M('walt'),armL:12,holdL:'can'}, u={look:-.3,pupil:[-.3,0],mouth:M('gus'),armR:14,holdR:'sock'};
  let cam=[540,960,1], m={text:t<sp.b1[0]-.3?'SNAK-O':'HI, BEA'}, flash=0;
  if(t<2.1){ const k=Math.min(1,t/2), n=Math.floor(t*8); b.x=-210+(X.bea+210)*k; b.tilt=n%2?7:-7; b.hop=n%2?12:0; b.mouth='rest'; b.armL=n%2?22:6; b.armR=n%2?6:22; w.look=t>1?-.5:.4; w.pupil=[t>1?-.5:.5,0]; u.look=t>1.4?-.6:-.3}
  else if(t<c.walt){ b.brow=[6,-14]; w.look=-.5;w.pupil=[-.5,0];u.look=-.6;u.pupil=[-.6,0]; if(on('b1')){const up=t>sp.b1[0]+.75;b.armR=up?120:40;b.armL=up?6:40;if(t<sp.b1[0]+.25)b.hop=14} }
  else if(t<c.gus){ cam=[540,1130,1.75]; w.look=-.3;w.pupil=[-.4,0]; if(t>sp.w1[0]+.5&&!after('w1')){w.armL=100} }
  else if(t<c.shake){ cam=[880,1130,1.75]; u.brow=[8,-8]; u.look=-.25; const k=t-sp.g1[0]; if(k>.3)u.front=[1,(f>>1)%2?112:98,'sock']; if(k>1.2){u.armL=(f>>1)%2?70:50;u.hop=(f>>1)%2?12:0;u.brow=[14,-4];u.eye=1.05} if(after('g1'))u.mouth='smile'; w.look=.5;w.pupil=[.6,0] }
  else if(t<c.slot){ m={text:(f>>1)%2?'* * *':'SMILE!',shake:f%2?1.3:-1.3}; const h=t-c.shake<.25?26:0; Object.assign(b,{hop:h,eye:1.12,mouth:'oh',brow:[12,-10],armL:50,armR:50}); Object.assign(w,{hop:h*.6,lid:.1,look:-.5,mouth:'small'}); Object.assign(u,{hop:h,eye:1.12,look:-.6,mouth:'oh',brow:[14,-10]}) }
  else if(t<c.bea){ cam=[MX,1122,3.7]; m={text:'SMILE!',photo:Math.min(7,Math.floor((t-c.slot-.08)*9))/7,photoArt:PORTRAIT()}; b.x=w.x=u.x=-3000 }
  else if(t<c.group){ m.text='SMILE!'; const p=t<sp.b2b[0]-.1?0:t<sp.b2c[0]-.1?1:2; cam=[[225,1140,1.75],[215,1130,2.1],[205,1120,2.5]][p];
    Object.assign(b,{look:.15,pupil:[.5,.55],front:[1,94,'photo'],eye:[1,1.05,1.16][p],brow:[[2,-4],[8,-12],[16,-18]][p],headTilt:[0,-4,0][p]});
    if(p===2)b.pin=1; if(p===1&&after('b2b'))b.mouth='frown'; if(after('b2c')){b.mouth='wobble';b.pupil=[.9,0]} w.look=-.5;w.pupil=[-.6,0] }
  else { m.text='SMILE!'; Object.assign(b,{front:[1,94,'photo'],look:.5,pupil:[.6,0],brow:[10,-16],mouth:'wobble'}); w.look=-.4;w.pupil=[-.3,0];w.lid=.2; u.look=-.5;u.pupil=[-.6,0];u.brow=[8,-14];
    const k=t-c.turn, st=(o,m)=>Object.assign(o,{look:0,pupil:[0,0],pin:1,eye:1.14,lid:0,brow:[16,-16],mouth:m});
    if(k>.1)st(w,'small'); if(k>.4)st(b,'gasp'); if(k>.7){st(u,'oh');u.armR=6} }
  // talking: the head jerks up with the mouth
  for(const o of [b,w,u]) if(['open','wide','oh','ee'].includes(o.mouth)&&t<c.turn){o.headY=-7;o.headTilt=(o.headTilt||0)+((f>>1)%2?2:-2)}
  if(t<c.turn){ if([19,40,61,88,110,205].some(q=>f===q||f===q+1))b.blink=1; if([30,52,97,150,196].some(q=>f===q||f===q+1))w.blink=1; if([12,46,70,133,189].some(q=>f===q||f===q+1))u.blink=1 }
  const art=backdrop()+machine(m)+kids(b,w,u); let s, cap='';
  if(t<c.flash+.08) s=g(`translate(540 960) scale(${cam[2]}) translate(${-cam[0]} ${-cam[1]})`,art);
  else { const k=Math.min(3,Math.floor((t-c.flash-.08)*8)); s=`<rect width="1080" height="1920" fill="${P.red}"/>`+g(`translate(540 ${[930,955,945,948][k]}) rotate(${[0,-8,-4,-5][k]}) scale(${[1.02,.76,.82,.8][k]})`,paper(print(art),16)); flash=t<c.flash+.18?1:0 }
  LINES.forEach(([n,x],i)=>{const e=Math.min(sp[n][1]+.35,{b1:c.walt,w1:c.gus,g1:c.shake}[n]||99,LINES[i+1]?sp[LINES[i+1][0]][0]-.12:99); if(t>=sp[n][0]-.05&&t<e)cap=x});
  if(cap) s+=`<text x="540" y="1432" text-anchor="middle" font-family="Lilita" font-size="${cap.length>34?50:cap.length>24?58:72}" fill="#fff" stroke="${INK}" stroke-width="16" stroke-linejoin="round" paint-order="stroke">${cap}</text>`;
  if(flash) s+=`<rect width="1080" height="1920" fill="#fff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${s}</svg>`}
function lineup(){
  const lab=(x,y,t,z=30)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Lilita" font-size="${z}" fill="${INK}">${t}</text>`;
  let s=`<rect width="1920" height="1500" fill="#e9dcc0"/>`;
  ['bea','walt','gus'].forEach((w,r)=>{const y=r*490+20, L=w==='walt'?{lid:.36}:{};
    s+=`<rect x="24" y="${y}" width="1872" height="466" fill="${['#a9cfc4','#dcb9a0','#b5c5dc'][r]}" ${st()}/>`+puppet(w,{x:210,y:y+392,s:.92,mouth:w==='walt'?'rest':'smile',...L})+puppet(w,{x:560,y:y+392,s:.92,look:.7,pupil:[.5,0],...L})+lab(210,y+444,w.toUpperCase(),44)+lab(560,y+444,'TURNED');
    [['SHOCK',{eye:1.15,pin:1,brow:[16,-16],mouth:'gasp'}],['ANGRY',{lid:.28,lidA:20,brow:[-8,22],mouth:'frown'}],['BORED',{lid:.5,mouth:'rest'}],['WORRY',{brow:[8,-20],mouth:'wobble',pupil:[-.3,.3]}],['BLINK',{blink:1}]].forEach(([l,o],i)=>{const x=855+i*225;s+=g(`translate(${x} ${y+130}) scale(.56)`,head(w,o))+lab(x,y+238,l,26)});
    ['rest','small','open','wide','oh','ee'].forEach((q,i)=>{const x=845+i*188;s+=g(`translate(${x} ${y+335}) scale(.46)`,head(w,{mouth:q,...L}))+lab(x,y+436,['M / REST','UH','EH','AH','OH','EE'][i],24)})});
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1500">${s}</svg>`}
