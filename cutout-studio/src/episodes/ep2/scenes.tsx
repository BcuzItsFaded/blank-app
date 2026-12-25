import React from "react";
import { lerp, pick, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, Tuft } from "../../rig/props";
import { Barbershop, BarberChair, Exterior, WaitingChair } from "../../sets/Barbershop";
import { Desk, Office, VinceShop } from "../../sets/Places";
import { DEZ, GUS, WALTER } from "../demo/cast";
import { BOSS, INSPECTOR, KID, MOM, VINCE, WALTER_WORK } from "../pilot/cast";
import { arm, Ctx, flail, REST, scenes as pilot, swing } from "../pilot/scenes";
import { voices } from "./beats";
import { Broom, DEZ_APRON, GUS_BATTLE, GUS_RUN, HAIRS, MovingBox, Sandwich, Scissors, Sparkle, Trophy, VINCE_APRON, WALTER_CHAIR_RICH, WALTER_RICH } from "./cast";

const HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const flip = (t: number, k: number) => Math.floor(t * k) % 2;

const boxStreet = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, drop = id === "niceBox" ? ramp(t, 1.75, 2.0) : 0, bird = id === "niceBox" ? ramp(t, 0.9, 1.7) : 0;
  const land = drop >= 1;
  return <Exterior t={id === "fall" ? t * 0.5 + 0.6 : 9} car={id === "fall"}><VinceShop closed={1} />
    <Character s={VINCE} time={T} p={{ x: 2480, y: 936, mood: id === "ownsBox" ? (t > 1.3 ? "sad" : "neutral") : pick(t, [[0, id === "fall" ? "sad" : "proud"], [1.6, id === "fall" ? "sad" : "neutral"], [1.8, id === "fall" ? "sad" : "shock"], [2.5, id === "fall" ? "sad" : "deadpan"]]), ...say(c, "vince"), turn: id === "fall" ? -0.5 : 0, look: land ? [0, 0.9] : id === "fall" ? [-0.6, -0.4] : [0, 0], armL: arm(20, -52), armR: arm(20, -52) }} />
    <g transform={`translate(2480 ${822 + (land ? 0 : Math.sin(T * 3) * 2)})`}>{land ? <g><Cut d={rect(-112, -78, 224, 40, 4)} fill="#cf9c63" lift={8} /><Cut d="M-112,-40 L-70,-40 L-84,34 L-118,20z M112,-40 L70,-40 L84,34 L118,20z" fill="#b98550" lift={4} /></g> : <MovingBox />}</g>
    {land && <g>{[[-96, 1], [-20, -1], [66, 1]].map(([x, d], i) => <g key={i} transform={`translate(${2480 + x * 1.7} ${930 - Math.abs(Math.sin(ramp(t, 2, 2.35) * Math.PI)) * (30 + i * 14)}) rotate(${d * ramp(t, 2, 2.3) * 78}) scale(1.25)`}><Trophy /></g>)}</g>}
    {id === "niceBox" && t > 0.9 && <Pigeon x={land ? 2500 : lerp(2860, 2400, bird)} y={land ? 936 : lerp(420, 752, bird)} scale={1.35} dir={-1} t={T} fly={!land && bird < 1} toupee />}
    {id === "fall" && <Pigeon x={2010 + Math.floor(t * 4) * 9} y={948} scale={1.15} t={T} walk toupee />}
  </Exterior>;
};

const title = (c: Ctx) => {
  const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}>
    <Cut d={tall ? "M-480,-62 H480 L446,0 L480,62 H-480 L-446,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#b8352b" lift={14} /><Letters x={0} y={32} size={92} fill="#fbf3de" lift={5}>THE NEW GUY</Letters></g>}</g>;
};

/** Two people talking by the door: the interview, then the customer. */
const shop = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, customer = id === "fixThis" || id === "sitDown";
  const v: Pose = { x: 400, y: 932, turn: 0.6, mood: "nervous", ...REST, ...say(c, "vince") }, d: Pose = { x: 810, y: 932, turn: -0.6, mood: "neutral", ...REST, ...say(c, "dez") }, w: Pose = { x: 400, y: 932, turn: 0.6, mood: "sad", ...REST, ...say(c, "walter"), flags: { mowed: true, hat: 0, hatT: T } };
  switch (id) {
    case "needJob": v.x = lerp(60, 400, ramp(t, 0, 0.6)); v.walk = t < 0.6 ? t * 4 : undefined; v.armR = arm(t > 1.2 ? 60 : 12, t > 1.2 ? 70 : 8); d.mood = pick(t, [[0, "neutral"], [0.7, "suspicious"]]); d.armR = HIPS.armR; break;
    case "haNo": d.mood = pick(t, [[0, "proud"], [0.85, "deadpan"]]); d.turn = t < 0.8 ? 0 : -0.6; d.headY = t < 0.7 ? -10 : 0; d.lean = t < 0.7 ? 7 : 0; if (t < 0.7) { d.armL = arm(40, -70); d.armR = arm(40, -70); } break;
    case "awards": v.turn = 0.2; v.mood = "proud"; v.armL = HIPS.armL; v.armR = arm(56, 104); break;
    case "canSweep": d.mood = "smug"; d.armL = arm(30, -100); d.armR = arm(40, 118); break;
    case "yes": v.turn = 0; v.mood = pick(t, [[0, "neutral"], [0.6, "sad"]]); v.look = pick<[number, number]>(t, [[0, [0, 0]], [0.6, [0, 0.8]]]); break;
    case "fixThis": { const off = pop(t, 1.6, 0.2); w.x = lerp(60, 400, ramp(t, 0, 0.45)); w.walk = t < 0.45 ? t * 5 : undefined; w.flags = { mowed: true, hat: -150 * off, hatT: T }; w.armR = off > 0.05 ? arm(150, 6) : arm(12, 8); d.mood = t > 1.7 ? "shock" : "neutral"; break; }
    case "sitDown": d.turn = pick(t, [[0, -0.6], [0.4, 0.85], [0.95, -0.85], [1.45, 0]]); d.look = [d.turn!, 0]; d.mood = pick(t, [[0, "shock"], [0.4, "suspicious"], [1.45, "smug"]]); if (t > 1.45) d.armR = arm(64, 96, <Scissors open={flip(t, 6) === 0} />); w.flags = { mowed: true }; break;
  }
  if (customer) Object.assign(d, say(c, "vince"));
  return <Barbershop t={T} bird={customer ? "none" : "sill"} doorOpen={(id === "needJob" || id === "fixThis") && t < 0.4 ? 1 : 0}>
    <BarberChair x={1140} />
    {customer ? <><Character s={VINCE_APRON} p={d} time={T} /><Character s={WALTER_WORK} p={w} time={T} /></> : <><Character s={DEZ} p={d} time={T} /><Character s={VINCE} p={v} time={T} /></>}
  </Barbershop>;
};

const sweeping = (t: number, k = 5): Partial<Pose> => ({ armR: arm(58 + Math.sin(t * k) * 16, 24, <Broom />, Math.sin(t * k) * 13), armL: arm(16, -14), lean: Math.sin(t * k) * 3 });
const sweep = (c: Ctx) => {
  const { b, t, T } = c, gust = b.id === "gust", hit = gust && t > 0.6, a = ramp(t, 0.6, 2.2);
  return <Barbershop t={T} bird="none"><WaitingChair x={430} /><BarberChair x={1240} />
    <Character s={VINCE_APRON} time={T} p={{ x: 700, y: 932, ...sweeping(t), turn: gust ? (hit ? 0 : 0.6) : 0.5, mood: gust ? pick(t, [[0, "proud"], [0.4, "shock"], [1.7, "deadpan"]]) : t > 2.4 ? "proud" : "sad", look: gust && !hit ? [0.9, -0.6] : hit ? [0, 0] : [0.6, 0.7], ...(hit ? { armR: arm(40, 20, <Broom />), lean: 0 } : {}) }} />
    {!hit && [[930, 912, 1.3], [985, 918, 1.1], [958, 880, 1.1], [1010, 924, 0.8], [900, 924, 0.8]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + Math.sin(t * 5) * 3} ${y})`}><Tuft s={s} fill={["#e0752d", "#a86a35", "#43313a", "#e9e6e0", "#4a2540"][i]} /></g>)}
    {hit && [...Array(30)].map((_, i) => { const an = rnd(i) * 6.3, r = Math.min(1, a * 1.8) * (140 + rnd(i + 4) * 520), y = 760 + Math.sin(an) * r * 0.6 + a * a * 260; return <g key={i} transform={`translate(${920 + Math.cos(an) * r} ${Math.min(930, y)}) rotate(${t * 70 + i * 40})`}><Tuft s={0.4 + rnd(i + 2) * 0.5} fill={["#e0752d", "#a86a35", "#43313a", "#e9e6e0", "#4a2540"][i % 5]} /></g>; })}
    {hit && <g transform="translate(700 432)"><Tuft s={1.3} /></g>}{hit && <g transform="translate(610 690) rotate(20)"><Tuft s={0.7} fill="#a86a35" /></g>}
    {gust && <Pigeon x={lerp(1700, 150, ramp(t, 0.1, 1.5))} y={700 - Math.sin(ramp(t, 0.1, 1.5) * Math.PI) * -60 - t * 60} scale={2.1} dir={-1} t={t} fly toupee />}
  </Barbershop>;
};

const wash = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, sh = id === "shake" && t > 0.3 && t < 0.8, wet = id === "shake" && t >= 0.8 || id === "lunch";
  const foam = !(id === "shake" && t > 0.5) && id !== "lunch";
  return <Barbershop t={T} bird="none"><WaitingChair x={430} /><BarberChair x={1040} />
    <Character s={DEZ} time={T} p={{ x: 1335, y: 932, turn: id === "lunch" ? pick(t, [[0, -0.6], [1.4, 0]]) : -0.6, mood: id === "bestCustomer" ? "proud" : id === "lunch" ? pick(t, [[0, "happy"], [1.4, "suspicious"]]) : "happy", ...say(c, "dez"), ...REST, ...(id === "bestCustomer" ? { armL: arm(66, 20) } : id === "lunch" ? { armR: arm(60, t > 1.4 ? 100 : 70), armL: HIPS.armL } : {}) }} />
    <Character s={VINCE_APRON} time={T} p={{ x: 745, y: 932, turn: id === "shake" && t > 0.8 ? 0 : 0.6, mood: id === "shake" ? (t < 0.8 ? "shock" : "deadpan") : "suspicious", ...say(c, "vince"), armL: arm(14, 8), armR: arm(94 + (foam ? Math.sin(t * 12) * 7 : 0), 12) }} />
    <g transform={sh ? `translate(${flip(t, 12) ? 12 : -12} 0)` : undefined}><Pigeon x={1040} y={806} scale={2.1} dir={-1} t={T} cape />
      {foam && [[958, 560, 46], [1000, 548, 40], [930, 590, 28], [980, 520, 34], [1030, 585, 26]].map(([x, y, r], i) => <Cut key={i} d={oval(x + (flip(t * 1 + i * 0.13, 6) ? 4 : -4), y, r, r * 0.85)} fill="#fbfaf4" lift={4} />)}</g>
    {id === "shake" && t > 0.45 && t < 1.0 && [...Array(16)].map((_, i) => <Cut key={i} d={oval(980 + Math.cos(i * 0.9) * (t - 0.4) * 900, 590 + Math.sin(i * 0.9) * (t - 0.4) * 640, 12 + rnd(i) * 16)} fill="#fbfaf4" lift={2} />)}
    {wet && [[690, 560, 34], [800, 600, 44], [760, 690, 30], [716, 470, 36], [836, 760, 30]].map(([x, y, r], i) => <Cut key={i} d={`${oval(x, y, r, r * 0.8)}${oval(x + r * 0.7, y + r * 0.4, r * 0.6)}`} fill="#fbfaf4" lift={4} />)}
  </Barbershop>;
};

const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.55}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-70,-900 L70,-900z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const makeover = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, busy = id === "magic", k = Math.floor(t * 12);
  return <Barbershop t={T} bird="none"><WaitingChair x={430} />{!busy && <Rays t={t} x={1040} y={420} />}<BarberChair x={1040} />
    <Character s={busy ? WALTER : WALTER_CHAIR_RICH} time={T} p={{ x: 1040, y: 900, seated: true, mood: busy ? "shock" : pick(t, [[0, "bliss"], [0.7, "shock"], [1.4, "proud"]]), ...say(c, "walter"), flags: { mowed: true } }} />
    <Character s={VINCE_APRON} time={T} p={{ x: busy ? 1040 + Math.cos(t * 9) * 300 : 700, y: 932, turn: busy ? -Math.cos(t * 9) * 0.8 : 0.5, mood: busy ? "proud" : "smug", ...(busy ? { ...swing(t, 30), walk: t * 7 } : { armL: HIPS.armL, armR: arm(76, 40, <Scissors open={false} />) }) }} />
    {busy && t > 0.15 && <g>
      {[...Array(15)].map((_, i) => { const a = (i / 15) * 6.283 + t * 5, r = 190 + rnd(i + k) * 50; return <Cut key={i} d={oval(1040 + Math.cos(a) * r, 560 + Math.sin(a) * r * 0.9, 84 + rnd(i + k) * 34)} fill={i % 3 ? "#efe6d2" : "#dccfb4"} lift={5} />; })}
      <Cut d={oval(1040, 560, 205, 190)} fill="#f7f0df" lift={0} />
      {[0, 1, 2, 3].map((i) => { const a = t * -7 + i * 1.57; return <g key={i} transform={`translate(${1040 + Math.cos(a) * 200} ${560 + Math.sin(a) * 180}) rotate(${t * 400 + i * 90}) scale(1.35)`}>{i % 2 ? <Clippers on t={t} /> : <Scissors open={flip(t, 6) === 0} />}</g>; })}
      {[...Array(9)].map((_, i) => { const p = (t * 1.6 + rnd(i)) % 1, a = rnd(i + 5) * 6.283; return <g key={i} transform={`translate(${1040 + Math.cos(a) * p * 620} ${560 + Math.sin(a) * p * 460}) rotate(${p * 400})`}><Tuft s={0.55} /></g>; })}
    </g>}
    {!busy && [[850, 380, 0], [1240, 430, 0.5], [1180, 270, 0.25], [900, 250, 0.7]].map(([x, y, o], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + o) * 4)) * 1.3} r={t * 60} />)}
  </Barbershop>;
};

/** Everyone queueing for Vince; Dez back from lunch at the door. */
const line = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, party = id === "word", hop = (i: number) => party ? -Math.abs(Math.sin(t * 9 + i * 1.7)) * 26 : 0, wave = (i: number) => party ? { armL: arm(130 + Math.sin(t * 14 + i) * 22, 20), armR: arm(130 - Math.sin(t * 14 + i) * 22, 20) } : REST;
  const eyes = party ? 0.7 : id === "who" && t > 2.4 ? 0.6 : id === "who" ? 0.7 : -0.75, all = id === "who" && t > 2.4;
  return <Barbershop t={T} bird="none" doorOpen={id === "whatIs" && t < 0.45 ? 1 : 0}><BarberChair x={1420} />
    <Character s={INSPECTOR} time={T} p={{ x: 385, y: 932 + hop(0), turn: eyes, mood: party ? "happy" : "neutral", ...wave(0), flags: { bald: true } }} />
    <Character s={MOM} time={T} p={{ x: 560, y: 932 + hop(1), turn: eyes, mood: party ? "proud" : "neutral", ...wave(1) }} />
    <Character s={GUS} time={T} p={{ x: 880, y: 932 + hop(3), turn: all ? 0 : eyes, mood: party ? "happy" : all ? (t > 3.0 ? "nervous" : "neutral") : "neutral", ...wave(3), look: all ? pick<[number, number]>(t, [[0, [0, 0]], [2.7, [-0.9, 0]], [3.1, [0.9, 0]], [3.5, [0, 0]]]) : [eyes * 0.6, 0] }} />
    <Character s={KID} time={T} p={{ x: 715, y: 936 + hop(2), scale: 0.82, turn: id === "better" ? -0.4 : eyes, mood: party ? "proud" : id === "better" ? "smug" : "neutral", ...say(c, "kid"), ...wave(2), ...(id === "better" ? { armL: arm(14, 8), armR: arm(74, 20) } : {}), flags: { roll: true } }} />
    <Character s={VINCE_APRON} time={T} p={{ x: 1130, y: 932, turn: party ? 0 : all ? -0.75 : -0.5, mood: party ? "proud" : id === "who" ? (all ? "neutral" : "smug") : "nervous", ...say(c, "vince"), ...(party ? { armL: arm(120, 60), armR: arm(120, 60) } : HIPS) }} />
    {!party && <Character s={DEZ} time={T} p={{ x: 90, y: 932, turn: id === "battleCry" ? 0.3 : 0.6, mood: id === "whatIs" ? pick(t, [[0, "happy"], [0.45, "shock"], [1.1, "angry"]]) : id === "better" ? "shock" : "angry", ...say(c, "dez"), armL: arm(id === "battleCry" ? 120 + Math.sin(t * 16) * 14 : 14, id === "battleCry" ? 30 : 8), armR: id === "whatIs" && t < 0.45 ? arm(50, 80, <Sandwich />) : id === "battleCry" ? arm(84, 6) : id === "whatIs" ? arm(56, 84) : HIPS.armR }} />}
    {!party && (id !== "whatIs" || t >= 0.45) && <g transform={`translate(230 ${id === "whatIs" ? lerp(700, 905, ramp(t, 0.45, 0.65)) : 905}) rotate(${id === "whatIs" ? lerp(0, 164, ramp(t, 0.45, 0.65)) : 164})`}><Sandwich /></g>}
  </Barbershop>;
};

const battle = (c: Ctx) => {
  const { b, t, T, all, tall } = c, id = b.id, at = (x: string) => b.from - all.find((y) => y.id === x)!.from;
  const cutAt = id === "two" ? 1.1 : id === "one" ? 0.85 : id === "gone" ? 0.05 : 99, base = at("one") > 0 ? 1 : at("two") > 0 ? 2 : 3;
  const n = Math.max(0, (at("gone") > 0 ? 0 : id === "one" ? 2 : id === "two" ? 3 : id === "threeHairs" ? 3 : base) - (t >= cutAt ? 1 : 0)), which = id === "two" ? 2 : id === "one" ? 0 : 1;
  const wigged = at("drop") > 0, wig = id === "drop" ? (t < 1.05 ? undefined : lerp(-340, 0, ramp(t, 1.05, 1.7))) : wigged ? 0 : undefined;
  const g: Pose = { x: 1040, y: 900, seated: true, turn: 0, mood: "neutral", ...say(c, "gus"), flags: { n, wig } };
  const d: Pose = { x: 1335, y: 802, turn: -0.7, mood: "angry", ...REST, armL: arm(50, 60, <Clippers on t={t} />) }, v: Pose = { x: 745, y: 802, turn: 0.7, mood: "smug", ...REST, armR: arm(50, 60, <Scissors open={flip(t, 5) === 0} />) };
  let bird: React.ReactNode = null; const insp: Pose = { x: 330, y: 932, turn: 0.6, mood: "neutral", ...REST, ...say(c, "inspector"), flags: { bald: true } };
  switch (id) {
    case "threeHairs": g.mood = t < 1.2 ? "deadpan" : pick(t, [[0, "neutral"], [2.6, "suspicious"]]); break;
    case "two": { const p = ramp(t, 0.3, 0.9) - ramp(t, 1.5, 1.8); d.x = lerp(1335, 1296, p); d.lean = -4 * p; d.armL = arm(lerp(50, 136, p), lerp(60, 0, p), <Clippers on t={t} />, 44 * p); d.mood = t > 1.1 ? "proud" : "suspicious"; g.mood = pick(t, [[0, "nervous"], [1.1, "shock"], [1.7, "deadpan"]]); break; }
    case "one": { const p = ramp(t, 0.15, 0.6) - ramp(t, 1.2, 1.5); v.x = lerp(745, 784, p); v.lean = 4 * p; v.armR = arm(lerp(50, 136, p), lerp(60, 0, p), <Scissors open={flip(t, 8) === 0} />, 44 * p); v.mood = t > 0.85 ? "proud" : "suspicious"; g.mood = pick(t, [[0, "nervous"], [0.85, "shock"], [1.4, "deadpan"]]); break; }
    case "lastHair": { const p = ramp(t, 0.2, 3.3); d.x = lerp(1345, 1306, p); v.x = lerp(735, 774, p); d.lean = -3 * p; v.lean = 3 * p; d.armL = arm(lerp(96, 137, p), 0, <Clippers on t={t} />, 50); v.armR = arm(lerp(96, 137, p), 0, <Scissors open={flip(t, 3) === 0} />, 50); d.mood = v.mood = "nervous"; g.mood = "shock"; g.look = [Math.sin(t * 3) * 0.8, -0.9]; break; }
    case "gone": d.mood = v.mood = "shock"; g.mood = pick(t, [[0, "shock"], [1.2, "sad"]]); g.look = t < 1.2 ? [0.3 * Math.sin(t * 4), t < 0.6 ? -0.9 : 0] : [0, 0.8]; break;
    case "fifty": g.mood = "angry"; g.headY = flip(t, 7) * 6; d.mood = v.mood = "nervous"; break;
    case "drop": { const p = ramp(t, 0.05, 2.1); bird = <Pigeon x={lerp(1750, 250, p)} y={330 + Math.sin(p * 9) * 22} scale={2} dir={-1} t={t} fly toupee={t < 1.05} />; g.mood = pick(t, [[0, "angry"], [0.5, "neutral"], [1.7, "shock"], [2.1, "proud"]]); g.squash = t > 1.7 && t < 1.88 ? 0.92 : 1; g.look = t < 1.7 ? [lerp(0.9, 0, ramp(t, 0.2, 1)), -0.9] : [0, 0]; d.mood = v.mood = "shock"; break; }
    case "aHaircut": g.mood = "proud"; d.mood = v.mood = t > 1.2 ? "sad" : "neutral"; break;
    case "myHair": insp.mood = pick(t, [[0, "neutral"], [0.2, "shock"], [0.95, "angry"]]); insp.armR = arm(t > 0.9 ? 86 : 30, 8); insp.turn = 0.5; break;
    case "notAnymore": g.mood = pick(t, [[0, "nervous"], [0.35, "smug"]]); g.x = lerp(1040, 1900, ramp(t, 1.0, 1.3)); g.lean = t > 0.95 ? 16 : 0; break;
  }
  return <Barbershop t={T} bird="none">
    <Character s={MOM} time={T} p={{ x: 85, y: 932, turn: 0.7, mood: id === "gone" || id === "fifty" ? "shock" : "neutral", ...REST }} />
    {id !== "myHair" && <Character s={KID} time={T} p={{ x: 500, y: 936, scale: 0.82, turn: 0.7, mood: id === "gone" ? "shock" : wigged ? "proud" : "happy", ...REST, flags: { roll: true } }} />}
    <Character s={INSPECTOR} time={T} p={insp} />
    <BarberChair x={1040} /><Character s={GUS_BATTLE} time={T} p={g} />
    {id !== "myHair" && <path d={`${rect(-900, -900, 3800, 3000)}M860,-700 L1220,-700 L1560,1100 L520,1100z`} fillRule="evenodd" fill="#160f33" opacity={0.5} />}
    {[0, 1].map((i) => <g key={i} transform={`translate(${i ? 1330 : 750} 802)`}><Cut d="M-74,14 L-52,14 L-66,132 L-92,132z M74,14 L52,14 L66,132 L92,132z" fill="#8c5a3c" lift={4} /><Cut d={rect(-104, -4, 208, 24, 8)} fill="#c98f63" lift={6} /></g>)}
    <Character s={VINCE_APRON} time={T} p={v} /><Character s={DEZ} time={T} p={d} />
    {t >= cutAt && (() => { const p = t - cutAt, x = 1040 + (which - 1) * 14 + Math.sin(p * 5) * 60, y = Math.min(930, 445 + p * 190); return <path d={HAIRS[which]} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 5) * 50}) translate(0 120)`} fill="none" stroke="#fbf6e9" strokeWidth={8} strokeLinecap="round" />; })()}
    {id === "threeHairs" && t < 1.1 && <g transform={`translate(1040 ${tall ? 960 : 800}) scale(${pop(t, 0.3, 0.2) * (tall ? 0.9 : 1.05)}) rotate(-3)`}><Cut d="M-450,-84 H450 L412,0 L450,84 H-450 L-412,0z" fill="#b8352b" lift={14} /><Letters x={0} y={42} size={118} fill="#f2c53d" lift={6}>BARBER BATTLE</Letters></g>}
    {bird}{id === "aHaircut" && [[880, 400, 0], [1210, 440, 0.5], [1150, 330, 0.25]].map(([x, y, o], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + o) * 4)) * 1.1} r={t * 60} />)}
  </Barbershop>;
};

const chase = ({ b, t, T, tall }: Ctx) => {
  const run = (x: number, dir: 1 | -1, i: number): Pose => ({ x, y: 940, turn: 0.85 * dir, lean: 11 * dir, walk: t * 6 + i * 0.4, mood: "shock", mouth: Math.floor(t * 5 + i) % 2 ? "A" : "E" });
  let cast: React.ReactNode;
  if (b.id === "chaseA") {
    const x = (i: number) => (tall ? 400 : 0) - i * 260 + t * (tall ? 700 : 820);
    cast = <><Pigeon x={x(3.9)} y={560 + Math.sin(t * 8) * 26} scale={1.7} t={t} fly /><Character s={VINCE_APRON} time={T} p={{ ...run(x(2.95), 1, 3), ...flail(t) }} /><Character s={DEZ} time={T} p={{ ...run(x(1.95), 1, 2), ...flail(t) }} />
      <Character s={INSPECTOR} time={T} p={{ ...run(x(0.95), 1, 1), mood: "angry", armL: arm(80, 10), armR: arm(100, 6), flags: { bald: true } }} /><Character s={GUS_RUN} time={T} p={{ ...run(x(-0.2), 1, 0), ...swing(t, 18), mood: "proud", mouth: "X", flags: { n: 0, wig: 0 } }} /></>;
  } else {
    const x = (i: number) => (tall ? 1500 : 1950) + i * 260 - t * (tall ? 760 : 900);
    cast = <><Pigeon x={x(-0.5)} y={500 + Math.sin(t * 8) * 30} scale={2.2} dir={-1} t={t} fly toupee /><Character s={GUS_RUN} time={T} p={{ ...run(x(0.9), -1, 0), ...flail(t), flags: { n: 0 } }} /><Character s={INSPECTOR} time={T} p={{ ...run(x(1.85), -1, 1), ...flail(t), flags: { bald: true } }} />
      <Character s={DEZ} time={T} p={{ ...run(x(2.8), -1, 2), ...flail(t) }} /><Character s={VINCE_APRON} time={T} p={{ ...run(x(3.75), -1, 3), ...flail(t) }} /></>;
  }
  return <Exterior t={t} car={false}><VinceShop closed={1} />{cast}</Exterior>;
};

const boss = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, fast = id === "sorry" && t > 0.85, k = fast ? 20 : 5, stop = id === "stare" || (id === "sorry" && t < 0.85);
  const bird = id === "stare" && t > 0.5;
  return <Barbershop t={T} bird="none">
    <g transform="translate(1215 330)"><Cut d={rect(-150, -190, 300, 380, 6)} fill="#e8bf3a" lift={9} /><Cut d={rect(-130, -170, 260, 340)} fill="#fbf3de" lift={0} /><Letters x={0} y={-128} size={38} fill="#b8352b" lift={0}>EMPLOYEE</Letters><Letters x={0} y={-92} size={34} fill="#b8352b" lift={0}>OF THE MONTH</Letters>
      <Cut d={rect(-104, -74, 208, 226)} fill="#8fd0e8" lift={0} /><Pigeon x={-14} y={146} scale={1.5} t={0.2} toupee />{id === "oneWinner" && t > 2.4 && [[-90, -60], [96, 10], [-100, 120]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin(t * 5 + i))} r={t * 70} />)}</g>
    {id !== "oneWinner" && <><WaitingChair x={430} /><BarberChair x={1040} /><Pigeon x={1040} y={806} scale={bird ? 2.5 : 2.2} dir={-1} t={stop ? 1.05 : T} toupee />
    <Character s={VINCE_APRON} time={T} p={{ x: 690, y: 932, turn: id === "hate" ? 0 : stop ? 0.7 : fast ? 0.4 : 0.3, mood: id === "hate" ? "angry" : stop ? "nervous" : fast ? "nervous" : "deadpan", ...sweeping(stop ? 0 : t, k), ...say(c, "vince"), look: stop ? [0.8, 0] : id === "hate" ? (t > 1 ? [0.8, 0] : [0, 0]) : [0.4, 0.7] }} />
    <Character s={DEZ_APRON} time={T} p={{ x: 1400, y: 932, turn: id === "faster" ? -0.6 : -0.4, mood: id === "faster" ? "nervous" : stop ? "nervous" : fast ? "nervous" : "sad", ...sweeping(stop ? 0 : t + 0.6, k), ...say(c, "dez"), look: id === "faster" ? [t > 1.2 ? -0.9 : -0.4, 0] : stop ? [-0.8, 0] : [-0.4, 0.7] }} /></>}
  </Barbershop>;
};

const office = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, hat = id === "hatBack" && t > 2.9 ? lerp(-620, -52, ramp(t, 3.0, 3.25)) : undefined;
  return <Office t={T}>
    <Character s={BOSS} time={T} p={{ x: 1200, y: 936, turn: -0.7, mood: id === "whoAre" ? "suspicious" : id === "hatBack" ? "deadpan" : "neutral", ...say(c, "boss"), ...HIPS, look: [-0.7, id === "hatBack" && t < 1.2 ? -0.5 : 0] }} />
    <Character s={WALTER_RICH} time={T} p={{ x: 860, y: 936, turn: id === "itsMe" ? 0.4 : 0.55, mood: id === "hatBack" ? (t > 3.3 ? "deadpan" : "sad") : id === "itsMe" ? "proud" : "smug", ...say(c, "walter"), armL: arm(20, -30), armR: id === "itsMe" ? arm(50, 110) : arm(20, -30), squash: id === "hatBack" && t > 3.25 && t < 3.42 ? 0.92 : 1, flags: { hat, hatT: T } }} />
    <Desk x={860} />
    {id !== "hatBack" && [[720, 420, 0], [1000, 360, 0.5]].map(([x, y, o], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + o) * 4))} r={t * 60} />)}
  </Office>;
};

export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { boxStreet, title, shop, sweep, wash, makeover, line, battle, chase, boss, endCard: pilot.endCard, office, black: () => null };
