import * as THREE from 'three';
/** Lens + film: ambient occlusion, depth of field, halation, grade, grain. */
const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEP = `uniform sampler2D tD;uniform float n;uniform float f;float Z(vec2 p){float d=texture2D(tD,p).x*2.-1.;return 2.*n*f/(f+n-d*(f-n));}float H(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
export type Look = { focus: number; aperture: number; tint: THREE.Color; exposure: number; vig: number; sat: number; fade: number };
export class Post {
  rt: THREE.WebGLRenderTarget; ao: THREE.WebGLRenderTarget; sc = new THREE.Scene(); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q: THREE.Mesh; mA: THREE.ShaderMaterial; mC: THREE.ShaderMaterial;
  constructor(public W: number, public H: number) {
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
    this.ao = new THREE.WebGLRenderTarget(W >> 1, H >> 1);
    const com = () => ({ tD: { value: this.rt.depthTexture }, n: { value: 0.1 }, f: { value: 100 } });
    this.mA = new THREE.ShaderMaterial({ depthTest: false, vertexShader: vs, uniforms: { ...com(), t2: { value: new THREE.Vector2() }, rad: { value: 0.2 } }, fragmentShader: `varying vec2 u;uniform vec2 t2;uniform float rad;${DEP}
      vec3 P(vec2 p){float z=Z(p);return vec3((p*2.-1.)*t2*z,-z);}
      void main(){vec3 c=P(u);vec3 N=normalize(cross(dFdx(c),dFdy(c)));float a=0.,r0=H(gl_FragCoord.xy)*6.283;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;float an=r0+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*k*rad/(t2*c.z*-2.);vec3 d=P(u+o)-c;float l=length(d);a+=max(0.,dot(d/l,N)-.12)*(1.-smoothstep(rad*.7,rad*1.6,l));}
      gl_FragColor=vec4(vec3(1.-a/12.*2.1),1.);}` });
    this.mC = new THREE.ShaderMaterial({ depthTest: false, vertexShader: vs, uniforms: { ...com(), tC: { value: this.rt.texture }, tA: { value: this.ao.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, focus: { value: 5 }, ap: { value: 10 }, tint: { value: new THREE.Color() }, ex: { value: 1 }, vig: { value: 1 }, sat: { value: 1 }, fade: { value: 0 }, seed: { value: 0 } }, fragmentShader: `varying vec2 u;uniform sampler2D tC,tA;uniform vec2 px;uniform float focus,ap,ex,vig,sat,fade,seed;uniform vec3 tint;${DEP}
      float coc(float z){return clamp(ap*abs(1.-focus/z),0.,26.);}
      vec3 S(vec2 p){float a=(texture2D(tA,p+px*vec2(2.,1.)).x+texture2D(tA,p+px*vec2(-1.,2.)).x+texture2D(tA,p+px*vec2(-2.,-1.)).x+texture2D(tA,p+px*vec2(1.,-2.)).x)*.25;return min(texture2D(tC,p).rgb,vec3(6.))*a;}
      void main(){float z0=Z(u),c0=coc(z0);vec3 s=S(u);float w=1.;float r=0.;float an=H(gl_FragCoord.xy+seed)*6.283;
        for(int i=1;i<34;i++){float k=sqrt(float(i)/34.)*26.;an+=2.39996;vec2 q=u+vec2(cos(an),sin(an))*k*px;float z=Z(q),c=coc(z);if(z>z0)c=min(c,c0*2.);float m=smoothstep(k-1.5,k+1.5,c);s+=S(q)*m;w+=m;}
        vec3 c=s/w;
        vec3 hl=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;hl+=max(texture2D(tC,u+vec2(cos(a),sin(a))*px*42.).rgb-.7,0.);}c+=min(hl/8.,vec3(1.))*vec3(.22,.12,.08);
        c*=ex*tint;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);
        c=mix(c,c*vec3(1.05,.99,.9),smoothstep(.2,.8,l));c+=vec3(.007,.006,.009);
        vec2 v=u-.5;c*=mix(1.,smoothstep(.85,.22,length(v*vec2(1.,.92))),vig);
        c=pow(max(c,0.),vec3(1./2.2));c+=(H(gl_FragCoord.xy*.5+seed*17.)-.5)*.045*(1.-l*.6);gl_FragColor=vec4(c*(1.-fade),1.);}` });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mC); this.q.frustumCulled = false; this.sc.add(this.q);
  }
  render(R: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, L: Look, step: number, aoR = 0.2) {
    R.setRenderTarget(this.rt); R.clear(); R.render(scene, cam); const t = Math.tan(cam.fov * Math.PI / 360);
    for (const m of [this.mA, this.mC]) { m.uniforms.n.value = cam.near; m.uniforms.f.value = cam.far; }
    this.mA.uniforms.t2.value.set(t * cam.aspect, t); this.mA.uniforms.rad.value = aoR; this.q.material = this.mA; R.setRenderTarget(this.ao); R.render(this.sc, this.cam);
    const u = this.mC.uniforms; u.focus.value = L.focus; u.ap.value = L.aperture; u.tint.value.copy(L.tint); u.ex.value = L.exposure; u.vig.value = L.vig; u.sat.value = L.sat; u.fade.value = L.fade; u.seed.value = (step * 0.6180339) % 1 * 10;
    this.q.material = this.mC; R.setRenderTarget(null); R.render(this.sc, this.cam);
  }
}
