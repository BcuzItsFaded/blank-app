import React from 'react';
import {blink, clamp, Hand, loud, Mouth, mouthAt, Pose} from './anim';
export const K = '#1b1420';
const S = {stroke: K, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
type P = [number, number];

const HandShape: React.FC<{p: P; ang: number; kind: Hand; fill: string; flip: number}> = ({p, ang, kind, fill, flip}) => {
  const f = (a: number, l: number, w = 13) => {const r = (a * Math.PI) / 180, x = Math.cos(r) * l, y = Math.sin(r) * l; return {d: `M${x * 0.35} ${y * 0.35}L${x} ${y}`, w};};
  const fs = kind === 'open' ? [f(-34, 36), f(-10, 41), f(15, 39), f(75, 30)] : kind === 'point' ? [{d: 'M6 -9L52 -12', w: 14}, {d: 'M-2 -8L8 -37', w: 13}] : [f(65, 20)];
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang}) scale(1 ${flip}) translate(8 0)`} strokeLinecap="round">
      {fs.map((q, i) => <path key={i} d={q.d} stroke={K} strokeWidth={q.w + 11} />)}
      <circle r={20} fill={fill} {...S} strokeWidth={6} />
      {fs.map((q, i) => <path key={i} d={q.d} stroke={fill} strokeWidth={q.w} />)}
      {kind !== 'open' && <path d="M8 -9Q17 -7 15 -1M8 4Q17 5 13 11" fill="none" stroke={K} strokeWidth={4} />}
    </g>
  );
};
export const Limb: React.FC<{a: P; b: P; len: number; bend: number; w: number; fill: string; sleeve?: string; sleeveK?: number; hand?: Hand; skin?: string; side?: number}> = ({a, b, len, bend: bend0, w, fill, sleeve, sleeveK = 0.45, hand, skin, side}) => {
  let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1, m = Math.min(d, len * 1.98);
  dx /= d; dy /= d;
  // Arms: keep the elbow pointing outward/down so a raised arm never crosses the face; straighten through the flip.
  const bend = side ? clamp((-dy * side * 0.9 + dx * 0.43) * 2.5, -1, 1) : bend0;
  const e: P = [a[0] + dx * m, a[1] + dy * m], h = Math.sqrt(Math.max(0, len * len - (m / 2) ** 2)) * bend;
  const c: P = [a[0] + (dx * m) / 2 - dy * h * 1.5, a[1] + (dy * m) / 2 + dx * h * 1.5];
  const path = `M${a}Q${c} ${e}`, k = sleeveK, q1: P = [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k], q2: P = [c[0] + (e[0] - c[0]) * k, c[1] + (e[1] - c[1]) * k];
  const cuff: P = [q1[0] + (q2[0] - q1[0]) * k, q1[1] + (q2[1] - q1[1]) * k], ca = Math.atan2(q2[1] - q1[1], q2[0] - q1[0]), nx = -Math.sin(ca) * (w / 2 + 9), ny = Math.cos(ca) * (w / 2 + 9);
  const sp = `M${a}Q${q1} ${cuff}`, ang = (Math.atan2(e[1] - (hand === 'point' ? a : c)[1], e[0] - (hand === 'point' ? a : c)[0]) * 180) / Math.PI;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={path} stroke={K} strokeWidth={w + 13} /><path d={path} stroke={fill} strokeWidth={w} />
      {sleeve && <><path d={sp} stroke={K} strokeWidth={w + 25} strokeLinecap="butt" /><path d={sp} stroke={sleeve} strokeWidth={w + 12} strokeLinecap="butt" /><circle cx={a[0]} cy={a[1]} r={w / 2 + 6} fill={sleeve} /><path d={`M${cuff[0] - nx} ${cuff[1] - ny}L${cuff[0] + nx} ${cuff[1] + ny}`} stroke={K} strokeWidth={7} /></>}
      {hand && <HandShape p={e} ang={ang} kind={hand} fill={skin ?? fill} flip={hand === 'point' ? (e[0] >= a[0] ? 1 : -1) : bend < 0 ? -1 : 1} />}
    </g>
  );
};
const MouthShape: React.FC<{m: Mouth; smile: number; id: string; s?: number}> = ({m, smile, id, s = 1}) => {
  const w = m.w / 2, cy = smile * 13;
  if (m.h < 4) return <path transform={`scale(${s})`} d={`M${-w} ${-cy * 0.6}Q0 ${cy * 1.5} ${w} ${-cy * 0.6}`} fill="none" {...S} strokeWidth={6} />;
  const h = m.h, r = m.round, up = -h * 0.5 * r - 2, d = `M${-w} ${-cy * 0.4 * (1 - r)}Q${-w * r} ${up - h * 0.3 * r} 0 ${up}Q${w * r} ${up - h * 0.3 * r} ${w} ${-cy * 0.4 * (1 - r)}C${w} ${h * 0.95} ${-w} ${h * 0.95} ${-w} ${-cy * 0.4 * (1 - r)}Z`;
  return (
    <g transform={`scale(${s})`}>
      <clipPath id={id}><path d={d} /></clipPath><path d={d} fill="#5c1326" />
      <g clipPath={`url(#${id})`}><ellipse cx={0} cy={h * 0.85} rx={w * 0.7} ry={h * 0.35 * m.tongue} fill="#ef6a7c" /><rect x={-w} y={-20} width={w * 2} height={20 + clamp(h * 0.24, 4, 8)} fill="#fff" opacity={m.teeth > 0.35 ? 1 : 0} /></g>
      <path d={d} fill="none" {...S} strokeWidth={6} />
    </g>
  );
};
const Eye: React.FC<{x: number; y: number; rx: number; ry: number; p: Pose; lid: number; skin: string; id: string; side: number; brow: string; bw: number}> = ({x, y, rx, ry, p, lid, skin, id, side, brow, bw}) => {
  const e = p.eye, X = rx * (0.6 + e * 0.4), Y = ry * e, lidY = -Y + 2 * Y * clamp(lid), a = p.ang * 20 * -side, by = -Y - 15 - p.brow * 18;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><ellipse rx={X} ry={Y} /></clipPath><ellipse rx={X} ry={Y} fill="#fff" />
      <g clipPath={`url(#${id})`}><circle cx={p.lookX * X * 0.55} cy={p.lookY * Y * 0.5} r={8.5 / Math.sqrt(e)} fill={K} /><circle cx={p.lookX * X * 0.55 + 3} cy={p.lookY * Y * 0.5 - 3} r={2.6} fill="#fff" />
        {lid > 0.03 && <><rect x={-X} y={-Y - 2} width={X * 2} height={lidY + Y + 2} fill={skin} /><path d={`M${-X} ${lidY}H${X}`} stroke={K} strokeWidth={6} /></>}</g>
      <ellipse rx={X} ry={Y} fill="none" {...S} strokeWidth={6} />
      <path d={`M${-X * 0.95} 0Q0 -7 ${X * 0.95} 0`} transform={`translate(0 ${by}) rotate(${a})`} fill="none" stroke={brow} strokeWidth={bw} strokeLinecap="round" />
    </g>
  );
};
/** Base shape with a cel-shadow crescent clipped inside it. */
export const Cel: React.FC<{d: string; fill: string; shade: string; id: string; dx?: number; dy?: number; children?: React.ReactNode}> = ({d, fill, shade, id, dx = -20, dy = -8, children}) => (
  <g><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}><path d={d} fill={shade} /><path d={d} fill={fill} transform={`translate(${dx} ${dy})`} />{children}</g><path d={d} fill="none" {...S} /></g>
);
type Def = {hip: number; hipX: number; leg: number; legW: number; legFill: string; sh: P; arm: number; armW: number; neck: number; skin: string; sleeve: string; armFill?: string; sleeveK?: number; stride: number};
export const DEFS: Record<string, Def> = {
  gus: {hip: -128, hipX: 42, leg: 66, legW: 34, legFill: '#f3b083', sh: [84, -292], arm: 92, armW: 30, neck: -312, skin: '#f3b083', sleeve: '#16a6a0', stride: 48},
  dolores: {hip: -225, hipX: 24, leg: 115, legW: 27, legFill: '#a9d13c', sh: [44, -400], arm: 108, armW: 21, neck: -424, skin: '#a4623f', sleeve: '#a9d13c', sleeveK: 0.72, stride: 62},
  milo: {hip: -230, hipX: 26, leg: 118, legW: 28, legFill: '#4b5a8c', sh: [56, -388], arm: 100, armW: 24, neck: -404, skin: '#ecc9a0', sleeve: '#8d93a8', sleeveK: 0.85, stride: 50},
};
export const Tail: React.FC<{t: number; k: number}> = ({t, k}) => {
  const w = Math.sin(t * 13) * 26 * k, d = `M0 0C-60 25 ${-125} ${-10 + w * 0.3} ${-118 + w * 0.3} ${-75 + w}S${-150 + w} ${-150 + w} ${-105 + w} ${-168 + w}`;
  return <g transform={`scale(${k})`} fill="none" strokeLinecap="round"><path d={d} stroke={K} strokeWidth={62} /><path d={d} stroke="#8a8f9e" strokeWidth={48} /><path d={d} stroke="#3b3a48" strokeWidth={48} strokeDasharray="24 30" strokeDashoffset={-22} strokeLinecap="butt" /></g>;
};
export type Outfit = 'normal' | 'raccoon' | 'half';
export const Character: React.FC<{who: 'gus' | 'dolores' | 'milo'; p: Pose; t: number; outfit?: Outfit; tail?: number; held?: React.ReactNode; k?: string}> = ({who, p, t, outfit = 'normal', tail = 1, held, k = ''}) => {
  const D = DEFS[who], id = (s: string) => `${who}${k}${s}`, seed = {gus: 1, dolores: 2.4, milo: 4}[who], v = loud(t, who), m = mouthAt(t, who);
  const rac = outfit === 'raccoon', furLegs = outfit !== 'normal', fur = '#8a8f9e', furS = '#6c7082';
  const breath = Math.sin(t * 2.6 + seed) * 0.007, sq = p.squash + breath - v * 0.015, W = p.walk, moving = Math.abs(W % 1000) > 0;
  const foot = (ph: number): P => (moving ? [Math.sin(ph) * D.stride, -Math.max(0, Math.cos(ph)) * 26] : [0, 0]);
  const bob = moving ? -Math.abs(Math.sin(W)) * 9 : 0, fL = foot(W), fR = foot(W + Math.PI), dir = p.turn >= 0 ? 1 : -1, legC = furLegs ? fur : D.legFill;
  const shoe = (x: number, y: number, s: number) => {
    const f = moving ? dir : s;
    return <g transform={`translate(${x} ${y}) scale(${f} 1)`}>{furLegs ? <path d="M-20 0Q-24 -34 4 -34Q42 -30 46 0Z" fill="#3b3a48" {...S} /> : who === 'gus' ? <><path d="M-17 -6V-46H17V-26Q42 -24 44 -6Z" fill="#fff" {...S} /><path d="M-22 0V-9H48V0Z" fill="#8b4d2b" {...S} /><path d="M12 -28L26 -7" {...S} strokeWidth={9} stroke="#8b4d2b" /></> : who === 'dolores' ? <path d="M-20 0V-76H18V-34Q48 -32 50 0Z" fill="#e23b86" {...S} /> : <><path d="M-20 0Q-22 -36 10 -34Q50 -28 52 0Z" fill="#ef4f3a" {...S} /><path d="M-20 -4H50" stroke="#fff" strokeWidth={6} /></>}</g>;
  };
  const tx = p.turn * 20, lid = Math.max(p.lid, blink(t, seed)), talk = v * 5 * Math.sin(t * 11);
  const eyes = (y: number, gap: number, rx: number, ry: number, c: string, bw: number, skin = D.skin) => <>{[-1, 1].map((s) => <Eye key={s} x={tx + s * gap} y={y} rx={rx * (1 - 0.12 * s * -p.turn)} ry={ry} p={p} lid={lid} skin={skin} id={id('e' + s)} side={s} brow={c} bw={bw} />)}</>;
  const mouth = (y: number, s = 1) => <g transform={`translate(${tx * 1.15} ${y})`}><MouthShape m={m} smile={p.smile} id={id('m')} s={s} /></g>;
  const armF = rac ? fur : D.armFill ?? D.skin, sl = rac ? fur : D.sleeve, hs = rac ? '#3b3a48' : D.skin;
  const arm = (s: 1 | -1) => <Limb a={[s * D.sh[0], D.sh[1]]} b={s < 0 ? [p.lx, p.ly] : [p.rx, p.ry]} len={D.arm} bend={1} side={s} w={D.armW} fill={armF} sleeve={sl} sleeveK={D.sleeveK} hand={s < 0 ? p.gl : p.gr} skin={hs} />;
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <ellipse cx={0} cy={4} rx={who === 'gus' ? 118 : 82} ry={13} fill="#000" opacity={0.2} />
      <g transform={`scale(${1 - sq * 0.8} ${1 + sq})`}>
        {furLegs && <g transform={`translate(-62 ${-150 + bob})`}><Tail t={t} k={tail} /></g>}
        {[-1, 1].map((s) => {const f = s < 0 ? fL : fR; return <g key={s}><Limb a={[s * D.hipX, D.hip + bob]} b={[s * D.hipX + f[0], f[1] - 16]} len={D.leg} bend={-dir} w={D.legW} fill={legC} />{shoe(s * D.hipX + f[0], f[1], s)}</g>;})}
        <g transform={`translate(0 ${bob}) rotate(${p.lean} 0 ${D.hip})`}>
          {who === 'gus' && <>
            {!rac && <path d="M-88 -168H88L86 -84H10L0 -108L-10 -84H-86Z" fill={furLegs ? fur : '#8a4fd0'} {...S} />}
            <Cel id={id('b')} d="M-78 -318Q0 -342 78 -318Q104 -280 116 -212Q124 -146 88 -136Q0 -118 -88 -136Q-124 -146 -116 -212Q-104 -280 -78 -318Z" fill={rac ? fur : '#1cbcb3'} shade={rac ? furS : '#128a88'}>
              {rac ? <ellipse cx={p.turn * 22} cy={-205} rx={66} ry={80} fill="#d9d6cf" /> : [[-70, -270], [-20, -230], [52, -272], [84, -205], [-84, -190], [18, -165], [-38, -150]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}><ellipse rx={10} ry={14} fill="#ffd23f" /><path d="M-7 -13L0 -26L7 -13Z" fill="#ff6f59" /></g>)}
            </Cel>
            {!rac && <path d="M-34 -326L0 -286L34 -326" fill="#fff3d6" {...S} />}</>}
          {who === 'dolores' && <>
            <path d="M-13 -400V-446H13V-400Z" fill="#8a4f31" {...S} />
            <Cel id={id('b')} d="M-46 -412Q0 -424 46 -412Q54 -350 40 -310Q56 -260 50 -208Q0 -196 -50 -208Q-56 -260 -40 -310Q-54 -350 -46 -412Z" fill="#b8e045" shade="#8ab32e" dx={-14}><rect x={-60} y={-318} width={120} height={17} fill={K} /><rect x={-12} y={-322} width={24} height={25} fill="#ffd23f" /></Cel>
            <path d="M-26 -414L0 -372L26 -414" fill={D.skin} {...S} /><rect x={14} y={-370} width={24} height={26} rx={3} fill="#cdf062" {...S} strokeWidth={5} /></>}
          {who === 'milo' && <>
            <path d="M-13 -385V-424H13V-385Z" fill="#cfa47a" {...S} />
            <Cel id={id('b')} d="M-58 -404Q0 -420 58 -404Q66 -300 56 -212Q0 -200 -56 -212Q-66 -300 -58 -404Z" fill="#a4aabd" shade="#7f869c"><path d="M-70 -420H-22L-28 -200H-70ZM70 -420H22L28 -200H70Z" fill="#ff8a2b" /></Cel>
            <path d="M-22 -408L-28 -208M22 -408L28 -208" {...S} strokeWidth={5} /><path d="M-32 -412Q0 -376 32 -412" fill="none" {...S} /><rect x={30} y={-352} width={25} height={17} rx={3} fill="#fff" {...S} strokeWidth={4} /></>}
          {arm(-1)}
          <g transform={`translate(0 ${D.neck - p.neck}) rotate(${p.tilt + talk}) translate(0 ${-v * 5})`}>
            {who === 'gus' && <>
              {rac && <>{[-1, 1].map((s) => <g key={s}><path d={`M${s * 40} -176Q${s * 58} -238 ${s * 92} -214Q${s * 106} -178 ${s * 84} -140Z`} fill={furS} {...S} /><path d={`M${s * 62} -182Q${s * 70} -212 ${s * 86} -200Q${s * 90} -180 ${s * 80} -164Z`} fill="#f0a5a8" /></g>)}<path d="M-124 -40Q-126 -205 0 -208Q126 -205 124 -40Q100 24 0 26Q-100 24 -124 -40Z" fill={fur} {...S} /></>}
              {!rac && [-1, 1].map((s) => <g key={s}><ellipse cx={s * 90 - tx * 0.6} cy={-78} rx={19} ry={25} fill={D.skin} {...S} /><path d={`M${s * 94 - tx * 0.6} -86q${s * 8} 8 0 16`} fill="none" stroke={K} strokeWidth={4} /></g>)}
              <Cel id={id('h')} d="M-52 -168Q-46 -192 0 -192Q46 -192 54 -168Q66 -110 92 -62Q108 -6 62 10Q0 24 -62 10Q-108 -6 -92 -62Q-66 -110 -52 -168Z" fill={D.skin} shade="#d98a5f">{rac && <path d={`M${tx - 80} -112Q${tx} -156 ${tx + 80} -112Q${tx + 86} -72 ${tx} -86Q${tx - 86} -72 ${tx - 80} -112Z`} fill="#3b3a48" />}</Cel>
              {!rac && <path d={`M${-20 + tx * 0.4} -186Q-52 -232 -8 -226Q4 -262 34 -238Q66 -238 40 -212Q52 -196 28 -184Q4 -198 ${-20 + tx * 0.4} -186Z`} fill="#f2742b" {...S} />}
              {eyes(-114, 25, 23, 29, '#c9501a', 12, rac ? '#54536a' : D.skin)}
              {mouth(-14, 1.15)}
              <path d={`M${tx * 1.3} -58C${tx * 1.3 + 34} -66 ${tx + 74} -46 ${tx + 80} -16C${tx + 56} -30 ${tx + 24} -22 ${tx * 1.2} -34C${tx - 24} -22 ${tx - 56} -30 ${tx - 80} -16C${tx - 74} -46 ${tx * 1.3 - 34} -66 ${tx * 1.3} -58Z`} transform={`translate(0 ${-m.h * 0.12})`} fill="#f2742b" {...S} />
              <ellipse cx={tx * 1.9} cy={-72} rx={27} ry={20} fill="#f58f74" {...S} /><ellipse cx={tx * 1.9 - 8} cy={-79} rx={7} ry={4} fill="#ffd0bd" /></>}
            {who === 'dolores' && <>
              <path d="M-66 -120C-128 -140 -112 -214 -66 -212C-62 -268 18 -282 34 -236C92 -258 132 -196 92 -164C118 -134 92 -92 62 -98Z" fill="#43235c" {...S} /><path d="M-52 -200Q-30 -236 4 -226M54 -214Q88 -212 84 -184" fill="none" stroke="#7a4b9c" strokeWidth={9} strokeLinecap="round" />
              <path d="M58 -196L112 -250" {...S} strokeWidth={15} /><path d="M58 -196L112 -250" stroke="#ffb52e" strokeWidth={6} />
              {[-1, 1].map((s) => <circle key={s} cx={s * 64 - tx * 0.5} cy={-28 + Math.sin(t * 6 + s) * 2} r={14} fill="none" stroke={K} strokeWidth={11} />)}{[-1, 1].map((s) => <circle key={s} cx={s * 64 - tx * 0.5} cy={-28 + Math.sin(t * 6 + s) * 2} r={14} fill="none" stroke="#ffc933" strokeWidth={5} />)}
              <Cel id={id('h')} d="M-68 -122Q-64 -172 0 -174Q64 -172 68 -122Q70 -56 34 -4Q0 26 -34 -4Q-70 -56 -68 -122Z" fill={D.skin} shade="#7f462b" dx={-15} />
              <path d={`M-70 -118Q-66 -180 0 -180Q66 -180 70 -118Q${40 + tx} -158 ${tx} -140Q${-40 + tx} -158 -70 -118Z`} fill="#43235c" {...S} />
              {eyes(-88, 31, 22, 23, '#43235c', 8)}
              {[-1, 1].map((s) => <path key={s} d={`M${tx + s * 5} -98Q${tx + s * 30} -120 ${tx + s * 68} -124Q${tx + s * 64} -58 ${tx + s * 32} -58Q${tx + s * 6} -60 ${tx + s * 5} -98Z`} fill="none" stroke="#e8283c" strokeWidth={8} strokeLinejoin="round" />)}
              <path d={`M${tx * 1.6 - 4} -74Q${tx * 1.6 + 6 * (p.turn >= 0 ? 1 : -1) * 3} -46 ${tx * 1.6 - 5} -44`} fill="none" {...S} strokeWidth={6} />{mouth(-22, 0.8)}</>}
            {who === 'milo' && <>
              {[-1, 1].map((s) => <ellipse key={s} cx={s * 57 - tx * 0.6} cy={-78} rx={13} ry={18} fill={D.skin} {...S} />)}
              <Cel id={id('h')} d="M-54 -160H54Q62 -80 50 -14Q40 14 0 16Q-40 14 -50 -14Q-62 -80 -54 -160Z" fill={D.skin} shade="#cc9f74" dx={-14} />
              {eyes(-90, 25, 20, 20, '#2f8f9d', 9)}
              <path d={`M${tx * 1.7 - 5} -76Q${tx * 1.7 + 26} -46 ${tx * 1.7 - 7} -44`} fill={D.skin} {...S} strokeWidth={6} />{mouth(-20, 0.85)}
              {[[-30, -34], [32, -40], [-36, -52]].map(([x, y], i) => <circle key={i} cx={x + tx * 0.5} cy={y} r={3.5} fill="#e0705f" />)}
              <path d="M-60 -136Q-46 -88 -20 -112Q-8 -124 6 -128Q30 -116 60 -136V-160H-60Z" fill="#35c4cf" {...S} />
              <path d="M-66 -138Q-74 -218 0 -222Q74 -218 66 -138Q0 -160 -66 -138Z" fill="#2c3a78" {...S} /><path d="M-68 -142Q0 -166 68 -142" fill="none" stroke={K} strokeWidth={26} strokeLinecap="round" /><path d="M-68 -142Q0 -166 68 -142" fill="none" stroke="#4358b0" strokeWidth={14} strokeLinecap="round" /></>}
          </g>
          {held}{arm(1)}
        </g>
      </g>
    </g>
  );
};
/** Dingle, the doorbell. Origin at its bottom centre. */
export const Dingle: React.FC<{t: number; press?: number; lookX?: number; lookY?: number; on?: number; mood?: number; hop?: number; tilt?: number}> = ({t, press = 0, lookX = 0, lookY = 0, on = 1, mood = 0, hop = 0, tilt = 0}) => {
  const v = loud(t, 'dingle'), m = mouthAt(t, 'dingle'), b = blink(t, 3.1), c = '#7dffe1', h = Math.max(4, 22 * (1 - b) * on);
  return (
    <g transform={`translate(0 ${-hop - v * 5}) rotate(${tilt + v * 3 * Math.sin(t * 9)}) scale(${1 - v * 0.03} ${1 + v * 0.05})`}>
      <path d="M0 -172V-196" {...S} /><circle cx={0} cy={-202} r={10} fill={on > 0.5 && (v > 0.05 || Math.sin(t * 7) > 0) ? '#ff4d5e' : '#8e2a3a'} {...S} strokeWidth={6} />
      <Cel id="dg" d="M-52 -172H52Q64 -172 64 -160V-12Q64 0 52 0H-52Q-64 0 -64 -12V-160Q-64 -172 -52 -172Z" fill="#fff4e2" shade="#d8c3b0" dx={-10} dy={-6} />
      <rect x={-49} y={-158} width={98} height={82} rx={18} fill={on > 0.5 ? '#163a4a' : '#0c1a22'} {...S} strokeWidth={6} />
      {on > 0.1 && <g transform={`translate(${lookX * 9} ${lookY * 6})`} fill={c}>
        {[-1, 1].map((s) => <rect key={s} x={s * 20 - 8} y={-134 - h / 2} width={16} height={h} rx={7} transform={`rotate(${mood * s * 16} ${s * 20} -134)`} />)}
        {m.h < 4 ? <path d="M-15 -101Q0 -88 15 -101" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" /> : <rect x={-m.w * 0.42} y={-99 - m.h * 0.3} width={m.w * 0.84} height={m.h * 0.65} rx={8} />}</g>}
      <circle cx={0} cy={-38} r={24} fill="#b98552" {...S} strokeWidth={6} /><circle cx={0} cy={-41 + press * 5} r={17} fill={press > 0.3 ? '#fff27a' : '#ffc933'} {...S} strokeWidth={5} />
      <path d="M-46 -58v24M-38 -58v24M38 -58v24M46 -58v24" stroke="#c4ab96" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};
export const Trimmer: React.FC<{t?: number}> = ({t = 0}) => (
  <g transform={`rotate(${Math.sin(t * 60) * 1.2})`}><path d="M20 -9H170L182 0L170 9H20Z" fill="#cfd6df" {...S} strokeWidth={5} />{[...Array(8)].map((_, i) => <path key={i} d={`M${34 + i * 17} -9l6 -13l6 13zM${34 + i * 17} 9l6 13l6 -13z`} fill="#eef2f6" {...S} strokeWidth={4} />)}<rect x={-42} y={-23} width={68} height={46} rx={12} fill="#f0402f" {...S} /><path d="M-30 -23Q-10 -52 14 -23" fill="none" {...S} strokeWidth={10} /></g>
);
/** Small background raccoon in a hard hat. */
export const Raccoon: React.FC<{t: number; ph: number}> = ({t, ph}) => {
  const w = t * 14 + ph, y = -Math.abs(Math.sin(w)) * 10;
  return <g><g transform={`translate(-34 ${-36 + y}) scale(.55)`}><Tail t={t + ph} k={1} /></g>{[-1, 1].map((s) => <path key={s} d={`M${s * 16} -30L${s * 16 + Math.sin(w + (s > 0 ? Math.PI : 0)) * 20} -4h12`} fill="none" {...S} strokeWidth={15} />)}<g transform={`translate(0 ${y})`}><ellipse cy={-58} rx={42} ry={42} fill="#8a8f9e" {...S} /><ellipse cx={8} cy={-52} rx={24} ry={28} fill="#d9d6cf" /><g transform="translate(10 -112)"><path d="M-40 -18L-36 -50L-10 -34ZM40 -18L36 -50L10 -34Z" fill="#6c7082" {...S} /><path d="M-46 0Q-44 -40 0 -40Q44 -40 46 0Q30 30 6 30Q-34 30 -46 0Z" fill="#a3a8b6" {...S} /><path d="M-34 -8Q4 -28 44 -8Q40 14 4 4Q-28 14 -34 -8Z" fill="#3b3a48" /><circle cx={-8} cy={-6} r={8} fill="#fff" /><circle cx={24} cy={-6} r={8} fill="#fff" /><circle cx={-5} cy={-6} r={4} fill={K} /><circle cx={27} cy={-6} r={4} fill={K} /><ellipse cx={12} cy={12} rx={8} ry={6} fill={K} /><path d="M-40 -24Q-34 -64 0 -64Q34 -64 40 -24Z" fill="#ffc933" {...S} /><path d="M-50 -24H54" {...S} strokeWidth={10} /></g></g></g>;
};
