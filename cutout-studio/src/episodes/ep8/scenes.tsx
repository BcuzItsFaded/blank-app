import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { Clippers, Tuft } from "../../rig/props";
import { BarberChair, Barbershop, Exterior } from "../../sets/Barbershop";
import { Night } from "../../sets/Fire";
import { Sunburst, VinceShop } from "../../sets/Places";
import { Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { len, ROW, SPOT, voices } from "./beats";
import { caped, DEZ_EDGAR, DON, ED, EdgarBird, Level, Ruler, VINCE_EDGAR } from "./cast";

const KEYS = ["a", "b", "c", "k", "e"], VOICE: Record<string, string> = { a: "ea", b: "eb", c: "ec", k: "kevin", e: "-" };
const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Pose }> = ({ s, T, p }) => <Character s={s} time={T} p={p} />;
const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.5}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-80,-1100 L80,-1100z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const Hair: React.FC<{ t: number; x?: number }> = ({ t, x = 960 }) => <>{[...Array(9)].map((_, i) => { const p = (t * 1.1 + rnd(i)) % 1; return <g key={i} transform={`translate(${x - 110 + rnd(i + 3) * 230} ${470 + p * 430}) rotate(${p * 300 + i * 50}) scale(${0.26 + rnd(i + 8) * 0.22})`}><Tuft fill="#1f1719" /></g>; })}</>;
const GROWN = { grown: true }, KEV = { kev: true };
/** One of them, saying whatever he says. They stand alike on purpose. */
const kid = (c: Ctx, k: string, p: Partial<Pose>, flags: Pose["flags"] = {}): Pose => ({ x: 0, y: 932, turn: 0, mood: "deadpan", look: [0, 0], ...REST, ...say(c, VOICE[k]), ...p, flags });
const crew = (c: Ctx, at: Record<string, number>, p: (k: string) => Partial<Pose>, flags: Pose["flags"], skip = "") => KEYS.filter((k) => !skip.includes(k)).map((k) => <P key={k} s={ED[k]} T={k === "k" ? c.T : Math.floor(c.T * 2) / 2} p={kid(c, k, { x: at[k], ...p(k) }, k === "k" && !flags?.kev ? GROWN : flags)} />);

const peek = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  const d: Pose = { x: 830, y: 932, turn: -0.8, look: [-0.9, -0.2], mood: "nervous", ...REST, ...say(c, "dez") }, r: Pose = { x: 1260, y: 932, turn: -0.3, mood: "neutral", ...REST, ...say(c, "rasmid"), armR: arm(40, 96, <Clippers />) };
  if (id === "outside" && t > 1.2) { d.turn = 0.3; d.look = [0.7, 0]; } if (id === "fiveTimes" && t > 1.7) { d.turn = 0; d.look = [0, 0]; }
  if (id === "lockIt") { r.mood = "shock"; r.turn = 0; r.look = [-0.5, 0]; }
  return <Barbershop t={T} bird="none" atWindow={<g><rect x={250} y={230} width={440} height={340} fill="#5a4a63" opacity={0.55} />{KEYS.map((k, i) => <P key={k} s={ED[k]} T={0.4} p={{ x: 300 + i * 85, y: 662, scale: 0.44, mood: "deadpan", look: [0.2, 0], ...REST, flags: GROWN }} />)}{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={250 + ((i * 120 + T * 16) % 560)} cy={562} rx={120} ry={36} fill="#cfc6d6" opacity={0.5} />)}</g>}>
    <P s={RASMID} T={T} p={r} /><P s={VINCE_FRESH} T={T} p={{ x: 1540, y: 932, turn: -0.5, mood: "nervous", ...REST }} /><P s={DEZ_FRESH} T={T} p={d} /></Barbershop>; };

const enter = (c: Ctx) => { const { t, T } = c;
  return <Barbershop t={T} bird="none" doorOpen={1}>
    {[...KEYS].reverse().map((k, j) => { const i = 4 - j, p = ramp(t, i * 0.12, 1.5 + i * 0.05), x = lerp(-240, 1130 - i * 200, p); return <P key={k} s={ED[k]} T={1} p={kid(c, k, { x, walk: p < 1 ? t * 5 : undefined, turn: p < 1 ? 0.7 : 0.3, look: [0.4, 0], mouth: k === "a" ? mouthAt(c.b, "ea", t, voices) : "X" }, GROWN)} />; })}
    {[[RASMID, 1400], [VINCE_FRESH, 1620], [DEZ_FRESH, 1840]].map(([s, x], i) => <P key={i} s={s as Spec} T={T} p={{ x: x as number, y: 932, turn: -0.5, mood: "nervous", ...REST }} />)}</Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-515,-62 H515 L482,0 L515,62 H-515 L-482,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#c94438" lift={14} /><Letters x={0} y={32} size={tall ? 80 : 88} fill="#fbf3de" lift={5}>THE EDGARS TAKEOVER</Letters></g>}</g>; };

const line = (c: Ctx) => { const { b, t, T } = c, id = b.id, stare = id === "theyTurn" || id === "dontTalk";
  return <Barbershop t={T} bird="none">{crew(c, SPOT, (k) => k === "k" ? { mood: id === "theyTurn" ? "nervous" : "happy", look: id === "theyTurn" ? [t > 0.9 ? -0.8 : 0, 0] : [0, 0] } : stare && !(id === "dontTalk" && k === "a") ? { turn: k === "e" ? -0.45 : 0.45, look: [k === "e" ? -0.9 : 0.9, 0], mood: "suspicious" } : {}, GROWN)}
    <P s={RASMID} T={T} p={{ x: 1370, y: 932, turn: -0.5, mood: id === "yourName" ? "neutral" : "suspicious", ...REST, ...say(c, "rasmid") }} /><P s={VINCE_FRESH} T={T} p={{ x: 1600, y: 932, turn: -0.5, mood: "nervous", ...REST }} /><P s={DEZ_FRESH} T={T} p={{ x: 1820, y: 932, turn: -0.5, mood: "nervous", ...REST }} /></Barbershop>; };

/** One in the chair, one with the clippers, the rest watching. */
const inChair = (k: string, who: Spec, name: string, done: string, cust: (c: Ctx) => Partial<Pose> = () => ({}), barb: (c: Ctx) => Partial<Pose> = () => ({}), extra: (c: Ctx) => React.ReactNode = () => null, wait: (c: Ctx, k: string) => Partial<Pose> = () => ({}), flags: Pose["flags"] = GROWN) => (c: Ctx) => { const { T } = c;
  return <Barbershop t={T} bird="none">{KEYS.filter((q) => q !== k).map((q, i) => <P key={q} s={ED[q]} T={Math.floor(T * 2) / 2} p={kid(c, q, { x: 80 + i * 200, turn: 0.3, look: [0.6, 0], ...wait(c, q) }, done.includes(q) ? {} : GROWN)} />)}
    <BarberChair x={960} /><P s={caped(ED[k])} T={T} p={{ x: 960, y: 900, seated: true, mood: "deadpan", turn: 0, look: [0, 0], ...say(c, VOICE[k]), ...cust(c), flags }} />
    <P s={who} T={T} p={{ x: 1300, y: 932, turn: -0.4, mood: "neutral", ...REST, ...say(c, name), armR: arm(40, 96, <Clippers />), ...barb(c) }} />{extra(c)}</Barbershop>; };
const rasA = inChair("a", RASMID, "rasmid", "", ({ b }) => b.id === "anEdgar" ? { mood: "proud" } : { mood: "smug" }, ({ b }) => ({ mood: b.id === "likeWhat" ? "suspicious" : "happy", look: [-0.7, 0] }));
const vinB = inChair("b", VINCE_FRESH, "vince", "", ({ b, t }) => ({ mood: "smug", look: b.id === "basic" && t < 1.6 ? [-0.9, 0] : [0, 0] }), ({ b }) => ({ mood: b.id === "whatWant" ? "happy" : "neutral" }), undefined, (c, q) => c.b.id === "basic" && q === "a" ? { mood: "angry" } : {});
const dezC = inChair("c", DEZ_FRESH, "dez", "", () => ({ mood: "smug" }), ({ b }) => b.id === "allAcross" ? { mood: "shock", turn: 0, armL: arm(74, 104) } : { mood: "nervous" });
const dezB = inChair("b", DEZ_FRESH, "dez", "ac", ({ b }) => ({ mood: b.id === "imEdgar" ? "deadpan" : "neutral" }), ({ b }) => ({ mood: b.id === "didntI" ? "suspicious" : "nervous", tilt: 6 }));
const kev = inChair("k", RASMID, "rasmid", "abce", ({ b }) => ({ mood: b.id === "sidePart" ? "happy" : "nervous", look: [0.5, 0] }), ({ b, t }) => b.id === "sayAgain" ? { mood: "shock", look: [-0.7, 0], turn: -0.2 } : b.id === "gotYou" ? { mood: t < 0.9 ? "sad" : "bliss", turn: -0.2, armL: arm(30, 118) } : {},
  ({ b, t }) => b.id === "gotYou" && <>{[...Array(4)].map((_, i) => { const p = (t * 0.7 + i / 2) % 1; return <Cut key={i} d="M0,-14 Q12,6 0,10 Q-12,6 0,-14z" fill="#7fd0f0" lift={2} transform={`translate(${1290 + (i % 2 ? 48 : -48)} ${596 + p * 140}) scale(1.2)`} />; })}</>, (c) => c.b.id === "gasp" ? { mood: "shock" } : {});
const kevCut = inChair("k", RASMID, "rasmid", "abce", () => ({ mood: "bliss" }), ({ t }) => ({ x: 1270, y: 822, mood: "happy", turn: -0.6, look: [-0.9, 0.1], armL: arm(126 + Math.sin(t * 26) * 5, 8, <Clippers on t={t} />, -60), armR: arm(20, 12) }), ({ t }) => <><g transform="translate(1270 822)"><Cut d={rect(-100, 0, 200, 112, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(-110, -6, 220, 22, 8)} fill="#f4ead2" lift={4} /></g><Hair t={t} /></>, () => ({ mood: "nervous" }));
const kevNew = inChair("k", RASMID, "rasmid", "abce", ({ t }) => ({ turn: t < 0.6 ? -0.7 : 0, mood: "proud" }), () => ({ mood: "smug", armL: arm(46, -92) }), ({ t }) => <>{([[800, 330], [1120, 360], [1080, 540]] as const).map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.3) * 4)) * 1.2} r={t * 60} />)}</>, () => ({ mood: "shock" }), KEV);

const getRuler = (c: Ctx) => { const { b, t, T } = c, go = t > 0.5 + len("r06") - 0.4; void b;
  return <Barbershop t={T} bird="none">{([[DEZ_FRESH, 960], [VINCE_FRESH, 1560]] as const).map(([s, x]) => <P key={x} s={s} T={T} p={{ x, y: 932, turn: x < 1260 ? 0.4 : -0.4, mood: go ? "angry" : "nervous", ...REST }} />)}
    <P s={RASMID} T={T} p={{ x: 1260, y: 932, turn: 0, mood: "angry", look: [0, 0], ...REST, ...say(c, "rasmid"), armR: go ? arm(112, 50, <g transform="translate(0 -110) rotate(90)"><Ruler /></g>, 0) : arm(20, 12) }} /></Barbershop>; };

/** Five heads, one haircut, no brakes. */
const belt = (c: Ctx) => { const { t, T } = c, n = Math.floor(t), u = t - n, k = "ace"[n % 3], cut = u > 0.7, who = [RASMID, VINCE_FRESH, DEZ_FRESH][n % 3], x = u < 0.15 ? lerp(560, 960, u / 0.15) : u > 0.88 ? lerp(960, 1500, (u - 0.88) / 0.12) : 960;
  const work: Pose = { x: 0, y: 822, turn: -0.6, mood: "angry", look: [-0.9, 0.1], ...REST, armL: arm((cut ? 60 : 126) + Math.sin(t * 28) * 5, 8, <Clippers on={!cut} t={t} />, -60) };
  return <Barbershop t={T} bird="none"><g transform="translate(1290 822)"><Cut d={rect(-100, 0, 200, 112, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(-110, -6, 220, 22, 8)} fill="#f4ead2" lift={4} /></g>
    <P s={who} T={T} p={{ ...work, x: 1290 }} /><BarberChair x={x} /><P s={caped(ED[k])} T={T} p={{ x, y: 900, seated: true, turn: 0, mood: "deadpan", look: [0, 0], flags: cut ? {} : GROWN }} />
    {u > 0.2 && u < 0.86 && <g transform={`translate(960 ${lerp(300, 505, ramp(u, 0.2, 0.36))}) rotate(${cut ? 0 : Math.sin(t * 20) * 4})`}>{n % 2 ? <Ruler /> : <Level t={t} />}</g>}
    {!cut && u > 0.3 && <Hair t={t} />}{cut && u < 0.88 && <Sparkle x={1080} y={430} s={1.3} r={t * 80} />}
    <g transform="translate(560 420) rotate(-4)"><Cut d={rect(-130, -90, 260, 180, 12)} fill="#fbf3de" lift={8} /><Letters x={0} y={-28} size={44} fill="#b8352b" lift={0}>EDGARS</Letters><Letters x={0} y={64} size={96} fill="#2c2833" lift={0}>{n + (cut ? 1 : 0)}</Letters></g></Barbershop>; };

const row = (c: Ctx) => { const { b, t, T } = c, id = b.id, i = id === "copied" ? (t > 1.3 ? 1 : 0) : 2;
  const p = (k: string): Partial<Pose> => { if (!i) return { mood: "proud" }; if (k === "a") return { turn: 0.7, look: [0.9, 0], mood: "angry", armR: arm(70, 20) }; if (k === "b") return { turn: id === "both" ? 0.7 : -0.7, look: [id === "both" ? 0.9 : -0.9, 0], mood: "angry", armL: arm(70, 20) }; if (k === "c") return { turn: id === "both" ? -0.4 : -0.7, look: [-0.8, 0], mood: id === "both" ? "angry" : "suspicious", ...(id === "both" ? { armL: arm(80, 10), armR: arm(80, 10) } : {}) }; return { turn: -0.6, look: [-0.8, 0], mood: k === "k" ? "nervous" : "suspicious" }; };
  return <Barbershop t={T} bird="none">{crew(c, ROW, p, {})}<P s={RASMID} T={T} p={{ x: 1790, y: 932, turn: -0.3, mood: "sad", look: id === "diosMio" ? [0, -0.9] : [-0.6, 0], ...REST, ...say(c, "rasmid") }} /></Barbershop>; };

const don = (c: Ctx) => { const { b, t, T } = c, id = b.id, late = id === "oneBowl" || (id === "theFirst" && t > 0.5 + len("a07") + 0.1), at: Record<string, number> = { a: 720, b: 910, c: 1100, k: 1290, e: 1480 };
  return <Barbershop t={T} bird="none" doorOpen={1}><rect x={8} y={234} width={160} height={576} fill="#fff3c0" />{id !== "oneBowl" && <Rays t={t} x={300} y={520} />}
    {id === "enough" && t < 1.2 && <Night o={0.45} />}
    <P s={DON} T={T} p={{ x: 330, y: 932, turn: 0.2, mood: id === "oneBowl" ? "deadpan" : "angry", look: [0.5, 0], squash: 1, ...REST, ...say(c, "don"), armR: arm(34, 80, <g><path d="M0,-6 V150" stroke="#5a3a22" strokeWidth={14} strokeLinecap="round" /><path d="M0,-6 q0,-28 -28,-24" fill="none" stroke="#5a3a22" strokeWidth={14} strokeLinecap="round" /></g>) }} />
    {crew(c, at, (k) => ({ turn: -0.6, look: [-0.9, 0], mood: k === "a" && !late ? "shock" : late ? "bliss" : "shock", squash: late ? 0.76 : 1, lean: late ? -9 : 0 }), {})}</Barbershop>; };

const want = (c: Ctx) => { const { b, T } = c, id = b.id;
  return <Barbershop t={T} bird="none">{crew(c, SPOT, (k) => k === "k" ? {} : { mood: id === "thatsHard" ? "shock" : "smug", turn: id === "meToo" && k === "c" ? 0 : 0.5, look: id === "meToo" && k === "c" ? [0, 0] : [0.8, 0] }, {}, "ke")}
    <P s={ED.k} T={T} p={kid(c, "k", { x: 980, mood: "proud", ...REST }, KEV)} /><P s={RASMID} T={T} p={{ x: 1300, y: 932, turn: id === "vacation" ? 0 : -0.4, mood: id === "vacation" ? "deadpan" : "happy", look: id === "vacation" ? [0, 0] : [-0.7, 0], ...REST, ...say(c, "rasmid") }} /></Barbershop>; };

const sunset = (c: Ctx) => { const { t, T } = c;
  return <Exterior t={9} car={false}><VinceShop /><Night o={0.32} fill="#d8602c" />{KEYS.map((k, i) => <P key={k} s={ED[k]} T={T} p={{ x: 560 + i * 200 + t * 22, y: 950, scale: 0.98, walk: t * 2, turn: 0.4, mood: "smug", armL: arm(18 + Math.sin(t * 6) * 14, 14), armR: arm(18 - Math.sin(t * 6) * 14, 14), flags: KEV }} />)}</Exterior>; };

const tag = (c: Ctx) => { const { b, t, T } = c, id = b.id, show = id === "newLook" && t < 0.9;
  return <Barbershop t={T} bird="none"><EdgarBird x={1530} y={640} scale={1.5} t={id === "theBird" && t < 0.5 ? 0.5 : T} />
    {id !== "theBird" && <P s={RASMID} T={T} p={{ x: 1260, y: 932, turn: id === "notBird" && t > 0.4 ? 0 : id === "notBird" ? 0.6 : -0.5, mood: id === "notBird" ? "sad" : "shock", look: id === "notBird" ? [t < 0.4 ? 0.9 : 0, 0] : [-0.8, 0], ...REST, ...say(c, "rasmid") }} />}
    <P s={VINCE_EDGAR} T={T} p={{ x: 660, y: 932, turn: show ? -0.6 : 0.2, mood: "proud", ...REST, ...say(c, "vince"), armL: arm(46, -92) }} /><P s={DEZ_EDGAR} T={T} p={{ x: 930, y: 932, turn: show ? -0.6 : 0.1, mood: "proud", ...REST, ...say(c, "dez"), ...(id === "twins" ? { armL: arm(70, 110), armR: arm(70, 110) } : {}) }} /></Barbershop>; };

const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), s = tall ? 0.92 : 1, base = tall ? 700 : 540, swap = pop(t, 1.5, 0.25);
  const slot = (i: number) => tall ? { x: [-340, 340, 0, -200, 200][i], y: base + (i < 3 ? -370 : 60) } : { x: [-740, -370, 0, 370, 740][i], y: base };
  const dance = (i: number): Pose => ({ ...slot(i), y: slot(i).y + (n % 2 ? -26 : 0), scale: s, turn: n % 2 ? 0.5 : -0.5, lean: n % 2 ? 6 : -6, mood: "deadpan", armL: arm(n % 2 ? 150 : 40, 30), armR: arm(n % 2 ? 40 : 150, 30) });
  return <g><Sunburst t={T} a="#1f5f8f" b="#276b9d" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -340} size={tall ? 150 : 136} fill="#fbf3de" lift={9} rot={-2}>{tall ? "TAG YOUR" : "TAG YOUR FRIEND"}</Letters>{tall && <Letters x={0} y={-490} size={150} fill="#fbf3de" lift={9} rot={-2}>FRIEND</Letters>}</g>
    {swap > 0 && <g transform={`translate(0 ${tall ? -350 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 116 : 124} fill="#ffd84a" lift={8}>EDGAR</Letters></g>}
    {["a", "b", "c", "k", "e"].map((k, i) => <P key={k} s={ED[k]} T={T} p={dance([0, 1, 2, 3, 4][i])} />)}<g><EdgarBird x={tall ? 0 : 190} y={(tall ? 830 : 545) + (n % 2 ? -13 : 0)} scale={tall ? 2 : 1.35} t={T} /></g></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { peek, enter, title, line, rasA, vinB, dezC, dezB, getRuler, belt, row, don, kev, kevCut, kevNew, want, sunset, tag, endCard, black: () => null };
