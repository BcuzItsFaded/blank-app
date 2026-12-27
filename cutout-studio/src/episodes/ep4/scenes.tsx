import React from "react";
import { lerp, pick, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, Tuft } from "../../rig/props";
import { Barbershop, BarberChair, Exterior } from "../../sets/Barbershop";
import { BcuzFront, BcuzShop, GoldChair } from "../../sets/BcuzShop";
import { BcuzSign, BurntShop, Eyes, Flames, JunkChair, Night, Plug, PowerTower, Smoke } from "../../sets/Fire";
import { Sunburst, VinceShop } from "../../sets/Places";
import { GUS_RUN, Scissors, Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { BOSS, INSPECTOR, KID, MOM } from "../pilot/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { len, voices, zapAt } from "./beats";
import { INSPECTOR_CAPE, KID_CAPE, KID_FADE, MOM_CAPE, RASMID_APRON } from "./cast";

const HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Pose }> = ({ s, T, p }) => <Character s={s} time={T} p={p} />;
const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.55}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-80,-1100 L80,-1100z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const Glints: React.FC<{ t: number; at: [number, number][] }> = ({ t, at }) => <>{at.map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.3) * 4)) * 1.2} r={t * 60} />)}</>;
const Step: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 822)`}><Cut d={rect(-100, 0, 200, 112, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(-110, -6, 220, 22, 8)} fill="#f4ead2" lift={4} /></g>;
const Flash: React.FC<{ on: boolean }> = ({ on }) => on ? <path d={rect(-1500, -1500, 5000, 4500)} fill="#fff7cf" opacity={0.75} /> : null;

/** The best shop on the street, for about nine more seconds. */
const best = (c: Ctx) => { const { t, T } = c;
  return <Exterior t={9} car={false}><VinceShop /><BcuzFront t={T} drop={1} /><Rays t={t} x={2130} y={600} />
    <P s={RASMID} T={T} p={{ x: 2130, y: 938, mood: t > 2.4 ? "smug" : "proud", armL: arm(46, -92), armR: arm(124 + Math.sin(t * 11) * 14, 26) }} />
    <P s={WALTER_FRESH_OUT} T={T} p={{ x: 1830, y: 938, turn: 0.35, mood: "proud", ...REST, armL: arm(30, 118) }} /><P s={MOM} T={T} p={{ x: 2440, y: 938, turn: -0.35, mood: "happy", ...REST, armR: arm(30, 118) }} />
    <Glints t={t} at={[[1900, 400], [2370, 450], [2010, 520]]} /></Exterior>; };

const plugging = (c: Ctx, shop: "his" | "ours") => {
  const { b, t, T } = c, mine = shop === "his", dezLine = b.id === "allOfThem" || b.id === "itFits", z = dezLine ? zapAt(b.line!, b.lead) : 99, hot = t > z ? Math.min(1, 0.6 + (t - z)) : 0, near = dezLine ? ramp(t, z - 0.35, z) : 0;
  const d: Pose = { x: 1690, y: 932, turn: -0.6, mood: hot ? "shock" : dezLine ? "happy" : "proud", ...REST, ...say(c, "dez"), armL: hot > 0 ? arm(130, 30) : arm(lerp(96, 86, near), lerp(46, 4, near), <Plug />, -74) };
  const r: Pose = { x: 1060, y: 932, turn: 0.55, mood: mine ? "suspicious" : "nervous", ...REST, ...say(c, "rasmid"), look: [0.8, -0.1] };
  if (hot) { r.mood = "shock"; r.armL = arm(130, 40); r.armR = arm(130, 40); }
  else if (mine) { r.armR = arm(70, 24); if (dezLine) r.mood = "nervous"; }
  else { r.armL = arm(64, 58 + Math.sin(t * 3) * 6); r.armR = arm(82, 10 + Math.sin(t * 3) * 6); }
  const inner = <><g transform="translate(1390 932)"><PowerTower t={T} hot={hot} /></g><P s={DEZ_FRESH} T={T} p={d} /><P s={mine ? RASMID : RASMID_APRON} T={T} p={r} /><Flash on={t >= z && t < z + 0.09} /></>;
  return mine ? <BcuzShop t={T} atWindow={<g><rect x={250} y={230} width={440} height={340} fill="#1b2350" opacity={0.86} /><path d={oval(600, 300, 34)} fill="#fbf3de" /></g>}><GoldChair x={640} />{inner}</BcuzShop>
    : <Barbershop t={T} bird="none"><BarberChair x={640} /><P s={KID_CAPE} T={T} p={{ x: 640, y: 900, seated: true, turn: 0.5, mood: "nervous" }} />{inner}</Barbershop>;
};

const fire = (c: Ctx) => { const { b, t, T } = c, id = b.id, red = Math.floor(T * 5) % 2;
  const r: Pose = { x: 1900, y: 938, turn: id === "fire" ? 0.5 : 0, mood: id === "bright" || id === "gotOut" ? "sad" : "shock", ...REST, ...say(c, "rasmid"), ...(id === "myShop" ? { armL: arm(118, 86), armR: arm(118, 86) } : {}) };
  const v: Pose = { x: 1640, y: 938, turn: 0.6, mood: "shock", ...REST, ...say(c, "vince") }, d: Pose = { x: 1390, y: 938, turn: 0.6, mood: "nervous", ...REST, ...say(c, "dez") };
  if (id === "gotOut") { d.turn = 0.3; d.armL = arm(40, 60); d.mood = "nervous"; v.turn = -0.4; v.mood = "neutral"; }
  if (id === "bright") { const said = t > b.lead + len("v01"); v.mood = said ? "nervous" : "happy"; v.turn = said ? 0.5 : 0.2; v.armR = said ? arm(12, 8) : arm(70, 60); d.mood = said ? "nervous" : "neutral"; d.turn = 0.5; if (said) { r.mood = "deadpan"; r.turn = -0.6; } }
  return <Exterior t={9} car={false}><VinceShop /><BcuzFront t={T} drop={1} /><Night />
    <g transform="translate(2130 118)"><Flames t={T} w={860} h={420} n={7} seed={2} /></g>{[1840, 2420].map((x) => <g key={x} transform={`translate(${x} 684)`}><Flames t={T} w={200} h={250} n={3} seed={x} /></g>)}<g transform="translate(2130 860)"><Flames t={T} w={230} h={420} n={3} seed={9} /></g>
    {[1900, 2130, 2360].map((x, i) => <g key={x} transform={`translate(${x} -180)`}><Smoke t={T + i} s={1.5} /></g>)}
    <path d={oval(2000, 960, 1000, 120)} fill="#ff9a3c" opacity={0.2 + red * 0.05} />
    <P s={DEZ_FRESH} T={T} p={d} /><P s={VINCE_FRESH} T={T} p={v} /><P s={RASMID} T={T} p={r} />
    <Pigeon x={1195} y={940} scale={1.7} t={T} toupee /><path d={rect(-900, -1300, 3900, 3500)} fill={red ? "#ff3b30" : "#3b6cff"} opacity={0.07} />
  </Exterior>; };

const ashes = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  const r: Pose = { x: 1900, y: 938, turn: 0, mood: "sad", ...REST, ...say(c, "rasmid"), armR: arm(70, 100, <g transform="scale(1.5) rotate(12)"><Cut d="M-34,-20 h68 v18 h-5 v14 h-7 v-14 h-7 v26 h-7 v-26 h-7 v9 h-7 v-9 h-7 v30 h-7 v-30 h-7 v18 h-7z" fill="#a7a3b0" lift={4} /></g>), look: id === "wholeShop" ? [0.5, 0.4] : undefined };
  const v: Pose = { x: 1640, y: 938, turn: 0.55, mood: id === "workWithUs" ? "happy" : "nervous", ...REST, ...say(c, "vince") }, d: Pose = { x: 1390, y: 938, turn: 0.55, mood: id === "workWithUs" ? "proud" : "nervous", ...REST, ...say(c, "dez") };
  if (id === "workWithUs") { v.armR = arm(66, 40); r.turn = -0.4; r.mood = "suspicious"; }
  if (id === "noWay") { r.turn = -0.35; r.mood = "angry"; r.look = [-0.5, 0]; r.armL = arm(t > 0.5 ? 74 + Math.sin(t * 9) * 12 : 12, 60); }
  return <Exterior t={9} car={false}><BurntShop t={T} /><P s={DEZ_FRESH} T={T} p={d} /><P s={VINCE_FRESH} T={T} p={v} /><P s={RASMID} T={T} p={r} /></Exterior>; };

const apron = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  const r: Pose = { x: 820, y: 932, turn: 0, mood: "deadpan", ...REST, ...say(c, "rasmid"), look: [0, 0] };
  if (id === "yourColor") { r.turn = t > 0.5 + len("d03") ? -0.5 : 0; r.look = t > 0.5 + len("d03") ? [-0.8, 0] : [0, 0]; }
  return <Barbershop t={T} bird="none"><BarberChair x={1440} /><P s={DEZ_FRESH} T={T} p={{ x: 540, y: 932, turn: 0.5, mood: id === "yourColor" ? "happy" : "neutral", ...REST, ...say(c, "dez"), ...(id === "yourColor" ? { armR: arm(60, 110) } : {}) }} />
    <P s={VINCE_FRESH} T={T} p={{ x: 1110, y: 932, turn: -0.5, mood: "proud", ...HIPS }} /><P s={RASMID_APRON} T={T} p={r} /></Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-500,-62 H500 L466,0 L500,62 H-500 L-466,0z" : "M-600,-62 H600 L562,0 L600,62 H-600 L-562,0z"} fill="#ef6aa5" lift={14} /><Letters x={0} y={32} size={92} fill="#fbf3de" lift={5}>THE NEWEST GUY</Letters></g>}</g>; };

const station = (c: Ctx) => { const { b, t, T } = c, id = b.id, first = id === "station", at = 1.5 + len("v03"), fall = first ? ramp(t, at - 0.12, at + 0.05) : 1;
  const r: Pose = { x: 820, y: 932, turn: first ? 0.5 : -0.45, mood: first ? (fall ? "deadpan" : "suspicious") : "neutral", ...REST, ...say(c, "rasmid") }, v: Pose = { x: 530, y: 932, turn: 0.5, mood: first ? "proud" : "neutral", ...REST, ...say(c, "vince") }, d: Pose = { x: 250, y: 932, turn: 0.5, mood: "neutral", ...REST, ...say(c, "dez") };
  if (first) { v.armR = arm(82, 8); if (fall) { v.mood = "nervous"; } }
  if (id === "cleanClippers") r.armL = arm(62, 74, <Clippers />, 0);
  if (id === "cleanWhat") { r.armL = arm(62, 74, <Clippers />, 0); d.mood = v.mood = t < 0.4 ? "neutral" : "suspicious"; if (t > 0.6 + len("d04")) { d.turn = 0.7; v.turn = -0.7; d.mood = v.mood = "nervous"; } }
  if (id === "diosMio") { r.turn = 0; r.mood = "sad"; r.look = [0, -1]; r.headY = -8; }
  return <Barbershop t={T} bird="none"><JunkChair x={1160} fall={fall} /><P s={DEZ_FRESH} T={T} p={d} /><P s={VINCE_FRESH} T={T} p={v} /><P s={RASMID_APRON} T={T} p={r} />
    {first && fall > 0 && t < at + 0.7 && [...Array(9)].map((_, i) => { const p = t - at; return <g key={i} opacity={Math.max(0, 1 - p * 1.4)}><Cut d={oval(1160 + (i - 4) * (40 + p * 70), 910 - rnd(i) * 60 * p, 26 + p * 40)} fill="#e6dcc6" lift={0} /></g>; })}</Barbershop>; };

const LINE: [Spec, Pose["mood"], Record<string, number | boolean>][] = [[WALTER_FRESH_OUT, "proud", {}], [MOM, "happy", {}], [INSPECTOR, "neutral", {}], [BOSS, "happy", {}], [KID, "happy", {}], [GUS_RUN, "sad", { n: 0 }]];
const line = ({ t, T }: Ctx) => <Exterior t={9} car={false}><BurntShop t={T} />
  {LINE.map(([s, mood, flags], i) => <P key={i} s={s} T={T + i * 0.4} p={{ x: 1140 + i * 235, y: 938 + (Math.floor(t * 3 + i) % 3 ? 0 : -8), turn: -0.55, mood, flags, ...REST }} />)}<Pigeon x={2500} y={940} scale={1.7} dir={-1} t={T} toupee /></Exterior>;

const stare = (c: Ctx) => { const { b, t, T } = c, id = b.id, go = id === "cutHair";
  const v: Pose = { x: 720, y: 932, turn: go ? 0.5 : -0.6, mood: go ? "happy" : "shock", ...REST, ...say(c, "vince") }, d: Pose = { x: 460, y: 932, turn: go ? 0.5 : -0.55, mood: go ? "happy" : "shock", ...REST, ...say(c, "dez") };
  if (id === "customers") { d.armL = arm(80, 12); d.mood = "nervous"; }
  const r: Pose = { x: 1180, y: 932, turn: go ? -0.2 : -0.5, mood: go ? "proud" : "smug", ...HIPS, ...say(c, "rasmid"), ...(go ? { armL: arm(120, 40), armR: arm(t > 1.2 ? 140 : 60, 30, <Clippers on t={t} />) } : {}) };
  return <Barbershop t={T} bird="none" doorOpen={1}>{!go && [WALTER_FRESH_OUT, MOM].map((s, i) => <P key={i} s={s} T={T} p={{ x: 130 - i * 170, y: 926 - i * 10, scale: 0.98, turn: 0.5, mood: "happy", ...REST }} />)}<BarberChair x={1500} /><P s={DEZ_FRESH} T={T} p={d} /><P s={VINCE_FRESH} T={T} p={v} /><P s={RASMID_APRON} T={T} p={r} /></Barbershop>; };

const Hair: React.FC<{ x: number; t: number; fill: string }> = ({ x, t, fill }) => <>{[...Array(8)].map((_, i) => { const p = (t * 0.9 + rnd(i + x)) % 1; return <g key={i} transform={`translate(${x - 110 + rnd(i + 3) * 220 + Math.sin(p * 7 + i) * 24} ${470 + p * 440}) rotate(${p * 300 + i * 50}) scale(${0.26 + rnd(i + 8) * 0.22})`}><Tuft fill={fill} /></g>; })}</>;
const busy = ({ t, T }: Ctx) => { const w = Math.sin(t * 6) * 6, snip = Math.floor(t * 6) % 2 === 0;
  const seat = (s: Spec, x: number, mood: Pose["mood"]) => <><BarberChair x={x} /><P s={s} T={T} p={{ x, y: 900, seated: true, mood, look: [0, 0] }} /></>, cut = (s: Spec, x: number, mood: Pose["mood"], tool: React.ReactNode, k = 1) => <><Step x={x} /><P s={s} T={T} p={{ x, y: 822, turn: 0.6, mood, ...REST, armR: arm(136 + w * k, 6, tool, 46) }} /></>;
  return <Barbershop t={T} bird="none">{seat(INSPECTOR_CAPE, 500, "neutral")}{seat(KID_CAPE, 1070, "happy")}{seat(MOM_CAPE, 1640, "bliss")}
    {cut(VINCE_FRESH, 220, "proud", <Scissors open={snip} />)}{cut(DEZ_FRESH, 790, "nervous", <Clippers on t={t} />, -1)}{cut(RASMID_APRON, 1360, "smug", <Scissors open={!snip} />)}
    <Hair x={500} t={t} fill="#6b4226" /><Hair x={1070} t={t + 0.3} fill="#a86a35" /><Hair x={1640} t={t + 0.6} fill="#4a2540" /></Barbershop>; };

/** Lights out. Only the eyes stay on. */
const DARK = <path d={rect(-1500, -1500, 5000, 4500)} fill="#0d1024" />;
const dark = (c: Ctx) => { const { b, t, T } = c, id = b.id, f = (s: number) => Math.floor((T + s) * 12) % 34 < 2, v = id === "stillCutting", coo = id === "cooDark";
  const at: [number, number] = coo && t > 0.8 ? [1, 0] : [0, 0], on = !(v && t < 0.6);
  return <g>{DARK}{on && <><Eyes x={620} y={932} mouth={mouthAt(b, "vince", t, voices)} shut={f(0)} look={coo ? at : v ? [t > 1.6 ? 0.9 : 0, 0] : [0.9, 0]} wide={v ? 1.1 : 1} /><Eyes x={880} y={932} la mouth={mouthAt(b, "rasmid", t, voices)} shut={f(1)} look={coo ? at : id === "notMe1" ? [-0.8, 0] : [0.7, 0]} brow={id === "notMe1" ? 0.1 : undefined} /><Eyes x={1140} y={898} shut={f(1.7)} look={coo ? at : [0, -0.9]} wide={1.12} /><Eyes x={1530} y={932} mouth={mouthAt(b, "dez", t, voices)} shut={f(2.2)} look={coo ? [-1, 0] : [-0.9, 0]} /></>}
    {coo && t > 0.6 && <g transform="translate(1335 560)"><path d={oval(0, 0, 24)} fill="#f6d04d" /><circle cx={-4} r={11} fill="#17111a" /></g>}</g>; };
const lights = (c: Ctx) => { const { b, t, T } = c, id = b.id, first = id === "cleanFade";
  return <Barbershop t={T} bird="none"><Rays t={t} x={1110} y={500} /><BarberChair x={1110} />
    <P s={KID_FADE} T={T} p={{ x: 1110, y: 900, seated: true, turn: 0, mood: first ? pick(t, [[0, "shock"], [0.8, "proud"]]) : "proud", look: [0, 0] }} />
    <Cut d={rect(1330, 640, 150, 292, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(1316, 624, 178, 26, 8)} fill="#f4ead2" lift={5} />
    <Pigeon x={1410} y={626} scale={1.9} dir={-1} t={T} toupee /><g transform="translate(1330 520) rotate(-58) scale(.95)"><Clippers on={first && t < 1} t={t} /></g>
    <P s={VINCE_FRESH} T={T} p={{ x: 460, y: 932, turn: id === "beatByBird" && t > 1.4 ? 0 : 0.6, mood: first ? "shock" : t > 1.4 ? "deadpan" : "shock", ...REST, ...say(c, "vince") }} />
    <P s={RASMID_APRON} T={T} p={{ x: 800, y: 932, turn: 0.55, mood: first ? pick(t, [[0, "shock"], [1.9, "proud"]]) : "smug", ...REST, ...say(c, "rasmid"), ...(first && t > 1.9 ? { armR: arm(60, 100) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: 1690, y: 932, turn: -0.6, mood: first ? "shock" : "sad", ...REST, ...say(c, "dez") }} /><Glints t={t} at={[[960, 420], [1250, 400], [1110, 330]]} /></Barbershop>; };

const dusk = (c: Ctx) => { const { b, t, T } = c, id = b.id, sign = id === "saved" ? ramp(t, 0.15, 0.45) : id === "dump" || id === "gotYou" ? 0 : 1, z = 0.95 + len("r14"), lit = id === "dezNo" && t < z;
  const r: Pose = { x: 960, y: 938, turn: 0, mood: "neutral", ...REST, ...say(c, "rasmid") }, v: Pose = { x: 660, y: 938, turn: 0.45, mood: "happy", ...REST, ...say(c, "vince") }, d: Pose = { x: 1270, y: 938, turn: -0.45, mood: "happy", ...REST, ...say(c, "dez") };
  if (id === "dump") { const turn = b.lead + 1.15; r.mood = t < turn ? "deadpan" : "happy"; v.mood = d.mood = t < turn ? "sad" : "happy"; }
  if (id === "gotYou") { r.turn = 0.4; d.armR = arm(150, 10); r.mood = "neutral"; }
  if (id === "saved") { r.look = [0, -1]; v.look = d.look = [0, -1]; r.mood = "shock"; d.armR = arm(150, 10); v.armL = arm(150, 10); }
  if (id === "gracias") { r.mood = t < 0.8 ? "sad" : "happy"; r.armR = arm(60, 118); }
  if (id === "lightsUp") { d.armR = arm(84, 90, <Plug />); d.mood = "proud"; r.mood = "shock"; r.turn = 0.5; }
  if (id === "dezNo") { r.mood = "shock"; r.turn = 0.4; r.armR = arm(100, 10); d.armR = arm(100, 30); v.mood = t < z ? "proud" : "shock"; d.mood = t < z ? "proud" : "shock"; }
  return <Exterior t={9} car={false}><BurntShop t={T} sign={false} />
    {sign > 0 && <g><Cut d={`${rect(690, 60, 20, 80)}${rect(1210, 60, 20, 80)}`} fill="#5a5563" lift={4} />{lit && <Rays t={t} x={960} y={0} />}</g>}
    <Night o={0.32} fill="#c2476a" />
    {sign > 0 && <g transform={`translate(960 ${-8 - (1 - sign) * 900}) rotate(${-2})`}><BcuzSign burnt lit={lit} t={T} /></g>}
    <P s={VINCE_FRESH} T={T} p={v} /><P s={DEZ_FRESH} T={T} p={d} /><P s={RASMID_APRON} T={T} p={r} />
    {id === "dezNo" && t >= z && [...Array(14)].map((_, i) => { const a = i * 0.45, p = t - z; return <Cut key={i} d="M-10,-34 L12,-8 L2,-4 L14,30 L-14,2 L-3,-3z" fill={i % 2 ? "#ffe45c" : "#fff"} lift={0} transform={`translate(${960 + Math.cos(a) * (120 + p * 900)} ${-8 + Math.sin(a) * (60 + p * 700)}) rotate(${i * 50}) scale(2)`} />; })}<Flash on={id === "dezNo" && t >= z && t < z + 0.17} /></Exterior>; };

const blackout = (c: Ctx) => { const { b, t, T } = c, last = b.id === "lastCoo", f = (s: number) => Math.floor((T + s) * 12) % 34 < 2, bl = bleepAt(b, "rasmid", t, voices);
  return <g>{DARK}{[...Array(34)].map((_, i) => <path key={i} d={oval(rnd(i) * 1900, rnd(i + 40) * 900 - 480, 2.5 + rnd(i + 9) * 3)} fill="#fbf3de" opacity={0.35 + rnd(Math.floor(t * 4) + i) * 0.5} />)}<Cut d={oval(1330, 330, 50)} fill="#fbf3de" lift={0} />
    {(t > 0.6 || last) && <><Eyes x={640} y={932} shut={f(0)} look={[t > 1.4 || last ? 0.9 : 0, 0]} /><Eyes x={960} y={932} la mouth={bl ? "X" : mouthAt(b, "rasmid", t, voices)} shut={f(1)} look={last ? [0.9, 0] : [0, 0]} brow={0.62} /><Eyes x={1270} y={932} shut={f(2.2)} look={[last ? 0.9 : t > 1.4 ? -0.9 : 0, 0]} wide={1.12} /></>}
    {bl && <g transform="translate(960 684)">{[...Array(18)].map((_, i) => <path key={i} d={rect((i % 6) * 21 - 63, Math.floor(i / 6) * 21 - 30, 21, 21)} fill={["#6d5a52", "#8a7264", "#3d2a33", "#a08876"][Math.floor(rnd(Math.floor(t * 12) * 31 + i) * 4)]} />)}</g>}
    {last && t > 0.4 && <g transform="translate(1400 770)"><path d={oval(0, 0, 22)} fill="#f6d04d" /><circle cx={-4} r={10} fill="#17111a" /></g>}</g>; };

const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), s = tall ? 0.92 : 1, base = tall ? 700 : 540, swap = pop(t, 1.5, 0.25), size = tall ? 136 : 160;
  const slot = (i: number) => tall ? { x: [-340, 340, 0, -190, 190][i], y: base + (i < 3 ? -370 : 60) } : { x: [-740, -370, 0, 370, 740][i], y: base };
  const dance = (i: number): Pose => ({ ...slot(i), y: slot(i).y + ((n + i) % 2 ? -26 : 0), scale: s, turn: (n + i) % 2 ? 0.5 : -0.5, lean: (n + i) % 2 ? 6 : -6, mood: "proud", armL: arm((n + i) % 2 ? 150 : 40, 30), armR: arm((n + i) % 2 ? 40 : 150, 30) });
  return <g><Sunburst t={T} a="#7a2f5c" b="#8f3b6d" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -350} size={tall ? 150 : 140} fill="#fbf3de" lift={9} rot={-2}>{tall ? "FOLLOW" : "FOLLOW FOR MORE"}</Letters>{tall && <Letters x={0} y={-500} size={118} fill="#fbf3de" lift={9} rot={-2}>FOR MORE</Letters>}
      <Letters x={0} y={tall ? -350 : -190} size={size} fill="#f2c53d" lift={9} rot={-2}>{swap > 0 ? "BAD WIRING" : tall ? "GOOD CUTS" : "GOOD HAIRCUTS"}</Letters></g>
    <P s={VINCE_FRESH} T={T} p={dance(0)} /><P s={DEZ_FRESH} T={T} p={dance(1)} /><P s={KID_FADE} T={T} p={{ ...dance(3), armL: undefined, armR: undefined }} /><P s={WALTER_FRESH} T={T} p={{ ...dance(4), armL: undefined, armR: undefined }} /><P s={RASMID_APRON} T={T} p={{ ...dance(2), mood: "smug" }} />
    <Pigeon x={tall ? 0 : 190} y={(tall ? 830 : 545) + (n % 2 ? -13 : 0)} scale={tall ? 2 : 1.35} t={T} toupee /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { best, plug: (c) => plugging(c, "his"), plug2: (c) => plugging(c, "ours"), fire, ashes, apron, title, station, line, stare, busy, dark, lights, dusk, blackout, endCard, black: () => null };
