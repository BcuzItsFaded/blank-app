/* The whiteboard: scene switching (eraser wipe or pan), the drawing hand, the frame. renderBoard(ctx, t) paints one frame. */
(() => {
const { C, INK, BOARD, clamp, lerp, P, ink, shape, tube, line, poly, sp, ell, at, rect, hash } = WB, W=1080, H=1920;
const sceneAt = t => { let i=0; SCENES.forEach((s,k)=>{ if(t>=s.t0) i=k; }); return i; };
const panX = t => { const s=SCENES[sceneAt(t)]; return s.tr==="pan" ? W*(1-P(t,s.t0,s.d,"io")) : 0; };
/* pen tip: average the active stroke tip over a short window so the hand glides between strokes */
function tipAt(t) { const s=SCENES[sceneAt(t)], r=WB.record(()=>s.fn(t)); return r.tips.length ? r.tips[0] : null; }
function pen(t) { let x=0,y=0,n=0,w=0; for (const d of [-.09,-.06,-.03,0,.03,.06,.09]) { const k=1-Math.abs(d)*8; w+=k; const q=t+d>=0?tipAt(t+d):null; if(q){x+=q[0]*k;y+=q[1]*k;n+=k;} } return n ? { x:x/n+panX(t), y:y/n, on:n/w } : null; }
function drawHand(p) { const o=(1-WB.ease.out(p.on))*520; at(p.x+o, p.y+o*.9, {s:.84}, ()=>{ const S={fill:"#f0bd96",w:5.5};
  tube(line([250,262],[330,360],[480,560],[1500,1945]),62,96,{fill:"#4a66b8",w:6}); shape(poly([196,276],[290,206],[318,240],[226,314]),{fill:"#ffffff"});
  shape(sp([[96,92],[150,84],[214,132],[272,214],[214,280],[150,262],[100,204],[84,140]],true),S);
  shape(poly([0,0],[8,24],[24,9]),{fill:INK,solid:true,w:4}); tube(line([20,20],[150,152]),13,13,{fill:C.coral,w:5}); tube(line([20,20],[46,46]),14,15,{fill:"#ffffff",w:5});
  shape(sp([[176,120],[132,72],[92,62],[74,74],[84,92],[118,104],[140,146]],true),S); shape(sp([[70,108],[64,126],[92,150],[138,176],[160,160],[128,136],[92,110]],true),S);
  shape(sp([[96,164],[84,184],[116,206],[156,212],[166,190],[132,176]],true),S); shape(sp([[116,206],[110,226],[142,246],[178,244],[180,222],[148,214]],true),S); }); }
const wipe = []; for (let i=0;i<9;i++) { const y=70+i*225; wipe.push(i%2?[W+70,y]:[-70,y+20], i%2?[-70,y+20]:[W+70,y]); }
function wipeTip(p) { const L=wipe.slice(1).map((q,i)=>Math.hypot(q[0]-wipe[i][0],q[1]-wipe[i][1])), tot=L.reduce((a,b)=>a+b); let d=p*tot; const o=[wipe[0]]; for(let i=0;i<L.length;i++){ if(d<=L[i]){ const u=d/L[i]; o.push([lerp(wipe[i][0],wipe[i+1][0],u),lerp(wipe[i][1],wipe[i+1][1],u)]); break;} o.push(wipe[i+1]); d-=L[i]; } return o; }
let deco=null;
function decoLayer() { if(deco) return deco; deco=document.createElement("canvas"); deco.width=W; deco.height=H; const g=deco.getContext("2d");
  g.save(); g.globalAlpha=.03; g.filter='blur(22px)'; g.strokeStyle="#5b6470"; g.lineCap="round"; for(let i=0;i<9;i++){ g.lineWidth=60+hash(i)*70; g.beginPath(); const y=140+i*205; g.moveTo(80+hash(i+3)*200,y); g.quadraticCurveTo(500,y-40+hash(i+7)*90,700+hash(i+5)*300,y+20); g.stroke(); } g.restore();
  const sh=g.createLinearGradient(0,0,W,H); sh.addColorStop(0,"rgba(255,255,255,0)"); sh.addColorStop(1,"rgba(120,140,165,.10)"); g.fillStyle=sh; g.fillRect(0,0,W,H);
  g.lineWidth=30; g.strokeStyle="#c3c9d1"; g.strokeRect(15,15,W-30,H-30); g.lineWidth=4; g.strokeStyle="#e9edf1"; g.strokeRect(9,9,W-18,H-18); g.strokeStyle="#98a1ad"; g.lineWidth=3; g.strokeRect(31,31,W-62,H-62);
  g.fillStyle="#7e8894"; for(const [x,y] of [[16,16],[W-16,16],[16,H-16],[W-16,H-16]]){ g.beginPath(); g.arc(x,y,5,0,7); g.fill(); } return deco; }
window.renderBoard = (g, t) => { const boil=Math.floor(t*8+1e-6), i=sceneAt(t), s=SCENES[i], tr=i&&t<s.t0+s.d?s.tr:null, k=tr?(t-s.t0)/s.d:1;
  g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.fillStyle=BOARD; g.fillRect(0,0,W,H);
  const px=panX(t), put=(fn,x)=>WB.paint(g, WB.record(()=>fn(t),[1,0,0,1,x,0]).l, boil);
  if(tr==="pan") put(SCENES[i-1].fn, px-W);
  if(tr==="erase") { put(SCENES[i-1].fn,0); const p=wipeTip(clamp(k*1.02)); g.globalAlpha=1; g.strokeStyle=BOARD; g.lineWidth=262; g.lineCap="butt"; g.lineJoin="round"; g.beginPath(); p.forEach((q,j)=>j?g.lineTo(...q):g.moveTo(...q)); g.stroke(); }
  put(s.fn, px);
  g.drawImage(decoLayer(),0,0);
  if(tr==="erase") { const p=wipeTip(clamp(k*1.02)), q=p[p.length-1]; WB.paint(g, WB.record(()=>at(q[0],q[1],{r:.12},()=>{ shape(rect(-70,-125,140,250),{fill:"#6b7686",w:7}); shape(rect(-34,-125,68,250),{fill:C.coral,w:6}); })).l, boil); }
  else { const p=pen(t); if(p && p.on>.02) WB.paint(g, WB.record(()=>drawHand(p)).l, boil); } };
window.penTrack = (fps=60, dur=DURATION) => { const o=[]; for(let i=0;i<dur*fps;i++) o.push(tipAt(i/fps)); return o; };
})();
