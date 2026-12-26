import React from "react";
import { lerp, pick, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, HandMirror, Tuft } from "../../rig/props";
import { Barbershop, BarberChair, Exterior, WaitingChair } from "../../sets/Barbershop";
import { BcuzFront, BcuzShop, GoldChair, Lowrider } from "../../sets/BcuzShop";
import { BalloonHead, Sunburst, VinceShop } from "../../sets/Places";
import { DEZ, WALTER } from "../demo/cast";
import { VINCE, WALTER_WORK } from "../pilot/cast";
import { Broom, DEZ_APRON, GUS_RUN, Scissors, Sparkle, VINCE_APRON } from "../ep2/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { POP, voices } from "./beats";
import { Comb, DEZ_CAPE, DEZ_FRESH, DEZ_NOCOMB_CAPE, DEZ_SPY, RASMID, Suitcase, VINCE_FRESH, VINCE_SPY, WALTER_FRESH } from "./cast";

const HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const Step: React.FC<{ on: boolean }> = ({ on }) => on ? <g transform="translate(865 822)"><Cut d={rect(-110, 0, 220, 112, 8)} fill="#2b2830" lift={6} /><Cut d={rect(-120, -6, 240, 22, 8)} fill="#e8bf3a" lift={4} /></g> : null;
const flip = (t: number, k: number) => Math.floor(t * k) % 2;
const sweeping = (t: number, k = 5): Partial<Pose> => ({ armR: arm(58 + Math.sin(t * k) * 16, 24, <Broom />, Math.sin(t * k) * 13), armL: arm(16, -14), lean: Math.sin(t * k) * 3 });
const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.6}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-80,-1100 L80,-1100z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const Glints: React.FC<{ t: number; at: [number, number][] }> = ({ t, at }) => <>{at.map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.3) * 4)) * 1.2} r={t * 60} />)}</>;

/** Outside: two terrible barbers, then a new sign next door. */
const street = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, early = id === "twoBarbers" || id === "terrible", land = id === "sign" ? ramp(t, 0.95, 1.2) : early ? 0 : 1, fall = id === "sign" ? ramp(t, 0.4, 0.75) : 0;
  const d: Pose = { x: early ? 820 : 1375, y: 938, turn: 0.75, mood: "shock", ...REST, ...say(c, "dez") }, v: Pose = { x: early ? 1100 : 1665, y: 938, turn: 0.75, mood: "shock", ...REST, ...say(c, "vince") };
  if (id === "twoBarbers") { Object.assign(d, sweeping(t), { turn: 0.3, mood: "happy" }); Object.assign(v, sweeping(t + 0.4), { turn: -0.3, mood: "happy" }); }
  if (id === "terrible") { d.turn = v.turn = 0; d.mood = v.mood = t < 0.9 ? "proud" : "deadpan"; d.armR = arm(40, 20, <Broom />); v.armR = arm(40, 20, <Broom />); }
  if (id === "sign") { v.mood = t > 2 ? "angry" : "shock"; if (t > 2) v.armR = arm(84, 8); }
  if (id === "whoIs") { d.mood = "suspicious"; d.armL = arm(20, 130); }
  return <Exterior t={early ? t * 0.35 : 9} car={early}><VinceShop closed={early || (id === "sign" && t < 0.4) ? 1 : undefined} />
    {fall > 0 && fall < 1 && <g transform={`translate(${2130 - fall * 60} ${470 + fall * fall * 900}) rotate(${-7 - fall * 50})`}><Cut d={rect(-330, -90, 660, 180, 10)} fill="#d8402f" lift={12} /><Cut d={rect(-312, -72, 624, 144, 6)} fill="#fbf3de" lift={0} /><Letters x={0} y={48} size={132} fill="#d8402f" lift={5}>CLOSED</Letters></g>}
    {land > 0 && <BcuzFront t={T} drop={land} />}
    <Character s={DEZ_APRON} time={T} p={d} /><Character s={VINCE_APRON} time={T} p={v} />
  </Exterior>;
};
/** The lowrider rolls up and Rasmid rises out of it. */
const ride = (c: Ctx) => {
  const { t, T } = c, roll = ramp(t, 0, 1.5), hop = [1.7, 2.3, 2.8].reduce((h, a) => Math.max(h, t > a && t < a + 0.42 ? Math.sin(((t - a) / 0.42) * Math.PI) : 0), 0), up = pop(t, 3.0, 0.35);
  return <Exterior t={9} car={false}><VinceShop /><BcuzFront t={T} drop={1} />{up > 0 && <Rays t={t} x={2130} y={600} />}
    <clipPath id="behind"><path d={rect(1400, -800, 1500, 1830)} /></clipPath>
    <g clipPath="url(#behind)">{up > 0 && <Character s={RASMID} time={T} p={{ x: 2130, y: lerp(1480, 940, up), turn: 0, mood: t > 4.1 ? "proud" : "smug", armL: arm(30, -80), armR: arm(t > 4.0 ? 120 : 30, t > 4.0 ? 60 : 80, t > 4.0 ? <Clippers on t={t} /> : undefined) }} />}</g>
    <Lowrider x={lerp(700, 2130, roll)} y={1080} hop={hop} t={t} roll={roll < 1} />
    {up > 0 && <Glints t={t} at={[[1900, 420], [2370, 470], [2300, 330]]} />}
  </Exterior>;
};
const meet = (c: Ctx) => {
  const { b, t, T } = c, id = b.id;
  const r: Pose = { x: 2050, y: 938, turn: -0.5, mood: "neutral", ...REST, ...say(c, "rasmid") }, v: Pose = { x: 1720, y: 938, turn: 0.6, mood: "suspicious", ...REST, ...say(c, "vince") }, d: Pose = { x: 1460, y: 938, turn: 0.6, mood: "suspicious", ...REST, ...say(c, "dez") };
  if (id === "myName") { r.mood = pick(t, [[0, "happy"], [2.2, "smug"]]); r.armL = t < 1.1 ? arm(128 + Math.sin(t * 14) * 14, 22) : arm(56, 100); r.turn = -0.35; }
  if (id === "because") { v.armR = arm(60, 80); v.mood = t > 1.4 ? "angry" : "suspicious"; }
  if (id === "onPoint") { r.turn = t > 0.5 ? 0 : -0.5; r.mood = "smug"; r.armR = arm(t > 1.3 ? 74 : 14, t > 1.3 ? 100 : 8); }
  if (id === "goodOne") { d.mood = pick(t, [[0, "deadpan"], [0.6, "neutral"], [2.0, "smug"]]); d.turn = t > 0.4 ? 0.3 : 0.6; v.mood = t > 2 ? "angry" : "deadpan"; v.turn = t > 2 ? -0.7 : 0.6; if (t > 0.6) d.armL = arm(30, -100); }
  return <Exterior t={9} car={false}><VinceShop /><BcuzFront t={T} drop={1} />
    <Character s={DEZ_APRON} time={T} p={d} /><Character s={VINCE_APRON} time={T} p={v} /><Character s={RASMID} time={T} p={r} />
    {id === "onPoint" && t > 1.95 && <Glints t={t} at={[[2230, 480], [1890, 520]]} />}
  </Exterior>;
};
const title = (c: Ctx) => {
  const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}>
    <Cut d={tall ? "M-480,-62 H480 L446,0 L480,62 H-480 L-446,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#2467c9" lift={14} /><Letters x={0} y={32} size={92} fill="#fbf3de" lift={5}>BCUZ ON POINT</Letters></g>}</g>;
};

const walter = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, enter = id === "whoDid", off = enter ? pop(t, 1.0, 0.2) : 1;
  const w: Pose = { x: enter ? lerp(60, 400, ramp(t, 0, 0.5)) : 400, y: 932, walk: enter && t < 0.5 ? t * 5 : undefined, turn: 0.55, mood: "sad", ...REST, ...say(c, "walter"), flags: { mowed: true, hat: off < 0.05 ? 0 : undefined, hatT: T } };
  const r: Pose = { x: 830, y: 932, turn: -0.55, mood: enter ? (t < 1 ? "neutral" : t < 1.6 ? "shock" : "sad") : "happy", ...REST, ...say(c, "rasmid") };
  if (off >= 0.05 && !(id === "neverAsked")) w.armR = arm(34, 40);
  if (enter && t > 1.7) r.armL = arm(50, 90);
  if (id === "dezDid") { w.look = [0, 0.8]; w.turn = 0.2; }
  if (id === "gotYou") { r.armL = arm(66, 40); r.mood = "smug"; r.turn = -0.35; }
  if (id === "neverAsked") { w.turn = 0; w.mood = t < 0.6 ? "shock" : "sad"; w.look = [0, 0]; }
  return <BcuzShop t={T} doorOpen={enter && t < 0.45 ? 1 : 0}><GoldChair x={1160} /><Character s={RASMID} time={T} p={r} /><Character s={WALTER_WORK} time={T} p={w} />
    {enter && off > 0.05 && t < 1.8 && <g transform={`translate(${400 - (t - 1) * 260} ${490 - Math.sin((t - 1) * 3.6) * 150}) rotate(${(t - 1) * -300}) scale(.9)`}><Cut d="M-122,0 Q-122,-112 0,-116 Q122,-112 122,0z" fill="#3f7fd0" lift={6} /><Cut d="M-46,0 Q-46,-104 0,-116 Q46,-104 46,0z" fill="#d8402f" lift={0} /><Cut d={rect(-134, -12, 268, 28, 13)} fill="#2f5fa6" lift={5} /></g>}
    {id === "neverAsked" && t > 1.4 && [-1, 1].map((k) => <Cut key={k} d="M0,-14 Q12,4 0,12 Q-12,4 0,-14z" fill="#8fd0e8" lift={2} transform={`translate(${400 + k * 46} ${626 + ((t * 110 + (k + 1) * 26) % 90)}) scale(1.2)`} />)}
  </BcuzShop>;
};
const haircut = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, cutting = id === "cut", late = cutting && t > 2.6;
  const w: Pose = { x: 1160, y: 900, seated: true, turn: 0, mood: cutting ? (t < 1.3 ? "nervous" : t < 2.6 ? "neutral" : "bliss") : pick(t, [[0, "bliss"], [0.7, "shock"], [2.4, "proud"]]), ...say(c, "walter"), look: [0, 0], flags: { mowed: true } };
  const work = Math.sin(t * 6) * 5, r: Pose = { x: 865, y: cutting ? 822 : 932, turn: 0.6, mood: cutting ? "neutral" : "smug", ...REST, ...say(c, "rasmid") };
  if (cutting) r.armR = arm(late ? 124 + work : 138 + work, 6, t > 1.3 && !late ? <Scissors open={flip(t, 6) === 0} /> : <Clippers on t={t} />, 46);
  else { r.armR = arm(84, 20, <g transform="scale(.8)"><HandMirror /></g>, 8); if (id === "beenThere") { r.turn = 0.15; r.armL = HIPS.armL; w.mood = "shock"; w.look = [-0.9, 0]; w.turn = -0.3; } }
  if (id === "backHead") { w.turn = t > 0.7 ? -0.45 : 0; w.look = [t > 0.7 ? -0.9 : 0, 0]; }
  return <BcuzShop t={T}>{id === "backHead" && <Rays t={t} x={1160} y={470} />}<GoldChair x={1160} /><Step on={cutting} /><Character s={cutting && !late ? WALTER : WALTER_FRESH} time={T} p={w} /><Character s={RASMID} time={T} p={r} />
    {cutting && t > 0.2 && [...Array(12)].map((_, i) => { const p = (t * 0.9 + rnd(i)) % 1; return <g key={i} transform={`translate(${1060 + rnd(i + 3) * 210 + Math.sin(p * 7 + i) * 24} ${470 + p * 440}) rotate(${p * 300 + i * 50}) scale(${0.28 + rnd(i + 8) * 0.24})`}><Tuft /></g>; })}
    {id === "backHead" && <Glints t={t} at={[[980, 360], [1350, 420], [1290, 300]]} />}
  </BcuzShop>;
};
const peek = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, sq = 0.98;
  return <BcuzShop t={T} atWindow={<g><Character s={DEZ_APRON} time={T} p={{ x: 352, y: 690, scale: 0.74, squash: sq, turn: 0.35, look: [0.9, 0], mood: id === "showOff" ? "angry" : "suspicious", ...say(c, "dez"), armL: arm(150, 14), armR: { ...REST.armR, hidden: true } }} /><Character s={VINCE_APRON} time={T} p={{ x: 600, y: 700, scale: 0.74, squash: sq, turn: 0.35, look: [0.9, 0], mood: id === "showOff" ? "deadpan" : "shock", ...say(c, "vince"), armR: arm(150, 14), armL: { ...REST.armL, hidden: true } }} />
      <Pigeon x={462} y={578} scale={0.82} t={T} toupee /></g>}>
    <GoldChair x={1160} />
    <Character s={RASMID} time={T} p={{ x: 1560, y: 932, turn: 0, mood: "bliss", armL: arm(30, -112 + Math.sin(t * 14) * 8), armR: arm(30, -112 - Math.sin(t * 14) * 8) }} />
    <g>{[[1530, 790, 24], [1562, 776, 30], [1594, 792, 22], [1554, 806, 24]].map(([x, y, r], i) => <Cut key={i} d={oval(x + (flip(t + i * 0.1, 6) ? 3 : -3), y, r, r * 0.8)} fill="#fbfaf4" lift={3} />)}{[...Array(6)].map((_, i) => { const p = (t * 0.6 + rnd(i)) % 1; return <g key={i} transform={`translate(${1500 + rnd(i + 4) * 130 + Math.sin(p * 6 + i) * 16} ${780 - p * 260})`}><path d={oval(0, 0, 9 + rnd(i) * 9)} fill="#fff" opacity={0.45} /><path d={oval(0, 0, 9 + rnd(i) * 9)} fill="none" stroke="#fff" strokeWidth={3} /></g>; })}</g>
  </BcuzShop>;
};
/** Shear Luck, without a single customer. */
const dump = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, wx = id === "noon" ? lerp(1040, 800, ramp(t, 1.2, 3.5)) : id === "bossGo" ? (t < 1.9 ? lerp(800, 420, ramp(t, 0, 1.6)) : t < 2.9 ? 330 : lerp(330, -10, ramp(t, 2.9, 3.4))) : -400;
  const stop = id === "bossGo" && t > 1.9 && t < 2.9, v: Pose = { x: 1230, y: 932, turn: -0.5, mood: "sad", ...REST, ...say(c, "vince") }, d: Pose = { x: 980, y: 932, turn: -0.6, mood: "nervous", ...REST, ...say(c, "dez") };
  if (id === "noon") { Object.assign(d, sweeping(t, 3), { mood: "deadpan", turn: t > 2 ? -0.6 : 0.2 }); Object.assign(v, sweeping(t + 0.5, 3), { mood: "deadpan" }); }
  if (id === "bossGo") { d.armL = arm(76, 10); d.mood = "sad"; v.mood = "shock"; }
  if (id === "dumped") { d.turn = v.turn = 0; d.mood = "sad"; v.mood = "deadpan"; v.look = [0, 0]; d.look = [0, 0.4]; }
  return <Barbershop t={T} bird="none" doorOpen={id === "bossGo" && t > 2.8 ? 1 : 0}><WaitingChair x={430} /><BarberChair x={1500} />
    <Character s={DEZ_APRON} time={T} p={d} /><Character s={VINCE_APRON} time={T} p={v} />
    {id !== "dumped" && wx > -400 && <g><Pigeon x={wx} y={938} scale={1.5} dir={stop ? 1 : -1} t={T} walk={!stop} toupee /><g transform={`translate(${wx + (stop ? -76 : 74)} 926) scale(1.05)`}><Suitcase /></g></g>}
    {(id === "noon" || id === "dumped") && <g transform={`translate(${200 + t * 330} ${900 - Math.abs(Math.sin(t * 5)) * 46}) rotate(${t * 260})`}><Tuft s={0.9} fill="#a86a35" /><g transform="rotate(180)"><Tuft s={0.8} fill="#8c5a2c" /></g></g>}
  </Barbershop>;
};
const spy = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, enter = id === "strangers", sx = enter ? ramp(t, 0, 0.7) : 1;
  const v: Pose = { x: lerp(60, 640, sx), y: 932, walk: sx < 1 ? t * 4 : undefined, turn: enter && t > 0.7 ? 0.2 : 0.55, mood: id === "wizard" || id === "sit" ? "nervous" : "proud", ...REST, ...say(c, "vince") }, d: Pose = { x: lerp(-200, 380, sx), y: 932, walk: sx < 1 ? t * 4 + 0.5 : undefined, turn: enter && t > 0.7 ? 0.1 : 0.55, mood: id === "wizard" ? "shock" : "proud", ...REST, ...say(c, "dez") };
  const r: Pose = { x: 960, y: 932, turn: id === "whatsUp" ? pick(t, [[0, 0], [0.6, -0.5]]) : -0.55, mood: id === "whatsUp" ? pick(t, [[0, "deadpan"], [0.7, "smug"]]) : id === "sit" ? "happy" : "deadpan", ...HIPS, ...say(c, "rasmid") };
  if (enter && t > 1) { v.armR = arm(120 + Math.sin(t * 12) * 16, 20); }
  if (id === "wizard") { d.turn = 0; if (t > 0.35) { d.armL = arm(130, 50); d.armR = arm(130, 50); } }
  if (id === "sit") { r.armR = arm(80, 14); r.armL = arm(12, 8); r.turn = -0.3; }
  return <BcuzShop t={T} doorOpen={enter && t < 0.6 ? 1 : 0}><GoldChair x={1240} /><Character s={DEZ_SPY} time={T} p={d} /><Character s={VINCE_SPY} time={T} p={v} /><Character s={RASMID} time={T} p={r} />
    <Pigeon x={1240} y={808} scale={1.7} dir={-1} t={T} toupee />
  </BcuzShop>;
};
const comb = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, found = id === "nineYears" || t > 0.8;
  const d: Pose = { x: 1160, y: 900, seated: true, turn: found ? -0.3 : 0, mood: id === "nineYears" ? pick(t, [[0, "shock"], [0.4, "happy"], [1.9, "sad"]]) : found ? "neutral" : "suspicious", look: found ? [-0.7, -0.6] : [0, 0], ...say(c, "dez") };
  const r: Pose = { x: 865, y: 822, turn: 0.5, mood: found ? (id === "nineYears" ? "deadpan" : "suspicious") : "neutral", ...REST, ...say(c, "rasmid"), armR: found ? arm(100, 56, <g transform="scale(1.7)"><Comb /></g>, 6) : arm(136 + Math.sin(t * 6) * 5, 6, <Clippers on t={t} />, 46) };
  return <BcuzShop t={T}><GoldChair x={1160} /><Step on /><Character s={found ? DEZ_NOCOMB_CAPE : DEZ_CAPE} time={T} p={d} /><Character s={RASMID} time={T} p={r} />
    <Character s={VINCE} time={T} p={{ x: 1500, y: 932, turn: -0.5, mood: found ? "shock" : "neutral", ...REST }} /></BcuzShop>;
};
const Tears: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <>{[-1, 1].flatMap((k) => [0, 1].map((n) => <Cut key={`${k}${n}`} d="M0,-14 Q12,4 0,12 Q-12,4 0,-14z" fill="#8fd0e8" lift={2} transform={`translate(${x + k * 50} ${y + ((t * 130 + n * 50 + k * 13 + 13) % 100)}) scale(1.3)`} />))}</>;
const reveal = (c: Ctx) => {
  const { b, t, T } = c, id = b.id;
  const v: Pose = { x: 890, y: 932, turn: 0, mood: id === "handsome" ? pick(t, [[0, "neutral"], [0.7, "shock"], [2.4, "proud"]]) : "proud", ...REST, ...say(c, "vince"), ...(id === "handsome" && t > 1 ? { armL: arm(70, 120), armR: arm(70, 120) } : id === "beautiful" ? HIPS : {}) };
  const d: Pose = { x: 1240, y: 932, turn: 0, mood: id === "beautiful" ? "sad" : t > 0.7 ? "shock" : "neutral", ...REST, ...say(c, "dez"), ...(id === "beautiful" ? { armL: arm(60, 100), armR: arm(20, -110) } : {}) };
  return <BcuzShop t={T}><Rays t={t} x={1065} y={560} /><Character s={VINCE_FRESH} time={T} p={v} /><Character s={DEZ_FRESH} time={T} p={d} />{id === "beautiful" && t > 0.5 && <Tears t={t} x={1240} y={630} />}<Glints t={t} at={[[720, 420], [1070, 380], [1420, 430], [1060, 640]]} /></BcuzShop>;
};
const train = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, popped = id === "dayOne" || (id === "easy" && t > POP), near = id === "easy" ? ramp(t, 1.0, POP - 0.1) : 0;
  const r: Pose = { x: 850, y: 932, turn: id === "learn" ? 0.45 : 0.6, mood: id === "learn" ? "happy" : popped ? "deadpan" : t > 1.6 ? "nervous" : "neutral", ...REST, ...say(c, "rasmid") };
  const d: Pose = { x: 1420, y: 932, turn: -0.6, mood: popped ? (id === "dayOne" && t > 0.9 ? "nervous" : "shock") : "nervous", ...REST, ...say(c, "dez") }, v: Pose = { x: 1690, y: 932, turn: -0.6, mood: popped ? "shock" : "neutral", ...REST };
  if (id === "easy") { r.armR = arm(60, 50); if (!popped) d.armL = arm(lerp(70, 112, near), lerp(40, 0, near), <Clippers on t={t} />, -70); else d.armL = arm(110, 0, <Clippers />, -70); }
  if (id === "learn") { r.armR = arm(60, 90); d.mood = v.mood = "proud"; }
  if (id === "dayOne") { d.armL = arm(20, 20, <Clippers />); r.turn = t > 1.4 ? 0 : 0.6; if (t > 1.5) { r.look = [0, 0]; } if (t > 1.6 && t < 2.9) { r.mood = "sad"; r.look = [0, -1]; r.headY = -8; } if (t > 4.7) r.mood = "bliss"; }
  return <BcuzShop t={T}><GoldChair x={1160} />{!popped && <g transform={`translate(1160 ${590 + Math.sin(T * 3) * 3}) scale(1.15)`}><BalloonHead foam /></g>}
    <Character s={VINCE_FRESH} time={T} p={v} /><Character s={DEZ_FRESH} time={T} p={d} /><Character s={RASMID} time={T} p={r} />
    {id === "easy" && popped && t < POP + 0.5 && [...Array(18)].map((_, i) => { const p = t - POP, a = i * 0.35; return <Cut key={i} d={i % 3 ? oval(0, 0, 14 + rnd(i) * 16) : "M-18,-10 L20,-4 L4,16z"} fill={i % 3 ? "#fbfaf4" : "#e0564c"} lift={3} transform={`translate(${1160 + Math.cos(a) * p * 900} ${560 + Math.sin(a) * p * 700 + p * p * 500}) rotate(${p * 500})`} />; })}
    {popped && [[800, 590, 26], [905, 660, 32], [840, 790, 28], [1400, 560, 30], [1480, 640, 34], [1420, 800, 26], [1690, 560, 28], [1650, 650, 24]].map(([x, y, s], i) => <Cut key={i} d={`${oval(x, y, s, s * 0.8)}${oval(x + s * 0.7, y + s * 0.5, s * 0.6)}`} fill="#fbfaf4" lift={4} />)}
    {popped && <path d="M1160,650 q-10,40 6,76" stroke="#5a5563" strokeWidth={6} fill="none" />}
  </BcuzShop>;
};
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), s = tall ? 0.92 : 1, base = tall ? 700 : 540, swap = pop(t, 1.5, 0.25);
  const slot = (i: number) => tall ? { x: [-340, 340, 0, -190, 190][i], y: base + (i < 3 ? -370 : 60) } : { x: [-740, -370, 0, 370, 740][i], y: base };
  const dance = (i: number): Pose => ({ ...slot(i), y: slot(i).y + ((n + i) % 2 ? -26 : 0), scale: s, turn: (n + i) % 2 ? 0.5 : -0.5, lean: (n + i) % 2 ? 6 : -6, mood: "proud", armL: arm((n + i) % 2 ? 150 : 40, 30), armR: arm((n + i) % 2 ? 40 : 150, 30) });
  const size = tall ? 136 : 160, y = tall ? -350 : -190;
  return <g><Sunburst t={T} a="#1f8a8a" b="#2a9d97" />
    <g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -350} size={tall ? 150 : 140} fill="#fbf3de" lift={9} rot={-2}>{tall ? "FOLLOW" : "FOLLOW FOR MORE"}</Letters>{tall && <Letters x={0} y={-500} size={118} fill="#fbf3de" lift={9} rot={-2}>FOR MORE</Letters>}
      <Letters x={0} y={y} size={size} fill="#f2c53d" lift={9} rot={-2}>{swap > 0 ? (tall ? "GOOD CUTS" : "GOOD HAIRCUTS") : tall ? "BAD CUTS" : "BAD HAIRCUTS"}</Letters></g>
    <Character s={VINCE_FRESH} time={T} p={dance(0)} /><Character s={DEZ_FRESH} time={T} p={dance(1)} /><Character s={WALTER_FRESH} time={T} p={{ ...dance(3), armL: undefined, armR: undefined }} /><Character s={GUS_RUN} time={T} p={{ ...dance(4), mood: "sad", flags: { n: 0 } }} /><Character s={RASMID} time={T} p={{ ...dance(2), mood: "smug" }} />
    <Pigeon x={tall ? 0 : 190} y={(tall ? 830 : 545) + (n % 2 ? -13 : 0)} scale={tall ? 2 : 1.35} t={T} toupee />
  </g>;
};
const gus = (c: Ctx) => {
  const { b, t, T } = c, id = b.id, enter = id === "canYouFix";
  const g: Pose = { x: enter ? lerp(60, 400, ramp(t, 0, 0.6)) : 400, y: 932, walk: enter && t < 0.6 ? t * 4 : undefined, turn: 0.55, mood: "sad", ...REST, ...say(c, "gus"), flags: { n: 0 }, ...(enter && t > 0.8 ? { armR: arm(120, 70) } : {}) };
  const r: Pose = { x: 830, y: 932, turn: id === "notMagic" ? pick(t, [[0, -0.5], [1.9, -0.2]]) : -0.55, mood: enter ? (t > 0.9 ? "shock" : "neutral") : pick(t, [[0, "suspicious"], [1.0, "sad"], [1.9, "deadpan"]]), ...REST, ...say(c, "rasmid"), look: id === "notMagic" ? pick<[number, number]>(t, [[0, [-0.7, -0.6]], [0.6, [-0.9, 0]], [1.0, [-0.4, -0.7]], [1.9, [-0.3, 0]]]) : [-0.6, enter && t > 0.9 ? -0.4 : 0] };
  if (id === "notMagic" && t < 1.8) r.armL = arm(24, 128);
  return <BcuzShop t={T} doorOpen={enter && t < 0.5 ? 1 : 0}><GoldChair x={1160} /><Pigeon x={1160} y={806} scale={2.1} dir={-1} t={id === "lastCoo" && t > 0.4 ? 1.05 : T} toupee /><Character s={RASMID} time={T} p={r} /><Character s={GUS_RUN} time={T} p={g} />
    {enter && t > 0.75 && <Glints t={t} at={[[440, 500]]} />}</BcuzShop>;
};
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { street, ride, meet, title, walter, haircut, peek, dump, spy, comb, reveal, train, endCard, gus, black: () => null };
