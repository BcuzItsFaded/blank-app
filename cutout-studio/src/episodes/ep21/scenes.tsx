import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Barbershop, BarberChair, Exterior } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { DAD_FRESH, Phone } from "../ep5/cast";
import { BRENDA, TASHA } from "../ep9/cast";
import { ABUELA, CHUY } from "../ep10/cast";
import { Tears } from "../ep11/cast";
import { MOM } from "../pilot/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, ST, voices } from "./beats";
import { Can, Cooler, Mic, REAL, REY, Shades, Stache, TIO } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
/** He is never quite standing still. */
const sway = (T: number): Partial<Pose> => ({ lean: Math.sin(T * 1.9) * 5 });
const FULL = { rey: true, shades: 2, fake: true };

const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id, ent = id === "enter", sing = b.scene === "sing", x = ent ? (t < 0.55 ? lerp(-120, 66, t / 0.55) : lerp(66, AT.t, ramp(t, 1.05, 2.1))) : AT.t, bonk = ent && t > 0.55 && t < 1.05, walk = ent && (t < 0.55 || (t > 1.05 && t < 2.1)), give = id === "t08" || id === "d04";
  const awe = is(id, "d01", "enter", "feet", "t03", "t04", "g01");
  return <Barbershop t={T} bird="none" doorOpen={ent ? 1 : 0}>{sing && <path d={`M${AT.t - 60},-900 h120 L${AT.t + 330},940 H${AT.t - 330}z`} fill="#fff6c8" opacity={0.35} />}
    <P s={GUS} T={T} p={{ x: AT.g, turn: -0.4, mood: id === "g01" ? "sad" : awe ? "happy" : "deadpan", ...say(c, "gus") }} />{id === "g01" && <Tears t={t + 1} x={AT.g} y={590} />}
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: -0.4, mood: awe ? "shock" : id === "t07" || id === "t06" ? "nervous" : "smug", ...say(c, "vince"), ...(b.speaker === "vince" ? { armR: talk(t) } : {}) }} />
    <P s={RASMID} T={T} p={{ x: AT.r, turn: id === "r02" ? 0 : -0.4, mood: id === "r02" || id === "t04" ? "deadpan" : "suspicious", ...say(c, "rasmid"), ...(id === "r01" || id === "r03" ? { armL: arm(70, 30) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.4, mood: id === "d04" ? "shock" : id === "d03" ? "nervous" : "happy", ...say(c, "dez"), ...(id === "d01" || id === "d04" ? wild(t) : {}), ...(give ? { armL: arm(id === "d04" ? 118 : 66, 30, t > 0.4 || id === "d04" ? <g><Cut d={rect(-46, -24, 92, 46, 4)} fill="#7fae7a" lift={3} /><Letters x={0} y={14} size={40} fill="#3f6b45" lift={0}>$1</Letters><path d="M-20,28 v12 M14,28 v18" stroke="#6cc4ec" strokeWidth={8} strokeLinecap="round" /></g> : undefined) } : {}) }} />
    <P s={REY} T={T} p={{ x, y: 932, scale: 1.05, walk: walk ? t * 4 : undefined, turn: id === "t04" ? 0 : 0.35, flags: FULL, mood: "happy", ...sway(T), ...(bonk ? { lean: -14, squash: 0.9 } : {}), ...say(c, "tio"), armR: is(id, "t08") ? arm(76, 10) : sing ? arm(140 + Math.sin(t * 9) * 10, 10, <Can />) : arm(48, 70, <Can />), ...(sing ? { armL: arm(130, 20), headY: -8 } : b.speaker === "tio" ? { armL: talk(t) } : {}) }} />{sing && [0, 1, 2].map((i) => { const p = (t * 0.6 + i / 3) % 1; return <Letters key={i} x={AT.t + 210 + i * 40 + Math.sin(p * 6) * 20} y={560 - p * 330} size={90} fill="#ffd84a" lift={4}>♪</Letters>; })}</Barbershop>; };

const FANS: [Spec, number, number][] = [[{ ...ABUELA, id: "ab21" }, 70, 1000], [WALTER_FRESH_OUT, 340, 1010], [CHUY, 610, 1020], [MOM, 1500, 1020], [TASHA, 1700, 960], [DAD_FRESH, 1920, 1010]];
const fans = (c: Ctx, T: number, on: boolean) => FANS.map(([s, x, y], i) => <P key={i} s={s} T={T} p={{ x, y, turn: x < 960 ? 0.4 : -0.4, mood: on ? "happy" : "neutral", ...(on ? wild(T + i * 0.4) : i % 2 ? { armR: arm(70, 100, <Phone />) } : {}), ...(s === TASHA ? { ...say(c, "fan"), ...(c.b.speaker === "fan" ? { turn: 0, mood: c.b.id === "f02" ? "angry" : "happy" } : {}) } : {}) }} />);
const zzz = (t: number, x: number, y: number) => [0, 1, 2].map((i) => { const p = (t * 0.5 + i / 3) % 1; return <Letters key={i} x={x + p * 130} y={y - p * 200} size={50 + p * 60} fill="#fbf3de" lift={4}>Z</Letters>; });
const street = (c: Ctx) => { const { b, t, T } = c, id = b.id, zz = is(id, "snore", "cheer", "f01"); return <Exterior t={T} car={false}>
  <P s={BRENDA} T={T} p={{ x: ST.n, y: 950, turn: -0.35, mood: zz ? "shock" : "happy", ...say(c, "reporter"), armL: arm(82, 26, <Mic />) }} />
  <P s={REY} T={T} p={{ x: ST.t, y: 950, scale: 1.05, flags: FULL, mood: "bliss", ...(zz ? { lean: Math.sin(T * 1.4) * 7, tilt: 16, headY: 10, mouth: Math.sin(t * 2.6) > 0 ? "A" : "O" } : { ...sway(T), ...say(c, "tio"), armR: arm(48, 70, <Can />) }) }} />{zz && zzz(t, ST.t + 110, 420)}{fans(c, T, is(id, "n01", "cheer", "f01"))}</Exterior>; };

/** Three layers of disguise. The last one is just his face. */
const nap = (c: Ctx) => { const { b, t, T } = c, id = b.id, off = id === "pull1" ? (t > 0.4 ? 1 : 2) : id === "pull2" ? (t > 0.4 ? 0 : 1) : is(id, "chair", "r04") ? 2 : 0, fake = is(id, "chair", "r04", "pull1", "pull2") || (id === "pull3" && t < 0.35), asleep = fake || id === "pull3" || id === "r05", awake = !asleep;
  const got = id === "pull1" && t > 0.4 ? <Shades s={1.05} /> : id === "pull2" && t > 0.4 ? <Shades s={0.7} /> : id === "pull3" && t > 0.35 ? <g transform="translate(0 -34) scale(1.35)"><Stache /></g> : undefined, reach = id.startsWith("pull");
  return <Barbershop t={T} bird="none"><BarberChair x={960} /><P s={DEZ_FRESH} T={T} p={{ x: 420, turn: 0.4, mood: asleep && !is(id, "chair", "r04") ? "shock" : "happy" }} /><P s={VINCE_FRESH} T={T} p={{ x: 680, turn: 0.4, mood: is(id, "chair", "r04") ? "bliss" : "shock" }} />
    <P s={REY} T={T} p={{ x: 960, y: 900, seated: true, flags: { rey: true, shades: off, fake }, turn: awake ? 0.3 : 0, mood: asleep ? "bliss" : id === "t11" ? "smug" : "happy", ...(asleep ? { mouth: Math.sin(t * 2.6) > 0 ? "A" : "O", tilt: 12 } : { ...say(c, "tio") }), ...(id === "t11" ? { armL: arm(40, 90, <Can />), armR: talk(t) } : {}) }} />{asleep && !reach && zzz(t, 1060, 400)}
    {id === "t11" && <g transform="translate(740 1010)"><Cooler /></g>}
    <P s={RASMID} T={T} p={{ x: got || id === "pull2" || id === "pull3" ? 1370 : 1260, turn: id === "r05" ? 0 : -0.42, mood: reach ? "suspicious" : is(id, "r05", "r06") ? "shock" : id === "t10" || id === "t11" ? "deadpan" : "suspicious", ...say(c, "rasmid"), ...(reach ? { armL: got ? arm(124, 10, got) : arm(96, 6) } : id === "r06" ? { armL: arm(120, 60), armR: arm(120, 60) } : id === "r07" ? { armL: talk(t) } : {}) }} /></Barbershop>; };

const real = (c: Ctx) => { const { b, t, T } = c, id = b.id; return <Exterior t={T} car={false}><P s={RASMID} T={T} p={{ x: 340, y: 950, turn: 0.4, mood: "nervous" }} /><P s={REY} T={T} p={{ x: 960, y: 950, scale: 1.05, flags: FULL, turn: 0.4, mood: "nervous", ...sway(T), armL: arm(48, 70, <Can />) }} /><P s={DEZ_FRESH} T={T} p={{ x: 620, y: 950, turn: 0.4, mood: "suspicious", ...say(c, "dez"), ...HIPS }} />
  <P s={REAL} T={T} p={{ x: 1400, y: 950, scale: 1.08, turn: -0.35, mood: id === "x01" ? "angry" : id === "x02" ? "nervous" : id === "f02" ? "shock" : "suspicious", ...say(c, "real"), ...(id === "x01" ? { armL: arm(88, 4) } : id === "x02" ? { armL: arm(66, 62), armR: arm(66, 62) } : HIPS) }} /><P s={TASHA} T={T} p={{ x: 1740, y: 980, turn: id === "f02" ? 0 : -0.4, mood: id === "f02" ? "angry" : "shock", ...say(c, "fan"), ...(id === "f02" ? { armR: arm(140, 10) } : {}) }} /></Exterior>; };
const chase = (c: Ctx) => { const { T, b, t } = c, q = b.id === "x03" ? t + 1.3 : t, run = (i: number) => T * 7 + i * 0.4; return <Exterior t={T} car={false}>{[[TASHA, 520, 940], [WALTER_FRESH_OUT, 270, 960], [DAD_FRESH, 30, 940], [MOM, -230, 960], [CHUY, -480, 950]].map(([s, x, y], i) => <P key={i} s={s as Spec} T={T} p={{ x: (x as number) + q * 90, y: y as number, walk: run(i), turn: 0.4, lean: 9, mood: "angry", ...wild(T + i) }} />)}
  <P s={REAL} T={T} p={{ x: 930 + q * 100, y: 950, scale: 1.05, walk: run(3), turn: 0.4, lean: 12, mood: "shock", flags: { bare: q > 1.2 }, ...say(c, "real"), ...wild(T) }} />{q > 1.2 && <g transform={`translate(${900 - (q - 1.2) * 300} ${500 - Math.sin(Math.min(q - 1.2, 1) * 3) * 200}) rotate(${q * 200})`}><path d="M-120,10 Q-100,-90 0,-90 Q100,-90 120,10 Q0,40 -120,10z" fill="#e0a93a" /></g>}<P s={{ ...ABUELA, id: "ab21" }} T={T} p={{ x: 730 + q * 95, y: 1010, scale: 0.85, walk: run(5), turn: 0.4, lean: 12, mood: "angry", armR: arm(140 + Math.sin(T * 14) * 30, 10, <g><path d="M0,-60 q22,0 18,50 q-4,36 -18,36 q-14,0 -18,-36 q-4,-50 18,-50z" fill="#e85d8a" stroke="#b03a63" strokeWidth={5} /></g>) }} /></Exterior>; };

const bye = (c: Ctx) => { const { b, t, T } = c, id = b.id, late = id !== "t12", sit = id === "sits" ? ramp(t, 0.1, 0.9) : id === "r09" ? 1 : 0, down = sit >= 1; return <Barbershop t={T} bird="none" clock={late ? 16 : 12} doorOpen={sit ? 0 : 1}><BarberChair x={560} />
  <P s={GUS} T={T} p={{ x: 1540, turn: -0.4, mood: late ? "bliss" : "deadpan" }} /><P s={VINCE_FRESH} T={T} p={{ x: 1230, turn: -0.3, mood: late ? "deadpan" : "happy", ...say(c, "vince") }} />
  <P s={RASMID} T={T} p={{ x: 900, turn: id === "r08" ? 0.4 : id === "r09" ? 0 : -0.4, mood: late ? "deadpan" : "happy", ...say(c, "rasmid"), ...(id === "t12" ? { armL: arm(140 + Math.sin(t * 10) * 14, 20) } : {}) }} />
  <P s={TIO} T={T} p={{ x: lerp(130, 560, sit), y: down ? 900 : 932, seated: down, walk: sit > 0 && !down ? t * 4 : undefined, scale: 1.02, turn: down ? 0.2 : 0.4, mood: down ? "bliss" : "happy", ...(down ? {} : sway(T)), ...say(c, "tio"), armR: down && (t > 1.4 || id === "r09") ? arm(40, 100, <Can />) : id === "t12" ? arm(140 + Math.sin(t * 10) * 14, 20) : b.speaker === "tio" ? talk(t) : arm(12, 8) }} />{late && <path d={rect(-900, -1300, 3900, 3500)} fill="#e07a2f" opacity={0.12} />}</Barbershop>; };
const card = ({ t, tall }: Ctx) => <g><path d={rect(-2000, -2000, 4000, 4000)} fill="#2467c9" /><g transform={`rotate(-3) scale(${pop(t, 0, 0.3)})`}><Letters x={0} y={tall ? -40 : -20} size={tall ? 170 : 210} fill="#ffd84a" lift={10}>FOUR HOURS</Letters><Letters x={0} y={tall ? 150 : 190} size={tall ? 170 : 210} fill="#fbf3de" lift={10}>LATER</Letters></g></g>;

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d="M-510,-62 H510 L476,0 L510,62 H-510 L-476,0z" fill="#7a1f3c" lift={14} /><Letters x={0} y={30} size={88} fill="#ffd84a" lift={5}>THE CELEBRITY</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => { const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25);
  return <g><Sunburst t={T} a="#1f8a4c" b="#2a9c5a" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -660 : -340} size={tall ? 150 : 150} fill="#fbf3de" lift={9} rot={-2}>YA ME VOY!</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -500 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 92 : 108} fill="#ffd84a" lift={8}>(HE DID NOT LEAVE)</Letters></g>}
    <g transform={`translate(${tall ? 0 : 0} ${tall ? 250 : 545})`}><P s={REY} T={T} p={{ y: 0, scale: 1.1, flags: FULL, mood: "happy", ...sway(T), armR: arm(140, 10, <Can />), armL: arm(130, 20) }} /></g><g transform={`translate(${tall ? 300 : 250} ${tall ? 270 : 560}) scale(.8)`}><Cooler /></g>
    {([[RASMID, "deadpan"], [DEZ_FRESH, "happy"], [GUS, "bliss"]] as [Spec, Pose["mood"]][]).map(([s, m], k) => <P key={k} s={s} T={T} p={{ x: tall ? [-330, 0, 330][k] : [-420, -720, 600][k], y: (tall ? 850 : 540) + ((n + k) % 2 ? -22 : 0), mood: m, ...(k === 1 ? wild(T * 0.6) : {}) }} />)}<Pigeon x={tall ? -330 : 850} y={tall ? 270 : 540} scale={1.8} t={T} /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { shop, sing: shop, street, nap, real, chase, bye, card, title, endCard, black: () => null };
