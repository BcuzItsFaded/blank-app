import React from "react";
import { SHOW } from "../../show";
import { lerp, pick, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt, Placed } from "../../engine/timeline";
import { Arm, Character, Pose } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, Tuft } from "../../rig/props";
import { Barbershop, BarberChair, Exterior, WaitingChair } from "../../sets/Barbershop";
import { BalloonHead, Classroom, Desk, Office, Room, Sunburst, VinceShop } from "../../sets/Places";
import { DEZ, GUS, WALTER } from "../demo/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { ShopScene } from "../demo/Demo";
import { direct } from "../demo/direction";
import { voices } from "./beats";
import { BOSS, DEZ_SHIRT, GUS_GLUE, INSPECTOR, KID, MOM, VINCE, WALTER_WORK } from "./cast";

export type Ctx = { b: Placed; t: number; T: number; all: Placed[]; tall: boolean };
export const arm = (shoulder: number, elbow: number, prop?: React.ReactNode, propAngle = 0): Arm => ({ shoulder, elbow, prop, propAngle });
export const REST = { armL: arm(12, 8), armR: arm(12, 8) }, HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
export const swing = (t: number, k = 9) => ({ armL: arm(24 + Math.sin(t * k) * 30, 40), armR: arm(24 - Math.sin(t * k) * 30, 40) });
export const flail = (t: number) => ({ armL: arm(140 + Math.sin(t * 22) * 22, 20), armR: arm(140 - Math.sin(t * 22) * 22, 20) });
/** Speech for one character: mouth, bleep cover, and a nod while talking. */
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const done = (b: Placed, all: Placed[], id: string) => b.from > all.find((x) => x.id === id)!.from;

const sketch = (c: Ctx) => {
  const { b, t, T, all } = c, gone = done(b, all, "gusLeaves");
  return <ShopScene s={direct(b, t, T, all)} t={t} T={T} shop={{ bird: gone ? "none" : done(b, all, "theCut") ? "sill" : "street" }}>
    {gone && <Pigeon x={650} y={815} scale={1.5} dir={1} t={T} />}
  </ShopScene>;
};

const openStreet = (c: Ctx) => {
  const { b, t, T } = c, ad = b.id === "vinceAd";
  return <Exterior t={b.id === "open" ? t : 9}>
    <VinceShop />
    <Pigeon x={700 + Math.floor(t * 4) * 9} y={948} scale={0.8} t={T} walk />
    <Character s={VINCE} time={T} p={{ x: 2130, y: 935, turn: ad ? 0 : -0.7, mood: ad && t > 2.9 ? "proud" : "smug", ...say(c, "vince"), ...(ad ? { armL: arm(46, -92), armR: arm(50, t > 2.3 ? 112 : -92) } : HIPS) }} />
    {ad && t > 2.95 && <Cut d="M0,-34 L7,-7 L34,0 L7,7 L0,34 L-7,7 L-34,0 L-7,-7z" fill="#fff" transform={`translate(2146 668) rotate(${t * 90}) scale(${1 - ramp(t, 3.1, 3.6) * 0.6})`} />}
  </Exterior>;
};

/** The same three barbers open every episode. */
const CREW = [VINCE_FRESH, RASMID, DEZ_FRESH];
const title = ({ t, T, tall }: Ctx) => {
  const beat = 60 / 168, a = pop(t, 0.05, 0.3), z = pop(t, beat * 4, 0.3), up = (n: number) => (1 - pop(t, beat * n, 0.3)) * 700, stomp = t > beat * 13;
  const y = tall ? -420 : -190, bob = Math.floor(t / beat) % 2 ? -14 : 0, base = tall ? 760 : 560, gap = tall ? 325 : 400;
  const snip = Math.floor(t / beat) % 2 ? 30 : 9;
  return <g><Sunburst t={T} a="#1f8a8a" b="#2a9d97" />
    <g transform={`translate(${tall ? 40 : SHOW.wide.scissors} ${tall ? -790 : -225}) rotate(${tall ? 90 : 0}) scale(${tall ? 0.95 : 0.74})`}>{[-1, 1].map((k) => <g key={k} transform={`rotate(${k * snip})`}><Cut d={`M-10,0 L-16,-230 Q0,-270 16,-230 L10,0z`} fill="#c9ced6" lift={5} /><Cut d={oval(k * -40, 92, 42, 56)} fill="#d8402f" lift={5} /><path d={oval(k * -40, 92, 21, 32)} fill="#1f8a8a" /></g>)}<Cut d={oval(0, 0, 14)} fill="#f2c53d" /></g>
    {tall ? <><g transform={`translate(0 ${y}) scale(${a})`}><Letters x={0} y={60} size={SHOW.tall.first.size} fill="#f2c53d" lift={16} rot={-3}>{SHOW.first}</Letters></g><g transform={`translate(0 ${y + 300}) scale(${z})`}><Letters x={0} y={60} size={SHOW.tall.second.size} fill="#fbf3de" lift={16} rot={2}>{SHOW.second}</Letters></g></>
      : <><g transform={`translate(${SHOW.wide.first.x} ${y}) scale(${a})`}><Letters x={0} y={90} size={SHOW.wide.first.size} fill="#f2c53d" lift={14} rot={-3}>{SHOW.first}</Letters></g><g transform={`translate(${SHOW.wide.second.x} ${y}) scale(${z})`}><Letters x={0} y={90} size={SHOW.wide.second.size} fill="#fbf3de" lift={14} rot={2}>{SHOW.second}</Letters></g></>}
    <Character s={CREW[0]} time={T} p={{ x: -gap, y: base + up(6) + bob, turn: 0.3, mood: stomp ? "shock" : "deadpan", ...REST, scale: 1.05 }} />
    <Character s={CREW[2]} time={T} p={{ x: gap, y: base + up(8) - bob, turn: -0.3, mood: stomp ? "shock" : "happy", ...REST, scale: 1.05 }} />
    <Character s={CREW[1]} time={T} p={{ x: 0, y: base + up(10) + bob, mood: "smug", armL: arm(46, -92), armR: arm(tall ? 34 : 60, tall ? 112 : 90, <Clippers on={t > beat * 11} t={t} />), scale: 1.15 }} />
    {t > beat * 12 && <Pigeon x={tall ? 0 : 750} y={base - (tall ? 575 : 20)} scale={tall ? 1.3 : 1.9} dir={-1} t={T} />}
  </g>;
};

const school = (c: Ctx) => {
  const { b, t, T } = c, second = b.id === "schoolPop", popped = second && t >= 0.5, wob = Math.floor(t * 12) % 2 ? 2 : -2;
  return <Classroom>
    <Character s={DEZ} time={T} p={{ x: 1090, y: 932, turn: popped && t > 1.1 ? 0 : -0.8, mood: popped ? (t > 1.5 ? "nervous" : "shock") : "happy", armL: popped ? arm(20, 20) : arm(72, 18 + wob * 2, <Clippers on t={t} />, 200), armR: arm(16, 10), headY: popped && t < 0.8 ? -16 : 0 }} />
    <g transform="translate(1090 402) rotate(-4)"><Cut d="M-74,18 L74,18 L66,56 L-66,56z" fill="#25212b" lift={4} /><Cut d="M0,-42 L150,4 L0,50 L-150,4z" fill="#38334a" lift={6} /><path d="M0,4 L112,16 V62" stroke="#f2c53d" strokeWidth={6} fill="none" /><Cut d={rect(103, 58, 18, 32, 4)} fill="#f2c53d" lift={2} /></g>
    <Cut d={rect(700, 784, 230, 24, 5)} fill="#8c5a3c" lift={6} /><Cut d={rect(724, 808, 18, 124)} fill="#7a4a2e" lift={3} /><Cut d={rect(888, 808, 18, 124)} fill="#7a4a2e" lift={3} /><Cut d={rect(786, 744, 60, 42, 8)} fill="#c9ced6" lift={4} />
    {!popped ? <g transform={`translate(816 ${606 + wob})`}><BalloonHead foam /></g> : t < 0.92 && <g transform="translate(816 606)"><Cut d="M0,-190 L38,-70 L150,-140 L84,-26 L200,10 L82,44 L130,160 L22,84 L-30,190 L-48,74 L-170,120 L-90,18 L-200,-40 L-80,-56 L-110,-160 L-24,-80z" fill="#f2c53d" lift={8} /><Letters x={0} y={26} size={86} fill="#d8402f">POP!</Letters></g>}
    {popped && <g fill="#fbfaf4">{[[1040, 560, 34], [1096, 648, 42], [1140, 540, 26], [1060, 706, 30], [1010, 640, 22], [1120, 780, 34]].map(([x, y, r], i) => <Cut key={i} d={`${oval(x, y, r, r * 0.8)}${oval(x + r * 0.7, y + r * 0.4, r * 0.6)}`} fill="#fbfaf4" lift={4} />)}</g>}
    {second && t > 1.2 && <g transform={`translate(${lerp(300, 800, pop(t, 1.2, 0.25))} 560) rotate(-6)`}><Cut d={rect(-900, 40, 800, 74)} fill="#7a4a86" lift={6} /><Cut d={rect(-100, -130, 220, 280)} fill="#fbf6e9" lift={8} /><Letters x={10} y={86} size={250} fill="#d8402f" lift={0}>F</Letters><Cut d={oval(-98, 76, 34, 38)} fill="#e9a98c" lift={4} /></g>}
  </Classroom>;
};

const office = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, off = id === "hatOff" ? pop(t, 0.6, 0.2) : id === "putBack" ? 1 - ramp(t, 0.92, 1.08) : 0;
  const boss = id === "office" ? lerp(1700, 1200, ramp(t, 1.5, 2.1)) : 1200;
  return <Office t={T}>
    <Character s={BOSS} time={T} p={{ x: boss, y: 936, turn: -0.7, walk: id === "office" && t > 1.5 && t < 2.1 ? t * 3 : undefined, mood: id === "hatOff" ? (t > 1.9 ? "shock" : "deadpan") : id === "putBack" ? (t > 0.95 ? "deadpan" : "shock") : "suspicious", ...say(c, "boss"), ...(id === "loseHat" ? { armL: arm(60, 40), armR: arm(46, -92) } : HIPS), look: [-0.7, 0] }} />
    <Character s={WALTER_WORK} time={T} p={{ x: 860, y: 936, turn: id === "office" && t < 1.7 ? 0 : 0.6, mood: id === "hatOff" ? "sad" : id === "office" ? "proud" : id === "putBack" && t > 1.2 ? "deadpan" : "neutral", look: id === "office" && t < 1.7 ? [0, 0.6] : [0.7, 0], armL: arm(20, -30), armR: off > 0.05 ? arm(150, 6) : arm(20, -30), squash: id === "putBack" && t > 1.08 && t < 1.25 ? 0.92 : 1, flags: { mowed: true, hat: -150 * off, hatT: T } }} />
    <Desk x={860} />
  </Office>;
};

const Bed: React.FC = () => <g><Cut d={rect(560, 560, 26, 380, 8)} fill="#7a4a2e" lift={5} /><Cut d={rect(1010, 760, 24, 180, 8)} fill="#7a4a2e" lift={5} /><Cut d="M560,790 Q700,742 830,770 T1030,790 L1044,1016 H552z" fill="#4d8fd6" lift={8} /><Cut d="M562,790 Q700,742 830,770 T1030,790 L1032,828 Q820,790 560,836z" fill="#fbf6e9" lift={4} />{[640, 760, 880, 980].map((x, i) => <Cut key={x} d={oval(x, 872 + (i % 2) * 22, 18)} fill="#f2c53d" lift={0} />)}</g>;
const bedroom = (c: Ctx) => {
  const { t, T, b } = c;
  return <Room wall="#8a78b0" stripe="#8370a9" weather="rain" t={T} inWindow={<Pigeon x={1110} y={526} scale={1.25} dir={-1} t={T} />}>
    <Cut d={rect(590, 470, 420, 330, 40)} fill="#8c5a3c" lift={8} /><Cut d={rect(640, 530, 320, 190, 60)} fill="#fbf6e9" lift={6} />
    <Character s={{ ...WALTER, bodyFill: "#6fae8f", costume: undefined }} time={T} p={{ x: 800, y: 966, seated: true, mood: b.id === "propeller" ? (t < 0.4 ? "deadpan" : "angry") : "deadpan", ...say(c, "walter"), look: b.id === "propeller" && t > 0.3 ? [0, -0.95] : [0, 0], flags: { mowed: true, hat: 0, hatT: T } }} />
    <Bed />
    <path d={rect(-900, -900, 3800, 3000)} fill="#141c4a" opacity={0.4} />
    <path d="M1022,524 L1248,524 L1120,1200 L500,1200z" fill="#cfe0ff" opacity={0.1} />
  </Room>;
};

const snowStreet = ({ t, T }: Ctx) => <Exterior t={9} snow car={false}><VinceShop snow />
  <Pigeon x={1000 - Math.floor(t * 4) * 10} y={948} scale={1.1} dir={-1} t={T} walk />
</Exterior>;

/** Kid in the chair. `turnBy` counts turns; a paper chair can only squash and flip, so that is how it spins. */
const Seat: React.FC<{ turnBy?: number; children: React.ReactNode }> = ({ turnBy, children }) => {
  const k = turnBy === undefined ? 1 : Math.cos(turnBy * Math.PI * 2);
  return <g transform={`translate(1040 0) scale(${Math.abs(k) < 0.16 ? 0.16 * (Math.sign(k) || 1) : k} 1) translate(-1040 0)`}>{children}</g>;
};
const shop2 = (c: Ctx) => {
  const { b, t, T, all } = c, id = b.id, since = (x: string) => b.from >= all.find((y) => y.id === x)!.from;
  const inspector = since("inspect"), family = since("picture") && !inspector && !(id === "sameTime" && t > 0.45), rolled = since("roll");
  const dez: Pose = { x: 1335, y: 932, turn: -0.7, mood: "happy", ...REST, ...say(c, "dez") };
  const kid: Pose = { x: 1040, y: 846, scale: 0.82, seated: true, turn: -0.2, mood: rolled ? "proud" : "happy", ...say(c, "kid"), flags: { roll: rolled, cape: true } };
  const mom: Pose = { x: 790, y: 932, turn: 0.7, mood: "suspicious", ...HIPS, ...say(c, "mom") };
  const insp: Pose = { x: 790, y: 932, turn: 0.6, mood: "suspicious", ...say(c, "inspector"), armL: arm(30, -80), armR: arm(16, 10), flags: {} };
  let turns: number | undefined, bird: React.ReactNode = null, vince = 0;
  const sit = <Pigeon x={1040} y={806} scale={2.1} dir={-1} t={T} cape />;
  switch (id) {
    case "told": dez.turn = t < 1.5 ? -0.8 : 0; dez.mood = "proud"; dez.armL = arm(pop(t, 0.05) * 92, 12); break;
    case "july2": dez.mood = pick(t, [[0, "proud"], [0.9, "neutral"], [1.3, "shock"]]); dez.turn = 0; dez.look = t > 1.3 ? [0, -0.95] : [0, 0]; break;
    case "whoSaid": dez.mood = "suspicious"; dez.turn = pick(t, [[0, 0], [1.1, -0.8], [1.5, 0.8], [1.9, 0]]); dez.look = [dez.turn ?? 0, -0.95]; break;
    case "picture": kid.mood = "smug"; kid.look = [0.6, 0]; mom.armR = arm(60, 60); dez.mood = "happy"; break;
    case "cheap": kid.mood = "smug"; kid.turn = 0.7; kid.look = [0.7, -0.2]; break;
    case "pro": dez.mood = "smug"; dez.turn = pick(t, [[0, -0.6], [0.8, 0]]); dez.armR = arm(pop(t, 0.05) * 58, 88, <Clippers on={t > 1.1} t={t} />, -8); break;
    case "lever": {
      const snap = t > 0.75; dez.turn = -0.8; dez.look = [-0.8, 0.8]; dez.armL = snap ? arm(60, 70, <g transform="rotate(200)"><Cut d={rect(-7, 0, 14, 96, 5)} fill="#c9ced6" /><Cut d={oval(0, 100, 17)} fill="#d8402f" /></g>) : arm(50, 0);
      dez.mood = snap ? "shock" : "happy"; kid.look = [0.8, 0.5]; kid.mood = snap ? "neutral" : "happy"; mom.mood = snap ? "shock" : "neutral"; break;
    }
    case "spin": turns = 0.4 * t + 1.25 * t * t; kid.mood = t < 0.5 ? "shock" : "proud"; kid.mouth = t > 0.6 ? "A" : "X"; Object.assign(dez, flail(t)); dez.mood = "shock"; dez.mouth = "A"; dez.x = 1360 + Math.sin(t * 16) * 14; dez.armL = arm(74, 20, <Clippers on t={t} />, 200); mom.mood = "shock"; mom.mouth = "A"; mom.armL = arm(120, 60); mom.armR = arm(120, 60); break;
    case "slowmo": turns = t * 0.22 + 0.06; kid.mood = "bliss"; dez.mood = "shock"; dez.lean = lerp(0, -26, ramp(t, 0.2, 2)); dez.x = lerp(1390, 1300, ramp(t, 0, 2.6)); dez.armL = arm(lerp(50, 96, ramp(t, 0, 1.2)), 6); dez.armR = arm(lerp(20, 130, ramp(t, 0, 1.4)), 10); if (t > 0.75 && t < 2.5) dez.mouth = t > 1.0 ? "A" : "O"; mom.mood = "shock"; mom.mouth = "A"; mom.armL = arm(120, 60); mom.armR = arm(120, 60); break;
    case "roll": kid.turn = 0; kid.tilt = t < 0.6 ? Math.sin(t * 20) * 10 : 0; kid.look = t < 0.6 ? [Math.sin(t * 24), Math.cos(t * 24)] : [0, 0]; kid.mood = t < 0.6 ? "neutral" : "proud"; mom.mood = "shock"; dez.mood = "nervous"; break;
    case "again": kid.turn = 0; kid.headY = Math.floor(t * 6) % 2 * -14; kid.y = 846 - Math.floor(t * 6) % 2 * 12; mom.mood = "angry"; dez.mood = "nervous"; break;
    case "rant": {
      const sweet = t > 9.5; mom.mood = sweet ? "happy" : "angry"; mom.turn = sweet ? 0.3 : 0.7; mom.headY = sweet ? 0 : Math.floor(t * 7) % 2 * 6;
      const k = Math.floor(t * 3.2); mom.armL = sweet ? arm(46, -92) : arm(40 + rnd(k) * 90, 40 + rnd(k + 5) * 60); mom.armR = sweet ? arm(50, 110) : arm(50 + rnd(k + 9) * 70, 30 + rnd(k + 3) * 60);
      dez.mood = t > 5.5 && t < 6.3 ? "nervous" : "neutral"; dez.headY = Math.floor(t * 4) % 2 * 12; dez.armL = arm(30, -100); dez.armR = arm(30, -100); kid.turn = 0; kid.look = [Math.sin(t * 5) > 0 ? -0.8 : 0.8, 0]; kid.tilt = Math.sin(t * 5) * 9; break;
    }
    case "sameTime": dez.turn = t < 0.8 ? -0.8 : 0; dez.mood = t < 0.8 ? "nervous" : "proud"; dez.armR = arm(t > 0.8 ? 60 : 12, t > 0.8 ? 100 : 8); break;
    case "inspect": insp.turn = t < 0.4 ? 0.6 : 0; insp.armR = arm(50, 90); vince = ramp(t, 1.4, 1.65); bird = sit; break;
    case "pigeonQ": insp.turn = 0.8; insp.look = [0.9, 0.2]; insp.mood = "shock"; insp.armR = arm(pop(t, 0.3) * 84, 8); vince = 1; bird = sit; break;
    case "twoOclock": dez.mood = pick(t, [[0, "neutral"], [0.9, "proud"]]); dez.turn = pick(t, [[0, -0.6], [1, 0]]); dez.armL = arm(t > 0.3 ? 70 : 12, 16); bird = sit; break;
    case "finished": insp.mood = "angry"; insp.armR = arm(100 + Math.floor(t * 6) % 2 * 24, 50); vince = 1; bird = sit; break;
    case "snatch": {
      const got = t >= 0.75, p = got ? ramp(t, 0.85, 1.6) : ramp(t, 0.1, 0.75);
      bird = <Pigeon x={got ? lerp(800, 250, p) : lerp(1300, 800, p)} y={got ? lerp(470, 60, p) : lerp(420, 470, p)} scale={1.8} dir={-1} t={t} fly toupee={got} />;
      insp.flags = { bald: got }; insp.mood = got ? "shock" : pick(t, [[0, "angry"], [0.4, "shock"]]); insp.turn = got ? (t > 1.4 ? -0.6 : 0) : 0.7; insp.look = got ? [t > 1.4 ? -0.8 : 0, -0.9] : [0.8, -0.8]; if (got) { insp.armL = arm(150, 30); insp.armR = arm(150, 30); } vince = 1 - ramp(t, 0.9, 1.1); break;
    }
  }
  return <Barbershop t={T} weather="snow" bird="none" atWindow={vince > 0 && <Character s={VINCE} time={T} p={{ x: 582, y: 790 + (1 - vince) * 360, turn: 0.4, mood: "smug", armR: arm(150, 20 + Math.sin(T * 9) * 16), look: [0.8, 0] }} />}>
    <WaitingChair x={430} /><WaitingChair x={660} />
    {!inspector && <Pigeon x={660} y={815} scale={1.7} dir={1} t={T} />}
    <Seat turnBy={turns}><BarberChair x={1040} />{family && <Character s={KID} p={kid} time={T} />}</Seat>
    <Character s={DEZ_SHIRT} p={dez} time={T} />
    {family && <Character s={MOM} p={mom} time={T} />}
    {inspector && id !== "twoOclock" && <Character s={INSPECTOR} p={insp} time={T} />}
    {bird}
    {(id === "spin" || id === "slowmo") && [...Array(id === "spin" ? 22 : 18)].map((_, i) => { const slow = id === "slowmo", a = slow ? t * 0.35 + rnd(i) * 6 : t * 5 + i, r = slow ? 170 + rnd(i + 3) * 260 : 150 + ((t * 300 + i * 40) % 420); return (slow || t > 0.7) && <g key={i} transform={`translate(${1040 + Math.cos(a) * r} ${560 + Math.sin(a) * r * 0.55 - (slow ? 0 : 60)}) rotate(${a * 90}) scale(${0.2 + rnd(i + 8) * 0.25})`}><Tuft fill="#a86a35" /></g>; })}
    {id === "spin" && t > 0.4 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${820 - i * 18},${600 + i * 62} q220,${46 + (Math.floor(t * 12) + i) % 3 * 12} 440,0`} stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.55} strokeDasharray={`${90 + i * 30} 60`} strokeDashoffset={-t * 900} />)}
  </Barbershop>;
};

const chase = ({ b, t, T, tall }: Ctx) => {
  const run = (x: number, dir: 1 | -1, i: number): Pose => ({ x, y: 940, turn: 0.85 * dir, lean: 11 * dir, walk: t * 6 + i * 0.4, mood: "shock", mouth: Math.floor(t * 5 + i) % 2 ? "A" : "E" });
  let cast: React.ReactNode;
  if (b.id === "chase1") {
    const x = (i: number) => (tall ? 300 : -100) - i * 250 + t * (tall ? 780 : 860);
    cast = <><Pigeon x={x(-0.4)} y={470 + Math.sin(t * 8) * 26} scale={1.6} t={t} fly toupee />
      <Character s={GUS} time={T} p={{ ...run(x(3.3), 1, 3), ...swing(t, 18), flags: { tuft: 0 }, mood: "neutral" }} /><Character s={MOM} time={T} p={{ ...run(x(2.2), 1, 2), ...flail(t), mood: "angry" }} />
      <Character s={DEZ_SHIRT} time={T} p={{ ...run(x(1.2), 1, 1), ...flail(t) }} /><Character s={INSPECTOR} time={T} p={{ ...run(x(0.2), 1, 0), ...flail(t), mood: "angry", flags: { bald: true } }} /></>;
  } else if (b.id === "chase2") {
    const x = (i: number) => (tall ? 1650 : 2050) + i * 250 - t * (tall ? 820 : 960);
    cast = <><Character s={GUS} time={T} p={{ ...run(x(0), -1, 3), ...swing(t, 18), flags: { tuft: 0 } }} /><Character s={MOM} time={T} p={{ ...run(x(0.95), -1, 2), ...flail(t) }} />
      <Character s={INSPECTOR} time={T} p={{ ...run(x(1.85), -1, 0), ...flail(t), flags: { bald: true } }} /><Character s={DEZ_SHIRT} time={T} p={{ ...run(x(2.75), -1, 1), ...flail(t) }} />
      <Pigeon x={x(4.3)} y={690 + Math.sin(t * 8) * 30} scale={3} dir={-1} t={t} fly toupee /></>;
  } else {
    const splat = b.id === "splat", p = splat ? 1 : ramp(t, 0, 2.9), x = lerp(1330, 1880, p), y = splat ? (t < 0.17 ? 780 : 884) : 780 - Math.sin(p * Math.PI * 0.8) * 190;
    cast = <><Pigeon x={splat ? 2170 : lerp(1770, 2290, p)} y={splat ? 340 : lerp(520, 430, p)} scale={1.7} t={splat ? t : t * 0.3} fly toupee />
      <g transform={`translate(${x} ${y}) rotate(${splat && t >= 0.17 ? 90 : lerp(48, 82, p)}) translate(0 220)`}>
        <Character s={DEZ_SHIRT} time={T} p={{ x: 0, y: 0, seated: true, mood: splat ? (t > 0.7 ? "deadpan" : "shock") : "angry", mouth: splat ? "X" : "A", look: [0, -0.8], armL: arm(168, 4), armR: arm(168, 4), squash: splat && t < 0.4 && t >= 0.17 ? 0.88 : 1 }} /></g>
      {splat && t >= 0.17 && t < 0.75 && [...Array(12)].map((_, i) => <Cut key={i} d={oval(1880 + (i - 6) * 60 * (1 + t), 930 - Math.sin((t - 0.17) * 5.4) * (60 + rnd(i) * 130), 16 + rnd(i + 2) * 14)} fill="#fbf8ee" lift={3} />)}</>;
  }
  return <Exterior t={b.id === "dive" ? t * 0.25 : t} snow car={false}><VinceShop snow />{cast}</Exterior>;
};

const bust = (c: Ctx) => {
  const { b, t, T } = c, id = b.id;
  return <Exterior t={9} snow car={false}><VinceShop snow closed={id === "closed" ? ramp(t, 0.3, 0.5) : undefined} />
    {id !== "closed" && <><Character s={INSPECTOR} time={T} p={{ x: 1850, y: 936, turn: 0.7, mood: "angry", ...say(c, "inspector"), armL: arm(46, -92), armR: arm(t > 3 && id === "shutDown" ? 130 : 84, 10), flags: { bald: true } }} />
      <Character s={VINCE} time={T} p={{ x: 2130, y: 936, turn: id === "vinceOh" ? 0 : -0.6, mood: "nervous", ...say(c, "vince"), armL: arm(50, 80), armR: arm(50, 80), look: id === "vinceOh" && t < 0.35 ? [0, -0.95] : [-0.5, 0] }} />
      <Pigeon x={2140} y={402} scale={1.35} dir={-1} t={T} toupee /></>}
    {id === "closed" && <><Character s={VINCE} time={T} p={{ x: 2570, y: 936, turn: -0.7, mood: "sad", ...REST, look: [-0.7, -0.5] }} /><Pigeon x={1830} y={948} scale={1.5} t={T} toupee /></>}
  </Exterior>;
};

const winner = (c: Ctx) => {
  const { b, t, T } = c, up: [number, number] = [0, -0.95], hear = b.id !== "best";
  return <Exterior t={9} snow car={false}><VinceShop snow closed={1} />
    <Character s={DEZ_SHIRT} time={T} p={{ x: 850, y: 940, turn: 0, mood: hear ? "suspicious" : "proud", ...say(c, "dez"), ...(hear ? { armL: arm(46, -92), armR: arm(70, 100) } : HIPS), look: hear ? up : [0, 0] }} />
    <Character s={WALTER_WORK} time={T} p={{ x: 1130, y: 940, turn: b.id === "seriously" ? -0.5 : 0, mood: hear ? "shock" : "proud", ...REST, look: hear ? up : [0, 0], flags: { mowed: true, hat: 0, hatT: T } }} />
    <Pigeon x={985} y={950} scale={1.45} dir={b.id === "drama" ? -1 : 1} t={T} toupee />
  </Exterior>;
};

const endCard = ({ t, T, tall }: Ctx) => {
  const beat = 60 / 168, n = Math.floor(t / beat), bob = n % 2 ? -26 : 0, s = tall ? 0.92 : 1, base = tall ? 700 : 540;
  const slot = (i: number) => tall ? { x: [-340, 0, 340, -190, 190][i], y: base + (i < 3 ? -370 : 60) } : { x: -740 + i * 370, y: base };
  const dance = (i: number): Partial<Pose> & { x: number; y: number } => ({ ...slot(i), y: slot(i).y + ((n + i) % 2 ? -26 : 0), scale: s, turn: (n + i) % 2 ? 0.5 : -0.5, lean: (n + i) % 2 ? 6 : -6, mood: "proud", armL: arm((n + i) % 2 ? 150 : 40, 30), armR: arm((n + i) % 2 ? 40 : 150, 30) });
  return <g><Sunburst t={T} a="#d9862a" b="#e39a3a" />
    <g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -330} size={tall ? 150 : 150} fill="#fbf3de" lift={9} rot={-2}>{tall ? "FOLLOW" : "FOLLOW FOR MORE"}</Letters>{tall && <Letters x={0} y={-500} size={118} fill="#fbf3de" lift={9} rot={-2}>FOR MORE</Letters>}<Letters x={0} y={tall ? -350 : -170} size={tall ? 136 : 170} fill="#b8352b" lift={9} rot={-2}>{tall ? "BAD CUTS" : "BAD HAIRCUTS"}</Letters></g>
    <Character s={VINCE} time={T} p={{ ...dance(0), mood: "sad" }} /><Character s={DEZ_SHIRT} time={T} p={dance(1)} /><Character s={WALTER_WORK} time={T} p={{ ...dance(2), flags: { mowed: true, hat: 0, hatT: t } }} /><Character s={INSPECTOR} time={T} p={{ ...dance(3), flags: { bald: true } }} /><Character s={MOM} time={T} p={dance(4)} />
    <Pigeon x={tall ? 0 : 185} y={(tall ? 830 : 545) + bob * 0.5} scale={tall ? 2 : 1.35} t={T} toupee />
  </g>;
};

const gusHome = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, glue = id === "glue" ? 1 + [0.7, 1.25, 1.8].filter((x) => t >= x).length : 5, down = id === "slide" ? (t < 1.6 ? ramp(t, 0.5, 1.6) * 70 : 228) : id === "niceBeard" ? 228 : 0;
  const pat = id === "glue" && [0.7, 1.25, 1.8].some((x) => t >= x - 0.1 && t < x + 0.2);
  return <Room wall="#5f8a6b" stripe="#598264" weather="snow" t={T} inWindow={<Pigeon x={1110} y={526} scale={1.25} dir={-1} t={T} toupee />}>
    <Cut d={rect(560, 190, 220, 170)} fill="#c98f63" lift={7} /><Cut d={rect(576, 206, 188, 138)} fill="#bfe0ea" lift={0} /><clipPath id="portrait"><path d={rect(576, 206, 188, 138)} /></clipPath><g clipPath="url(#portrait)"><g transform="translate(670 322) scale(.48)"><Character s={GUS} time={9.3} p={{ x: 0, y: 330, seated: true, mood: "deadpan" }} /></g></g>
    <Character s={GUS_GLUE} time={T} p={{ x: 800, y: 950, mood: id === "slide" ? pick(t, [[0, "proud"], [0.6, "neutral"], [0.9, "shock"]]) : id === "niceBeard" ? (t < 1.5 ? "deadpan" : "proud") : id === "gorgeous" ? "smug" : "happy", ...say(c, "gus"), look: id === "slide" && t > 0.6 ? [0, -0.95] : [0, 0], armL: id === "gorgeous" ? arm(120, 110) : arm(30, -80), armR: pat ? arm(150, 30) : arm(40, 60), flags: { glue, slide: down } }} />
    <Cut d={rect(540, 800, 520, 28, 6)} fill="#c98f63" lift={7} /><Cut d={rect(560, 828, 480, 120)} fill="#a9714c" lift={5} />
    <g transform="translate(980 800)"><Cut d="M-34,0 L-34,-70 L-12,-92 L-8,-124 H8 L12,-92 L34,-70 V0z" fill="#fbf6e9" lift={5} /><Cut d={rect(-34, -56, 68, 40)} fill="#d8402f" lift={0} /><Letters x={0} y={-26} size={28} fill="#fbf6e9" lift={0}>GLUE</Letters></g>
    <g transform="translate(620 792) scale(.7)"><Tuft /></g>
    <path d={rect(-900, -900, 3800, 3000)} fill="#141c4a" opacity={0.16} />
  </Room>;
};

export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { sketch, openStreet, title, school, office, bedroom, snowStreet, shop2, chase, bust, winner, endCard, gusHome, black: () => null };
