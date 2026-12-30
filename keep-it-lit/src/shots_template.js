// STARTER FILM: copy to shots_<name>.js, then tell the story here. Loaded after shots.js,
// so flick, gutter, wood, house, winPanes and gallop are available. Each shot is a pure function of its own time.
DURATION=10;CUT={A:0,B:5};

// A: it is standing among the trees. Then it is not standing still.
function tplA(t){const cam={F:1500,x:0,y:-1.8,z:lerp(0,1.6,ss(0,5,t)),hor:.55};
 const wake=ss(2.5,3.6,jerk(t,6,.3)),cr=mix(TREEPOSE,{...CR,neck:.2,tilt:-.8,eyes:1.1},wake);
 return{cam,light:{x:.5,y:.38,i:.95,r:.22},fade:ss(0,.8,t),layers:[
  {haze:.7,fog:.5,top:.4,draw:c=>{wood(c,cam,t,42,16,62,11,{s:1.2});ground(c,cam,42,{t})}},
  {haze:.1,fog:.35,top:.6,rim:.9,draw:c=>{place(c,cam,0,0,10);creature(c,cr,t);ground(c,cam,10,{t,g:.2})}},
  {blur:14,fog:.2,draw:c=>{tree(c,cam,-3.4,4,2,{t,s:.8});tree(c,cam,3.6,4,6,{t,s:.8})}}]}}

// B: it comes at the camera.
function tplB(t){const cam={F:1500,x:.02*noise(t*9,1),y:-1.6,z:0,hor:.55,roll:.04};
 const Z=lerp(11,4.2,ss(.5,3.8,jerk(t,5,.25)));
 return{cam,light:{x:.5,y:.4,i:1,r:.24,c:mix(PAL.bone,PAL.blood,ss(1,3,t))},fade:t>4.4?0:1,layers:[
  {haze:.6,fog:.45,top:.4,draw:c=>{wood(c,cam,t,30,13,48,91);ground(c,cam,30,{t})}},
  {haze:0,fog:.25,top:.7,rim:1,draw:c=>{place(c,cam,0,0,Z);creature(c,{...gallop(t),tilt:.2,eyes:1.2,mouth:1.4*ss(2,3.8,t)},t)}}]}}

ORDER=[['A',tplA],['B',tplB]];
