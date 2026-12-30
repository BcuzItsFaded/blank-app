// Multiplane compositor: each depth layer is drawn as a flat silhouette in canvas 2D,
// then a WebGL pass stacks them with fog, rim light, light shafts, bloom and grain.
// films whose name ends in 916 are vertical (1080x1920); everything else is 1920x816
const TALL916=/916$/.test(new URLSearchParams(location.search).get('ep')||''),W=TALL916?1080:1920,H=TALL916?1920:816,ASP=W/H;
{const o=document.getElementById('out');o.width=W;o.height=H}
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i+s*57.3),hash(i+1+s*57.3),u)*2-1};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
// keyframes: kf(t,[[time,value],...]) eased between keys
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
// stop-motion time: holds, then snaps — the creature never moves smoothly
const jerk=(t,f=6,snap=.3)=>{const i=Math.floor(t*f),x=t*f-i;return(i+ss(0,snap,x))/f};
const mix=(a,b,k)=>{if(typeof a==='number')return lerp(a,b,k);if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],k));const o={...a};for(const q in b)o[q]=q in a?mix(a[q],b[q],k):b[q];return o};

// ---- camera: true perspective scale per depth, so dollies and dolly-zooms parallax correctly
function place(c,cam,X,Y,Z){const s=cam.F/Math.max(.2,Z-cam.z),r=cam.roll||0,co=Math.cos(r),si=Math.sin(r),x=(X-cam.x)*s,y=(Y-cam.y)*s;
 c.setTransform(co*s,si*s,-si*s,co*s,W/2+co*x-si*y,H*(cam.hor??.5)+si*x+co*y);return s}
const screen=(cam,X,Y,Z)=>{const c=pool[0].x;c.save();place(c,cam,X,Y,Z);const m=c.getTransform();c.restore();return[m.e,m.f]};

const mk=()=>{const e=document.createElement('canvas');e.width=W;e.height=H;return{e,x:e.getContext('2d',{willReadFrequently:true})}};
const pool=Array.from({length:10},mk);

const gl=document.getElementById('out').getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
const COM=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D uPrev,uTex,uN;uniform float uT,uLi,uMoon,uCx;uniform vec2 uL;uniform vec3 uLan,uLc,uAmb,uEmb;
const float A=${ASP.toFixed(5)};
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(uN,(i+f+.5)/256.).r;}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 lightAt(vec2 p){float d=distance(p,uL),e=distance(p,uLan.xy);
 return uAmb+uLc*uLi*(.62*exp(-d*2.6)+.34*exp(-d*.95))+uEmb*uLan.z*(.55*exp(-e*9.)+.20*exp(-e*2.8));}
`;
const FS={
bg:COM+`uniform float uMode,uFloor,uHor,uSc;
void main(){vec2 p=vec2(v.x*A,1.-v.y);vec3 c;
 if(uMode<.5){
  float cl=fbm(vec2(p.x*1.5+uT*.02+uCx*.02,p.y*4.));
  c=lightAt(p)*(.55+.75*cl);
  float d=distance(p,uL);float bl=fbm((p-uL)*9./max(uMoon,.05)*.35+3.);
  c+=uLc*uLi*smoothstep(uMoon,uMoon-.008,d)*(.75+.7*bl)*1.35*(.7+.5*cl);
  c*=mix(.45,1.,smoothstep(-.1,.55,p.y));
 }else{
  float e=distance(p*vec2(1.,1.15),uLan.xy*vec2(1.,1.15));
  float wx=(p.x-A*.5)/uSc+uCx;
  if(p.y<uFloor){
   float id=floor(wx*3.2),f=fract(wx*3.2);
   float g=fbm(vec2(wx*22.,p.y*2.5+id*7.));
   float seam=smoothstep(0.,.035,f)*smoothstep(1.,.965,f);
   float t=(.62+.5*n2(vec2(id*3.7,1.)))*(.55+.75*g)*mix(.25,1.,seam);
   t*=mix(.6,1.,smoothstep(uFloor,uFloor-.012,p.y));
   c=(uEmb*uLan.z*(.62*exp(-e*1.7)+.05)+uAmb*.8+uLc*uLi*.16*exp(-distance(p,uL)*2.4))*t;
  }else{
   float q=p.y-uHor;float u=(p.x-A*.5)/q*.9+uCx*2.;float f=fract(u*2.2),id=floor(u*2.2);
   float g=fbm(vec2(u*14.,1./q*3.+id*5.));
   float seam=smoothstep(0.,.05,f)*smoothstep(1.,.95,f);
   float fe=distance(vec2(p.x,p.y*2.),vec2(uLan.x,uLan.y*2.+.16));
   c=(uEmb*uLan.z*(.85*exp(-fe*2.2)+.03)+uAmb*.6)*(.4+.8*g)*mix(.3,1.,seam);
  }
 }
 o=vec4(c,1);}`,
fog:COM+`uniform float uFog,uSeed,uFogTop,uFogSc;void main(){vec2 p=vec2(v.x*A,1.-v.y);
 float x=p.x+uCx*uFogSc;vec2 q=vec2(x*1.3+uT*.045*(1.+uSeed*.3),p.y*3.1-uT*.012)+uSeed*13.7;
 q+=.9*vec2(fbm(q*.8+uT*.03),fbm(q*.8+9.));float n=fbm(q);
 float f=uFog*smoothstep(uFogTop,1.02,p.y)*smoothstep(.22,.78,n);
 o=vec4(f,0,0,1);}`,
layer:COM+`uniform sampler2D uFogT;uniform float uHaze,uFog,uBlur,uRim,uShadow,uGain,uLit;
vec4 smp(vec2 u){if(uBlur<.5)return texture(uTex,u);vec4 s=vec4(0);float l=max(0.,log2(uBlur*.5));
 for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996;s+=textureLod(uTex,u+vec2(cos(a),sin(a))*r*uBlur/vec2(${W}.,${H}.),l);}return s/20.;}
void main(){vec2 p=vec2(v.x*A,1.-v.y);vec3 c=texture(uPrev,v).rgb;vec4 s=smp(v);
 vec3 la=lightAt(p);vec3 sil=mix(vec3(.0012,.0016,.0018),la*.8,uHaze);sil=mix(sil,c*.10,uShadow);
 if(uRim>0.&&s.a>.01){vec2 d=uL-p,e=uLan.xy-p;float ld=length(d),le=length(e);d/=ld+.001;e/=le+.001;
  float r1=1.-texture(uTex,v+vec2(d.x,-d.y)*vec2(3./${W}.,3./${H}.)).a,r2=1.-texture(uTex,v+vec2(e.x,-e.y)*vec2(3.5/${W}.,3.5/${H}.)).a;
  sil+=uRim*(uLc*uLi*r1*.75*exp(-ld*1.1)+uEmb*uLan.z*r2*1.1*exp(-le*3.2));}
 c=mix(c,sil,s.a)+s.rgb*uGain*mix(vec3(1),la,uLit);
 float f=uFog>0.?texture(uFogT,v).r:0.;
 c=mix(c,la*1.0,clamp(f*.62,0.,.9));o=vec4(c,1);}`,
rays:COM+`uniform vec2 uR;void main(){vec2 u=v,d=(vec2(uR.x/A,1.-uR.y)-v)/44.;float j=texture(uN,gl_FragCoord.xy/256.).g;u+=d*j;vec3 s=vec3(0);float w=1.,tw=0.;
 for(int i=0;i<44;i++){vec3 c=textureLod(uPrev,u,1.5).rgb;s+=max(c-.22,0.)*w;tw+=w;w*=.962;u+=d*.92;}o=vec4(s/tw,1);}`,
blur:COM+`uniform vec2 uD;void main(){vec3 s=vec3(0);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=texture(uPrev,v+uD*float(i)).rgb*g;w+=g;}o=vec4(s/w,1);}`,
fin:COM+`uniform sampler2D uRay,uBloom;uniform float uFade,uRk,uExp,uBk;
void main(){vec2 q=v-.5;float ca=.0011*dot(q,q)*4.;vec3 c=vec3(texture(uPrev,v+q*ca).r,texture(uPrev,v).g,texture(uPrev,v-q*ca).b);
 c+=texture(uRay,v).rgb*uRk+texture(uBloom,v).rgb*uBk;
 c*=1.-.85*smoothstep(.25,.98,length(q*vec2(1.25,1.15)));
 c=1.-exp(-c*uExp);c=pow(c,vec3(.80));
 c=mix(c,c*c*(3.-2.*c),.62);
 vec2 g=gl_FragCoord.xy+vec2(floor(hashT(uT)*256.),floor(hashT(uT+.5)*256.));
 float gr=texture(uN,g/256.).b+texture(uN,(g*.5+31.)/256.).b*.6-.8;
 c+=gr*.050*(.25+c.g*1.1);c*=uFade;c+=(texture(uN,g/256.).a-.5)/255.;
 o=vec4(c,1);}`.replace('void main',`float hashT(float t){return fract(sin(t*91.7)*4758.5);}\nvoid main`)};
const prog={};for(const k in FS){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS[k]]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(k+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);prog[k]={p,u:{}}}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,f||gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);return t};
const fbo=(w,h,m)=>{const t=tex(m?gl.LINEAR_MIPMAP_LINEAR:0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);if(m)gl.generateMipmap(gl.TEXTURE_2D);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
let ping=fbo(W,H,1),pong=fbo(W,H,1);const RW=W/3,RH=H/3,BW=W/4,BH=H/4,ra=fbo(RW,RH),rb=fbo(RW,RH),ba=fbo(BW,BH),bb=fbo(BW,BH),fg=fbo(BW,BH);
const lay=tex(gl.LINEAR_MIPMAP_LINEAR),nt=tex();
{const r=rng(77),d=new Uint8Array(256*256*4);for(let i=0;i<d.length;i++)d[i]=r()*256;gl.bindTexture(gl.TEXTURE_2D,nt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)}
function pass(k,dst,texs,u){const P=prog[k];gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);
 let i=0;for(const n in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[n]);const l=gl.getUniformLocation(P.p,n);if(l)gl.uniform1i(l,i);i++}
 for(const n in u){const l=P.u[n]??=gl.getUniformLocation(P.p,n);if(!l)continue;const x=u[n];x.length?gl['uniform'+x.length+'fv'](l,x):gl.uniform1f(l,x)}
 gl.drawArrays(gl.TRIANGLES,0,3)}

const PAL={bone:[.80,.90,.83],night:[.012,.018,.019],ember:[1,.27,.07],blood:[1,.10,.045]};
function compose(t,S){
 // draw every layer first: puppets report where the lantern flame ended up
 S.lan=S.lan||{x:-9,y:-9,i:0};
 S.layers.forEach((L,i)=>{const c=pool[i].x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.fillStyle='#000';c.strokeStyle='#000';c.lineCap=c.lineJoin='round';c.save();L.draw(c);c.restore()});
 const G={uT:t,uL:[S.light.x*ASP,S.light.y],uLi:S.light.i*(S.room?1:.62),uMoon:S.light.r||0,uLc:S.light.c||PAL.bone,uAmb:S.amb||PAL.night,uEmb:S.emb||PAL.ember,uLan:[S.lan.x/H,S.lan.y/H,S.lan.i],uCx:S.cam.x};
 const sc=S.cam.F/((S.wallZ||9)-S.cam.z);
 pass('bg',ping,{uN:nt},{...G,uMode:S.room?1:0,uSc:sc/H,uHor:S.cam.hor??.5,uFloor:(S.cam.hor??.5)-S.cam.y*sc/H});
 S.layers.forEach((L,i)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lay);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pool[i].e);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  const Fg={uFog:L.fog||0,uSeed:i+1,uFogTop:L.top??.35,uFogSc:L.par??.05};if(L.fog)pass('fog',fg,{uN:nt},{...G,...Fg});
  pass('layer',pong,{uPrev:ping.t,uTex:lay,uN:nt,uFogT:fg.t},{...G,...Fg,uHaze:L.haze||0,uBlur:L.blur||0,uRim:L.rim??0,uShadow:L.shadow||0,uGain:L.gain??3,uLit:L.lit||0});[ping,pong]=[pong,ping]});
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ping.t);gl.generateMipmap(gl.TEXTURE_2D);
 pass('rays',ra,{uPrev:ping.t,uN:nt},{...G,uR:S.ray||G.uL});pass('blur',rb,{uPrev:ra.t},{uD:[1.2/RW,0]});pass('blur',ra,{uPrev:rb.t},{uD:[0,1.2/RH]});
 pass('blur',ba,{uPrev:ping.t},{uD:[2.6/BW,0]});pass('blur',bb,{uPrev:ba.t},{uD:[0,2.6/BH]});
 pass('fin',null,{uPrev:ping.t,uN:nt,uRay:ra.t,uBloom:bb.t},{...G,uFade:S.fade??1,uRk:(S.rk??.9)*(S.room?1:.42),uBk:S.room?.5:.2,uExp:S.exp??1.9});
}
