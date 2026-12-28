import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { Clippers } from "../../rig/props";
import { Pigeon } from "../../rig/Pigeon";
import { Barbershop, Exterior } from "../../sets/Barbershop";
import { Night } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { DAD, TEEN } from "../ep5/cast";
import { WIFE } from "../ep9/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { A, CLAIM, len, PAY, TEST, voices } from "./beats";
import { ABUELA, Casserole, Chancla, CHUY, DEZ_C, EA_C, EB_C, GUS_C, INSP_C, Jar, KEV_C, Phone, VINCE_C, WALTER_C } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const clip = arm(40, 96, <Clippers />), open = (t: number) => ({ armL: arm(70 + Math.sin(t * 5) * 8, 36), armR: arm(70 + Math.sin(t * 5) * 8, 36) });

const chuy = (c: Ctx) => { const { b, t, T } = c, id = b.id, i = id === "primo";
  return <Barbershop t={T} bird="none" doorOpen={i ? 1 : 0}><P s={DEZ_FRESH} T={T} p={{ x: A.d, turn: -0.5, mood: id === "howMany" ? "suspicious" : "neutral", ...say(c, "dez") }} />
    <P s={RASMID} T={T} p={{ x: A.r, turn: id === "howMany" || (id === "allOfThem" && t < 1.4) ? 0.5 : -0.4, mood: id === "whosThis" || id === "whichSide" ? "suspicious" : id === "thirty" ? "deadpan" : id === "oneTime" ? "nervous" : id === "allOfThem" ? "smug" : "neutral", ...say(c, "rasmid"), armR: clip, ...(id === "allOfThem" ? { armL: arm(66, 40) } : {}) }} />
    <P s={CHUY} T={T} p={{ x: i ? lerp(40, A.x, ramp(t, 0.1, 0.9)) : A.x, walk: i && t < 0.9 ? t * 5 : undefined, turn: 0.4, mood: id === "outside" ? "deadpan" : id === "regular" ? "suspicious" : id === "hookUp" ? "nervous" : "happy", ...say(c, "chuy"), ...(i || id === "itsMe" ? open(t) : id === "hookUp" ? { armL: arm(40, 120), armR: arm(40, 120) } : {}) }} /></Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-515,-62 H515 L482,0 L515,62 H-515 L-482,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#c94438" lift={14} /><Letters x={0} y={30} size={tall ? 84 : 90} fill="#fbf3de" lift={5}>THE COUSIN DISCOUNT</Letters></g>}</g>; };

const QUEUE: Spec[] = [EA_C, WALTER_C, GUS_C, EB_C, DAD, INSP_C, KEV_C, TEEN, DEZ_C, WALTER_C, EB_C, GUS_C];
const line = (c: Ctx) => { const { t, T } = c;
  return <Exterior t={T} car={false}>{[...QUEUE].reverse().map((s, j) => { const i = QUEUE.length - 1 - j; return <P key={i} s={{ ...s, id: `q${i}`, seed: s.seed + i }} T={T} p={{ x: 1130 - i * 158, y: 956 + (i % 2) * 14, scale: 0.92, turn: 0.4, mood: (["happy", "smug", "neutral", "deadpan"] as const)[i % 4], armR: arm(i % 3 ? 14 : 130 + Math.sin(t * 9 + i) * 16, 14) }} />; })}<Pigeon x={1250} y={960} t={T} scale={1.2} dir={1} /></Exterior>; };

const claim = (c: Ctx) => { const { b, T } = c, id = b.id;
  return <Barbershop t={T} bird="none" doorOpen={1}>{([["a", EA_C, "ea"], ["b", EB_C, "eb"], ["w", WALTER_C, "walter"], ["g", GUS_C, "gus"]] as const).map(([k, s, v]) => <P key={k} s={s} T={T} p={{ x: CLAIM[k], turn: b.speaker === v ? 0.1 : 0.4, mood: k === "w" ? (id === "hernandez" ? "nervous" : "proud") : k === "g" ? "neutral" : "deadpan", ...say(c, v) }} />)}
    <P s={RASMID} T={T} p={{ x: CLAIM.r, turn: -0.4, mood: id === "sunburn" ? "suspicious" : "deadpan", ...say(c, "rasmid"), armR: clip }} /><P s={VINCE_FRESH} T={T} p={{ x: 1650, turn: -0.3, mood: "nervous", ...say(c, "vince") }} /><P s={DEZ_FRESH} T={T} p={{ x: 1870, turn: -0.3, mood: "shock", ...say(c, "dez") }} /></Barbershop>; };

const pay = (s: Spec, who: string, extra: (c: Ctx) => Partial<Pose>) => (c: Ctx) => { const { b, t, T } = c, r = b.id === "whatDo", cut = t < 0.6 && !r;
  return <Barbershop t={T} bird="none"><P s={s} T={T} p={{ x: PAY.c, turn: 0.3, mood: "happy", ...say(c, who), ...extra(c) }} /><P s={RASMID} T={T} p={{ x: PAY.r, turn: r ? 0 : -0.5, mood: r ? "angry" : cut ? "neutral" : "deadpan", ...say(c, "rasmid"), armL: r ? arm(40, 110, <g transform="translate(60 -10)"><Casserole t={T} /></g>) : cut ? arm(100 + Math.sin(t * 28) * 6, 10, <Clippers on t={t} />, -60) : REST.armL, armR: r ? arm(40, 110) : REST.armR }} />
    <Cut d={rect(1010, 800, 170, 134, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(996, 786, 198, 24, 8)} fill="#f4ead2" lift={4} /><g transform="translate(1095 790)"><Jar /></g></Barbershop>; };
const payX = pay(CHUY, "chuy", ({ t }) => t > 0.9 ? { mood: "smug", armR: arm(60, 96), armL: arm(20, 20) } : {});
const payA = pay(EA_C, "ea", () => ({ mood: "deadpan", armR: arm(40, 110, <Phone />) }));
const payW = pay(WALTER_C, "walter", ({ T }) => ({ mood: "proud", armL: arm(36, 100), armR: arm(36, 100, <g transform="translate(-74 -8)"><Casserole t={T} /></g>) }));
const payR = pay(WALTER_C, "walter", () => ({ mood: "happy" }));

const alma = (c: Ctx) => { const { b, t, T } = c, i = b.id === "money", p = i ? ramp(t, 0.1, 1.2) : 1;
  return <Barbershop t={T} bird="none" doorOpen={1}><P s={VINCE_FRESH} T={T} p={{ x: 1380, turn: -0.5, mood: "nervous" }} /><P s={DEZ_FRESH} T={T} p={{ x: 1620, turn: -0.5, mood: "nervous" }} />
    <P s={WIFE} T={T} p={{ x: lerp(60, 480, p), walk: p < 1 ? t * 3 : undefined, turn: 0.4, mood: i ? "suspicious" : "deadpan", ...HIPS, ...say(c, "wife") }} />
    <P s={RASMID} T={T} p={{ x: 1080, turn: -0.4, mood: i ? "shock" : "nervous", ...say(c, "rasmid"), armR: arm(40, 110), armL: arm(40, 110, <g transform="translate(60 -10)"><Casserole t={T} /></g>) }} /></Barbershop>; };

const LINEUP: [string, Spec][] = [["x", CHUY], ["a", EA_C], ["w", WALTER_C], ["g", GUS_C], ["k", INSP_C]];
const test = (c: Ctx) => { const { b, T } = c, id = b.id, m = say(c, "chuy");
  return <Barbershop t={T} bird="none"><P s={RASMID} T={T} p={{ x: 130, turn: 0.4, mood: "smug" }} /><P s={WIFE} T={T} p={{ x: 400, turn: id === "theyreGood" ? 0 : 0.4, look: id === "theyreGood" ? [-0.7, 0] : [0.7, 0], mood: id === "theyreGood" ? "shock" : "suspicious", ...HIPS, ...say(c, "wife"), ...(id === "realOnly" ? { armR: arm(70, 60) } : {}) }} />
    {LINEUP.map(([k, s]) => <P key={k} s={s} T={T} p={{ x: TEST[k], turn: -0.2, mood: id === "abuelaAll" ? "proud" : id === "theyreGood" ? "smug" : "nervous", ...m }} />)}</Barbershop>; };
const call = (c: Ctx) => { const { b, t, T } = c, id = b.id, flash = id === "onlyOne" && t > 0.5 + len("r10") + 0.05 && Math.floor(t * 12) % 2 === 0;
  return <Barbershop t={T} bird="none"><Night o={0.34} /><P s={WIFE} T={T} p={{ x: 760, turn: 0.4, mood: "nervous", ...HIPS }} /><P s={VINCE_FRESH} T={T} p={{ x: 1690, turn: -0.4, mood: "shock" }} /><P s={DEZ_FRESH} T={T} p={{ x: 1420, turn: -0.4, mood: "nervous", ...say(c, "dez") }} />
    <P s={RASMID} T={T} p={{ x: 1080, turn: 0, look: [0, 0], mood: "angry", ...say(c, "rasmid"), armR: arm(44, 122, <Phone />) }} />{flash && <path d={rect(-900, -1300, 3900, 3500)} fill="#fffbe0" opacity={0.6} />}</Barbershop>; };

const Tiny = ({ c, x = 330, p = {} }: { c: Ctx; x?: number; p?: Partial<Pose> }) => <P s={ABUELA} T={c.T} p={{ x, scale: 0.66, turn: 0.3, mood: "deadpan", ...say(c, "abuela"), ...p }} />;
const storm = (c: Ctx) => { const { t, T } = c, show = t > 2.3, k = lerp(1.5, 2.5, Math.min(1, t / 2.2)), flash = t < 0.3 || (t > 1.1 && t < 1.25);
  return <Barbershop t={T} bird="none" weather="rain" doorOpen={1}><rect x={8} y={234} width={160} height={576} fill={flash ? "#ffffff" : "#8a94c4"} /><Night o={show ? 0.18 : 0.6} />
    {!show && <g transform={`translate(560 900) scale(${k})`} opacity={0.72}><path d="M-120,0 C-140,-120 -110,-180 -70,-196 C-104,-230 -100,-300 -46,-316 C-44,-352 44,-352 46,-316 C100,-300 104,-230 70,-196 C110,-180 140,-120 120,0z" fill="#0f0c1c" /></g>}
    {show && <Tiny c={c} p={{ mood: "suspicious" }} />}{flash && <path d={rect(-900, -1300, 3900, 3500)} fill="#fffbe0" opacity={0.5} />}</Barbershop>; };
const judge = (c: Ctx) => { const { b, t, T } = c, id = b.id, shoe = (id === "herShoe" && t > 0.35) || id === "run", glow = id === "herShoe" || id === "run";
  return <Barbershop t={T} bird="none">{glow && <Night o={0.4} />}{glow && <g transform={`translate(400 700) rotate(${Math.floor(T * 12) * 2})`} opacity={0.4}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-70,-900 L70,-900z" fill="#ff9ac0" transform={`rotate(${i * 30})`} />)}</g>}
    {LINEUP.map(([k, s], i) => <P key={k} s={s} T={T} p={{ x: 860 + i * 205, turn: -0.5, mood: id === "allThese" ? "nervous" : "shock", tilt: id === "run" ? Math.sin(t * 30 + i) * 4 : 0 }} />)}<P s={VINCE_FRESH} T={T} p={{ x: 1880, turn: -0.5, mood: "nervous", ...say(c, "vince") }} />
    <P s={RASMID} T={T} p={{ x: 620, turn: id === "run" ? 0 : -0.5, look: id === "run" ? [0, 0] : [-0.6, 0.6], mood: id === "run" ? "deadpan" : id === "theySay" ? "sad" : "nervous", ...say(c, "rasmid"), ...(id === "theySay" ? { armR: arm(76, 30) } : {}) }} />
    <Tiny c={c} p={{ mood: glow ? "angry" : "suspicious", armR: shoe ? arm(150, 14, <Chancla s={1.25} />) : REST.armR, armL: HIPS.armL }} /></Barbershop>; };

/** Four throws, four hits. */
const flight = (c: Ctx) => { const { t, T, tall } = c, n = Math.min(3, Math.floor(t / 1.1)), u = t - n * 1.1, s = [EA_C, WALTER_C, GUS_C, INSP_C][n], hit = u > 0.5, w = tall ? 1080 : 1920, y = tall ? 560 : 470, k = tall ? 1.5 : 1.4, hx = tall ? 60 : 220, bounce = hit ? (u - 0.5) * 500 : 0;
  return <g><Sunburst t={T * 3} a={["#c94438", "#1f8a8a", "#7a4a86", "#d9902b"][n]} b={["#d85a4c", "#2a9c9c", "#8c5a98", "#e8a244"][n]} />
    {[...Array(12)].map((_, i) => <path key={i} d={`M${-w / 2 + ((i * 331 + Math.floor(T * 12) * 170) % w)},${-900 + i * 150} h260`} stroke="#fbf3de" strokeWidth={9} opacity={0.5} />)}
    <P s={s} T={T} p={{ x: hx + bounce * 0.4, y, scale: k, turn: hit ? 0.5 : -0.5, look: hit ? [0, -0.6] : [-0.9, 0], mood: hit ? "sad" : "shock", lean: hit ? 22 : 0, squash: hit && u < 0.65 ? 0.84 : 1, walk: hit ? undefined : t * 7, armL: arm(hit ? 120 : 60, 30), armR: arm(hit ? 120 : 40, 60) }} />
    <g transform={`translate(${hit ? hx - 180 - bounce * 1.6 : lerp(-w / 2 - 160, hx - 110, u / 0.5)} ${hit ? y - 560 - bounce * 0.7 : y - 470}) rotate(${T * 900}) scale(1.9)`}><Chancla /></g>
    {hit && u < 0.95 && <g transform={`translate(${hx - 130} ${y - 640}) rotate(-8) scale(${pop(u, 0.5, 0.12)})`}><Cut d="M0,-130 L40,-60 L120,-96 L92,-22 L176,0 L92,30 L120,104 L40,66 L0,136 L-40,66 L-120,104 L-92,30 L-176,0 L-92,-22 L-120,-96 L-40,-60z" fill="#ffd84a" lift={10} /><Letters x={0} y={26} size={76} fill="#b8352b" lift={0}>POW!</Letters></g>}</g>; };

const after = (c: Ctx) => { const { b, t, T } = c, id = b.id, end = 0.5 + len("x10"), fly = id === "awFork" && t > end, u = fly ? (t - end) / 0.35 : 0;
  return <Barbershop t={T} bird="none" doorOpen={1}><P s={WIFE} T={T} p={{ x: 1420, turn: -0.4, mood: id === "owesMe" || id === "awFork" ? "happy" : "neutral", ...HIPS }} /><P s={CHUY} T={T} p={{ x: 1080, turn: -0.4, mood: id === "awFork" ? "shock" : id === "owesMe" ? "nervous" : "happy", ...say(c, "chuy"), ...(id === "toldYou" ? open(t) : id === "awFork" ? { turn: 0, look: [-0.8, 0] } : {}), lean: u > 1 ? 24 : 0 }} />
    <P s={RASMID} T={T} p={{ x: 720, turn: id === "forReal" ? 0.5 : -0.3, mood: id === "forReal" ? "shock" : "neutral", ...say(c, "rasmid") }} />
    <Tiny c={c} p={{ mood: id === "owesMe" ? "angry" : "neutral", armR: id === "owesMe" && t > 0.4 ? arm(150, 14, <Chancla s={1.25} />) : id === "thatsChuy" ? arm(84, 6) : arm(40, 20) }} />
    {fly && <g transform={`translate(${u < 1 ? lerp(640, 960, u) : 960 - (u - 1) * 200} ${u < 1 ? 560 : 560 - (u - 1) * 120}) rotate(${T * 900}) scale(1.3)`}><Chancla /></g>}</Barbershop>; };

const tag = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  return <Barbershop t={T} bird="none"><P s={VINCE_C} T={T} p={{ x: 640, turn: 0.4, mood: id === "callHer" ? "shock" : "smug", ...say(c, "vince"), ...(id === "tagVince" ? open(t) : {}) }} /><P s={DEZ_C} T={T} p={{ x: 880, turn: 0.4, mood: id === "callHer" ? "shock" : "happy", ...say(c, "dez") }} />
    <P s={RASMID} T={T} p={{ x: 1240, turn: id === "callHer" ? 0 : -0.4, look: id === "callHer" ? [0, 0] : [-0.7, 0], mood: id === "callHer" ? "smug" : "deadpan", ...say(c, "rasmid"), ...(id === "callHer" ? { armL: arm(60, 118), armR: arm(60, 118) } : {}) }} /></Barbershop>; };
const incoming = ({ t, T }: Ctx) => <g><Sunburst t={T * 3} a="#c94438" b="#d85a4c" /><g transform={`rotate(${t * 720}) scale(${1 + (t / 0.8) ** 3 * 9})`}><Chancla /></g></g>;
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 2.4, 0.25), hop = n % 2 ? -24 : 0, dance = (i: number): Partial<Pose> => ({ turn: n % 2 ? 0.4 : -0.4, lean: n % 2 ? 5 : -5, armL: arm(n % 2 ? 150 : 40, 30), armR: arm(n % 2 ? 40 : 150, 30), mood: i % 2 ? "proud" : "happy" });
  return <g><Sunburst t={T} a="#1f7a5c" b="#288c6b" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -600 : -330} size={tall ? 128 : 150} fill="#fbf3de" lift={9} rot={-2}>TAG YOUR COUSIN</Letters></g>
    {swap > 0 && <g transform={`translate(0 ${tall ? -440 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 92 : 108} fill="#ffd84a" lift={8}>HE OWES YOU MONEY</Letters></g>}
    {[GUS_C, CHUY, WALTER_C].map((s, i) => <P key={s.id} s={s} T={T} p={{ x: (i - 1) * (tall ? 340 : 440), y: (tall ? 270 : 520) + hop, scale: tall ? 0.98 : 1.1, ...dance(i) }} />)}
    {tall && [VINCE_FRESH, DEZ_FRESH, RASMID, WIFE].map((s, i) => <P key={s.id} s={s} T={T} p={{ x: (i - 1.5) * 255, y: 830 - hop / 2, scale: 0.82, ...dance(i + 1) }} />)}
    <P s={ABUELA} T={T} p={{ x: tall ? 0 : 780, y: (tall ? 520 : 520) - hop, scale: tall ? 0.5 : 0.62, mood: "smug", armL: HIPS.armL, armR: arm(150, 14, <Chancla s={1.25} />) }} /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { chuy, title, line, claim, payX, payA, payW, payR, alma, test, call, storm, judge, flight, after, tag, incoming, endCard, black: () => null };
