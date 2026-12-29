// Chiptune score and effects, synthesised sample by sample. Returns stereo Float32 buffers.
import { SCENES, SFX, LINES, LEN, CHARS } from './film.js';
import { hash, clamp } from './engine.js';
export const SR = 44100;
const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const midi = s => N[s.slice(0, -1)] + (+s.slice(-1) + 1) * 12, hz = m => 440 * 2 ** ((m - 69) / 12);
const THEME = ['A4:3 C5:3 E5:4 D5:2 C5:4', 'A4:3 C5:3 F5:4 E5:2 C5:4', 'G4:3 C5:3 E5:4 G5:2 E5:4', 'D5:6 B4:2 C5:2 D5:6', 'A5:4 G5:2 E5:4 C5:2 E5:4', 'F5:4 E5:2 C5:4 A4:2 C5:4', 'D5:3 E5:3 D5:2 B4:4 G4:4', 'E5:6 G#5:2 B5:8'];
const PROG = ['A2m', 'F2', 'C3', 'G2', 'A2m', 'F2', 'G2', 'E2'];
const BATTLE = ['E4:2 E4:2 F4:2 E4:2 G4:4 F4:4', 'E4:2 E4:2 B4:2 A4:2 G4:4 F4:4', 'E5:2 D5:2 C5:2 B4:2 C5:4 A4:4', 'B4:3 C5:3 B4:2 G#4:4 E4:4'], BPROG = ['E2m', 'E2m', 'A2m', 'E2'];
const HOME = ['E5:6 G5:2 C5:8', 'D5:6 B4:2 G4:8', 'C5:4 E5:4 A5:6 G5:2', 'F5:4 E5:4 D5:8', 'E5:4 G5:4 C6:8'], HPROG = ['C3', 'G2', 'A2m', 'F2', 'C3'];

export function render() {
  const n = Math.ceil((LEN + .5) * SR), dry = [new Float32Array(n), new Float32Array(n)], wet = new Float32Array(n);
  const at = {}; for (const s of SCENES) at[s.id] = s.t0;
  const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
  // one voice: y = pulse/triangle/saw with pitch sweep, vibrato and envelope
  function tone(t, d, f0, o = {}) {
    const i0 = Math.max(0, Math.floor(t * SR)), len = Math.floor(d * SR), f1 = o.to ?? f0, w = o.w ?? .5, ty = o.ty || 'p', v = o.v ?? .1, pan = o.pan || 0, gl = Math.SQRT1_2 * Math.sqrt(1 - pan), gr = Math.SQRT1_2 * Math.sqrt(1 + pan), at = (o.a ?? .003) * SR, rel = Math.min(len * .5, (o.r ?? .02) * SR), dec = o.dec ?? 0, vib = o.vib || 0; let ph = 0;
    for (let i = 0; i < len && i0 + i < n; i++) {
      const u = i / len, s = i / SR, f = (f1 === f0 ? f0 : f0 * (f1 / f0) ** (o.cv ? u ** o.cv : u)) * (vib ? 1 + vib * Math.sin(s * 36) * Math.min(1, s * 5) : 1), dp = f / SR; ph += dp; ph -= Math.floor(ph);
      let y = ty === 'p' ? (ph < w ? 1 : -1) + blep(ph, dp) - blep((ph + 1 - w) % 1, dp) : ty === 't' ? Math.round((4 * Math.abs(ph - .5) - 1) * 8) / 8 : ty === 's' ? Math.sin(ph * 6.2832) : 2 * ph - 1 - blep(ph, dp);
      y *= v * Math.min(1, i / at) * Math.min(1, (len - i) / rel) * (dec ? Math.exp(-s * dec) : 1); dry[0][i0 + i] += y * gl; dry[1][i0 + i] += y * gr; if (o.fx) wet[i0 + i] += y * o.fx;
    }
  }
  function noise(t, d, o = {}) { // sample-and-hold noise, like a sound chip's
    const i0 = Math.max(0, Math.floor(t * SR)), len = Math.floor(d * SR), r0 = o.r0 || 9000, r1 = o.r1 ?? r0, v = o.v ?? .1, dec = o.dec ?? 8, at = (o.a ?? .001) * SR, pan = o.pan || 0; let ph = 1, y = 0, z = 0, seed = i0 + 7 | 0;
    for (let i = 0; i < len && i0 + i < n; i++) { ph += r0 * (r1 / r0) ** (i / len) / SR; if (ph >= 1) { ph -= Math.floor(ph); seed = Math.imul(seed, 1103515245) + 12345 | 0; y = (seed >>> 16 & 32767) / 16384 - 1; } z += (y - z) * (o.lp ?? .6); const q = z * v * Math.min(1, i / at) * Math.min(1, (len - i) / 400) * Math.exp(-i / SR * dec); dry[0][i0 + i] += q * (1 - pan) * .8; dry[1][i0 + i] += q * (1 + pan) * .8; if (o.fx) wet[i0 + i] += q * o.fx; }
  }
  const kick = (t, v = .5) => { tone(t, .16, 170, { ty: 's', to: 42, v, cv: .5, dec: 12 }); noise(t, .012, { v: v * .3, r0: 9000 }); };
  const snare = (t, v = .2) => { noise(t, .15, { v, r0: 14000, r1: 7000, dec: 20, lp: .85 }); tone(t, .07, 230, { ty: 't', to: 130, v: v * .8, dec: 20 }); };
  const hat = (t, v = .05, d = .03) => noise(t, d, { v, r0: 40000, dec: 60 / (d * 30), lp: 1, pan: .25 });
  const chord = c => { const m = /m$/.test(c), r = midi(c.replace('m', '')); return [r, r + (m ? 3 : 4), r + 7, r + 12]; };
  const stop = {}; // [from,to) window per call
  function song(t0, bpm, prog, mel, o = {}) {
    const st = 60 / bpm / 4, tr = o.tr || 0, end = o.end ?? 1e9, L = o.lead ?? .1;
    prog.forEach((c, b) => {
      const T = t0 + b * 16 * st, ch = chord(c).map(m => m + tr); if (T >= end) return; const ok = t => t < end;
      if (o.bass !== 0) for (let s = 0; s < 16; s += o.bs || 2) { const t = T + s * st; if (ok(t)) tone(t, st * (o.bs || 2) * .86, hz(ch[0] + ([4, 12].includes(s % 16) && o.bs !== 4 ? 12 : 0) - (o.low || 0)), { ty: 't', v: (o.bass ?? .24), r: .01 }); }
      if (o.arp !== 0) for (let s = 0; s < 16; s += o.as || 1) { const t = T + s * st; if (ok(t)) tone(t, st * (o.as || 1) * .9, hz(ch[[0, 1, 2, 3, 2, 1][s / (o.as || 1) % 6 | 0]] + 24), { w: .25, v: (o.arp ?? .035), dec: o.ad ?? 9, pan: Math.sin(s) * .5, fx: .4 }); }
      if (o.pad) ch.slice(0, 3).forEach((m, i) => tone(T, Math.min(16 * st, end - T), hz(m + 12), { ty: 't', v: o.pad, a: .3, r: .3, pan: (i - 1) * .5, fx: .3 }));
      if (o.dr) for (let s = 0; s < 16; s++) { const t = T + s * st; if (!ok(t)) break; if (o.dr === 2 ? s % 4 === 0 : [0, 6, 8].includes(s)) kick(t, .42); if (s === 4 || s === 12) snare(t); if (o.dr === 2 && b % 4 === 3 && s > 11) snare(t, .13); if (s % 2 === 0) hat(t, s % 4 ? .06 : .035, s % 8 === 6 ? .08 : .03); }
      if (mel && mel[b % mel.length]) { let s = 0; for (const k of mel[b % mel.length].split(' ')) { const [p, d] = k.split(':'), t = T + s * st, D = Math.min(+d * st * .94, end - t); if (ok(t)) { const m = midi(p) + tr + (o.oct || 0); tone(t, D, hz(m), { ty: o.lt || 'p', w: o.lw ?? .25, v: L, vib: o.vib ?? .006, dec: o.ld ?? 1.6, fx: .5, pan: -.1 }); if (o.harm) tone(t, D, hz(m - 12), { w: .5, v: L * .5, dec: 2, pan: .35 }); if (o.bell) tone(t, D * 1.5, hz(m + 12), { ty: 's', v: L * .4, dec: 4, fx: .6 }); } s += +d; } }
    });
  }
  const roll = (t, d, v = .16) => { for (let i = 0, x = 0; x < d; i++, x += .055) snare(t + x, v * (.25 + .75 * x / d)); };
  const chime = (t, notes, gap, o = {}) => notes.split(' ').forEach((p, i) => tone(t + i * gap, o.d ?? .18, hz(midi(p) + (o.tr || 0)), { w: o.w ?? .25, v: o.v ?? .09, dec: o.dec ?? 6, fx: .6, ty: o.ty || 'p', pan: o.pan || 0 }));
  const drone = (t, d, m, v = .08) => { tone(t, d, hz(m), { ty: 'w', v: v * .5, a: 1, r: .8 }); tone(t, d, hz(m) * 1.007, { ty: 'w', v: v * .5, a: 1, r: .8, pan: .5 }); tone(t, d, hz(m + 7), { ty: 't', v: v * .8, a: 1.4, r: .8, pan: -.4 }); };

  /* ----- score ----- */
  let T = at.boot; song(T + .3, 112, ['C3', 'A2m'], null, { bass: 0, arp: .022, as: 2, end: T + 2.8 }); tone(T, 4.4, 60, { ty: 's', v: .05, a: .8, r: .4 });
  T = at.title; song(T + .02, 155, PROG.slice(0, 4), THEME.slice(0, 4), { dr: 2, harm: 1, lead: .1, end: T + 5.9 });
  T = at.dusk; song(T + .1, 96, ['A2m', 'F2', 'C3', 'G2'], ['A4:8 E5:8', 'C5:12 A4:4', 'G4:8 E5:8', 'D5:16'], { bass: .16, bs: 4, arp: .03, as: 2, pad: .035, lead: .035, lt: 't', end: T + 6.55 }); drone(T + 6.7, 9, 33, .12); song(T + 9.1, 80, ['A2m', 'F2', 'D3m'], ['A4:8 C5:8', 'F5:8 E5:8', 'D5:16'], { bass: 0, arp: .022, as: 4, ad: 3, pad: .03, lead: .045, lt: 't', end: T + 15.8 }); song(T + 15.8, 150, ['A2m', 'F2', 'G2'], null, { dr: 1, bass: .2, arp: .03, end: T + 19.2 }); roll(T + 17.6, 1.7);
  T = at.roofs; song(T, 150, PROG, THEME, { dr: 2, harm: 1, lead: .095 });
  T = at.jungle; song(T, 16 * 60 / 4 / 1.65, PROG, THEME, { dr: 1, lead: .1, lt: 'p', lw: .5, bell: 1, tr: 5, oct: -5 + 5, low: 0, arp: .04, ad: 16, end: T + 12.7 });
  T = at.throne; drone(T + .3, 12.9, 28, .15); for (let i = 0; i < 11; i++) { tone(T + 1 + i * 1.12, .5, 62, { ty: 's', to: 40, v: .34, dec: 6 }); if (i > 3) tone(T + 1.28 + i * 1.12, .4, 58, { ty: 's', to: 38, v: .2, dec: 7 }); } song(T + 3.4, 72, ['E2m', 'F2', 'E2m'], ['E4:12 F4:4', 'A4:8 G#4:8', 'E4:16'], { bass: 0, arp: 0, pad: .05, lead: .05, lw: .125, end: T + 13 });
  for (const [d, r] of [[.03, 28], [.5, 28], [.9, 29], [1.3, 31], [1.7, 32], [2.1, 33], [2.5, 35], [2.9, 36]]) { for (const q of [0, 7, 12, 19]) tone(T + 13.2 + d, .36, hz(r + q), { w: .5, v: .07, dec: 4, fx: .4, pan: q % 2 ? .4 : -.4 }); kick(T + 13.2 + d, .5); } roll(T + 15.3, 1.3);
  T = at.fight; const BB = [...BPROG, ...BPROG]; roll(T + .35, .55, .12); song(T + .95, 176, BB, [...BATTLE, ...BATTLE], { dr: 2, harm: 1, lead: .085, lw: .125, arp: .035, end: T + 10.15 }); drone(T + 11.2, 3.8, 28, .1);
  T = at.continue; song(T + 1, 62, ['A2m', 'F2', 'C3'], ['A4:4 C5:4 E5:4 D5:4', 'C5:4 A4:4 C5:8', 'G4:6 E5:2 C5:8'], { bass: 0, arp: 0, pad: .022, lead: .085, lt: 't', bell: 1, vib: 0, end: T + 11.4 }); for (const m of [36, 48, 52, 55, 60, 64, 67, 72]) tone(T + 12.1, 2.9, hz(m), { w: .25, v: .038, a: .02, r: 1.2, dec: .5, fx: .5, pan: Math.sin(m) }); chime(T + 12.15, 'C5 E5 G5 C6 E6 G6 C7', .07, { v: .1 }); roll(T + 13.4, 1.6, .1);
  T = at.breaker; song(T, 150, ['A2m', 'F2'], null, { bass: .22, arp: .03, dr: 1, end: T + 2.9 }); for (const q of [33, 45, 52, 57, 60, 64]) tone(T + 2.95, 1.5, hz(q), { w: .25, v: .05, dec: 1, r: .4, fx: .5 }); roll(T + 3.7, .9); song(T + 4.6, 184, ['A2m', 'F2', 'G2', 'E2'], [THEME[4], THEME[5], THEME[6], THEME[7]], { dr: 2, harm: 1, lead: .11, tr: 2, end: T + 8.5 });
  chime(T + 11.55, 'G4 C5 E5 G5', .11, { v: .13, d: .16, dec: 2 }); for (const m of [48, 55, 60, 64, 67, 72, 76]) tone(T + 12, 1.9, hz(m), { w: .25, v: .042, dec: 1.4, r: .6, fx: .4, pan: Math.sin(m) }); for (const m of [36, 60, 64, 67, 71, 74]) tone(T + 12.6, 2.9, hz(m), { ty: 't', v: .085, a: 1.2, r: .8, fx: .5, pan: Math.sin(m) }); chime(T + 12.7, 'C5 D5 E5 G5 A5 C6 D6 E6 G6 A6 C7', .15, { v: .045, d: .4, ty: 't' });
  T = at.dawn; song(T + .2, 92, HPROG, HOME, { bass: .1, bs: 8, arp: .018, as: 2, ad: 4, pad: .03, lead: .075, lt: 't', bell: 1, vib: .003, end: T + 13.9 }); song(T + 14.1, 155, ['C3', 'F2'], ['C5:2 C5:2 C5:2 G5:6 E5:4', 'F5:2 A5:2 C6:8'], { dr: 2, harm: 1, lead: .1, end: T + 16.4 }); for (const m of [36, 48, 55, 64, 67, 72]) tone(T + 16.45, 1.4, hz(m), { w: .25, v: .05, dec: 1.4, r: .8, fx: .5, pan: Math.sin(m) });
  T = at.end; song(T + .3, 100, ['A2m', 'F2', 'C3'], [THEME[0], THEME[1], 'G4:3 C5:3 E5:4 D5:2 C5:4'], { bass: .1, bs: 4, arp: .018, as: 2, lead: .075, lt: 't', bell: 1, end: T + 7.4 }); for (const m of [36, 48, 55, 60, 64, 67, 72]) tone(T + 7.5, 1.2, hz(m), { ty: 't', v: .05, dec: 1.2, r: .7, fx: .6, pan: Math.sin(m) });

  /* ----- effects ----- */
  const FX = {
    whoosh: t => noise(t, .4, { v: .16, r0: 2500, r1: 16000, a: .15, dec: 5 }), coin: t => { tone(t, .08, 988, { v: .16, fx: .5 }); tone(t + .08, .5, 1319, { v: .16, dec: 5, fx: .5 }); noise(t, .05, { v: .15, r0: 20000, dec: 40 }); }, boot: t => { tone(t, .5, 80, { ty: 'w', to: 900, v: .07 }); chime(t + .3, 'C5 G5 C6 E6', .09, { v: .08 }); }, riser: t => { tone(t, 2.2, 110, { ty: 'w', to: 1500, v: .05, a: .8, fx: .4 }); noise(t, 2.2, { v: .12, r0: 2000, r1: 22000, a: 1.6, dec: 0 }); },
    thud: t => { tone(t, .3, 130, { ty: 's', to: 34, v: .5, dec: 9 }); noise(t, .18, { v: .22, r0: 3500, r1: 800, dec: 16 }); }, sparkle: t => chime(t, 'E6 G6 B6 E7 G7 B7', .045, { v: .06 }), start: t => { chime(t, 'C5 E5 G5 C6 G5 C6', .06, { v: .13 }); }, zip: t => tone(t, .25, 300, { to: 2200, v: .09, w: .25, fx: .4 }), boing: t => { tone(t, .3, 160, { to: 620, v: .16, ty: 't', cv: .6, vib: .05 }); tone(t, .26, 320, { to: 1100, v: .05, w: .25 }); },
    rumble: t => { noise(t, 2.2, { v: .45, r0: 700, r1: 260, a: .3, dec: .7, lp: .25 }); tone(t, 2.2, 48, { ty: 'w', to: 30, v: .16, a: .2, r: .6 }); }, hit: t => { noise(t, .13, { v: .32, r0: 11000, r1: 2200, dec: 18 }); tone(t, .11, 340, { to: 70, v: .24, dec: 12 }); }, bighit: t => { noise(t, .3, { v: .42, r0: 8000, r1: 900, dec: 10, fx: .25 }); tone(t, .3, 240, { ty: 's', to: 36, v: .55, dec: 7 }); tone(t, .1, 700, { to: 90, v: .14 }); }, dash: t => { noise(t, .35, { v: .2, r0: 18000, r1: 3000, dec: 7 }); tone(t, .22, 900, { to: 140, v: .08, w: .25 }); },
    pick: (t, k) => { const f = hz(76 + [0, 2, 4, 7, 9, 12, 14, 16][k % 8]); tone(t, .05, f, { v: .06 }); tone(t + .05, .16, f * 1.335, { v: .06, dec: 10, fx: .3 }); }, jump: t => tone(t, .24, 230, { to: 880, v: .12, w: .25 }), land: t => { noise(t, .1, { v: .2, r0: 3000, r1: 900, dec: 22 }); tone(t, .1, 110, { ty: 's', to: 50, v: .3 }); }, spin: t => { for (let i = 0; i < 4; i++) noise(t + i * .1, .09, { v: .12, r0: 6000 + i * 1500, r1: 14000, a: .03, dec: 9 }); }, slide: t => noise(t, 1, { v: .13, r0: 7000, r1: 2600, dec: 1.6 }),
    charge: t => { tone(t, 1, 180, { to: 1400, v: .08, w: .25, vib: .06, cv: 1.4 }); tone(t, 1, 90, { ty: 'w', to: 700, v: .06 }); }, laser: t => { for (let i = 0; i < 9; i++) tone(t + i * .08, .09, 1700 - i * 60, { to: 420, v: .08, w: .25 }); noise(t, .75, { v: .13, r0: 16000, r1: 7000, dec: 1.5 }); }, boom: t => { noise(t, 1.1, { v: .6, r0: 5200, r1: 260, dec: 3.6, fx: .25, lp: .5 }); tone(t, .8, 120, { ty: 's', to: 26, v: .6, dec: 3.5 }); }, step: t => { noise(t, .05, { v: .1, r0: 5000, r1: 1500, dec: 40, fx: .6 }); tone(t, .05, 150, { ty: 't', to: 80, v: .12, fx: .5 }); }, thunder: t => { noise(t, 1.7, { v: .5, r0: 9000, r1: 300, dec: 2.2, fx: .5, lp: .4 }); }, eye: t => { tone(t, .5, 1800, { to: 2400, v: .06, w: .125, dec: 5, fx: .8 }); tone(t, .5, 2700, { v: .04, dec: 6, fx: .8 }); },
    laugh: t => { for (let i = 0; i < 6; i++) { tone(t + i * .18, .14, 130 - i * 5, { ty: 'w', to: 82, v: .2, fx: .4 }); tone(t + i * .18, .14, 66, { v: .1, to: 45 }); } }, vs: t => { FX.bighit(t + .45); noise(t, .45, { v: .2, r0: 2000, r1: 20000, a: .4, dec: 0 }); }, ready: t => chime(t, 'E5 E5', .28, { v: .1, d: .14 }), fight: t => { tone(t, .5, 659, { v: .13, dec: 3, fx: .4 }); tone(t, .5, 988, { v: .1, dec: 3, fx: .4 }); FX.thud(t); }, slash: t => { noise(t, .28, { v: .3, r0: 22000, r1: 5000, dec: 9, a: .02 }); tone(t, .25, 2400, { to: 500, v: .06, w: .125 }); }, beam: t => { for (let i = 0; i < 3; i++) tone(t, 1.75, [55, 83, 110.6][i], { ty: 'w', v: .1, vib: .03, r: .1 }); noise(t, 1.75, { v: .3, r0: 7000, r1: 11000, dec: .2 }); tone(t, 1.75, 440, { to: 780, v: .05, w: .125, vib: .08 }); },
    count: (t, k) => { tone(t, .3, k > 5 ? 523 : 392, { v: .12, dec: 8, fx: .6 }); tone(t, .3, k > 5 ? 262 : 196, { ty: 't', v: .2, dec: 7 }); }, open: t => chime(t, 'G5 B5 D6 G6', .09, { v: .09, ty: 't' }), off: t => tone(t, .7, 700, { to: 55, v: .1, cv: .7 }), oneup: t => chime(t, 'E5 G5 E6 C6 D6 G6', .085, { v: .15, w: .5, d: .16 }), aura: t => { noise(t, 2.9, { v: .1, r0: 3000, r1: 9000, a: .5, dec: .2 }); tone(t, 2.9, 82, { ty: 'w', to: 330, v: .07, a: .4 }); }, cutin: t => { FX.whoosh(t); tone(t, .7, 200, { to: 1600, v: .09, w: .25, fx: .5 }); FX.thud(t); },
    mega: t => { FX.boom(t); FX.bighit(t); tone(t, 1.5, 70, { ty: 's', to: 22, v: .7, dec: 2 }); tone(t, 1.2, 3000, { ty: 's', v: .035, dec: 1.5, fx: .5 }); }, bigboom: t => { FX.boom(t); FX.boom(t + .18); FX.boom(t + .42); noise(t, 2.4, { v: .4, r0: 3000, r1: 160, dec: 1.4, fx: .4, lp: .4 }); }, ko: t => { FX.bighit(t); FX.bighit(t + .03); }, colour: t => noise(t, 2, { v: .06, r0: 24000, r1: 40000, a: 1, dec: .8, lp: 1 }), bip: t => tone(t, .1, 1318, { v: .1, fx: .7 }), firework: t => { tone(t - .12, .14, 700, { to: 2000, v: .03 }); noise(t, .6, { v: .17, r0: 12000, r1: 2000, dec: 7, fx: .3 }); }, crtoff: t => { tone(t, .5, 2400, { ty: 's', to: 60, v: .12, cv: .5 }); noise(t, .12, { v: .16, r0: 12000, dec: 25 }); },
  };
  for (const [t, f, k = 0] of SFX) FX[f](t, k);
  for (const l of LINES) [...l.s].forEach((c, i) => { if (i % 2 || /[ .,?!']/.test(c)) return; const t = l.t + .15 + i / CHARS, h = hash(i, l.t); if (l.w === 'kira') tone(t, .055, 430 + h * 170 + (l.e === 'shock' ? 90 : 0), { w: .5, v: .07, to: 470 + h * 120 }); else if (l.w === 'bit') tone(t, .045, 880 + h * 520, { w: .25, v: .06, to: 1000 + h * 420 }); else { tone(t, .075, 88 + h * 26, { ty: 'w', v: .19, to: 72, fx: .4 }); noise(t, .06, { v: .05, r0: 2500, dec: 20 }); } });

  /* ----- echo and master ----- */
  const dl = Math.floor(.19 * SR), dr = Math.floor(.27 * SR), eL = new Float32Array(n), eR = new Float32Array(n);
  for (let i = 0; i < n; i++) { eL[i] = (i >= dl ? wet[i - dl] * .55 + eR[i - dl] * .38 : 0); eR[i] = (i >= dr ? wet[i - dr] * .5 + eL[i - dr] * .38 : 0); }
  let hpL = 0, hpR = 0; for (let i = 0; i < n; i++) { const e = clamp((LEN - i / SR) / .3); const l = dry[0][i] + eL[i], r = dry[1][i] + eR[i]; hpL += (l - hpL) * .003; hpR += (r - hpR) * .003; dry[0][i] = Math.tanh((l - hpL) * 1.9) * .86 * e; dry[1][i] = Math.tanh((r - hpR) * 1.9) * .86 * e; }
  return dry;
}
