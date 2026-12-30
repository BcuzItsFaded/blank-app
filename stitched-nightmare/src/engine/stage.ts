import * as THREE from 'three';
import { Post } from './post';
import { h1, jit } from './noise';
import { Shot, ShotDef } from './shot';
/** Owns the renderer; advances one shot at a time in 1/12 s steps, re-simulating threads when seeking. */
export class Stage {
  R: THREE.WebGLRenderer; post: Post; cam = new THREE.PerspectiveCamera(35, 1, 0.1, 140); cur: Shot | null = null; id = ''; at = -1; drawn = '';
  constructor(canvas: HTMLCanvasElement, public W: number, public H: number) {
    this.R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); this.R.setPixelRatio(1); this.R.setSize(W, H, false); this.R.shadowMap.enabled = true; this.R.shadowMap.type = THREE.PCFShadowMap; this.R.toneMapping = THREE.NoToneMapping; this.R.outputColorSpace = THREE.LinearSRGBColorSpace; this.post = new Post(W, H); this.cam.aspect = W / H;
  }
  render(def: ShotDef, step: number, wide: boolean) {
    const k = def.id + step; if (k === this.drawn) return; this.drawn = k;
    if (this.id !== def.id) { this.cur?.scene.traverse((o: any) => { o.geometry?.dispose?.(); o.shadow?.map?.dispose?.(); }); this.cur = def.build(); this.id = def.id; this.at = -1; }
    const S = this.cur!; if (step < this.at) this.at = -1;
    const pose = (s: number) => { S.pose(h1(s, 501) > 0.9 ? s - 0.6 : s); S.scene.updateMatrixWorld(true); };
    if (this.at < 0) { pose(0); S.start?.(); this.at = 0; }
    if (step === this.at) pose(step);
    while (this.at < step) { this.at++; pose(this.at); S.sim?.(this.at); }
    S.draw?.(step);
    const c = S.camera(step, wide); this.cam.fov = c.fov; this.cam.position.copy(c.pos); this.cam.position.x += jit(step, 601, 0.0025); this.cam.position.y += jit(step, 602, 0.0025); this.cam.up.set(0, 1, 0); this.cam.lookAt(c.at); if (c.roll) this.cam.rotateZ(c.roll); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.post.render(this.R, S.scene, this.cam, { focus: 5, aperture: 20, tint: new THREE.Color(1, 1, 1), exposure: 1, vig: 1, sat: 0.82, fade: 0, ...c.look }, step, S.aoR ?? 0.16);
  }
}
