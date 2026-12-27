import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, HandMirror, Tuft } from "../../rig/props";
import { BarberChair, Barbershop, Exterior } from "../../sets/Barbershop";
import { Night } from "../../sets/Fire";
import { Sunburst, VinceShop } from "../../sets/Places";
import { BackRoom, Card, Corkboard, PhoneReview, Star, Table } from "../../sets/Precinct";
import { DEZ } from "../demo/cast";
import { GUS_RUN, Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { BITER, Coupon, DAD_FRESH, Phone } from "../ep5/cast";
import { MOM } from "../pilot/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { len, voices } from "./beats";
import { DEZ_COAT, DEZ_SEAT, DEZ_STAR, DEZ_STAR_SEAT, VINCE_COAT } from "./cast";

const HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Pose }> = ({ s, T, p }) => <Character s={s} time={T} p={p} />;
const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.55}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-80,-1100 L80,-1100z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const Glints: React.FC<{ t: number; at: [number, number][] }> = ({ t, at }) => <>{at.map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.3) * 4)) * 1.2} r={t * 60} />)}</>;
const Step: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 822)`}><Cut d={rect(-100, 0, 200, 112, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(-110, -6, 220, 22, 8)} fill="#f4ead2" lift={4} /></g>;
const HOLD = arm(40, 96, <Phone />);

const phone = (late: boolean) => (c: Ctx) => { const { b, t, T } = c, id = b.id;
  const v: Pose = { x: 960, y: 932, turn: 0, mood: "happy", look: [0.2, 0.7], ...REST, armR: HOLD, ...say(c, "vince") }, d: Pose = { x: 660, y: 932, turn: 0.5, mood: "happy", ...REST, ...say(c, "dez") }, r: Pose = { x: 1260, y: 932, turn: -0.5, mood: "neutral", ...REST, ...say(c, "rasmid") };
  if (id === "aReview" && t > 0.7) { v.look = [0, 0]; v.mood = "proud"; v.armL = arm(120, 40); }
  if (id === "isGood") { d.armL = arm(70, 110); d.armR = arm(70, 110); }
  if (id === "oneStarQ") { r.mood = t > 0.15 ? "angry" : "neutral"; r.turn = -0.3; v.mood = "nervous"; d.mood = "shock"; }
  if (id === "anybody") { d.turn = t < 0.7 ? 0.5 : 0; d.mood = "nervous"; d.look = [t < 0.7 ? 0 : t > 1.8 ? 0.8 : 0, 0]; v.mood = "suspicious"; v.look = [-0.8, 0]; v.turn = -0.4; r.mood = "suspicious"; r.look = [-0.8, 0]; }
  if (id === "noDisrespect") { r.turn = 0; r.look = [0, 0]; r.mood = "angry"; const k = t > 0.4 + len("r02") - 0.1; r.armR = k ? arm(60, 118) : arm(50, 96 + Math.sin(t * 6) * 10); }
  if (id === "moreReviews") { v.mood = "proud"; v.look = [0, 0]; v.armL = arm(120, 40); }
  if (id === "goodOnes") { r.mood = "happy"; r.turn = -0.3; }
  if (id === "diosMio") { v.mood = "nervous"; v.look = [0.2, 0.7]; d.mood = "nervous"; r.turn = 0; r.mood = "sad"; r.look = [0, -0.9]; r.headY = -6; }
  return <Barbershop t={T} bird="none"><P s={late ? DEZ_STAR : DEZ_FRESH} T={T} p={d} /><P s={RASMID} T={T} p={r} /><P s={VINCE_FRESH} T={T} p={v} /></Barbershop>; };

const Screen: React.FC<{ bg: [string, string]; T: number; children: React.ReactNode }> = ({ bg, T, children }) => <g><Sunburst t={T} a={bg[0]} b={bg[1]} />{children}</g>;
const BAD: [string, string] = ["#5b2b3a", "#6b3546"], OLD: [string, string] = ["#38405e", "#434c6e"], GOOD: [string, string] = ["#1f8a8a", "#2a9d97"];
const WORST = ["WORST HAIRCUT", "OF MY LIFE.", "THE BARBER CRIED."], BEST = ["BEST HAIRCUT", "OF MY LIFE.", "THE BARBER", "DID NOT CRY."];
const screen1 = ({ b, t, T }: Ctx) => <Screen bg={BAD} T={T}><PhoneReview stars={b.id === "worst" || t > 0.35 ? 1 : 0} pop={b.id === "worst" ? 1 : pop(t, 0.35, 0.25)} lines={b.id === "worst" ? WORST : []} by={b.id === "worst" ? "SAD HEAD 47" : ""} /></Screen>;
const screen2 = ({ t, T }: Ctx) => <Screen bg={OLD} T={T}><PhoneReview stars={1} lines={WORST} photo={Math.max(0.001, pop(t, 0.3, 0.25))} by="SAD HEAD 47, 9 YEARS AGO" /></Screen>;
const screen3 = ({ t, T }: Ctx) => <Screen bg={GOOD} T={T}><PhoneReview stars={Math.max(0, Math.min(5, Math.floor((t - 0.3) / 0.28) + 1))} lines={t > 1.7 ? BEST : []} by={t > 1.7 ? "HAPPY HEAD 47" : ""} /></Screen>;
const screen4 = ({ t, T }: Ctx) => <Screen bg={BAD} T={T}><PhoneReview stars={t > 0.3 ? 1 : 0} pop={pop(t, 0.3, 0.25)} lines={t > 0.5 ? ["THEY PUT", "A LAMP", "IN MY FACE."] : []} by={t > 0.5 ? "NOT WALTER" : ""} /></Screen>;
const CARDS: [number, number, number, number, string][] = [[0.1, -230, -330, -5, "NO SNACKS IN JAIL"], [0.6, 230, -215, 4, "TOO MUCH TO TYPE"], [1.0, -230, -100, -3, "NOT A PIZZA PLACE"], [1.35, 230, 15, 5, "GRRRRR"], [1.65, -230, 130, -4, "STILL WAITING"], [1.95, 200, 250, -7, "COO"]];
const flood = ({ t, T, tall }: Ctx) => <Screen bg={BAD} T={T}><PhoneReview stars={1} lines={[]} by="" />{CARDS.map(([at, x, y, r, s]) => t > at && <Card key={s} x={x * (tall ? 0.2 : 1.6)} y={y * (tall ? 1.6 : 1) - (tall ? 0 : 20)} rot={r} s={pop(t, at, 0.2) * (s === "COO" ? 1.15 : 0.98)} text={s} />)}</Screen>;

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-515,-62 H515 L482,0 L515,62 H-515 L-482,0z" : "M-660,-62 H660 L622,0 L660,62 H-660 L-622,0z"} fill="#c94438" lift={14} /><Letters x={0} y={32} size={tall ? 84 : 92} fill="#fbf3de" lift={5}>THE ONE-STAR REVIEW</Letters></g>}</g>; };

const walk = ({ t, T }: Ctx) => <Exterior t={9} car={false}><VinceShop /><Night o={0.34} />
  {([[VINCE_COAT, 700, 938], [DEZ_COAT, 1220, 938], [RASMID, 960, 952]] as const).map(([s, x, y], i) => <P key={x} s={s} T={T + i} p={{ x: x + Math.sin(t * 1.4 + i) * 6, y, scale: 0.9 + ramp(t, 0, 4) * 0.16, walk: t * 2 + i * 0.33, turn: 0, mood: "angry", look: [0, 0], armL: arm(18 + Math.sin(t * 6 + i) * 14, 14), armR: arm(18 - Math.sin(t * 6 + i) * 14, 14) }} />)}
  <Pigeon x={1440 + Math.sin(t) * 10} y={960} scale={1.7} dir={-1} t={T} walk toupee /><Night o={0.12} /></Exterior>;

const coat = (c: Ctx) => { const { b, t, T } = c, mine = b.id === "allBlack";
  const r: Pose = { x: 1260, y: 932, turn: mine ? 0 : -0.4, mood: mine ? "deadpan" : "suspicious", ...REST, ...say(c, "rasmid"), look: mine ? [0, 0] : [-0.6, 0.2] };
  if (mine && t > 1.0) r.armR = arm(46, 120);
  return <Barbershop t={T} bird="none"><P s={DEZ_COAT} T={T} p={{ x: 540, y: 932, turn: 0.4, mood: "proud", ...HIPS, ...say(c, "dez") }} />
    <P s={VINCE_COAT} T={T} p={{ x: 815, y: 932, turn: 0.5, mood: mine ? "sad" : "happy", ...REST, ...say(c, "vince"), armR: arm(104, 4, <g transform="translate(4 14) rotate(2)"><Cut d="M-62,0 L-24,-14 L0,8 L24,-14 L62,0 L84,120 L54,126 L50,250 L-50,250 L-54,126 L-84,120z" fill="#c9a878" lift={6} /><Cut d="M-24,-14 L0,60 L24,-14 L40,-6 L8,92 L-8,92 L-40,-6z" fill="#b08d5a" lift={3} /><Cut d={rect(-52, 128, 104, 16, 3)} fill="#9c7a4c" lift={2} /></g>, 0) }} /><P s={RASMID} T={T} p={r} /></Barbershop>; };

/** One lamp, one chair, many suspects. */
const ask = (who: Spec | null, key: string) => (c: Ctx) => { const { b, t, T } = c, id = b.id, kid = key === "kid", bird = !who, in_ = b.sfx?.some((x) => x.name === "slam") ? pop(t, 0, 0.18) : 1;
  const s: Pose = { x: 960, y: kid ? 822 : 890, scale: kid ? 0.74 : 1, seated: true, mood: "nervous", look: [-0.5, 0], turn: -0.2, squash: 0.9 + in_ * 0.1, ...REST, ...say(c, key) };
  const r: Pose = { x: 520, y: 932, turn: 0.5, mood: "suspicious", ...REST, ...say(c, "rasmid") }, d: Pose = { x: bird ? 1330 : 1380, y: 932, turn: -0.5, mood: "suspicious", ...REST, ...say(c, "dez") }, v: Pose = { x: 1640, y: 932, turn: -0.5, mood: "suspicious", ...REST, ...say(c, "vince") };
  if (id === "didYou") { r.armR = arm(84, 8); s.mood = "nervous"; }
  if (id === "twoStars") s.mood = t < 0.4 ? "nervous" : "deadpan";
  if (id === "thankYou") { d.mood = "happy"; d.armL = arm(70, 110); d.armR = arm(70, 110); v.mood = t > 1.2 ? "deadpan" : "happy"; v.look = [-0.9, 0]; }
  if (key === "mom") { s.mood = "smug"; s.armL = arm(20, 120); s.armR = arm(20, 120); s.turn = 0; s.look = [0, 0]; }
  if (key === "dad") { s.mood = "proud"; s.look = [0, 0]; s.armR = arm(34, 112, <g transform="translate(6 -62)"><Coupon /></g>); }
  if (kid) { s.flags = { cut: 1 }; const go = id === "snarl" && t > 1.0; s.mood = id === "snarl" ? (go ? "angry" : "happy") : "happy"; s.mouth = go ? (Math.floor(t * 8) % 2 ? "E" : "A") : "X"; s.look = [0, 0]; s.turn = 0;
    if (id === "letHimGo") { v.mood = "shock"; v.x = 1650; v.armL = arm(60, 100, <Cut d={rect(-28, -4, 56, 40, 12)} fill="#fdfaf0" lift={3} />); d.mood = "nervous"; } }
  if (key === "gus") { s.mood = t < 0.7 ? "neutral" : "sad"; s.look = [0, 0]; s.turn = 0; s.flags = { n: 0 }; }
  if (bird) { d.mood = "angry"; d.lean = -8; d.look = [-0.8, 0.5]; if (id === "talkBird") d.armL = arm(74 + Math.sin(t * 12) * 6, 10); if (id === "knows") { d.mood = "suspicious"; d.turn = 0; d.look = [-0.8, 0]; d.lean = 0; } if (id === "aPigeon") { r.mood = "deadpan"; r.turn = 0; r.look = [0, 0]; } }
  return <BackRoom t={T}><P s={DEZ_COAT} T={T} p={d} /><P s={VINCE_COAT} T={T} p={v} /><P s={RASMID} T={T} p={r} />{who && <P s={who} T={T} p={s} />}<Table x={960} />
    {bird && <Pigeon x={950} y={758} scale={2.1} dir={1} t={id === "stare" && t < 1.8 ? 0.5 : T} toupee />}</BackRoom>; };

const mug = (s: Spec, extra: Partial<Pose> = {}) => <P s={s} T={0.4} p={{ x: 0, y: 98, scale: 0.32, mood: "neutral", look: [0, 0], ...REST, ...extra }} />;
const board = (c: Ctx) => { const { b, t, T } = c, id = b.id, turnAt = 0.5 + len("r07") + 0.25, know = (id === "pinkComb" && t > turnAt) || ["lotsOf", "inHead", "wasMe", "ownShop", "upset", "gotYou"].includes(id);
  const r: Pose = { x: 500, y: 932, turn: know ? 0.5 : 0, mood: know ? "suspicious" : "sad", ...REST, ...say(c, "rasmid") }, v: Pose = { x: 960, y: 932, turn: know ? 0.5 : 0, mood: know ? "suspicious" : "neutral", look: know ? [0.8, 0] : [0.2, 0.7], ...REST, armR: HOLD, ...say(c, "vince") }, d: Pose = { x: 1430, y: 932, turn: know ? -0.3 : 0, mood: "neutral", ...REST, ...say(c, "dez") };
  if (id === "nothing") { r.look = [0, 0]; r.armL = arm(46, -92); v.look = [0, -0.8]; d.look = [-0.6, -0.8]; }
  if (id === "aPicture") v.mood = t > 0.5 ? "shock" : "neutral";
  if (id === "pinkComb") { r.mood = "suspicious"; r.turn = know ? 0.5 : 0; r.look = know ? [0.9, 0] : [0.3, 0]; if (know) { d.mood = "nervous"; d.turn = 0; d.look = [Math.floor(t * 1.6) % 2 ? 0.9 : 0, 0]; } }
  if (id === "lotsOf") { d.mood = "nervous"; d.armR = arm(150, 40); d.turn = 0; d.look = [0.8, 0]; }
  if (id === "inHead") { r.mood = "deadpan"; v.mood = "deadpan"; }
  if (id === "wasMe") { d.mood = t > 0.45 ? "shock" : "nervous"; d.turn = -0.2; d.armL = d.armR = arm(130, 60); }
  if (id === "ownShop") { r.mood = "shock"; r.armR = arm(72, 60); }
  if (id === "upset") { d.mood = "sad"; d.turn = -0.2; }
  if (id === "gotYou") { r.mood = t < 0.6 ? "deadpan" : "happy"; r.armR = arm(80, 30); d.mood = "sad"; v.mood = "neutral"; }
  return <BackRoom t={T} lamp={false}><g transform="translate(960 290)"><Corkboard faces={[mug(WALTER_FRESH_OUT), mug(MOM), mug(DAD_FRESH), mug(BITER, { flags: { cut: 1 } }), mug(GUS_RUN, { flags: { n: 0 } }), <Pigeon x={-12} y={44} scale={0.85} t={0.5} toupee />]} /></g>
    <P s={DEZ_COAT} T={T} p={d} /><P s={VINCE_COAT} T={T} p={v} /><P s={RASMID} T={T} p={r} /></BackRoom>; };

/** Nine years ago, in the same chair. */
const memory = (c: Ctx) => { const { t, T } = c, done = t > 0.5 + len("d08") + 0.1;
  return <Barbershop t={T} bird="none"><BarberChair x={960} /><P s={DEZ} T={T} p={{ x: 960, y: 900, seated: true, turn: 0, mood: done ? "sad" : "happy", look: done ? [0, 0] : [-0.5, -0.3], armL: arm(58, 104, <g transform="scale(.8)"><HandMirror /></g>), armR: done ? arm(20, 20, <Clippers />) : arm(148 + Math.sin(t * 28) * 5, 16, <Clippers on t={t} />, -30), mouth: done ? "O" : "X" }} />
    {!done && [...Array(9)].map((_, i) => { const p = (t * 1.1 + rnd(i)) % 1; return <g key={i} transform={`translate(${860 + rnd(i + 3) * 230} ${400 + p * 500}) rotate(${p * 300 + i * 50}) scale(${0.3 + rnd(i + 8) * 0.25})`}><Tuft fill="#43313a" /></g>; })}
    {done && [...Array(10)].map((_, i) => { const p = (t * 1.5 + i / 5) % 1, k = i % 2 ? 1 : -1; return <Cut key={i} d="M0,-16 Q14,6 0,12 Q-14,6 0,-16z" fill="#7fd0f0" lift={2} transform={`translate(${960 + k * (46 + p * 70)} ${560 + p * p * 330}) scale(1.4)`} />; })}
    <path d={rect(-1500, -1500, 5000, 4500)} fill="#c98a3a" opacity={0.3} /></Barbershop>; };

const cutting = (c: Ctx) => { const { t, T } = c;
  return <Barbershop t={T} bird="none"><BarberChair x={960} /><P s={DEZ_SEAT} T={T} p={{ x: 960, y: 900, seated: true, turn: 0, mood: t < 1.6 ? "nervous" : "bliss", look: [0, -0.9] }} /><Step x={650} />
    <P s={RASMID} T={T} p={{ x: 650, y: 822, turn: 0.6, mood: "suspicious", look: [0.9, 0.1], ...REST, armR: arm(128 + Math.sin(t * 26) * 5, 8, <Clippers on t={t} />, 60) }} /><P s={VINCE_FRESH} T={T} p={{ x: 1300, y: 932, turn: -0.5, mood: "happy", ...REST, armL: arm(60, 100, <Phone />) }} />
    {[...Array(9)].map((_, i) => { const p = (t * 1.1 + rnd(i)) % 1; return <g key={i} transform={`translate(${860 + rnd(i + 3) * 230} ${430 + p * 470}) rotate(${p * 300 + i * 50}) scale(${0.26 + rnd(i + 8) * 0.22})`}><Tuft fill="#43313a" /></g>; })}</Barbershop>; };
const starred = (c: Ctx) => { const { b, t, T } = c, cry = b.id === "hairspray";
  return <Barbershop t={T} bird="none"><Rays t={t} x={960} y={420} /><BarberChair x={960} /><P s={DEZ_STAR_SEAT} T={T} p={{ x: 960, y: 900, seated: true, turn: cry ? -0.4 : 0, mood: cry ? "happy" : "proud", look: cry ? [-0.8, 0] : [0, 0] }} />
    <P s={RASMID} T={T} p={{ x: 620, y: 932, turn: cry ? (t > 0.8 ? 0 : -0.5) : 0.4, mood: cry ? "sad" : "smug", ...REST, ...say(c, "rasmid"), armL: cry ? arm(30, 118) : arm(46, -92), armR: arm(62, 74, <Clippers />) }} />
    {cry && [...Array(4)].map((_, i) => { const p = (t * 0.7 + i / 2) % 1; return <Cut key={i} d="M0,-14 Q12,6 0,10 Q-12,6 0,-14z" fill="#7fd0f0" lift={2} transform={`translate(${620 + (i % 2 ? 48 : -48)} ${596 + p * 140}) scale(1.2)`} />; })}
    <P s={VINCE_FRESH} T={T} p={{ x: 1320, y: 932, turn: -0.5, mood: "proud", ...REST, armL: arm(120, 40) }} />{!cry && <Glints t={t} at={[[790, 300], [1130, 330], [1080, 470]]} />}</Barbershop>; };

const peck = (c: Ctx) => { const { b, t, T } = c, id = b.id, n = id === "birdFive" ? Math.max(0, Math.min(5, Math.floor((t - 0.4) / 0.35) + 1)) : 5, hit = id === "birdFive" && t > 0.35 && t < 1.95 && (t - 0.4) % 0.35 < 0.12;
  return <Barbershop t={T} bird="none"><g transform="translate(1680 520)"><Cut d={rect(-84, -118, 168, 236, 18)} fill="#25212b" lift={7} /><rect x={-72} y={-102} width={144} height={204} fill="#fbf6e9" />{[0, 1, 2, 3, 4].map((i) => <Star key={i} x={-52 + i * 26} y={-10} s={0.26 * (i === n - 1 && hit ? 1.4 : 1)} fill={i < n ? "#f2c53d" : "#d3ccba"} />)}<Letters x={0} y={-52} size={24} fill="#c94438" lift={0}>RATE US</Letters><Letters x={0} y={58} size={30} fill="#2c2833" lift={0}>{n === 5 ? "COO!" : ""}</Letters></g>
    <Pigeon x={1490 + (hit ? 22 : 0)} y={640} scale={1.6} dir={1} rot={hit ? 9 : 0} t={T} toupee />
    {!(id === "birdFive" && t < 2.3) && <><P s={DEZ_STAR} T={T} p={{ x: 1000, y: 932, turn: id === "lying" && t > 0.9 ? 0 : 0.5, mood: "suspicious", ...REST, ...say(c, "dez"), look: [0.8, 0] }} /><P s={RASMID} T={T} p={{ x: 1270, y: 932, turn: 0.4, mood: id === "lying" ? "deadpan" : "happy", ...REST, ...say(c, "rasmid"), look: id === "lying" ? [-0.8, 0] : [0.7, 0] }} /></>}</Barbershop>; };

const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), s = tall ? 0.92 : 1, base = tall ? 700 : 540, swap = pop(t, 1.5, 0.25);
  const slot = (i: number) => tall ? { x: [-340, 340, 0, -200, 200][i], y: base + (i < 3 ? -370 : 60) } : { x: [-740, -370, 0, 370, 740][i], y: base };
  const dance = (i: number): Pose => ({ ...slot(i), y: slot(i).y + ((n + i) % 2 ? -26 : 0), scale: s, turn: (n + i) % 2 ? 0.5 : -0.5, lean: (n + i) % 2 ? 6 : -6, mood: "proud", armL: arm((n + i) % 2 ? 150 : 40, 30), armR: arm((n + i) % 2 ? 40 : 150, 30) });
  return <g><Sunburst t={T} a="#a8362f" b="#bb4239" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -350} size={tall ? 170 : 140} fill="#fbf3de" lift={9} rot={-2}>{tall ? "LEAVE US" : "LEAVE US A REVIEW"}</Letters>{tall && <Letters x={0} y={-490} size={140} fill="#fbf3de" lift={9} rot={-2}>A REVIEW</Letters>}
    {swap > 0 && <g transform={`translate(0 ${tall ? -370 : -205}) rotate(-2) scale(${swap})`}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} x={(i - 2) * (tall ? 160 : 170)} y={0} s={(tall ? 1.5 : 1.55) + ((n + i) % 2 ? 0.1 : 0)} rot={(n + i) % 2 ? 6 : -6} />)}</g>}</g>
    <P s={VINCE_FRESH} T={T} p={dance(0)} /><P s={DEZ_STAR} T={T} p={dance(1)} /><P s={MOM} T={T} p={dance(3)} /><P s={GUS_RUN} T={T} p={{ ...dance(4), flags: { n: 0 } }} /><P s={RASMID} T={T} p={{ ...dance(2), mood: "smug" }} />
    <Pigeon x={tall ? 0 : 190} y={(tall ? 830 : 545) + (n % 2 ? -13 : 0)} scale={tall ? 2 : 1.35} t={T} toupee /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { phone: phone(false), phone2: phone(true), screen1, screen2, screen3, screen4, flood, title, walk, coat, ask: ask(WALTER_FRESH_OUT, "walter"), askMom: ask(MOM, "mom"), askDad: ask(DAD_FRESH, "dad"), askKid: ask(BITER, "kid"), askGus: ask(GUS_RUN, "gus"), askBird: ask(null, "bird"), board, memory, cutting, starred, peck, endCard, black: () => null };
