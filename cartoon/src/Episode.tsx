import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {back, C, clamp, Key, L, lerp, loud, pop, Pose, ramp, smooth, T, track} from './anim';
import {Character, Dingle, K, Raccoon, Trimmer} from './rig';
import {Bin, Cans, City, Counter, StoreBack, Street} from './sets';

const h = delayRender('fonts');
Promise.all([['Bangers', 'bangers-latin-400-normal.woff2'], ['Fredoka', 'fredoka-latin-700-normal.woff2']].map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load().then((x) => (document.fonts as any).add(x)))).then(() => continueRender(h));

const st = (id: string) => L[id].start, en = (id: string) => L[id].end;
type Cam = [number, number, number]; // centre x, centre y, view width
type Shot = {at: number; scene: 'street' | 'night' | 'city' | 'store' | 'end'; w: [Cam, Cam?]; v: [Cam, Cam?]; d?: number};
const TWO: Cam = [910, 545, 1460], TWOv: Cam = [915, 420, 940], G: Cam = [1190, 480, 800], Gv: Cam = [1180, 560, 470], D: Cam = [660, 405, 880], Dv: Cam = [655, 555, 490], B: Cam = [872, 560, 450], Bv: Cam = [870, 565, 330];
const zoom = (c: Cam, k: number, dy = 0): Cam => [c[0], c[1] + dy, c[2] * k];
const sM: Cam = [950, 475, 860], sG: Cam = [745, 500, 730], sGv: Cam = [740, 490, 450], sK: Cam = [1190, 455, 720], sKv: Cam = [1190, 470, 450], sD: Cam = [1010, 540, 540], sDv: Cam = [1010, 555, 350];
export const SHOTS: Shot[] = [
  {at: 0, scene: 'street', w: [[380, 120, 2100], TWO], v: [[620, -60, 1100], TWOv], d: 2.9},
  {at: st('L1') + 0.9, scene: 'street', w: [G, zoom(G, 0.9)], v: [Gv, zoom(Gv, 0.93)]},
  {at: st('L2') - 0.12, scene: 'street', w: [D], v: [Dv]},
  {at: st('L3') - 0.1, scene: 'street', w: [TWO, zoom(TWO, 0.92)], v: [TWOv, zoom(TWOv, 0.95)]},
  {at: C.press + 0.62, scene: 'street', w: [B, zoom(B, 0.92)], v: [Bv, zoom(Bv, 0.94)]},
  {at: st('L4') + 1.35, scene: 'street', w: [TWO], v: [TWOv]},
  {at: st('L5') - 0.12, scene: 'street', w: [G, zoom(G, 0.93)], v: [Gv, zoom(Gv, 0.95)]},
  {at: st('L6') - 0.12, scene: 'street', w: [B, zoom(B, 0.86)], v: [Bv, zoom(Bv, 0.88)]},
  {at: C.gasp, scene: 'street', w: [D, zoom(D, 0.8, -45)], v: [Dv, zoom(Dv, 0.88, -50)], d: 0.35},
  {at: st('L7') + 0.25, scene: 'street', w: [TWO, zoom(TWO, 0.95)], v: [TWOv, zoom(TWOv, 0.96)]},
  {at: st('L8') - 0.35, scene: 'street', w: [G, zoom(G, 0.76, -10)], v: [Gv, zoom(Gv, 0.86, -25)]},
  {at: C.flash + 0.3, scene: 'night', w: [[560, 545, 1430], [860, 590, 1300]], v: [[330, 420, 880], [880, 440, 820]], d: 3.4},
  {at: C.stare, scene: 'street', w: [TWO, zoom(TWO, 0.86, 10)], v: [TWOv, zoom(TWOv, 0.93)]},
  {at: C.store, scene: 'city', w: [[900, 300, 2300], [900, 520, 1450]], v: [[900, 250, 1250], [900, 500, 860]], d: 1},
  {at: C.store + 0.95, scene: 'store', w: [sM], v: [[850, 480, 520]]},
  {at: st('L10') + 0.7, scene: 'store', w: [sG, zoom(sG, 0.95)], v: [sGv, zoom(sGv, 0.96)]},
  {at: st('L11') - 0.12, scene: 'store', w: [sK, zoom(sK, 0.95)], v: [sKv, zoom(sKv, 0.95)]},
  {at: st('L12') - 0.12, scene: 'store', w: [sM, zoom(sM, 0.97)], v: [sGv, zoom(sGv, 0.94)]},
  {at: st('L13') - 0.12, scene: 'store', w: [sD, zoom(sD, 0.92)], v: [sDv, zoom(sDv, 0.92)]},
  {at: st('L13') + 1.35, scene: 'store', w: [sG, zoom(sG, 0.88)], v: [sGv, zoom(sGv, 0.9)]},
  {at: C.reveal, scene: 'store', w: [sG, [930, 582, 1430]], v: [sGv, [900, 380, 860]], d: 0.5},
  {at: st('L14') - 0.25, scene: 'store', w: [sK, zoom(sK, 0.95)], v: [sKv, zoom(sKv, 0.95)]},
  {at: C.iris, scene: 'store', w: [[930, 582, 1430]], v: [[900, 380, 860]]},
  {at: C.end, scene: 'end', w: [[0, 0, 1920]], v: [[0, 0, 1080]]},
];
const base: Pose = {x: 0, y: 900, turn: 0, tilt: 0, lean: 0, lookX: 0, lookY: 0, lid: 0, brow: 0, ang: 0, smile: 0.5, eye: 1, neck: 0, squash: 0, walk: 0, lx: -118, ly: -150, rx: 118, ry: -150, gl: 'fist', gr: 'fist'};
const gus0 = {...base, lx: -138, ly: -155, rx: 138, ry: -155}, dol0 = {...base, lx: -74, ly: -215, rx: 74, ry: -215, smile: 0.2}, milo0 = {...base, lx: -84, ly: -262, rx: 84, ry: -262, lid: 0.42, smile: -0.1};

const gusStreet: Key[] = [
  [0.1, {turn: -0.5, lookX: -0.4, brow: 0.6, smile: 1, rx: 100, ry: -160, lx: -100, ly: -160}],
  [st('L1') - 0.15, {lx: -205, ly: -400, rx: 205, ry: -400, gl: 'open', gr: 'open', brow: 1, squash: 0.05, tilt: -6}],
  [st('L1') + 1.15, {lx: -200, ly: -285, gl: 'point', rx: 130, ry: -170, gr: 'fist', turn: -0.8, lookX: -0.8, tilt: 4, squash: 0}],
  [st('L1') + 2.2, {rx: 165, ry: -390, gr: 'open', tilt: -5, brow: 1.2}],
  [st('L2') + 0.2, {rx: 130, ry: -160, lx: -130, ly: -160, gr: 'fist', gl: 'fist', smile: 0.6, brow: 0.3, tilt: 0}],
  [st('L3') - 0.1, {lx: -95, ly: -395, rx: 95, ry: -395, gl: 'open', gr: 'open', eye: 1.12, brow: 1.1, smile: 0.9}],
  [st('L3') + 1.85, {lx: -190, ly: -300, gl: 'point', rx: 130, ry: -170, gr: 'fist', lean: -6, lid: 0.25, smile: 1, eye: 1}],
  [C.press + 0.2, {lookY: 0.3, lean: -8, lid: 0, eye: 1.1}],
  [st('L4') + 1.2, {lean: 0, lookY: 0, smile: -0.5, brow: 0.9, eye: 1.25, lookX: -0.6, lx: -130, ly: -160, gl: 'fist', neck: 12}, 0.2],
  [st('L5') - 0.1, {smile: 1, brow: 0.5, eye: 1, neck: 0, lx: -50, ly: -230, gl: 'open', rx: 190, ry: -330, gr: 'open', tilt: -10, lid: 0.3, turn: 0}],
  [st('L5') + 0.7, {lx: -170, ly: -290, tilt: 6, gl: 'point', lid: 0, lookX: -0.8, turn: -0.6}],
  [C.gasp, {smile: -0.7, brow: 1, eye: 1.3, lookX: -0.9, lx: -90, ly: -250, rx: 90, ry: -250, gl: 'open', gr: 'open', tilt: 0, neck: 8}],
  [st('L8') - 0.35, {turn: 0, lookX: 0.8, lookY: -0.5, eye: 1, brow: 0.8, smile: 0.4, neck: -10, lx: -60, ly: -330, gl: 'point', rx: 120, ry: -160, gr: 'fist'}],
  [st('L8') + 0.75, {lx: -160, ly: -300, rx: 160, ry: -300, gl: 'open', gr: 'open', lookX: -0.7, lookY: 0, tilt: 6}],
  [en('L8') + 0.12, {smile: 1.2, lookX: 0, eye: 1.2, tilt: 0}],
  [C.stare, {turn: 0, neck: -14, lx: -100, ly: -200, rx: 100, ry: -200, gl: 'fist', gr: 'fist', smile: 0.9, brow: 0.7, ang: -0.6, lookX: 0.8, eye: 1.05}, 0.01],
  [C.stare + 1.1, {lookX: -0.9}, 0.1], [C.stare + 1.5, {lookX: 0.9}, 0.1], [C.stare + 1.85, {smile: 1.4, lx: -170, ly: -360, gl: 'open', lookX: -0.7}],
];
const dolStreet: Key[] = [
  [0, {turn: 0.7, lookX: 0.6}, 0.01],
  [st('L1') + 0.8, {lid: 0.35, brow: 0.3, smile: 0}],
  [st('L2') - 0.1, {rx: 62, ry: -238, lx: -62, ly: -238, lid: 0.45, tilt: -5, smile: -0.4, brow: 0.2}],
  [st('L2') + 0.65, {rx: 140, ry: -330, gr: 'open', tilt: 6}],
  [st('L3') + 0.2, {rx: 74, ry: -215, gr: 'fist', tilt: 0, lid: 0.3}],
  [st('L3') + 2.2, {lid: 0.55, lookY: -0.8, smile: -0.5}],
  [C.press + 0.1, {lookY: 0.3, lid: 0.2, rx: 60, ry: -330, gr: 'point', lean: -4}],
  [C.press + 0.6, {rx: 152, ry: -340, lean: 5, x: 30}, 0.25],
  [C.press + 1.1, {rx: 90, ry: -290, lean: 0, x: 0, lid: 0, brow: 0.7, eye: 1.1}],
  [st('L4') + 0.3, {smile: 0.7, brow: 1, gr: 'open'}],
  [st('L4') + 1.5, {smile: -0.4, ang: 0.5, lid: 0.25, brow: 0.2, gr: 'fist', rx: 62, ry: -238, lx: -62, ly: -238, tilt: 4}],
  [C.gasp, {eye: 1.45, brow: 1.4, ang: 0, lid: 0, smile: -0.8, rx: 138, ry: -455, lx: -138, ly: -455, gl: 'open', gr: 'open', neck: 22, squash: 0.06, tilt: 0}, 0.22],
  [st('L7') - 0.05, {eye: 1.1, ang: 1, brow: -0.1, rx: 188, ry: -395, gr: 'point', lx: -62, ly: -238, gl: 'fist', lean: 8, neck: 6, squash: 0}, 0.2],
  [st('L7') + 1.0, {rx: 160, ry: -460, lean: 4}, 0.15], [st('L7') + 1.3, {rx: 195, ry: -390, lean: 10}, 0.15],
  [C.stare, {lean: 0, neck: 0, rx: 58, ry: -262, lx: -58, ly: -262, gr: 'fist', smile: -0.9, ang: 0.8, lid: 0.5, eye: 1, lookX: 0.8}, 0.01],
  [C.stare + 1.5, {brow: 1, tilt: 7}],
];
const gusStore: Key[] = [
  [C.store + 0.95, {turn: 0.7, lookX: 0.6, ang: 0.8, smile: -0.7, rx: 200, ry: -480, lx: -135, ly: -160, squash: 0.05}, 0.01],
  [C.store + 1.13, {rx: 185, ry: -318, squash: -0.05, lean: 5}, 0.14],
  [C.store + 1.45, {squash: 0, lean: 0}],
  [st('L10') + 0.1, {rx: 205, ry: -285, gr: 'point', tilt: 4}], [st('L10') + 0.9, {tilt: -4, brow: 0.2, lid: 0.2}],
  [st('L11') + 0.2, {rx: 120, ry: -170, gr: 'fist'}],
  [st('L12') - 0.1, {lx: -165, ly: -410, gl: 'open', ang: 0.2, brow: 0.8, lid: 0, lookY: -0.3, tilt: 5}], [st('L12') + 0.6, {lx: -150, ly: -330, gl: 'open', rx: 160, ry: -340, gr: 'open', ang: 0.6}],
  [st('L13') + 0.7, {eye: 1.35, brow: 1.2, ang: -0.3, smile: -0.8, lookX: 0.7, lookY: 0.4, lx: -130, ly: -190, rx: 130, ry: -190, neck: 10}],
  [st('L13') + 1.9, {lookX: 0, lookY: 0, turn: 0, eye: 1.45}, 0.15], [C.reveal - 0.3, {lookY: 0.9}, 0.12],
  [C.reveal + 0.5, {eye: 1.25, smile: 1.3, ang: -0.7, lookY: 0.2, lookX: 0.8, turn: 0.4, neck: -12, lx: -70, ly: -205, rx: 70, ry: -205, gl: 'open', gr: 'open', squash: -0.03}],
  [C.reveal + 1.5, {lookX: -0.8, turn: -0.5}], [C.iris, {turn: 0, lookX: 0, lookY: 0, smile: 1.6, rx: 170, ry: -400, squash: 0}],
];
const miloStore: Key[] = [
  [C.store + 0.9, {turn: -0.4, lookX: -0.5}, 0.01], [C.store + 1.25, {neck: 16, eye: 1.2, lid: 0, squash: 0.03}, 0.1], [C.store + 1.6, {neck: 0, eye: 1, lid: 0.42, squash: 0}],
  [st('L11') - 0.1, {tilt: -6, rx: 120, ry: -330, gr: 'open', brow: 0.6}], [st('L11') + 0.8, {tilt: 4, rx: 84, ry: -300, gr: 'fist'}],
  [C.reveal + 0.55, {lookY: 0.9, lid: 0.1, brow: 1, eye: 1.2, neck: 14, tilt: 0}], [C.reveal + 1.6, {lid: 0.45, eye: 1, brow: 0, neck: 0}],
  [st('L14') - 0.1, {lookY: 0, rx: 130, ry: -345, gr: 'open', tilt: -8, brow: 0.9, smile: 0.4}], [st('L14') + 0.6, {tilt: 3}],
];
const Sweat: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <>{[0, 0.5, 0.25].map((o, i) => {const u = (t * 1.1 + o) % 1; return <path key={i} transform={`translate(${x + [-88, 86, -66][i]} ${y + u * 120}) scale(${Math.sin(u * Math.PI)})`} d="M0 -22Q17 4 0 11Q-17 4 0 -22Z" fill="#9fe4ff" stroke={K} strokeWidth={4} />;})}</>;
const Burst: React.FC<{x: number; y: number; k: number; r: number; n?: number}> = ({x, y, k, r, n = 12}) => k <= 0 || k >= 1 ? null : <g transform={`translate(${x} ${y})`}>{[...Array(n)].map((_, i) => <path key={i} transform={`rotate(${(i * 360) / n})`} d={`M${r * (0.7 + k * 0.5)} 0H${r * (1 + k * 0.7)}`} stroke={K} strokeWidth={9 * (1 - k)} strokeLinecap="round" />)}</g>;

const StreetScene: React.FC<{t: number; cx: number}> = ({t, cx}) => {
  const u = clamp((t - 0.1) / 3.5), dol = track(t, dol0, dolStreet), g = track(t, gus0, gusStreet), press = t > C.press + 0.82 && t < C.press + 1.06 ? 1 : 0;
  dol.x += lerp(-720, 630, u); dol.walk = u > 0 && u < 1 ? t * 9.8 + 0.01 : 0; g.x += 1190;
  const lk = t > st('L4') + 1.2 && t < st('L6') ? 0.8 : t > st('L6') + 0.2 ? 0.8 : -0.8;
  return <g><Street t={t} cx={cx} />
    <g transform="translate(870 640)"><Dingle t={t} on={t < C.press + 0.95 ? 0 : 1} press={press} lookX={lk} lookY={-0.4} mood={t > st('L6') ? 0.5 : 0} /></g>
    <Character who="gus" p={g} t={t} />{t > C.stare + 0.4 && <Sweat x={1190} y={500} t={t} />}
    <Burst x={870} y={600} k={(t - C.press - 0.86) / 0.4} r={62} /><Character who="dolores" p={dol} t={t} />
    <Burst x={640} y={330} k={(t - C.gasp - 0.08) / 0.45} r={210} n={16} />
  </g>;
};
const NightScene: React.FC<{t: number; cx: number}> = ({t, cx}) => {
  const hit = C.sneak + 0.95, x = lerp(180, 850, clamp((t - C.flash - 0.3) / (hit - C.flash - 0.3))), going = t < hit, k = back((t - hit) / 0.5) * (t > hit ? 1 : 0);
  const p = track(t, {...gus0, turn: 0.8, lookX: 0.7, lx: -90, ly: -270, rx: 150, ry: -245, lean: 9, smile: 0.9, ang: 0.4, lid: 0.15}, [[st('L9') + 1.1, {lookX: -0.8, turn: -0.2}], [st('L9') + 1.7, {turn: 0.8, lookX: 0.7}], [hit, {turn: 0, eye: 1.5, brow: 1.4, ang: -0.4, lid: 0, lookX: 0, smile: -0.8, lean: 0, neck: 14, lx: -150, ly: -420, gl: 'open', rx: 160, ry: -300, squash: 0.08}, 0.15], [hit + 0.75, {squash: 0, eye: 1.2, smile: 1.4, lx: -80, ly: -350, lookX: 0.8}]]);
  p.x += x; p.walk = going ? (t - C.flash) * 7.5 : 0;
  return <g><Street t={t} cx={cx} night lampOn={t > hit + 0.3} /><g transform="translate(870 640)"><Dingle t={t} lookX={-0.6 + (x / 850) * 0.6} mood={0.6} /></g><Cans k={k} />
    <Character who="gus" outfit="raccoon" p={p} t={t} held={<g transform={`translate(${p.rx} ${p.ry}) rotate(${going ? -18 : -62})`}><Trimmer t={0} /></g>} />
    <Burst x={1030} y={820} k={(t - hit) / 0.45} r={130} n={14} />{t > hit + 0.3 && <path d="M1088 344H1292L1560 1300H680Z" fill="#ffe98a" opacity={0.2} />}</g>;
};
const StoreScene: React.FC<{t: number; vert: boolean}> = ({t, vert}) => {
  const g = track(t, gus0, gusStore), m = track(t, milo0, miloStore), sl = back((t - C.store - 1.1) / 0.16); g.x += 720; m.x += 1190;
  const placed = t > C.store + 1.27, dx = placed ? 1010 : lerp(935, 1010, clamp(sl)), dy = placed ? 620 : lerp(430, 620, clamp(sl, 0, 1.0)), hop = Math.max(0, Math.sin(clamp((t - C.store - 1.27) / 0.3) * Math.PI)) * 34;
  return <g><StoreBack t={t} /><Character who="milo" p={m} t={t} /><Counter /><Character who="gus" outfit="half" tail={pop(t, C.reveal + 0.45, 0.5)} p={g} t={t} />{t > C.reveal + 0.8 && <Sweat x={720} y={500} t={t} />}
    <g transform={`translate(${dx} ${dy})`}><Dingle t={t} hop={hop} lookX={t > st('L13') && t < C.reveal ? 0.7 : t > C.reveal ? -0.8 : -0.5} mood={t > st('L12') && t < C.reveal ? 0.9 : 0} /></g>
    <Burst x={1010} y={600} k={(t - C.store - 1.26) / 0.4} r={95} n={14} /><Burst x={590} y={690} k={(t - C.reveal - 0.45) / 0.4} r={130} />
    {vert && t < C.reveal + 0.4 && <g transform={`translate(${-900 * ramp(t, C.reveal, C.reveal + 0.35)} 0)`}><Bin /></g>}</g>;
};
const Title: React.FC<{text: string; y: number; W: number; t0: number; t: number; size: number; out?: number}> = ({text, y, W, t0, t, size, out = 1e9}) => {
  const o = ramp(t, out, out + 0.3); return <g transform={`translate(${W / 2} ${y - o * 900})`} fontFamily="Bangers" fontSize={size} textAnchor="middle">{[...text].map((c, i) => {const k = pop(t, t0 + i * 0.045, 0.4), x = (i - (text.length - 1) / 2) * size * 0.54; return <text key={i} transform={`translate(${x} ${Math.sin(t * 5 + i * 0.7) * size * 0.04}) scale(${k}) rotate(${Math.sin(i * 2.3) * 7})`} fill={['#ffe25e', '#ff6f91', '#7dffe1'][i % 3]} stroke={K} strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">{c}</text>;})}</g>;
};
const EndCard: React.FC<{t: number; W: number; H: number}> = ({t, W, H}) => {
  const u = t - C.end, gY = H * 0.8, v = H > W, rx = lerp(-520, W + 260, clamp(u / 2.9));
  return <g><rect width={W} height={H} fill="#8a4fd0" /><g transform={`translate(${W / 2} ${H * 0.45}) rotate(${u * 10})`}>{[...Array(14)].map((_, i) => <path key={i} d="M0 0L-250 -2200H250Z" transform={`rotate(${(i * 360) / 14})`} fill="#a16be0" />)}</g><rect y={gY} width={W} height={H} fill="#62c14a" stroke={K} strokeWidth={8} />
    <Title text="THE END" y={H * 0.32} W={W} t0={C.end + 0.08} t={t} size={v ? 235 : 270} /><g transform={`translate(${W / 2} ${gY + 8}) scale(${1.7 * pop(t, C.end + 0.3)})`}><Dingle t={t} lookX={clamp((rx - W / 2) / 400, -1, 1)} lookY={0.8} /></g>
    <g transform={`translate(${rx} ${gY + (v ? 190 : 130)})`}><g transform="translate(20 -190) scale(1.5)"><Trimmer /></g>{[-90, 110, 310].map((x, i) => <g key={x} transform={`translate(${x} 0) scale(1.15)`}><path d="M22 -70L30 -150" stroke={K} strokeWidth={26} strokeLinecap="round" /><path d="M22 -70L30 -150" stroke="#8a8f9e" strokeWidth={14} strokeLinecap="round" /><Raccoon t={t} ph={i * 1.4} /></g>)}</g></g>;
};
const Captions: React.FC<{t: number; H: number; W: number}> = ({t, H, W}) => {
  const l = Object.values(L).find((q) => t >= q.start - 0.03 && t < q.end + 0.2); if (!l) return null;
  const ch: string[] = []; for (const s of l.text.match(/[^.!?,]+[.!?,]+(?:M\.)?/g) ?? [l.text]) {const w = s.trim().split(/\s+/); if (ch.length && (ch[ch.length - 1] + ' ' + w.join(' ')).length < 22) ch[ch.length - 1] += ' ' + w.join(' '); else if (w.join(' ').length > 26) {const m = Math.ceil(w.length / 2); ch.push(w.slice(0, m).join(' '), w.slice(m).join(' '));} else ch.push(w.join(' '));}
  const tot = ch.join('').length; let a = l.start, i = 0; for (; i < ch.length - 1; i++) {const d = ((l.end - l.start) * ch[i].length) / tot; if (t < a + d) break; a += d;}
  const col = {gus: '#ffe25e', dolores: '#cdf062', dingle: '#7dffe1', milo: '#ffb066'}[l.who], s = Math.min(82, (W * 0.9) / (ch[i].length * 0.56));
  return <text x={W / 2} y={H * 0.8} textAnchor="middle" transform={`translate(${W / 2} ${H * 0.8}) scale(${0.85 + 0.15 * back((t - a) / 0.16)}) translate(${-W / 2} ${-H * 0.8})`} fontFamily="Fredoka" fontWeight={700} fontSize={s} fill={col} stroke={K} strokeWidth={s * 0.24} strokeLinejoin="round" paintOrder="stroke">{ch[i]}</text>;
};
export const Episode: React.FC<{captions: boolean}> = ({captions}) => {
  const f = useCurrentFrame(), {width: W, height: H, fps} = useVideoConfig(), t = f / fps, vert = H > W;
  let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].at - 1e-3) i++;
  const s = SHOTS[i], end = SHOTS[i + 1]?.at ?? T.duration, [a, b] = vert ? s.v : s.w, k = smooth((t - s.at) / (s.d ?? end - s.at));
  let cam = (b ? a.map((q, j) => lerp(q, b[j], k)) : [...a]) as Cam;
  const shake = [[C.store + 1.26, 16], [C.sneak + 0.95, 20], [C.gasp + 0.05, 8]].reduce((m, [at, p]) => (t >= at && t < at + 0.4 ? p * (1 - (t - at) / 0.4) : m), 0);
  cam = [cam[0] + Math.sin(f * 2.6) * shake, cam[1] + Math.cos(f * 3.4) * shake, cam[2]];
  const vh = (cam[2] * H) / W, sx = (x: number) => ((x - cam[0]) / cam[2] + 0.5) * W, sy = (y: number) => ((y - cam[1]) / vh + 0.5) * H, u = Math.min(W, H) / 1080;
  const wipe = [[C.flash, 0.6], [C.stare - 0.15, 0.3], [C.store - 0.2, 0.4]].map(([at, d]) => (t - at) / d).find((q) => q > 0 && q < 1);
  const iris = t >= C.iris + 0.45 && t < C.end ? (1 - ramp(t, C.iris + 0.45, C.iris + 0.85)) * Math.hypot(W, H) * 0.6 + 215 * u * (1 - ramp(t, C.iris + 1.25, C.iris + 1.5)) : -1;
  return <AbsoluteFill style={{background: K}}>
    <Audio src={staticFile('audio/mix.wav')} />
    {s.scene !== 'end' && <svg width={W} height={H} viewBox={`${cam[0] - cam[2] / 2} ${cam[1] - vh / 2} ${cam[2]} ${vh}`} style={{position: 'absolute'}}>
      {s.scene === 'street' && <StreetScene t={t} cx={cam[0]} />}{s.scene === 'night' && <NightScene t={t} cx={cam[0]} />}{s.scene === 'city' && <City t={t - C.store} />}{s.scene === 'store' && <StoreScene t={t} vert={vert} />}
    </svg>}
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {s.scene === 'end' && <EndCard t={t} W={W} H={H} />}
      {t < 2.7 && (vert ? <><Title text="DING DONG" y={H * 0.2} W={W} t0={0.55} t={t} size={190} out={2.15} /><Title text="DINGLE" y={H * 0.32} W={W} t0={0.95} t={t} size={250} out={2.15} /></> : <Title text="DING DONG DINGLE" y={H * 0.3} W={W} t0={0.55} t={t} size={205} out={2.15} />)}
      {s.scene === 'night' && <g><path d={`M0 0H${W}V${H}H0ZM${W / 2} ${-H * 0.12}C${W * 1.12} ${-H * 0.1} ${W * 1.12} ${H * 1.1} ${W / 2} ${H * 1.12}C${-W * 0.12} ${H * 1.1} ${-W * 0.12} ${-H * 0.1} ${W / 2} ${-H * 0.12}Z`} fillRule="evenodd" fill="#0a0d20" opacity={0.75} />{[...Array(Math.ceil(H / 12))].map((_, q) => <rect key={q} y={q * 12} width={W} height={3} fill="#000" opacity={0.09} />)}
        <g fontFamily="Fredoka" fontWeight={700} fontSize={46} fill="#fff" stroke={K} strokeWidth={10} paintOrder="stroke"><circle cx={90} cy={H * 0.09 - 15} r={17} fill={f % 30 < 18 ? '#ff3b4e' : '#5a1f2a'} strokeWidth={5} /><text x={122} y={H * 0.09}>DINGLE CAM</text><text x={W - 70} y={H * 0.09} textAnchor="end">TUE 2:00 AM</text></g></g>}
      {iris >= 0 && <path d={`M0 0H${W}V${H}H0ZM${sx(720) + iris} ${sy(500)}A${iris} ${iris} 0 1 0 ${sx(720) - iris} ${sy(500)}A${iris} ${iris} 0 1 0 ${sx(720) + iris} ${sy(500)}Z`} fillRule="evenodd" fill={K} />}
      {wipe !== undefined && <g transform={`translate(${lerp(-W * 1.5, W * 1.15, wipe)} 0)`}>{['#ff6f91', '#ffe25e', '#2fb7a8'].map((c, q) => <path key={c} d={`M${q * W * 0.12 + W * 0.25} -10H${W * (1.25 - q * 0.12)}L${W * (1.05 - q * 0.12)} ${H + 10}H${q * W * 0.12}Z`} fill={c} stroke={K} strokeWidth={8} />)}</g>}
      {captions && <Captions t={t} H={H} W={W} />}
    </svg>
  </AbsoluteFill>;
};
