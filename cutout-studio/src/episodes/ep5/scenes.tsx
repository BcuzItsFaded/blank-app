import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, Newspaper, Tuft } from "../../rig/props";
import { BarberChair, Barbershop, Exterior, ShopProps, WaitingChair } from "../../sets/Barbershop";
import { Night } from "../../sets/Fire";
import { Sunburst, VinceShop } from "../../sets/Places";
import { GUS_RUN, Scissors, Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { len, voices } from "./beats";
import { BITER, Broccoli, Coupon, DAD, DAD_CAPE, DAD_FRESH, Phone, TEEN, TEEN_CAPE, TWIN, TWIN_B } from "./cast";

const HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Pose }> = ({ s, T, p }) => <Character s={s} time={T} p={p} />;
const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.55}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-80,-1100 L80,-1100z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const Step: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 822)`}><Cut d={rect(-100, 0, 200, 112, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(-110, -6, 220, 22, 8)} fill="#f4ead2" lift={4} /></g>;
const Booster: React.FC<{ x: number }> = ({ x }) => <Cut d={rect(x - 92, 742, 184, 46, 12)} fill="#f2c53d" lift={5} />;
const Falling: React.FC<{ x: number; t: number; n?: number; k?: number }> = ({ x, t, n = 8, k = 1 }) => <>{[...Array(n)].map((_, i) => { const p = (t * 1.1 + rnd(i + x)) % 1; return <g key={i} transform={`translate(${x - 130 * k + rnd(i + 3) * 260 * k} ${480 + p * 430}) rotate(${p * 300 + i * 50}) scale(${0.28 + rnd(i + 8) * 0.25})`}><Tuft fill="#3a2420" /></g>; })}</>;

/** Gus has been here the whole time. down = how far the newspaper has dropped. */
const Reader: React.FC<{ c: Ctx; down?: number }> = ({ c, down = 0 }) => { const y = lerp(618, 800, down), rustle = Math.sin(Math.floor(c.T * 12) * 0.9) * 0.8;
  return <g><WaitingChair x={470} /><P s={GUS_RUN} T={c.T} p={{ x: 470, y: 896, seated: true, scale: 0.98, mood: down ? "happy" : "neutral", look: down ? [0.8, 0] : [0, 0], turn: down ? 0.2 : 0, flags: { n: 0 }, ...say(c, "gus") }} />
    <g transform={`translate(470 ${y}) rotate(${rustle}) scale(.92)`}><Newspaper />{[-1, 1].map((k) => <Cut key={k} d={oval(k * 146, 34, 21, 25)} fill={GUS_RUN.skin} lift={4} />)}</g></g>; };
const DARKNESS = <g><rect x={250} y={230} width={440} height={340} fill="#1b2350" opacity={0.86} /><path d={oval(600, 300, 34)} fill="#fbf3de" /></g>, SUNSET = <rect x={250} y={230} width={440} height={340} fill="#e0672f" opacity={0.34} />;
const Shop: React.FC<Partial<ShopProps> & { c: Ctx; hour: number; night?: boolean; down?: number; reader?: boolean; dim?: number }> = ({ c, hour, night, down, reader = true, dim = 0, children, ...rest }) =>
  <Barbershop t={c.T} bird="none" clock={hour} atWindow={night ? DARKNESS : SUNSET} {...rest}>{reader && <Reader c={c} down={down} />}{children}{dim > 0 && <Night o={dim} />}</Barbershop>;
const CLOSING = 5 + 55 / 60, LATE = 8 + 56 / 60;

const outside = ({ t, T }: Ctx) => <Exterior t={t}><VinceShop /><Pigeon x={760 + Math.floor(t * 4) * 9} y={948} scale={0.9} t={T} walk toupee /><Night o={0.22} fill="#d1502e" /></Exterior>;
const clock = (c: Ctx) => <Shop c={c} hour={CLOSING} />;

/** Statues, all three of them, mid-gesture. */
const FROZEN: Record<string, Partial<Pose>> = { rasmid: { armL: arm(96, 20), armR: arm(30, 110) }, dez: { armL: arm(140, 30), armR: arm(100, 80) }, vince: { armL: arm(40, 100), armR: arm(150, 10) } };
const statue = (c: Ctx, who: string, x: number, mood: Pose["mood"] = "nervous"): Pose => ({ x, y: 932, mood, look: [-0.8, 0], turn: -0.4, ...FROZEN[who], ...say(c, who) });
const KIDS: [Spec, number, number][] = [[TEEN, 590, 0.9], [TWIN, 742, 0.68], [TWIN_B, 872, 0.68], [BITER, 985, 0.54]];
const hold = (c: Ctx) => { const { b, t, T } = c, id = b.id, came = !["nobody", "blink", "chale"].includes(id), kids = id === "comeIn" ? t - 0.3 - len("h03") - 0.3 : ["notOne", "iCount"].includes(id) ? 9 : -1;
  const r = statue(c, "rasmid", 1180), d = statue(c, "dez", 1450), v = statue(c, "vince", 1720), dad: Pose = { x: 200, y: 932, turn: 0.5, mood: "happy", ...REST, ...say(c, "dad") };
  if (id === "nobody" && t < 0.5 + len("r01")) { Object.assign(r, { turn: 0, look: [0, 0], mood: "suspicious", ...REST, armR: arm(t > 1.2 ? 84 : 40, 70), ...say(c, "rasmid") }); Object.assign(d, { ...REST, mood: "neutral" }); Object.assign(v, { ...REST, mood: "neutral" }); }
  if (id === "chale") { r.look = [0.9, 0]; r.mood = "angry"; }
  if (id === "aw") { r.mood = t < 0.6 ? "nervous" : "deadpan"; r.look = t < 0.6 ? [-0.8, 0] : [0, 0]; r.turn = t < 0.6 ? -0.4 : 0; if (t > 0.6) Object.assign(r, REST); }
  if (["quickOne", "justOne", "comeIn"].includes(id)) { Object.assign(r, REST, { mood: "happy", turn: -0.4 }); Object.assign(d, REST, { mood: "neutral" }); Object.assign(v, REST, { mood: "neutral" }); }
  if (id === "justOne") { r.mood = t < 1.1 ? "suspicious" : "happy"; r.armL = arm(t > 1.6 ? 82 : 20, 30); }
  if (id === "stillOpen") { const k = pop(t, 0.05, 0.25); dad.x = lerp(20, 200, k); dad.armR = arm(118 + Math.sin(t * 10) * 14, 40); dad.mood = "proud"; }
  if (id === "quickOne") { dad.armR = arm(60, 118); dad.mood = "proud"; }
  if (id === "comeIn") { dad.turn = t < 1.5 ? -0.5 : 0.4; dad.armL = arm(118 + Math.sin(t * 12) * 16, 30); if (kids > 0) { dad.mood = "proud"; Object.assign(dad, REST); r.mood = d.mood = v.mood = "shock"; } }
  if (kids === 9) { r.mood = "deadpan"; Object.assign(r, REST); Object.assign(v, REST, { mood: "shock" }); Object.assign(d, REST, { mood: "nervous" }); if (id === "iCount") { d.turn = -0.2; d.armR = arm(96, 74 + Math.sin(t * 8) * 8); } }
  return <Shop c={c} hour={CLOSING + (came ? 1 / 60 : 0)} doorOpen={came ? 1 : 0} dim={came ? 0 : 0.16}>
    {came && <P s={DAD} T={T} p={dad} />}
    {KIDS.map(([s, x, k], i) => { const at = pop(kids, i * 0.5, 0.25); return kids > i * 0.5 && <P key={i} s={s} T={T + i * 0.7} p={{ x: lerp(x - 190, x, at), y: 932 - Math.sin(Math.min(1, at) * Math.PI) * 50, scale: k, turn: i === 0 ? 0 : 0.4, mood: ["deadpan", "happy", "happy", "proud"][i] as Pose["mood"], ...REST, ...(i === 0 ? { armR: arm(40, 100, <Phone />), look: [0.4, 0.8] as [number, number] } : {}) }} />; })}
    <P s={DEZ_FRESH} T={T} p={d} /><P s={VINCE_FRESH} T={T} p={v} /><P s={RASMID} T={T} p={r} /></Shop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-515,-62 H515 L482,0 L515,62 H-515 L-482,0z" : "M-680,-62 H680 L642,0 L680,62 H-680 L-642,0z"} fill="#7a4a86" lift={14} /><Letters x={0} y={tall ? 28 : 32} size={tall ? 76 : 92} fill="#fbf3de" lift={5}>FIVE MINUTES TO CLOSE</Letters></g>}</g>; };

const broc = (c: Ctx) => { const { b, t, T } = c, id = b.id, cutting = id === "perfect" && t < 1.0, after = (id === "perfect" && !cutting) || id === "school", held = ["likeThis", "perfect", "school"].includes(id);
  const r: Pose = { x: 640, y: 932, turn: 0.5, mood: "neutral", ...REST, ...say(c, "rasmid"), armR: arm(62, 74, <Clippers />) }, d: Pose = { x: 1330, y: 932, turn: -0.5, mood: "happy", ...REST, ...say(c, "dez") };
  if (id === "theWhat") { r.mood = "suspicious"; r.tilt = 6; }
  if (id === "theBroc") r.mood = "suspicious";
  if (held) d.armL = arm(100, 62, <g transform="scale(1.35)"><Broccoli /></g>);
  if (id === "likeThis") { r.mood = "deadpan"; d.mood = "proud"; }
  if (cutting) { r.armR = arm(126 + Math.sin(t * 30) * 8, 10, <Clippers on t={t} />, 40); r.mood = "angry"; }
  if (id === "school") { r.turn = 0; r.look = [0, 0]; r.mood = "sad"; r.armR = arm(20, 20, <Clippers />); }
  const s: Pose = { x: 960, y: 900, seated: true, mood: after ? "smug" : "deadpan", look: id === "likeThis" ? [0.9, 0] : [0, 0], turn: id === "likeThis" ? 0.4 : 0, flags: { broc: after }, ...say(c, "teen") };
  return <Shop c={c} hour={6.4} reader={false}><BarberChair x={960} /><P s={TEEN_CAPE} T={T} p={s} />{cutting && <Falling x={960} t={t} n={14} />}
    {(held || id === "school") && <P s={DEZ_FRESH} T={T} p={{ ...d, x: id === "likeThis" ? lerp(1700, 1330, pop(t, 0.02, 0.22)) : 1330 }} />}<P s={RASMID} T={T} p={r} /></Shop>; };

const twins = (c: Ctx) => { const { b, t, T } = c, id = b.id, n = id === "allDone" ? (t < 0.8 ? 0 : 1) : id === "again" ? (t < 1 ? 1 : t < 2.1 ? 2 : 3) : ["myTurn", "didntI", "nope"].includes(id) ? 1 : 3;
  const cutting = (id === "allDone" && t < 0.8) || (id === "again" && (t < 1 || (t > 1.2 && t < 2.1))), seen = id === "sameKid" || id === "isFun";
  const d: Pose = { x: 690, y: 822, turn: 0.6, mood: "proud", ...REST, ...say(c, "dez"), armR: arm(cutting ? 116 + Math.sin(t * 28) * 8 : 62, cutting ? 6 : 74, <Clippers on={cutting} t={t} />, cutting ? 60 : 0) };
  if (id === "allDone" && t > 0.8) d.armL = arm(150, 20);
  if (id === "didntI") { d.mood = "suspicious"; d.look = [0.9, 0.5]; }
  if (id === "nope") d.mood = "suspicious";
  if (seen) { d.mood = t > 1 || id === "isFun" ? "shock" : "neutral"; d.turn = 0.7; d.look = [1, 0.3]; }
  const k: Pose = { x: 960, y: 818, scale: 0.8, seated: true, mood: "happy", look: [id === "nope" || id === "didntI" ? -0.7 : 0, id === "didntI" ? -0.5 : 0], turn: id === "nope" ? -0.3 : 0, flags: { cut: n, cape: true }, ...say(c, "twin") };
  if (id === "myTurn") { k.y = lerp(700, 818, pop(t, 0.1, 0.2)); k.mood = "proud"; }
  if (id === "nope") k.mood = t > 0.75 ? "proud" : "neutral";
  if (id === "again" && t > 1) k.mood = "proud";
  return <Shop c={c} hour={7.2} reader={false}><BarberChair x={960} /><Booster x={960} /><P s={TWIN} T={T} p={k} />{cutting && <Falling x={960} t={t} />}
    <Step x={690} /><P s={DEZ_FRESH} T={T} p={d} />
    {seen && <><P s={TWIN_B} T={T + 1} p={{ x: 1250, y: 932, scale: 0.8, turn: -0.2, mood: "happy", ...REST, armR: arm(120 + Math.sin(t * 9) * 14, 30) }} /><P s={VINCE_FRESH} T={T} p={{ x: 1500, y: 932, turn: -0.55, mood: id === "isFun" ? "deadpan" : "suspicious", ...REST, ...say(c, "vince"), armL: arm(80, 20) }} /></>}</Shop>; };

const biting = (c: Ctx) => { const { b, t, T } = c, id = b.id, snap = id === "chomp", bit = snap && t > 0.9;
  const r: Pose = { x: 650, y: 932, turn: 0.5, mood: snap ? "nervous" : "suspicious", ...REST, ...say(c, "rasmid"), armR: arm(62, 74, <Clippers />) };
  const k: Pose = { x: 960, y: 814, scale: 0.72, seated: true, mood: "happy", look: snap ? [0.8, 0.3] : [0, 0], turn: snap ? 0.4 : 0, flags: { cape: true } };
  if (snap) { k.mouth = bit ? "E" : t > 0.5 ? "A" : "X"; k.mood = t > 0.5 ? "angry" : "suspicious"; }
  return <Shop c={c} hour={7.9} reader={false} night><BarberChair x={960} /><Booster x={960} /><P s={BITER} T={T} p={k} />
    {snap && <P s={VINCE_FRESH} T={T} p={{ x: lerp(1330, 1165, ramp(t, 0, 0.5)), y: 932, turn: -0.5, mood: bit ? "shock" : "happy", ...REST, armL: arm(lerp(80, 124, ramp(t, 0.1, 0.6)), 6) }} />}
    {id !== "chomp" && <P s={DAD} T={T} p={{ x: 1470, y: 932, turn: id === "onlyBarbers" ? -0.2 : 0.3, mood: "neutral", look: [-0.3, 0.8], ...REST, armL: arm(44, 100, <Phone />), ...say(c, "dad") }} />}<P s={RASMID} T={T} p={r} /></Shop>; };
const chase = (c: Ctx) => { const { t, T } = c, x = 960 + Math.sin(t * 4.2) * 190, dir = Math.cos(t * 4.2) > 0 ? 1 : -1, sw = Math.sin(t * 11) * 16;
  return <Shop c={c} hour={7.95} reader={false} night><P s={RASMID} T={T} p={{ x: 560, y: 928, turn: 0.4, mood: "shock", ...REST, armL: arm(130, 40), armR: arm(130, 40) }} /><P s={DEZ_FRESH} T={T} p={{ x: 1420, y: 928, turn: -0.4, mood: "nervous", ...REST, armL: arm(116, 80), armR: arm(116, 80) }} />
    <P s={VINCE_FRESH} T={T} p={{ x, y: 938, turn: dir * 0.4, walk: t * 5, mood: "shock", ...REST, ...say(c, "vince"), armL: arm(140 + sw, 20), armR: arm(98, -4) }} />
    <g transform={`translate(${x + 205} 722) rotate(${-24 + sw}) `}><P s={BITER} T={T} p={{ x: 26, y: 158, scale: 0.6, turn: -0.5, mood: "angry", mouth: "E", armL: arm(70, 40), armR: arm(100 + sw, 20) }} /></g></Shop>; };

const spinning = (c: Ctx) => <Shop c={c} hour={lerp(CLOSING, LATE, ramp(c.t, 0, 0.4 + len("n03")))} night={c.t > 0.7} />;

const pay = (c: Ctx) => { const { b, t, T } = c, id = b.id, offAt = 0.4 + len("h07") + 0.35, wild = id === "okMyTurn" ? pop(t, offAt + 0.05, 0.3) : ["diosMio", "gotThis"].includes(id) ? 1 : 0, lost = id === "okMyTurn" && t > offAt;
  const h: Pose = { x: 560, y: 932, turn: 0.45, mood: "happy", ...REST, ...say(c, "dad"), flags: { big: wild } }, r: Pose = { x: 860, y: 932, turn: -0.45, mood: "neutral", ...REST, ...say(c, "rasmid") };
  if (id === "allFour") { r.armL = arm(74, 60); r.mood = "proud"; h.mood = t > 3.6 ? "nervous" : "happy"; }
  if (id === "haveCoupon") { h.armR = arm(lerp(10, 34, pop(t, 0.2, 0.2)), 112, <g transform="translate(-10 -62) scale(1.1)"><Coupon /></g>); h.mood = "proud"; }
  if (id === "forPizza" || id === "soNo") { r.armL = arm(50, 96, <g transform="translate(0 -62) scale(-1.1 1.1)"><Coupon /></g>); r.mood = "deadpan"; r.look = id === "forPizza" && t < 0.7 ? [-0.4, 0.8] : [-0.6, 0]; h.mood = "nervous"; }
  if (id === "okMyTurn") { h.mood = lost ? "proud" : "happy"; h.turn = 0.2; h.armR = arm(lost ? 150 : lerp(30, 150, ramp(t, offAt - 0.3, offAt - 0.05)), 20); r.mood = lost ? "shock" : "suspicious"; if (lost) r.look = [-0.7, -0.7]; }
  if (id === "diosMio") { r.mood = t < 0.6 ? "shock" : "sad"; r.look = [-0.6, -0.9]; r.headY = -6; }
  if (id === "gotThis") { r.turn = t < 0.35 ? -0.45 : 0; r.mood = "angry"; r.look = [t < 0.35 ? -0.8 : 0, 0]; r.armL = arm(110, 70, <Scissors open={Math.floor(t * 6) % 2 === 0} />); r.armR = arm(110, 70, <Clippers on t={t} />); }
  if (wild) h.mood = "proud";
  const cap = lost && t - offAt < 1.2 ? t - offAt : -1;
  return <Shop c={c} hour={LATE} night>
    <P s={DAD} T={T} p={h} />{cap >= 0 && <g transform={`translate(${620 + cap * 420} ${430 - cap * 900 + cap * cap * 900}) rotate(${cap * 540}) scale(.9)`}><Cut d="M-120,40 C-126,-44 -84,-84 0,-84 C84,-84 126,-44 120,40z" fill="#2f7d4f" lift={6} /></g>}
    <P s={TEEN} T={T} p={{ x: 1180, y: 932, scale: 0.9, turn: -0.1, mood: "smug", look: [0.4, 0.8], ...REST, armR: arm(40, 100, <Phone />), flags: { broc: 1 } }} />
    {[1360, 1500].map((x, i) => <P key={x} s={i ? TWIN_B : TWIN} T={T + i} p={{ x, y: 932, scale: 0.74, turn: -0.3, mood: "happy", ...REST, flags: { cut: 3 } }} />)}<P s={BITER} T={T} p={{ x: 1620, y: 932, scale: 0.56, turn: 0.4, mood: "proud", ...REST, flags: { cut: 1 } }} />
    <P s={VINCE_FRESH} T={T} p={{ x: 1790, y: 932, turn: -0.4, mood: "nervous", look: [-0.7, 0.6], ...REST, armL: arm(60, 100, <Cut d={rect(-28, -4, 56, 40, 12)} fill="#fdfaf0" lift={3} />) }} /><P s={RASMID} T={T} p={r} /></Shop>; };

const flash = (c: Ctx) => { const { t, T } = c, k = Math.floor(t * 12), side = [-1, 1, -1, 1, 1, -1][Math.floor(k / 3) % 6], up = [0, -90, -30, -140][Math.floor(k / 3) % 4], left = Math.max(0.3, 1 - t / 4.2);
  return <Shop c={c} hour={LATE} night reader={false}><Rays t={t * 3} x={960} y={520} /><BarberChair x={960} />
    <P s={DAD_CAPE} T={T} p={{ x: 960, y: 900, seated: true, mood: "shock", look: [side, 0], turn: side * 0.3, flags: { big: left } }} />
    {[...Array(26)].map((_, i) => { const p = (t * 1.7 + rnd(i)) % 1, a = rnd(i + 30) * 6.3; return <g key={i} transform={`translate(${960 + Math.cos(a) * p * 640} ${480 + Math.sin(a) * p * 330 + p * p * 220}) rotate(${p * 500 + i * 40}) scale(${0.4 + rnd(i + 5) * 0.5})`}><Tuft fill="#3a2420" /></g>; })}
    {[1, 0].map((g) => <g key={g} opacity={g ? 0.3 : 1}><P s={RASMID} T={T} p={{ x: 960 + side * (330 + g * 130), y: 900 + up, turn: -side * 0.6, mood: "angry", lean: -side * 12, armL: arm(side > 0 ? 100 + (k % 2) * 22 : 30, 20, <Scissors open={k % 2 === 0} />, 60), armR: arm(side < 0 ? 100 + (k % 2) * 22 : 30, 20, <Clippers on t={t} />, -30) }} /></g>)}
    {[...Array(7)].map((_, i) => <path key={i} d={`M${960 - side * (100 + i * 30)},${330 + i * 80} h${-side * (260 + rnd(k + i) * 200)}`} stroke="#fff" strokeWidth={7} opacity={0.6} strokeLinecap="round" />)}</Shop>; };
const Pile: React.FC = () => <>{[...Array(26)].map((_, i) => { const x = (rnd(i + 2) - 0.5) * 560; return <g key={i} transform={`translate(${1180 + x} ${930 - (1 - Math.abs(x) / 290) * 130 * rnd(i + 9)}) rotate(${i * 47}) scale(${0.7 + rnd(i) * 0.5})`}><Tuft fill="#3a2420" /></g>; })}</>;
const reveal = (c: Ctx) => { const { t, T } = c;
  return <Shop c={c} hour={LATE + 1 / 60} night reader={false}><Rays t={t} x={960} y={520} /><BarberChair x={960} /><P s={{ ...DAD_FRESH, costume: DAD_CAPE.costume }} T={T} p={{ x: 960, y: 900, seated: true, mood: "proud", look: [0, 0] }} /><Pile />
    <P s={RASMID} T={T} p={{ x: 620, y: 932, turn: t > 1.7 ? 0 : 0.4, mood: "smug", look: [0, 0], ...REST, ...say(c, "rasmid"), armR: arm(70, 100, <g transform="translate(0 -20)"><Clippers /></g>), armL: arm(46, -92) }} />
    {([[800, 400], [1120, 360], [1080, 560]] as const).map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.3) * 4)) * 1.2} r={t * 60} />)}</Shop>; };

const bye = (c: Ctx) => { const { b, t, T } = c, id = b.id, late = id === "whatTime" && t > 0.5 + len("d06");
  const r: Pose = { x: 1180, y: 932, turn: -0.4, mood: "deadpan", ...REST, ...say(c, "rasmid") }, d: Pose = { x: 1450, y: 932, turn: -0.4, mood: "happy", ...REST, ...say(c, "dez") }, v: Pose = { x: 1720, y: 932, turn: -0.4, mood: "deadpan", ...REST, ...say(c, "vince") };
  if (late) { r.turn = 0.6; v.turn = -0.6; r.mood = v.mood = "angry"; d.mood = "nervous"; d.turn = 0; d.look = [t % 1 > 0.5 ? 0.8 : -0.8, 0]; }
  return <Shop c={c} hour={LATE + 2 / 60} night doorOpen={1}><P s={DAD_FRESH} T={T} p={{ x: 240, y: 932, turn: 0.45, mood: "proud", ...REST, ...say(c, "dad"), armR: arm(118 + Math.sin(t * 10) * 14, 40) }} /><P s={BITER} T={T} p={{ x: 60, y: 932, scale: 0.56, turn: 0.4, mood: "proud", ...REST, flags: { cut: 1 } }} />
    <P s={VINCE_FRESH} T={T} p={v} /><P s={DEZ_FRESH} T={T} p={d} /><P s={RASMID} T={T} p={r} /></Shop>; };

const locked = (c: Ctx) => { const { b, t, T } = c, id = b.id, shut = id === "forReal" ? t > 0.6 : true, gus = id === "amINext", down = gus ? pop(t, 1.0, 0.3) : id === "nobodyMove" ? 1 : 0, froze = id === "nobodyMove" && t > 0.8 + len("r15");
  const base = (who: string, x: number): Pose => ({ x, y: 932, turn: gus ? -0.5 : 0, mood: gus ? "shock" : "happy", ...REST, ...say(c, who) });
  const r = base("rasmid", 1180), d = base("dez", 1450), v = base("vince", 1720);
  if (id === "forReal") r.armR = arm(60, 118);
  if (id === "nobodyMove") { const n = (p: Pose, who: string) => Object.assign(p, statue(c, who, p.x, froze ? "nervous" : "shock"), froze ? {} : REST); n(r, "rasmid"); n(d, "dez"); n(v, "vince"); if (!froze) { r.mood = "suspicious"; } }
  return <Shop c={c} hour={9 + (gus ? 1 / 60 : 0)} night sign={shut ? "CLOSED" : "OPEN"} down={down}><P s={VINCE_FRESH} T={T} p={v} /><P s={DEZ_FRESH} T={T} p={d} /><P s={RASMID} T={T} p={r} /></Shop>; };
const frozen = (c: Ctx) => { const { T } = c;
  return <Shop c={c} hour={9.1} night sign="CLOSED" down={1} dim={0.4}>{([[RASMID, "rasmid", 860], [DEZ_FRESH, "dez", 1130], [VINCE_FRESH, "vince", 1390]] as const).map(([s, who, x]) => <P key={who} s={s} T={0.4} p={{ ...statue(c, who, x), look: [Math.floor(T * 1.2) % 3 === 1 ? -0.9 : 0, 0] }} />)}
    <Pigeon x={1530} y={632} scale={1.5} dir={-1} t={T} toupee /></Shop>; };

const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), s = tall ? 0.92 : 1, base = tall ? 700 : 540, swap = pop(t, 1.5, 0.25);
  const slot = (i: number) => tall ? { x: [-340, 340, 0, -200, 200][i], y: base + (i < 3 ? -370 : 60) } : { x: [-740, -370, 0, 370, 740][i], y: base };
  const dance = (i: number): Pose => ({ ...slot(i), y: slot(i).y + ((n + i) % 2 ? -26 : 0), scale: s, turn: (n + i) % 2 ? 0.5 : -0.5, lean: (n + i) % 2 ? 6 : -6, mood: "proud", armL: arm((n + i) % 2 ? 150 : 40, 30), armR: arm((n + i) % 2 ? 40 : 150, 30) });
  return <g><Sunburst t={T} a="#20527a" b="#2b6590" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -350} size={tall ? 150 : 140} fill="#fbf3de" lift={9} rot={-2}>{tall ? "FOLLOW" : "FOLLOW FOR MORE"}</Letters>{tall && <Letters x={0} y={-500} size={118} fill="#fbf3de" lift={9} rot={-2}>FOR MORE</Letters>}
      <Letters x={0} y={tall ? -350 : -190} size={tall ? 136 : 160} fill="#f2c53d" lift={9} rot={-2}>{swap > 0 ? "OVERTIME" : tall ? "GOOD CUTS" : "GOOD HAIRCUTS"}</Letters></g>
    <P s={VINCE_FRESH} T={T} p={dance(0)} /><P s={DEZ_FRESH} T={T} p={dance(1)} /><P s={TEEN} T={T} p={{ ...dance(3), mood: "deadpan", flags: { broc: 1 } }} /><P s={DAD_FRESH} T={T} p={dance(4)} /><P s={RASMID} T={T} p={{ ...dance(2), mood: "smug" }} />
    <P s={BITER} T={T} p={{ x: tall ? 0 : 185, y: (tall ? 800 : 545) + (n % 2 ? -20 : 0), scale: tall ? 0.6 : 0.42, mood: "proud", ...REST, flags: { cut: 1 } }} /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { outside, clock, hold, title, broc, twins, bite: biting, chase, spin: spinning, pay, flash, reveal, bye, locked, frozen, endCard, black: () => null };
