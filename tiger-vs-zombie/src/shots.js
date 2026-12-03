import * as THREE from 'three';
import { makeHuman } from './human.js';
import { tiger, sparks, rippleOverlay } from './props.js';
import { lerp, smooth, easeOut, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 18.58;

export const CAPTIONS = [
  [0.00, 'If you put'], [0.40, 'a tiger in a'], [1.20, 'room with'], [1.85, 'a zombie'], [2.48, 'what happens?'],
  [3.52, 'Some people think'], [4.32, 'the zombie wins'], [5.68, "because it can't"], [6.40, 'feel pain'],
  [7.20, 'But a tiger'], [7.84, 'can weigh 260'], [9.20, 'kilos'], [10.08, 'and its jaws'], [10.88, 'can crack bone'],
  [11.92, 'It pins the'], [12.40, 'zombie down'], [12.96, 'and goes'], [13.60, 'for the head'],
  [14.24, 'In most'], [14.70, 'zombie stories'], [15.60, "that's the end"],
  [16.48, 'So yes,'], [17.04, 'the tiger wins.', 18.38],
];
export const FADES = [];

const TIGER_X = -0.7;
const ZOMBIE_TINT = 0x86b56a;

function makeZombie() {
  const z = makeHuman('vest');
  z.root.traverse((o) => {
    if (o.isMesh) { const m = o.material.clone(); m.color = new THREE.Color(ZOMBIE_TINT); o.material = m; }
  });
  z.root.rotation.y = -Math.PI / 2;      // faces -x, toward the tiger
  return z;
}

// arms out in front, head hanging, a shamble from the legs
function zombiePose(z, t, o = {}) {
  const w = Math.sin(t * 5.2) * (o.walk ?? 1);
  z.setPose({
    chest: [(o.lean ?? 0.3) + 0.03 * Math.sin(t * 2.1), 0, 0],
    neck: [0.12, 0.2 * Math.sin(t * 1.3), 0.1],
    head: [0.18, -0.25, 0.15],
    lSh: [-1.35 - (o.arm ?? 0), 0, 0.08], rSh: [-1.25 - (o.arm ?? 0), 0, -0.1],
    lEl: [-0.25, 0, 0], rEl: [-0.3, 0, 0],
    lHip: [0.35 * w, 0, 0.05], rHip: [-0.35 * w, 0, -0.05],
  });
  z.setMouth(o.mouth ?? 0.25);
}

// the zombie stands on the stage in a fixed place; the shot sets the camera and the tiger
function stage(makeStage) {
  const scene = makeStage({ shadowSize: 4 });
  const tg = tiger(); tg.position.set(TIGER_X, 0, 0); scene.add(tg);
  const zb = makeZombie(); scene.add(zb.root);
  const torso = zb.armor.plate || zb.j.chest.children.find((o) => o.isMesh);
  return { scene, tg, zb, torso };
}

// ============ SHOT 1: the zombie shambles toward a tiger that waits ============
function shot1({ makeStage }) {
  const { scene, tg, zb } = stage(makeStage);
  const c = cam(36);
  zb.root.position.set(2.2, 0, 0);
  return {
    scene, camera: c,
    update(t) {
      const k = easeInOut(range(t, 0, 5));
      zb.root.position.x = lerp(2.2, 1.6, k);
      zb.root.position.y = 0.03 * Math.abs(Math.sin(t * 5.2));
      zombiePose(zb, t, { walk: 1, arm: 0.1 });
      tg.userData.tail.rotation.z = 0.35 * Math.sin(t * 3.1);
      tg.scale.y = 1 + 0.01 * Math.sin(t * 2.4);
      place(c, [0.6 + 0.2 * k, 1.5 - 0.3 * k, 5.4 - 1.2 * k], [0, 0.95, 0]);
      return { dof: { focus: 4.2, aperture: 0.004, maxblur: 0.008 }, bloom: 0.2 };
    },
  };
}

// ============ SHOT 2: the zombie lunges; the tiger steps aside ============
function shot2({ makeStage }) {
  const { scene, tg, zb } = stage(makeStage);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      const lunge = easeOut(range(t, 0.2, 1.3));
      zb.root.position.set(lerp(1.6, 0.2, lunge), 0.03 * Math.abs(Math.sin(t * 5.2)), 0);
      zombiePose(zb, t, { walk: lerp(1, 0.3, lunge), arm: 0.1 + 0.5 * lunge, lean: 0.3 + 0.35 * lunge, mouth: 0.9 });
      const dodge = easeInOut(range(t, 0.9, 1.7));
      tg.position.set(TIGER_X, 0, lerp(0, 0.7, dodge));
      tg.rotation.y = -0.5 * dodge;
      tg.userData.tail.rotation.z = 0.6 * Math.sin(t * 9);
      place(c, [-0.4, 1.5, 4.8 - 0.4 * lunge], [0.0, 0.95, 0]);
      return { dof: { focus: 3.4, aperture: 0.005, maxblur: 0.01 }, bloom: 0.2 };
    },
  };
}

// ============ SHOT 3: the tiger pounces; the impact ripples through the chest ============
function shot3({ makeStage }) {
  const { scene, tg, zb, torso } = stage(makeStage);
  const c = cam(34);
  const rp = rippleOverlay(torso);
  const IMPACT = 0.9, sp = sparks(70, { speed: 1.6, spread: 1.2, gravity: -5, life: 0.5, size: 0.012, seed: 61, dir: V(-1, 0.3, 0.2) });
  sp.position.set(0.25, 1.25, 0.0); scene.add(sp);
  return {
    scene, camera: c,
    update(t) {
      // slow motion after impact
      const tt = t < IMPACT ? t : IMPACT + (t - IMPACT) * 0.35;
      const leap = easeInOut(range(tt, 0, IMPACT));
      const arc = Math.sin(Math.PI * clamp(leap, 0, 1));
      const sh = shake(t, 1.2, 3);
      tg.position.set(lerp(TIGER_X + 0.0, 0.0, leap), 0.6 * arc, 0.7 * (1 - leap));
      tg.rotation.set(0, -0.5 * (1 - leap), lerp(0.5, -0.3, leap) * (tt < IMPACT ? 1 : 1));
      tg.userData.tail.rotation.z = 0.8 * Math.sin(tt * 6);
      // zombie is pushed back and stumbles after the hit
      const hit = clamp((tt - IMPACT) / 0.6, 0, 1);
      zb.root.position.set(lerp(0.2, 0.2 + (tt > IMPACT ? 0.35 * easeOut(hit) : 0), 1), 0, 0);
      zombiePose(zb, tt, { walk: 0, arm: lerp(0.6, -0.4, easeOut(hit)), lean: lerp(0.35, -0.5, easeOut(hit)), mouth: 0.9 });
      const rpA = tt - IMPACT;
      if (rpA > 0) {
        torso.updateMatrixWorld(true);
        const impact = torso.worldToLocal(V(0.3, 1.3, 0.1));
        rp.material.uniforms.uCenter.value.copy(impact);
        rp.material.uniforms.uRadius.value = lerp(0.05, 0.9, easeOut(rpA / 0.6));
        rp.material.uniforms.uAmp.value = 1 - smooth(0.6, 1.8, rpA);
        rp.material.uniforms.uTime.value = t;
      }
      sp.update(Math.max(-1, t - IMPACT));
      place(c, [1.9 + sh[0] * 6, 1.3 + sh[1] * 6, 2.9 - 0.6 * smooth(IMPACT, IMPACT + 1.5, t)],
        [0.1 + sh[0] * 2, 1.05 + sh[1] * 2, 0]);
      return { dof: { focus: 2.5, aperture: 0.006, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}

// ============ SHOT 4: the tiger goes for the head; the zombie is still ============
function shot4({ makeStage }) {
  const { scene, tg, zb } = stage(makeStage);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      tg.position.set(0.0, 0, 0.0);
      tg.rotation.set(0, -0.2, 0);
      tg.userData.tail.rotation.z = 0.25 * Math.sin(t * 2.2);
      zb.root.position.set(0.25, 0, 0);
      zb.root.rotation.z = 0;
      zombiePose(zb, t, { walk: 0, arm: -0.4, lean: -0.5, mouth: 0.9 });
      const k = easeInOut(range(t, 0, 3));
      place(c, [lerp(1.2, 3.2, k), lerp(1.4, 1.6, k), lerp(2.6, 4.6, k)], [0.1, 0.9, 0]);
      return { dof: { focus: 2.6, aperture: 0.004, maxblur: 0.008 }, bloom: 0.3 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 5.0, build: shot1 },
  { start: 5.0, end: 11.0, build: shot2 },
  { start: 11.0, end: 15.8, build: shot3 },
  { start: 15.8, end: DURATION + 1, build: shot4 },
];
