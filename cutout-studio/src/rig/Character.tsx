import React from "react";
import { blinking, clamp, rnd } from "../engine/motion";
import { Cut, Ink, oval, rect } from "./Paper";

export type Mood = "happy" | "smug" | "neutral" | "shock" | "nervous" | "suspicious" | "deadpan" | "angry" | "sad" | "bliss" | "proud";
type MoodDef = { browY: number; browA: number; browSkew?: number; lid: number; lidA?: number; low: number; pupil: number; rest: "smile" | "flat" | "frown" | "grin" | "grit" | "tiny" | "smirk"; eye?: number; /** bloodshot, and enormous pupils */ high?: boolean };
/** lid: how much of the eye the top lid covers. low: the same for the bottom lid. */
const MOODS: Record<Mood, MoodDef> = {
  neutral: { browY: 0, browA: 0, lid: 0.12, low: 0, pupil: 1, rest: "flat" },
  happy: { browY: -8, browA: -6, lid: 0.05, low: 0.14, pupil: 1.1, rest: "smile" },
  smug: { browY: -2, browA: 4, browSkew: 12, lid: 0.4, low: 0.1, pupil: 1, rest: "smirk" },
  shock: { browY: -26, browA: -10, lid: 0, low: 0, pupil: 0.42, rest: "tiny", eye: 1.22 },
  nervous: { browY: -12, browA: -20, lid: 0.02, low: 0.1, pupil: 0.62, rest: "grit", eye: 1.08 },
  suspicious: { browY: 4, browA: 8, browSkew: 26, lid: 0.42, low: 0.22, pupil: 0.9, rest: "flat" },
  deadpan: { browY: 6, browA: 0, lid: 0.5, low: 0, pupil: 0.95, rest: "flat" },
  angry: { browY: 12, browA: 22, lid: 0.3, lidA: 16, low: 0.1, pupil: 0.8, rest: "frown" },
  sad: { browY: -8, browA: -24, lid: 0.22, lidA: -14, low: 0, pupil: 1.2, rest: "frown", eye: 1.05 },
  bliss: { browY: -12, browA: -8, lid: 1, low: 0, pupil: 1, rest: "smile" },
  proud: { browY: -14, browA: -4, lid: 0.18, low: 0.16, pupil: 1, rest: "grin" },
};

export type Arm = { shoulder: number; elbow: number; prop?: React.ReactNode; propAngle?: number; hidden?: boolean };
export type Pose = {
  x: number; y: number; scale?: number;
  /** -1 faces screen left, 1 faces screen right */
  turn?: number; look?: [number, number];
  mood?: Mood; mouth?: string; armL?: Arm; armR?: Arm;
  /** covers the mouth while a word is bleeped */
  censored?: boolean;
  /** steps taken so far; undefined = standing */
  walk?: number;
  lean?: number; tilt?: number; headY?: number; squash?: number; seated?: boolean;
  /** state the costume can react to, e.g. haircut or hat */
  flags?: Record<string, number | boolean | undefined>;
};
export type Spec = {
  /** extra height: legs and torso grow, the head stays the same size */ tall?: { legs: number; torso: number };
  id: string; seed: number; skin: string; lid: string; /** bottom lid, when the top one wears makeup */ lowLid?: string; ear: string;
  head: string; earY?: number; brow: { fill: string; w: number; h: number };
  iris: string; eyeGap: number; eye: [number, number]; eyeY: number; mouthY: number; mouthScale?: number; /** lipstick */ lips?: string;
  nose: { d: string; fill: string };
  body: string; bodyFill: string; shoulder: [number, number]; sleeve: string; cuff?: string; /** bare forearms; the value colours the sleeve trim */ shortSleeve?: string; pants: string; shoes: string;
  /** no hairline shadow across the forehead */ openBrow?: boolean;
  behindHead?: (p: Pose) => React.ReactNode; hair?: (p: Pose) => React.ReactNode; face?: (p: Pose) => React.ReactNode; costume?: (p: Pose) => React.ReactNode;
};

const DARK = "#3d121c", INKY = "#17111a";
/** 0 to 1 and back, eased, for slow shifts of weight. */
const drift = (time: number, seed: number, every: number) => { const k = time / every, i = Math.floor(k), u = Math.min(1, (k - i) * 4), e = u * u * (3 - 2 * u), at = (j: number) => rnd(j * 7 + seed) * 2 - 1; return at(i - 1) + (at(i) - at(i - 1)) * e; };
const Mouth: React.FC<{ k: string; rest: MoodDef["rest"]; id: string; lips?: string }> = ({ k, rest, id, lips }) => {
  const open = (d: string, teeth: number, tongue: number) => (
    <g>
      <clipPath id={`m-${id}`}><path d={d} /></clipPath>
      {lips && <path d={d} fill={lips} stroke={lips} strokeWidth={17} strokeLinejoin="round" />}
      <path d={d} fill={DARK} />
      <g clipPath={`url(#m-${id})`}>
        {tongue > 0 && <g><path d={oval(3, 32, 26, tongue + 2)} fill="#d9596a" /><path d="M4,18 Q6,26 3,34" stroke="#a83348" strokeWidth={3} fill="none" strokeLinecap="round" /></g>}
        {tongue > 0 && <path d="M-40,40 V28 Q0,37 40,28 V40z" fill="#e9e1cf" />}
        {teeth > 0 && <g><rect x={-60} y={-40} width={120} height={40 - 22 + teeth} fill="#fbf6e9" /><path d={`M-30,-40 V${teeth - 22} M-15,-40 V${teeth - 22} M0,-40 V${teeth - 22} M15,-40 V${teeth - 22} M30,-40 V${teeth - 22} M-60,${teeth - 22} H60`} stroke="#b9ae98" strokeWidth={2} /></g>}
      </g>
      {!lips && <path d={d} fill="none" stroke={INKY} strokeWidth={4} strokeLinejoin="round" />}
    </g>
  );
  const line = (d: string) => lips ? <g>{(() => { const t = rest === "smile" || rest === "smirk" ? 0 : 4; return <g transform={rest === "smirk" ? "rotate(-9)" : undefined}><Cut d={`M-42,${t - 6} Q-24,-19 -10,-19 Q-4,-19 0,-14 Q4,-19 10,-19 Q24,-19 42,${t - 6} Q24,25 0,26 Q-24,25 -42,${t - 6}z`} fill={lips} lift={2} /><path d={`M-38,${t - 6} Q-16,6 0,3 Q16,6 38,${t - 6}`} fill="none" stroke="#6b0f1c" strokeWidth={5} strokeLinecap="round" /><path d="M-10,17 h18" stroke="#f0707c" strokeWidth={5} strokeLinecap="round" /></g>; })()}</g> : <path d={d} fill="none" stroke={DARK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
  switch (k) {
    case "A": return open("M-34,-20 Q0,-28 34,-20 Q38,30 0,34 Q-38,30 -34,-20z", 10, 18);
    case "B": return open("M-26,-12 Q0,-18 26,-12 Q26,16 0,18 Q-26,16 -26,-12z", 14, 0);
    case "E": return open("M-42,-14 Q0,-20 42,-14 Q38,14 0,15 Q-38,14 -42,-14z", 21, 0);
    case "O": return open(oval(0, 2, 17, 21), 0, 0);
    case "M": return open("M-20,-5 Q0,-9 20,-5 Q18,6 0,7 Q-18,6 -20,-5z", 0, 0);
    case "F": return <g>{open("M-24,-8 Q0,-13 24,-8 Q22,9 0,10 Q-22,9 -24,-8z", 0, 0)}<rect x={-15} y={-9} width={30} height={12} rx={3} fill="#fbf6e9" /></g>;
  }
  switch (rest) {
    case "smile": return line("M-34,-8 Q0,20 34,-8");
    case "smirk": return line("M-26,4 Q8,12 32,-12");
    case "frown": return line("M-28,12 Q0,-12 28,12");
    case "tiny": return open(oval(0, 4, 9, 11), 0, 0);
    case "grin": return open("M-46,-16 Q0,-6 46,-16 Q38,24 0,26 Q-38,24 -46,-16z", 34, 0);
    case "grit": return <g><path d={rect(-40, -13, 80, 27, 11)} fill={DARK} /><path d={rect(-35, -8, 70, 17, 6)} fill="#fbf6e9" /><path d="M-22,-8v17M-8,-8v17M7,-8v17M21,-8v17M-35,0h70" stroke={DARK} strokeWidth={2.4} /></g>;
    default: return line("M-24,2 L24,2");
  }
};

/** The TV blur, done in paper: a grid of squares reshuffled on every pose. */
const Mosaic: React.FC<{ s: Spec; time: number }> = ({ s, time }) => {
  const n = Math.round(time * 12), under = s.lowLid ?? s.lid, c = [s.skin, under, s.ear, DARK, "#fbf6e9", s.skin, under, "#c9717a"], z = 21;
  return <g>{[...Array(24)].map((_, i) => <Cut key={i} d={rect((i % 6) * z - 3 * z, Math.floor(i / 6) * z - 2 * z, z + 0.5, z + 0.5)} fill={c[Math.floor(rnd(n * 31 + i * 7 + s.seed) * c.length)]} lift={i > 17 ? 4 : 0} />)}</g>;
};

const Eye: React.FC<{ s: Spec; m: MoodDef; side: number; turn: number; look: [number, number]; shut: number }> = ({ s, m, side, turn, look, shut: closing }) => {
  const k = m.eye ?? 1, far = side * turn < 0 ? 1 - Math.abs(turn) * 0.22 : 1;
  const rx = s.eye[0] * k * far, ry = s.eye[1] * k, id = `e-${s.id}-${side}`, shut = closing >= 1;
  const lid = shut ? 1 : Math.max(m.lid, closing), tilt = (m.lidA ?? 0) * side * -1;
  const px = clamp(look[0], -1, 1) * rx * 0.48, py = clamp(look[1], -1, 1) * ry * 0.45;
  return (
    <g transform={`translate(${side * s.eyeGap * Math.max(1, k * 1.01) * (1 - Math.abs(turn) * 0.12)} ${s.eyeY}) rotate(${side * 7})`}>
      <clipPath id={id}><path d={oval(0, 0, rx, ry)} /></clipPath>
      <Cut d={oval(0, 0, rx, ry)} fill={m.high ? "#ffd2c8" : "#fdfaf0"} lift={3} grain={false} />
      <g clipPath={`url(#${id})`}>
        <path fillRule="evenodd" d={`${oval(0, 0, rx + 6, ry + 6)} ${oval(3, 8, rx, ry)}`} fill="#4a3a6a" opacity={0.2} />{(m.pupil < 0.7 || m.lidA === 16 || m.high) && <path d={`M${side * rx},4 q${-side * 9},-3 ${-side * 15},2 M${side * rx * 0.86},${ry * 0.5} q${-side * 7},-1 ${-side * 11},-7 M${side * rx * 0.88},${-ry * 0.45} q${-side * 6},4 ${-side * 11},3`} stroke="#d8404a" strokeWidth={2} fill="none" opacity={0.75} />}
        
        <circle cx={px} cy={py} r={8.6 * Math.max(m.pupil, 0.6)} fill="#17111a" />
        <circle cx={px + 3} cy={py - 3} r={2.4} fill="#fff" />
        <rect x={-80} y={-ry - 60} width={160} height={60 + 2 * ry * lid} fill={s.lid} transform={`rotate(${tilt})`} />{!shut && <g transform={`rotate(${tilt})`}><rect x={-80} y={-ry + 2 * ry * lid - 3} width={160} height={5.5} fill={INKY} />{lid > 0.3 && <path d={`M${-rx},${-ry + 2 * ry * lid - 12} Q0,${-ry + 2 * ry * lid - 21} ${rx},${-ry + 2 * ry * lid - 12}`} stroke={INKY} strokeOpacity={0.3} strokeWidth={3} fill="none" />}</g>}
        {m.low > 0 && !shut && <rect x={-80} y={ry - 2 * ry * m.low} width={160} height={80} fill={s.lowLid ?? s.lid} />}
      </g>
      {lid >= 1 && <path d={`M${-rx * 0.86},${ry * 0.35} Q0,${ry * 1.05} ${rx * 0.86},${ry * 0.35}`} fill="none" stroke="#17111a" strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
};

/** Four fingers and a thumb, outlined as one shape. Splayed when the arm goes up, curled around whatever it is holding. */
const Hand: React.FC<{ skin: string; kind: "grip" | "open" | "rest" }> = ({ skin, kind }) => {
  const f = kind === "open" ? [[-14, 32, 30], [-5, 38, 10], [6, 38, -9], [15, 31, -28]] : kind === "rest" ? [[-13, 21, 6], [-4, 25, 2], [5, 25, -2], [14, 21, -7]] : [[-14, 11, 0], [-5, 13, 0], [5, 13, 0], [14, 11, 0]];
  const shapes = <>{f.map(([x, l, r], i) => <path key={i} d={rect(-6.2, -4, 12.4, l + 4, 6)} transform={`translate(${x} ${kind === "grip" ? 10 : 8}) rotate(${r})`} />)}<path d={rect(-21, -18, 42, 34, 14)} /><path d={rect(-7, -6, 14, kind === "open" ? 32 : 26, 7)} transform={`translate(-16 -6) rotate(${kind === "open" ? 74 : kind === "rest" ? 26 : -34})`} /></>;
  return <g><g transform="translate(2 4)" fill={INKY} opacity={0.24}>{shapes}</g><g fill={INKY} stroke="#1c1016" strokeWidth={5.4} strokeLinejoin="round">{shapes}</g><g fill={skin}>{shapes}</g><g fill="url(#grain)">{shapes}</g>
    <path d={kind === "grip" ? "M-9,8 v12 M0,8 v14 M10,8 v12" : "M-9,9 v7 M1,9 v8 M11,9 v7"} stroke={INKY} strokeOpacity={0.55} strokeWidth={2.6} strokeLinecap="round" />{kind !== "grip" && f.map(([x, l, r], i) => <path key={i} d={`M-3,${l - 6} q3,-3 6,0`} transform={`translate(${x} 8) rotate(${r})`} stroke="#fff" strokeOpacity={0.4} strokeWidth={2.4} fill="none" />)}<path d="M8,-16 Q20,-10 19,8" stroke={INKY} strokeOpacity={0.16} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
};
const ArmPiece: React.FC<{ s: Spec; a: Arm; side: number }> = ({ s, a, side }) => a.hidden ? null : (
  <g transform={`translate(${side * s.shoulder[0]} ${s.shoulder[1]}) scale(${side} 1) rotate(${-a.shoulder})`}>
    <g transform={`translate(0 56) rotate(${-a.elbow})`}>
      <g transform="translate(0 66)">
        {a.prop && <g transform={`rotate(${a.shoulder + a.elbow + (a.propAngle ?? 0)})`}>{a.prop}</g>}
        <Hand skin={s.skin} kind={a.prop ? "grip" : Math.abs(a.shoulder) > 72 ? "open" : "rest"} />
      </g>
      <Cut d={s.shortSleeve ? "M-18,-16 Q0,-24 18,-16 L17,56 L-17,56z" : "M-22,-16 Q0,-26 22,-16 L25,50 L-25,50z"} fill={s.shortSleeve ? s.skin : s.sleeve} lift={4} />
      {s.sleeve !== s.skin && <path d={s.shortSleeve ? "M-9,30 q9,5 18,0" : "M-20,-2 Q-6,8 12,3 M-21,10 Q-10,17 2,14 M22,22 Q12,28 6,26"} stroke={INKY} strokeOpacity={0.24} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
      <path d={s.shortSleeve ? "M4,-18 L18,-16 L17,56 L7,56z" : "M6,-20 L22,-16 L25,50 L10,50z"} fill={INKY} opacity={0.14} />{s.shortSleeve && <path d="M-6,20 l4,8 M-10,34 l4,7 M1,38 l4,7" stroke={INKY} strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" />}{s.cuff && !s.shortSleeve && <Cut d={rect(-27, 40, 54, 14, 5)} fill={s.cuff} lift={2} />}
    </g>
    <Cut d={s.shortSleeve ? "M-26,-8 Q0,-32 26,-8 L29,62 Q0,70 -29,62z" : "M-25,-8 Q0,-32 25,-8 L23,62 Q0,76 -23,62z"} fill={s.sleeve} lift={4} />
    {s.sleeve !== s.skin && <path d="M-20,8 Q-8,16 4,12 M22,30 Q12,38 2,36" stroke={INKY} strokeOpacity={0.22} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
    <path d={s.shortSleeve ? "M8,-19 L26,-8 L29,62 L12,65z" : "M8,-19 L25,-8 L23,62 L8,69z"} fill={INKY} opacity={0.15} />
    {s.shortSleeve && <path d="M-28,46 Q0,54 28,46 M-29,56 Q0,64 29,56" fill="none" stroke={s.shortSleeve} strokeWidth={4} />}
  </g>
);

/** The puppet. Origin is the floor between the feet; about 470 units tall. */
/** House style for faces: big white ovals that meet in the middle, dot pupils, a small nose and a wide round head. */
const face = (s: Spec): Spec => ({ ...s, eye: [40, 43], eyeGap: 38.5, eyeY: s.eyeY - 7, brow: { ...s.brow, w: s.brow.w * 0.94, h: s.brow.h * 0.78 } });
export const Character: React.FC<{ s: Spec; p: Pose; time: number }> = ({ s: raw, p, time }) => {
  const s = face(raw);
  const turn = p.turn ?? 0, base = MOODS[p.mood ?? "neutral"], m: MoodDef = p.flags?.high ? { ...base, high: true, pupil: Math.max(1.9, base.pupil * 2.1), lid: base.lid >= 1 ? 1 : Math.max(base.lid, p.mood === "shock" ? 0 : 0.26) } : base, mood = p.mood ?? "neutral", glance = Math.floor(time / 0.9 + s.seed), wander = time > 0 && !p.look && mood !== "shock" && rnd(glance * 5 + s.seed) > 0.68;
  const look: [number, number] = p.look ?? (wander ? [clamp(turn * 0.6 + (rnd(glance + s.seed) - 0.5) * 1.5, -1, 1), (rnd(glance * 3 + s.seed) - 0.5) * 0.7] : [turn * 0.6, 0]);
  const w = p.walk, step = w === undefined ? 0 : Math.sin(w * Math.PI);
  const hop = Math.abs(step) * -22, sway = step * 9.5;
  // hand-placed paper never lands twice in quite the same spot
  const n = Math.floor(time * 12 / 5), jx = (rnd(n + s.seed) - 0.5) * 1.8, jr = (rnd(n * 3 + s.seed) - 0.5) * 0.7;
  const voice = p.mouth && p.mouth !== "X" ? (p.mouth === "A" ? 1 : p.mouth === "E" || p.mouth === "O" ? 0.62 : 0.2) : 0, talk = voice * -12;
  const still = w === undefined, breath = Math.sin(time * 2.3 + s.seed) * 0.011, weight = still ? drift(time, s.seed, 1.9) * 1.5 : 0, beat = Math.floor(time * 12);
  // fear and fury both shake
  const quake = mood === "nervous" ? 2.2 : mood === "angry" ? 1.8 : mood === "shock" ? 2.6 : 0, qx = quake * (beat % 2 ? 1 : -1) * (rnd(beat + s.seed) * 0.6 + 0.4);
  const eyes = mood === "shock" ? 0 : blinking(time, s.seed) ? 1 : blinking(time + 1 / 12, s.seed) || blinking(time - 1 / 12, s.seed) ? 0.55 : 0;
  const nod = voice ? drift(time, s.seed + 3, 0.42) * 4 : drift(time, s.seed + 5, 2.6) * 1.6;
  const live = (a: Arm, k: number): Arm => ({ ...a, shoulder: a.shoulder + voice * 7 + (still ? Math.sin(time * 1.7 + s.seed + k) * 1.8 : -k * step * 24), elbow: a.elbow + (a.elbow >= 0 ? voice * 9 : 0) });
  const sq = (p.squash ?? 1) + breath + voice * 0.016, fx = turn * 36;
  const legUp = p.seated ? 0 : s.tall?.legs ?? 0, bodyUp = s.tall?.torso ?? 0, stretch = bodyUp ? `translate(0 -58) scale(1 ${1 + bodyUp / 190}) translate(0 58)` : undefined;
  const leg = (side: number) => {
    const up = w === undefined ? 0 : Math.max(0, side * step) * 26;
    return (
      <g key={side} transform={`translate(${side * (34 + Number(p.flags?.wide ?? 0) * 34) + (w === undefined ? 0 : turn * up * 0.7)} ${-up}) translate(0 -76) rotate(${-side * Number(p.flags?.wide ?? 0) * 15}) translate(0 76)`}>
        <Cut d={rect(-27, -86 - legUp, 54, 76 + legUp)} fill={s.pants} lift={3} />
        <path d="M6,-80 V-38 M-24,-34 H24 M-22,-58 q8,5 14,1" stroke={INKY} strokeOpacity={0.24} strokeWidth={3.5} fill="none" /><path d={rect(8, -86 - legUp, 19, 76 + legUp)} fill={INKY} opacity={0.16} />
        <Cut d={`M-30,0 Q-32,-26 ${turn * 8},-28 Q32,-26 ${34 + Math.max(0, turn) * 12},0z`} fill={s.shoes} lift={3} transform={turn < 0 ? "scale(-1 1)" : undefined} />
        <g transform={turn < 0 ? "scale(-1 1)" : undefined}><path d={`M-29,-4 H${31 + Math.max(0, turn) * 12}`} stroke={INKY} strokeOpacity={0.45} strokeWidth={6} /><path d="M0,-24 l15,5 M7,-27 l14,8 M14,-24 l-6,7" stroke={INKY} strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" /></g>
      </g>
    );
  };
  return (
    <Ink.Provider value={true}><g transform={`translate(${p.x} ${p.y}) scale(${p.scale ?? 1})`}>
      {!p.seated && <ellipse cx={14} cy={6} rx={150} ry={26} fill="url(#g-pool)" />}
      {w !== undefined && !p.seated && [0, 1, 2].map((i) => { const q = (w * 0.5 + i / 3) % 1; return <path key={i} d={oval((turn < 0 ? 1 : -1) * (50 + q * 90), -8 - q * 22, 10 + q * 20, 8 + q * 14)} fill="#fff6e2" opacity={(1 - q) * 0.5} />; })}
      {!p.seated && <ellipse cx={0} cy={2} rx={98} ry={13} fill="#1a1020" opacity={0.2} />}
      <g>{leg(-1)}{leg(1)}</g>
      <g transform={`translate(0 ${hop - 66 - legUp}) rotate(${sway + (p.lean ?? 0) + weight}) translate(0 66) translate(0 -66) scale(${2 - sq} ${sq}) translate(0 66)`}>
        <g transform={stretch}><Cut d={s.body} fill={s.bodyFill} />
        {s.costume?.(p)}
        <clipPath id={`b-${s.id}`}><path d={s.body} /></clipPath><path clipPath={`url(#b-${s.id})`} fillRule="evenodd" d={`M-220,-320 H220 V40 H-220z ${oval(-26, -170, 134, 168)}`} fill={INKY} opacity={0.2} />
        <path d="M-84,-108 Q-66,-98 -52,-104 M-86,-90 Q-72,-82 -62,-85 M84,-116 Q68,-104 54,-108 M87,-96 Q74,-88 64,-90" stroke={INKY} strokeOpacity={0.26} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-88,-70 Q0,-56 88,-70" stroke="#fff" strokeOpacity={0.3} strokeWidth={2.6} strokeDasharray="8 7" fill="none" />
        <path d="M-66,-236 Q0,-196 66,-236 Q0,-252 -66,-236z" fill={INKY} opacity={0.24} /></g>
        <g transform={bodyUp ? `translate(0 ${-bodyUp})` : undefined}>
        <g transform={`translate(${jx + turn * 6 + qx} ${-338 + (p.headY ?? 0) + talk}) translate(0 90) rotate(${(p.tilt ?? 0) + jr + nod - sway * 0.5}) scale(${1.09 - voice * 0.012} ${1.01 + voice * 0.035}) translate(0 -90)`}>
          {s.behindHead?.(p)}
          {[-1, 1].map((side) => side * turn < 0.75 && (
            <g key={side}><Cut d={oval(side * 116 - turn * 20, s.earY ?? 6, 21, 27)} fill={s.ear} lift={3} /><path d={`M${side * 126 - turn * 20},${(s.earY ?? 6) - 13} q${side * -13},8 ${side * -4},26`} stroke={INKY} strokeOpacity={0.3} strokeWidth={4} fill="none" strokeLinecap="round" /></g>
          ))}
          <Cut d={s.head} fill={s.skin} lift={8} />
          <clipPath id={`h-${s.id}`}><path d={s.head} /></clipPath>
          <g clipPath={`url(#h-${s.id})`}>
            <path d="M-130,40 Q-86,104 0,106 Q86,104 130,40 V150 H-130z" fill={s.ear} opacity={0.55} />
            <path fillRule="evenodd" d={`M-220,-260 H220 V220 H-220z ${oval(-20 + turn * 12, -22, 126, 152)}`} fill="#5a1f2a" opacity={0.2} />{!s.openBrow && <path d="M-120,-78 Q0,-104 120,-78 V-58 Q0,-84 -120,-58z" fill="#5a1f2a" opacity={0.16} />}
            {mood === "angry" && <path d={oval(0, 10, 130, 130)} fill="#d8302a" opacity={0.13 + 0.06 * Math.sin(time * 9)} />}
            {[-1, 1].map((k) => <path key={k} d={oval(k * 66 + fx, 46, 20, 12)} fill="#e0605a" opacity={mood === "happy" || mood === "bliss" || mood === "proud" ? 0.3 : 0.15} />)}
          </g>
          <g transform={`translate(${fx} 0)`}>
            {[-1, 1].map((side) => <Eye key={side} s={s} m={m} side={side} turn={turn} look={look} shut={eyes} />)}
          </g>
          {s.hair?.(p)}
          <g transform={`translate(${fx} 0)`}>
            {[-1, 1].map((side) => (
              <g key={side} transform={`translate(${side * (s.eyeGap + 2)} ${s.eyeY - s.eye[1] - 3 + m.browY * 0.8 - voice * 7 + (side > 0 ? -(m.browSkew ?? 0) : (m.browSkew ?? 0) * 0.35)}) rotate(${side * -m.browA})`}>
                <Cut d={rect(-s.brow.w / 2, -s.brow.h / 2, s.brow.w, s.brow.h, s.brow.h * 0.42)} fill={s.brow.fill} lift={3} />
              </g>
            ))}
            {[-1, 1].map((k) => <path key={k} d={`M${k * s.eyeGap - 22},${s.eyeY + s.eye[1] + 9} q22,${mood === "sad" || mood === "deadpan" ? 13 : 8} 44,0`} stroke={INKY} strokeOpacity={mood === "shock" ? 0.12 : 0.24} strokeWidth={3.4} fill="none" strokeLinecap="round" />)}
            <g transform={`translate(${turn * 6} ${s.mouthY}) scale(${(s.mouthScale ?? 1) * (1 - Math.abs(turn) * 0.1)} ${s.mouthScale ?? 1})`}><Mouth k={p.mouth ?? "X"} rest={m.rest} id={s.id} lips={s.lips} /></g>
            {s.face?.(p)}
            {mood === "nervous" && [0, 1].map((k) => { const q = (time * 0.8 + k * 0.5) % 1; return <g key={k} transform={`translate(${(k ? 1 : -1) * (88 - fx * (k ? 1 : -1) * 0.5)} ${-34 + q * 96})`} opacity={q > 0.8 ? (1 - q) * 5 : 1}><Cut d="M0,-15 Q13,4 0,12 Q-13,4 0,-15z" fill="#8fd4f0" lift={2} grain={false} /></g>; })}
            {p.censored && <g transform={`translate(${turn * 6} ${s.mouthY + 2})`}><Mosaic s={s} time={time} /></g>}
            <Cut d={s.nose.d} fill={s.nose.fill} lift={3} transform={`translate(${turn * 14} 17) scale(${turn < -0.3 ? -0.68 : 0.68} 0.68)`} />
            <path d={oval(turn * 14 - 5, 31, 3.5, 5.5)} fill="#fff" opacity={0.26} />
          </g>
        </g>
        {p.armL && <ArmPiece s={s} a={live(p.armL, -1)} side={-1} />}
        {p.armR && <ArmPiece s={s} a={live(p.armR, 1)} side={1} />}
        </g>
      </g>
    </g></Ink.Provider>
  );
};
