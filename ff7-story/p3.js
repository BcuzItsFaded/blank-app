
// ------------------------------------------------------------ sky props for Midgar (Meteor, Holy, Lifestream rising)
const SKY = new THREE.Group(); scene.add(SKY); SKY.visible = false;
const skyMet = new THREE.Group(); SKY.add(skyMet); ico(skyMet, 22, mt(0xffffff, T.meteor, { emissive: 0x601a08 }), 0, 0, 0, 1); ico(skyMet, 28, gl(0xff5a20, .25), 0, 0, 0, 1);
const skyHoly = new THREE.Group(); SKY.add(skyHoly); ico(skyHoly, 16, bs(0xffffff), 0, 0, 0, 1); ico(skyHoly, 24, gl(0xd8f0ff, .15), 0, 0, 0, 1);
const skyLife = []; for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2, m = cyl(SKY, 2.4, 1.2, 140, gl(0x7affb8, .35), Math.cos(a) * 70, 70, Math.sin(a) * 70, 6); m.rotation.z = -Math.cos(a) * .35; m.rotation.x = Math.sin(a) * .35; skyLife.push(m); }
const spirit = new THREE.Group(); scene.add(spirit); spirit.visible = false; ico(spirit, 1.6, gl(0xc8ffe0, .1), 0, 1.2, 0, 1);

// ------------------------------------------------------------ post pass
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, uRes: { value: new THREE.Vector2(RW, RH) }, uBlack: { value: 0 }, uWhite: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uLevels: { value: MCM ? 40.0 : 8.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uBlack, uWhite, uLevels; uniform vec3 uTint; varying vec2 vUv;
    float Bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
    float Bayer4(vec2 a){ return Bayer2(0.5 * a) * 0.25 + Bayer2(a); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb; vec3 bl = vec3(0.0); for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; vec2 o = vec2(cos(a), sin(a)) * 3.0 / uRes; bl += max(texture2D(tDiffuse, vUv + o).rgb - 0.55, 0.0) + max(texture2D(tDiffuse, vUv + o * 2.5).rgb - 0.55, 0.0); } c += bl * 0.09;
      c = pow(max(c, vec3(0.0)), vec3(0.4545)) * uTint;
      float d = Bayer4(vUv * uRes) - 0.5;
      c = floor(c * uLevels + d + 0.5) / uLevels;
      vec2 q = vUv - 0.5; float v = dot(q, q);
      c *= 1.0 - v * 0.9;
      c = mix(c, vec3(1.0), uWhite);
      c *= 1.0 - uBlack;
      gl_FragColor = vec4(c, 1.0);
    }`,
  depthTest: false, depthWrite: false,
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

// ------------------------------------------------------------ shots (each lives inside one narration line's window)
const LS = (i) => (i === 0 ? 0 : V[i].t), LE = (i) => (i + 1 < V.length ? V[i + 1].t : DUR);
const SHOTS = [];
function S(l, a, b, env, cam, o = {}) { const t0 = lerp(LS(l), LE(l), a), t1 = lerp(LS(l), LE(l), b); SHOTS.push({ l, t0, t1, env, cam, fov: 58, ...o }); }
const face = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
const WK = (P, x0, z0, x1, z1, u, o = {}) => placeP(P, { x: lerp(x0, x1, u), z: lerp(z0, z1, u), yaw: face(x0, z0, x1, z1), walk: true, ph: o.ph ?? 0, ...o });
const hair = (ta, P, k = 1) => { P.head.rotation.z = Math.sin(ta * 1.3) * .03 * k; };

// 0 identity / god
S(0, 0, .52, 'void', [[0, 1.6, 3.4], [0, 1.52, 0], [.3, 1.58, 1.4], [0, 1.6, 0]], { fov: 50, fn: (u, ta) => { placeP(A.cloud, { x: 0, z: 0, yaw: Math.sin(ta * .4) * .1, hd: -.05, aL: 0, aR: 0, sw: 'none' }); } });
S(0, .52, 1, 'nibel', [[-1.5, .5, 2.5], [0, 2.6, -6], [0, 1.4, -2.6], [0, 2.5, -6]], { fov: 60, lbl: 'SEPHIROTH', fn: (u, ta) => { placeP(A.seph, { x: 0, z: -6, yaw: 0, aR: -.3, eR: -.4, zR: .3, hd: .05 }); } });
// 1 title
S(1, 0, 1, 'midgar', [[0, 70, 190], [0, 38, 0], [0, 54, 130], [0, 50, 0]], { fov: 55, title: true });
// 2 Midgar, Shinra, mako
S(2, 0, .5, 'midgar', [[90, 26, 70], [0, 40, 0], [30, 30, 105], [0, 52, 0]], { lbl: 'MIDGAR', lbl2: 'SHINRA ELECTRIC POWER COMPANY' });
S(2, .5, 1, 'midgar', [[21, 2.5, 20], [28.7, 10, 8.9], [23, 3.5, 17], [28.7, 24, 8.9]], { fov: 64, lbl: 'MAKO REACTOR', lbl2: 'draining the lifestream' });
// 3 Cloud, AVALANCHE
S(3, 0, .5, 'station', [[-4.5, 2.4, 13], [-2.2, 2.2, 6.5], [.5, 2.3, 11], [-.3, 2.3, 6.5]], { lbl: 'CLOUD STRIFE', lbl2: 'ex-SOLDIER (?)', fn: (u, ta, o) => { o.trainX = -95 + u * 150; WK(A.cloud, -3.6, 7.2, -.3, 6.5, sm(.15, 1, u), { y: 1.2, ph: ta * 9, walk: u > .15 }); } });
S(3, .5, 1, 'station', [[0, 2.6, 15], [0, 2.3, 6], [0, 2.4, 12], [0, 2.3, 6]], { lbl: 'AVALANCHE', lbl2: 'led by Barret Wallace', fn: (u, ta) => {
  placeP(A.barret, { x: -1.25, y: 1.2, z: 6.6, yaw: .25, aR: -1.4 + Math.sin(ta * 3) * .1, eR: 0, aL: .1 }); placeP(A.cloud, { x: 0, y: 1.2, z: 5.6, yaw: 0, aL: .1, aR: .1 }); placeP(A.tifa, { x: 1.2, y: 1.2, z: 6.6, yaw: -.25, aL: -.4, eL: -1.6, aR: -.3, eR: -1.8 }); } });
// 4 reactor bombing
S(4, 0, .56, 'reactor', [[0, 2.2, 12], [0, 1.5, -4], [0, 2.4, 9], [0, 1.6, 0]], { lbl: 'TIFA LOCKHART', lbl2: 'childhood friend', fn: (u, ta, o) => { WK(A.cloud, -.7, -16, -.7, 5, u, { y: .15, run: true, ph: ta * 12, lean: .2, aR: -.2 }); WK(A.tifa, .7, -17, .7, 4, u, { y: .15, run: true, ph: ta * 12 + 1.4, lean: .2 }); o.bomb = true; } });
S(4, .56, 1, 'reactor', [[0, 5, 20], [0, 3, -8], [0, 8, 34], [0, 4, -8]], { shake: 1, fn: (u, ta, o) => { o.ex = u; o.bomb = false; WK(A.cloud, -.7, 10, -.7, 18, u, { y: .15, run: true, ph: ta * 12, lean: .2 }); WK(A.tifa, .7, 9.5, .7, 17.5, u, { y: .15, run: true, ph: ta * 12 + 1.4, lean: .2 }); }, flash: (u) => Math.max(0, 1 - u * 5) * .85 });
// 5 bigger
S(5, 0, 1, 'midgar', [[40, 6, 115], [0, 26, 0], [50, 80, 125], [0, 40, 0]], { fire: true, tint: [1.12, .95, .85] });
// 6 Aerith, Cetra
S(6, 0, .6, 'church', [[-4.5, 1.5, 6], [0, .9, 0], [3.5, 1.7, 5.5], [0, 1, 0]], { lbl: 'AERITH GAINSBOROUGH', lbl2: 'flower seller', fn: (u, ta) => { placeP(A.aerith, { x: 0, z: 0, yaw: .2, cr: 1, aL: -.9, aR: -.9, eL: -.4, eR: -.4, hd: .35 }); WK(A.cloud, 3, -12, 2.2, -5, sm(.2, 1, u), { ph: ta * 9, walk: u > .2 && u < .98 }); } });
S(6, .6, 1, 'church', [[0, 1.5, 3.4], [0, 1.4, 0], [.3, 1.62, 2.1], [0, 1.6, 0]], { fov: 50, lbl: 'LAST OF THE CETRA', lbl2: 'she can hear the planet', fn: (u, ta) => { placeP(A.aerith, { x: 0, z: 0, yaw: 0, aL: -.4, aR: -.4, eL: -1.3, eR: -1.3, zL: .25, zR: -.25, hd: -.12 + Math.sin(ta) * .03 }); } });
// 7 rescue, Sephiroth returns
S(7, 0, .5, 'cliff', [[0, 1.4, 13], [0, 1.4, 0], [0, 1.6, 10], [0, 1.6, 0]], { lbl: 'THE PARTY', lbl2: 'on the run from Shinra', fn: (u, ta) => { const z0 = -26, z1 = 4; const r = (P, x, d, ph) => WK(P, x, z0 - d, x, z1 - d, u, { run: true, ph: ta * 11 + ph, lean: .18, sw: 'back' }); r(A.cloud, -1.2, 0, 0); r(A.aerith, 1.2, 1, 1.3); r(A.tifa, 3, 2.2, 2.2); r(A.barret, -3.4, 2.5, .7); placeQ(A.red, { x: .2, z: lerp(z0 - 4, z1 - 4, u), walk: true, ph: ta * 13, ta }); } });
S(7, .5, 1, 'nibel', [[3, .5, 9], [0, 3.4, 0], [0, 2.1, 3.2], [0, 2.3, 0]], { lbl: 'SEPHIROTH', lbl2: 'believed dead', fn: (u, ta) => { placeP(A.seph, { x: 0, z: 0, yaw: 0, aR: -.2, zR: .35, eR: -.3, hd: .08 - u * .1 }); } });
// 8 Jenova
S(8, 0, .52, 'lab', [[0, 3, 12], [0, 6, -14], [0, 5.2, -1], [0, 6.4, -14]], { lbl: 'JENOVA', lbl2: 'the calamity from the skies', fn: () => {} });
S(8, .52, 1, 'lab', [[1.8, 1.9, 3.2], [0, 1.75, 0], [.5, 1.8, 1.9], [0, 1.76, 0]], { fov: 48, lbl: 'PROJECT S', fn: (u, ta) => { placeP(A.seph, { x: 0, z: 0, yaw: -.2 + u * .2, aR: -.6, eR: -1.2, zR: .2, hd: -.08 }); } });
// 9 Nibelheim burns
S(9, 0, 1, 'nibel', [[-1, 1.8, 9], [0, 2, 0], [2, 2.2, 7], [0, 2.2, 0]], { lbl: 'NIBELHEIM', lbl2: 'cloud’s hometown', fn: (u, ta) => { WK(A.seph, -6, 1, 4, 1, u, { ph: ta * 5, am: .1, aR: -.2, zR: .3 }); } });
// 10 Meteor summoned
S(10, 0, 1, 'space', [[0, 8, 70], [0, -10, -120], [10, 14, 54], [0, -10, -120]], { fov: 60, lbl: 'METEOR', lbl2: 'the black materia', fn: (u, ta, o) => { o.mx = lerp(-120, 20, u); o.my = lerp(90, 28, u); o.mz = lerp(-420, -110, u); o.ms = lerp(.7, 1.2, u); } });
// 11 Lifestream / godhood
S(11, 0, 1, 'life', [[0, .6, -2.5], [0, .3, -6], [1.8, 1.2, -3], [0, .5, -6]], { lbl: 'THE LIFESTREAM', lbl2: 'the planet’s life force', fn: (u, ta) => { placeP(A.seph, { x: 0, y: -1.2 + Math.sin(ta) * .1, z: -6, yaw: 0, aL: -.2, zL: -1.3, aR: -.2, zR: 1.3, eL: 0, eR: 0, hd: -.25, noShadow: true, sw: 'none' }); } });
// 12 Holy
S(12, 0, 1, 'forgot', [[0, 3, 9], [0, 3, 0], [0, 2.6, 5.5], [0, 5, 0]], { lbl: 'HOLY', lbl2: 'the ultimate white magic', fn: (u, ta, o) => { o.holy = sm(.1, 1, u) * .7; placeP(A.aerith, { x: 0, y: 1.6, z: 1.6, yaw: 0, cr: 1, aL: -1, aR: -1, eL: -1.3, eR: -1.3, zL: .45, zR: -.45, hd: .15 }); } });
// 13 Sephiroth descends
S(13, 0, 1, 'forgot', [[3.4, 2.2, 7], [0, 3.2, 1.6], [1.6, 2.4, 5], [0, 2.6, 1.6]], { fadeOut: [.82, 1], fn: (u, ta, o) => { const hit = .52; o.holy = .55 * (1 - sm(hit, hit + .2, u)); const fall = sm(hit + .08, hit + .38, u);
  placeP(A.aerith, { x: 0, y: 1.6, z: 1.6, yaw: 0, cr: 1, aL: -1 + fall * .9, aR: -1 + fall * .9, eL: -1.3 * (1 - fall), eR: -1.3 * (1 - fall), zL: .45, zR: -.45, hd: .15 + fall * .4, lean: fall * .5, roll: fall * .2 });
  const y = lerp(18, 2.1, sm(0, hit, u)); placeP(A.seph, { x: 0, y, z: .6, yaw: 0, aR: -2.6 + sm(hit - .1, hit, u) * 1.6, eR: -.2, zR: .1, legs: 0, noShadow: true, hd: .3 }); } });
// 14 questioning memories
S(14, 0, 1, 'void', [[-1.4, 1.6, 3], [0, 1.55, 0], [1.4, 1.55, 2.6], [0, 1.55, 0]], { fov: 52, fadeIn: .18, lbl: 'WHO IS CLOUD?', fn: (u, ta) => { placeP(A.cloud, { x: 0, z: 0, yaw: 0, hd: .1, aL: -.4, eL: -2.1, zL: -.2, sw: 'none' }); } });
// 15 the truth: infantryman + Zack
S(15, 0, 1, 'cliff', [[0, 1.6, 9], [0, 1.5, 0], [-1.2, 1.6, 7], [0, 1.5, 0]], { lbl: 'ZACK FAIR', lbl2: 'SOLDIER 1st class', lbl3: 'cloud: shinra infantry', fn: (u, ta) => { WK(A.zack, -1, -9, -1, 2, u, { ph: ta * 9, sw: 'back' }); WK(A.inf, 1.2, -11, 1.2, 0, u, { ph: ta * 9 + 2, aR: -.5, eR: -.5 }); } });
// 16 Cloud beats Sephiroth in the reactor
S(16, 0, 1, 'reactor', [[3.6, 2.4, 6], [0, 1.6, -1.5], [-2.6, 2.6, 6.5], [0, 1.6, -1.5]], { shake: .4, fn: (u, ta, o) => { o.bomb = false; const sw = sm(.35, .5, u);
  placeP(A.inf, { x: .9, y: .15, z: 0, yaw: -2.4, aR: -2.4 + sw * 2.4, eR: -.2, aL: -.6, lean: .15, rifle: false, sw: 'none', lg: .2 });
  const fall = sm(.55, 1, u); placeP(A.seph, { x: -1.1, y: .15 - fall * 3, z: -2.4 - fall * 3, yaw: .75, aR: -.8 + fall, zR: .5, lean: -fall * .9, hd: -.2 }); }, flash: (u) => (u > .48 && u < .56 ? .5 : 0), lbl: 'THE NIBELHEIM REACTOR', lbl2: 'cloud strikes him down' });
// 17 experiments, Zack's last stand
S(17, 0, .48, 'lab', [[2.2, 3.2, 4], [2.2, 3.8, -10], [2.2, 3.7, 0], [2.2, 3.9, -10]], { lbl: 'HOJO’S EXPERIMENTS', pts: [[[2.2, 4, -6.5], 0xe8fff4, 3.2, 14], [[0, 6, -4], 0x5affbe, 1.5, 30]], fn: (u, ta, o) => { o.noJ = true; o.hideFig = [3, 4]; placeP(A.inf, { x: 0, y: 2.5, z: -10, yaw: 0, hd: .4, aL: .1, aR: .1, noShadow: true, sw: 'none' }); A.inf.head.children.forEach((c, i) => {}); placeP(A.zack, { x: 4.4, y: 2.5, z: -10, yaw: 0, hd: .35, noShadow: true, sw: 'none' }); } });
S(17, .48, 1, 'cliff', [[-4, 1.2, 7], [0, 1, 0], [3.5, 1.6, 7.5], [0, 1, 0]], { lbl2: 'killed by shinra troops', fn: (u, ta, o) => {
  placeP(A.zack, { x: 0, z: 0, yaw: .3, cr: 1, sw: 'hand', aR: -.6, eR: -.2, aL: .2, lean: .25 + u * .3, hd: .4 }); placeP(A.inf, { x: 1.4, y: .18, z: .8, yaw: -.4, roll: 1.5, noShadow: true, sw: 'none' });
  troopers.forEach((P, i) => { if (i > 3) return; const x = -4 + i * 2.6; placeP(P, { x, z: -9 - (i % 2), yaw: face(x, -9, 0, 0), aR: -1.5, eR: 0, aL: -1.3, zL: .4, eL: -.6 }); }); }, flash: (u) => (u < .45 && Math.sin(u * 140) > .7 ? .2 : 0) });
// 18 false identity
S(18, 0, 1, 'void', [[0, 1.7, 8], [0, 1.4, 0], [0, 1.55, 4.2], [0, 1.45, 0]], { lbl: 'A FALSE IDENTITY', lbl2: 'built from zack’s memories', fn: (u, ta) => { const g = sm(.3, .75, u); const fl = hash(Math.floor(ta * 15), 3, 9) < g; placeP(A.inf, { x: -1.6 + g * 1.6, z: 0, yaw: 1.2 * (1 - g), aL: .1, aR: .1, sw: 'none' }); A.inf.root.visible = !fl && g < .97; placeP(A.cloud, { x: 1.6 - g * 1.6, z: 0, yaw: -1.2 * (1 - g), aL: .1, aR: .1 }); A.cloud.root.visible = fl || g >= .97; } });
// 19 Tifa in the Lifestream
S(19, 0, 1, 'life', [[0, 1.2, 1.5], [0, .2, -4], [-3.4, 1.6, -.6], [0, .2, -4]], { lbl: 'WITH TIFA’S HELP', lbl2: 'his true memories return', fn: (u, ta) => { placeP(A.cloud, { x: -.4, y: -.2 + Math.sin(ta) * .1, z: -4, yaw: .4, roll: .3 * (1 - u), lean: .2, aR: -.6, eR: -.4, noShadow: true }); placeP(A.tifa, { x: .8, y: -.1 + Math.sin(ta + 1) * .1, z: -4.2, yaw: -.8, aL: -1.2, eL: -.2, aR: -.2, noShadow: true }); } });
// 20 Northern Crater
S(20, 0, 1, 'crater', [[0, 2.2, 6.5], [0, 2.8, -5], [2, 2, 5], [0, 3.2, -6]], { lbl: 'THE NORTHERN CRATER', shake: .3, fn: (u, ta) => { placeP(A.seph, { x: 0, y: 2.4 + Math.sin(ta * 1.4) * .3, z: -7, yaw: 0, aR: -1.6 + Math.sin(ta * 2) * .4, zR: .3, noShadow: true });
  const j = Math.sin(clamp(u * 1.6 - .2) * PI); placeP(A.cloud, { x: 0, y: .7 + j * 3, z: lerp(2, -4, sm(.1, .7, u)), yaw: PI, sw: 'hand', aR: -2.4 + sm(.45, .6, u) * 2.6, eR: -.2, lean: .3, cr: j > .1 ? .5 : 0 });
  placeP(A.tifa, { x: -2.6, y: .7, z: 2, yaw: PI + .3, aL: -1.5, eL: -.3, aR: -.6, eR: -1.4 }); placeP(A.barret, { x: 2.8, y: .7, z: 2.4, yaw: PI - .3, aR: -1.5, eR: 0 }); }, flash: (u) => (u > .58 && u < .63 ? .55 : 0) });
// 21 Meteor over Midgar
S(21, 0, 1, 'midgar', [[0, 8, 140], [0, 60, 0], [0, 14, 120], [0, 70, 0]], { sky: { met: 1 }, fire: true, tint: [1.15, .9, .82], shake: .4, fn: (u, ta) => { skyMet.position.set(30, lerp(190, 130, u), lerp(-160, -70, u)); skyMet.scale.setScalar(lerp(1.4, 2.2, u)); skyMet.rotation.y = ta * .3; } });
// 22 Lifestream rises, Aerith
S(22, 0, .5, 'midgar', [[0, 10, 160], [0, 70, 0], [-20, 30, 140], [0, 90, 0]], { sky: { met: 1, holy: 1, life: 1 }, lbl: 'THE LIFESTREAM RISES', fn: (u, ta) => { skyMet.position.set(30, 120, -60); skyMet.scale.setScalar(2.2 - u * .8); skyHoly.position.set(10, 100, -40); skyHoly.scale.setScalar(1 + u * .8); skyLife.forEach((m, i) => { m.scale.set(1, .2 + sm(0, 1, u) * .8, 1); m.position.y = 14 * (.2 + sm(0, 1, u) * .8) * 5; m.material.opacity = .25 + .15 * Math.sin(ta * 4 + i); }); }, flash: (u) => sm(.9, 1, u) * .35 });
S(22, .5, 1, 'life', [[0, 1.6, 4.5], [0, 1.5, -3], [0, 1.6, 2.6], [0, 1.7, -3]], { fov: 54, lbl: 'AERITH', lbl2: 'still protecting the planet', fn: (u, ta) => { placeP(A.aerith, { x: 0, y: Math.sin(ta) * .15, z: -3, yaw: 0, aL: -.3, zL: -.7, aR: -.3, zR: .7, eL: -.2, eR: -.2, noShadow: true, hd: -.05 }); spirit.visible = true; spirit.position.set(0, Math.sin(ta) * .15, -3); } , flash: (u) => (1 - sm(0, .15, u)) * .35 });
// 23 five hundred years later
S(23, 0, 1, 'ruins', [[-5, 5.2, 7], [0, 4.2, -1], [0, 5.4, 8], [0, 8, -60]], { fadeIn: .1, lbl: '500 YEARS LATER', fn: (u, ta) => { placeQ(A.red, { x: 0, y: 3.4, z: 0, yaw: PI, hd: -.1, ta }); placeQ(A.cubs[0], { x: -1.6, y: 3.4, z: .6, yaw: PI - .2, ta: ta + 1, walk: u > .5, ph: ta * 8 }); placeQ(A.cubs[1], { x: 1.5, y: 3.4, z: 1.2, yaw: PI + .3, ta: ta + 2 }); } });
// 24 not simply saving the world
S(24, 0, 1, 'cliff', [[0, 1.1, 11], [0, 1.5, 0], [0, 1.5, 7.5], [0, 1.6, 0]], { fn: (u, ta) => { placeP(A.barret, { x: -3.8, z: .4, yaw: .2, aR: -.2, eR: -.3 }); placeP(A.tifa, { x: -1.7, z: 0, yaw: .1 }); placeP(A.cloud, { x: 0, z: -.3, yaw: 0, sw: 'back' }); placeP(A.aerith, { x: 1.7, z: 0, yaw: -.1, aL: -.2, aR: -.2, eL: -1, eR: -1 }); placeQ(A.red, { x: 3.8, z: .4, yaw: -.3, ta }); } });
// 25 themes
S(25, 0, .2, 'void', [[0, 1.6, 3], [0, 1.55, 0], [0, 1.6, 2], [0, 1.6, 0]], { fov: 50, big: 'IDENTITY', fn: (u, ta) => placeP(A.cloud, { x: 0, z: 0, yaw: 0, sw: 'none' }) });
S(25, .2, .38, 'church', [[0, 1, 5], [0, .6, 0], [0, 1.6, 3], [0, .6, -1]], { big: 'GRIEF', fn: () => {} });
S(25, .38, .56, 'midgar', [[40, 40, 60], [0, 50, 0], [20, 60, 70], [0, 70, 0]], { big: 'CORPORATE GREED' });
S(25, .56, .74, 'nibel', [[-1, 1.6, 10], [0, 3, 0], [2, 2.2, 7.5], [0, 3.5, 0]], { big: 'ENVIRONMENTAL DESTRUCTION', tint: [1.1, .95, .85] });
S(25, .74, 1, 'cliff', [[0, .7, 7.5], [0, 2.2, 0], [0, 1, 5], [0, 2.4, 0]], { big: 'HERO', fn: (u, ta) => { placeP(A.cloud, { x: 0, z: 0, yaw: 0, sw: 'hand', aR: -2.9 * sm(0, .5, u), eR: 0, zR: .1 }); } });
// 26 finale
S(26, 0, 1, 'cliff', [[3, .6, 8], [0, 2.4, 0], [1, 1.2, 6], [0, 2.6, 0]], { title: true, fadeOut: [.8, 1], fn: (u, ta) => { placeP(A.cloud, { x: 0, z: 0, yaw: -.25, sw: 'hand', aR: -2.95, eR: 0, zR: .1, hd: -.15 }); } });

// ------------------------------------------------------------ captions (narration chunks), labels, title
const cap = document.getElementById('cap'), lbl = document.getElementById('lbl'), big = document.getElementById('big'), ttl = document.getElementById('ttl');
const CH = V.map((v) => { const w = v.text.split(' '), out = []; let cur = ''; for (const x of w) { if (cur && (cur + ' ' + x).length > 26) { out.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; if (/[.,!?;:]$/.test(x) && cur.length > 14) { out.push(cur); cur = ''; } } if (cur) out.push(cur); const tot = out.reduce((a, s) => a + s.length + 2, 0); let acc = 0; return out.map((s) => { const c = { s, a: v.t + acc / tot * v.dur }; acc += s.length + 2; return c; }); });
let lastCap = null, lastLbl = null, lastBig = null;
function setTxt(el, s, key) { if (el.dataset.k !== key) { el.dataset.k = key; el.innerHTML = s; } }

// ------------------------------------------------------------ frame
function renderAt(t) {
  t = clamp(t, 0, DUR); const ta = Math.floor(t * 15) / 15;
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = clamp((t - s.t0) / (s.t1 - s.t0)), e = ENV[s.env];
  for (const k in ENV) ENV[k].g.visible = false; e.g.visible = true;
  for (const P of [...Object.values(A).filter((x) => x && x.root), ...A.cubs, ...troopers]) { P.root.visible = false; P.shadow.visible = false; }
  spirit.visible = false; SKY.visible = !!s.sky;
  if (s.sky) { skyMet.visible = !!s.sky.met; skyHoly.visible = !!s.sky.holy; skyLife.forEach((m) => m.visible = !!s.sky.life); }
  const o = { fire: s.fire };
  if (s.fn) s.fn(u, ta, o);
  if (e.upd) e.upd(ta, o);
  // lights
  scene.background.set(e.bg); scene.fog.color.set(e.fog[0]); scene.fog.near = e.fog[1]; scene.fog.far = e.fog[2];
  hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
  sun.color.set(e.sun[0]); sun.intensity = e.sun[1]; sun.position.set(...e.sun[2]); sun.target.position.set(0, 0, 0);
  PL.forEach((L, i) => { const p = (s.pts || e.pts)[i]; if (!p) { L.intensity = 0; return; } L.position.set(...p[0]); L.color.set(p[1]); L.intensity = p[2] * (1 + .12 * Math.sin(ta * 7 + i * 2)) * (s.fire && i === 0 ? 1.4 : 1); L.distance = p[3]; });
  if (s.env === 'reactor' && o.ex > 0) { PL[1].position.set(0, 4, 0); PL[1].color.set(0xff8a2a); PL[1].intensity = 6 * (1 - o.ex * .6); PL[1].distance = 60; }
  if (s.sky && s.sky.met) { PL[2].position.set(20, 60, -40); PL[2].color.set(0xff4a20); PL[2].intensity = 3; PL[2].distance = 260; }
  const tn = s.tint || e.tint; postMat.uniforms.uTint.value.set(...tn);
  // camera
  const ce = sm(0, 1, u), c = s.cam; const sh = (s.shake || 0) * .05;
  camera.position.set(lerp(c[0][0], c[2][0], ce) + Math.sin(t * 53) * sh, lerp(c[0][1], c[2][1], ce) + Math.cos(t * 41) * sh, lerp(c[0][2], c[2][2], ce));
  camera.lookAt(lerp(c[1][0], c[3][0], ce), lerp(c[1][1], c[3][1], ce), lerp(c[1][2], c[3][2], ce));
  camera.fov = s.fov; camera.updateProjectionMatrix();
  // fades and flashes
  let blk = Math.max(1 - sm(0, .7, t), sm(DUR - 1.6, DUR - .1, t));
  if (s.fadeOut) blk = Math.max(blk, sm(s.fadeOut[0], s.fadeOut[1], u));
  if (s.fadeIn) blk = Math.max(blk, 1 - sm(0, s.fadeIn, u));
  const cut = Math.min(t - s.t0, s.t1 - t); // tiny dip at every cut
  postMat.uniforms.uBlack.value = blk; postMat.uniforms.uWhite.value = s.flash ? s.flash(u) : 0;
  // text
  let ci = -1; for (let i = 0; i < V.length; i++) if (t >= V[i].t && t < V[i].t + V[i].dur + .25) ci = i;
  if (ci >= 0) { const ch = CH[ci]; let k = 0; for (let j = 0; j < ch.length; j++) if (t >= ch[j].a) k = j; setTxt(cap, ch[k].s, ci + '_' + k); cap.style.opacity = 1; } else cap.style.opacity = 0;
  const lo = s.lbl || s.lbl2 ? sm(.02, .12, u) * (1 - sm(.9, .99, u)) : 0; lbl.style.opacity = lo;
  if (lo > 0) setTxt(lbl, (s.lbl ? '<b>' + s.lbl + '</b>' : '') + (s.lbl2 ? '<i>' + s.lbl2 + '</i>' : '') + (s.lbl3 ? '<i>' + s.lbl3 + '</i>' : ''), (s.lbl || '') + (s.lbl2 || '') + (s.lbl3 || ''));
  if (s.big) { setTxt(big, s.big, s.big); const bu = sm(0, .12, u); big.style.opacity = bu * (1 - sm(.9, 1, u)); big.style.transform = `scale(${1.25 - .25 * bu})`; } else big.style.opacity = 0;
  ttl.style.opacity = s.title ? sm(.08, .3, u) * (s.l === 1 ? 1 - sm(.92, 1, u) : 1) : 0;
  cap.style.display = s.title && s.l === 1 ? 'none' : 'block';
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}
window.addEventListener('hf-seek', (ev) => renderAt(ev.detail.time));
renderAt(window.__hfThreeTime || 0);
