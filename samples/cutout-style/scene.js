let TL=null; const F=f=>f*12;
const seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const talking=(who,f)=>TL.mouth[who][f]||'rest';
const blinkAt=(f,list)=>list.some(b=>f===b||f===b+1);
const PORTRAIT=()=>backdrop()+machine({text:'SMILE!'})+puppet('bea',{x:262,y:1330,mouth:'smile',eye:1.05,brow:[6,0],armL:12,armR:12})+puppet('walt',{x:818,y:1330,lid:.35,mouth:'rest',armL:12,armR:60,holdR:'can'});
// All poses are held or stepped at 12 fps, never eased: that is where the stiff puppet feel comes from.
function frame(f){
  const t=f/12, sp=TL.spans, inS=n=>t>=sp[n][0]&&t<=sp[n][1];
  const bea={x:262,y:1330,look:.55,pupil:[.5,0],armL:8,armR:8}, walt={x:818,y:1330,look:-.4,pupil:[-.4,0],lid:.4,armL:55,holdL:'can',armR:8};
  let cam=[540,960,1], m={text:t<1.9?'SNAK-O':'HI, BEA'}, cap='', flash=0;
  // walk-in: waddle hops
  if(t<2.17){const k=Math.min(1,t/2.0), n=Math.floor(t*6); bea.x=-190+452*k; bea.tilt=n%2?6:-6; bea.hop=n%2?16:0; bea.stepSide=n%2?1:-1; bea.armL=n%2?35:5; bea.armR=n%2?5:35; bea.mouth='smile'; walt.look=.4; walt.pupil=[.5,.3]}
  else {bea.mouth=talking('bea',f)}
  walt.mouth=talking('walt',f);
  if(t>=2.1&&t<4.75){bea.brow=[10,-14];bea.eye=1.08; if(inS('b1')){bea.armR=t>3.1?96:8;bea.headTilt=(f>>1)%2?3:-2} if(t>4.4)bea.mouth='wobble';
    if(t>3){bea.look=.7} walt.look=t>2.9?-.5:.4; walt.pupil=[-.5,0]}
  if(t>=4.75&&t<6.95){bea.brow=[4,8];bea.look=.6;bea.lid=t>6.35?.45:0;bea.mouth=t>6.35?'frown':'rest';walt.brow=[8,0];
    if(inS('w1')){walt.armL=t>5.3?112:55;walt.headTilt=(f>>1)%2?-3:1}}
  if(t>=6.95&&t<8.85){ // machine wakes up, insert on the slot
    m.text=(f>>1)%2?'* * *':'SMILE!'; if(t<7.45){m.shake=f%2?1.2:-1.2;bea.eye=1.2;bea.mouth='oh';bea.pupil=[.7,0];walt.lid=0;walt.eye=1.1;walt.hop=t<7.15?22:0;bea.hop=t<7.15?30:0}
    else {cam=[540,1118,3.7]; m.text='SMILE!'; m.photo=Math.floor(seg(t,7.5,8.25)*7)/7; m.photoArt=PORTRAIT(); bea.x=-900; walt.x=2000}}
  if(t>=8.85&&t<13.15){ // close-up on Bea
    const p=t<10.4?0:t<11.5?1:2; cam=[292,1010,[1.75,1.95,2.2][p]]; m.text='SMILE!';
    Object.assign(bea,{look:.12,frontSide:1,frontAng:p?108:100,holdFront:'photo',pupil:[.55,.75],eye:[1,1.1,1.24][p],brow:[[4,-3],[12,-8],[20,-16]][p],armR:8});
    if(p===2){bea.pin=1; if(t>12.55){bea.pupil=[.9,0];bea.mouth='wobble'}} if(p===1&&!inS('b2b'))bea.mouth='frown';
    if(p===0&&t<9)bea.mouth='small'; bea.headTilt=[0,-3,0][p]+(p===2&&f%2?1.2:0)}
  if(t>=13.15){ // two-shot, then the slow turn to camera
    m.text='SMILE!'; Object.assign(bea,{frontSide:1,frontAng:96,holdFront:'photo',eye:1.15,brow:[14,-14],look:.55,pupil:[.8,0],mouth:'wobble',armR:8});
    walt.lid=.1;walt.brow=[14,-6];walt.look=-.5; if(inS('w2'))walt.headTilt=(f>>1)%2?-2:2;
    if(t>15.1){walt.look=t<15.25?-.2:0;walt.pupil=[0,0];walt.eye=1.25;walt.lid=0;walt.pin=1;walt.mouth='small'}
    if(t>15.35){bea.look=t<15.5?.25:0;bea.pupil=[0,0];bea.eye=1.28;bea.pin=1;bea.mouth='gasp';bea.brow=[24,-16]}
    if(t>15.75){bea.blink=f<191;walt.blink=f<191}}
  if(t<15) {bea.blink=blinkAt(f,[30,62,78,102,118,151,168]);walt.blink=blinkAt(f,[20,50,75,166,176])}
  if(bea.mouth&&!['rest','smile','frown','wobble'].includes(bea.mouth)&&t<13) bea.headY=-5;
  if(['open','wide','oh'].includes(walt.mouth)) walt.headY=-5;
  let art=(tt)=>backdrop()+machine(m)+puppet('bea',bea)+puppet('walt',walt);
  let s;
  if(t<16.08) s=g(`translate(540 960) scale(${cam[2]}) translate(${-cam[0]} ${-cam[1]})`,art());
  else { // the shot they are standing in becomes the photo
    bea.blink=walt.blink=0; const k=Math.min(3,Math.floor((t-16.08)*8));
    s=`<rect width="1080" height="1920" fill="${P.coral}"/>`+g(`translate(540 ${[930,960,945,950][k]}) rotate(${[0,-9,-5,-6][k]}) scale(${[1.02,.74,.8,.78][k]})`,print(art()));
    flash=t<16.2?1:t<16.3?.5:0;
  }
  for(const [n,a,b,x] of [['b1',2.5,4.7,'Walt? The machine knows my name.'],['w1',4.8,6.8,'So? It gave me soup.'],['b2a',9,10.4,'It’s a photo.'],['b2b',10.4,11.5,'Of us.'],['b2c',11.5,12.9,'Right now.'],['w2',13.2,15.2,'Then who’s taking it?']])
    if(t>=a&&t<b) cap=x;
  if(cap) s+=`<text x="540" y="1432" text-anchor="middle" font-family="Lilita" font-size="${cap.length>24?58:74}" fill="#fff" stroke="${INK}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">${cap}</text>`;
  if(flash) s+=`<rect width="1080" height="1920" fill="#fff" opacity="${flash}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}</svg>`;
}
// Character lineup sheet
function lineup(){
  const lab=(x,y,t,z=34)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Lilita" font-size="${z}" fill="${INK}">${t}</text>`;
  let s=`<rect width="1920" height="1500" fill="#f7e3b5"/>`;
  [['bea','BEA',250,0],['walt','WALT',250,750]].forEach(([w,n,x,y])=>{
    s+=`<rect x="30" y="${y+30}" width="1860" height="690" rx="26" fill="${w==='bea'?'#bfe6df':'#fbc9b4'}" ${st(8)}/>`;
    s+=puppet(w,{x:270,y:y+600,s:.8,ground:w==='bea'?'#8fc9bf':'#e39c84',mouth:w==='bea'?'smile':'rest',lid:w==='walt'?.35:0})+puppet(w,{x:680,y:y+600,s:.8,ground:w==='bea'?'#8fc9bf':'#e39c84',look:w==='bea'?.6:-.6,mouth:'rest',lid:w==='walt'?.35:0,pupil:[w==='bea'?.5:-.5,0]});
    s+=lab(270,y+680,n,52)+lab(680,y+680,'TURNED',32);
    [['SHOCK',{eye:1.25,pin:1,brow:[20,-16],mouth:'gasp'}],['ANGRY',{brow:[-8,24],mouth:'frown',lid:.15}],['SMUG',{lid:.45,brow:[6,-8],mouth:'smile',pupil:[.6,0]}],['WORRY',{brow:[10,-20],mouth:'wobble',pupil:[-.4,.4]}]].forEach(([l,o],i)=>{const X=1015+i*236;s+=g(`translate(${X} ${y+215}) scale(.47)`,head(w,o))+lab(X,y+362,l)});
    ['rest','small','open','wide','oh','ee'].forEach((m,i)=>{const X=985+i*158;s+=g(`translate(${X} ${y+495}) scale(.32)`,head(w,{mouth:m}))+lab(X,y+610,['M / REST','UH','EH','AH','OH','EE'][i],26)});
    s+=lab(1375,y+672,'MOUTH FLAPS',32);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1500">${s}</svg>`;
}
