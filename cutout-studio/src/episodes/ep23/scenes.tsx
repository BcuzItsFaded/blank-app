import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { BarberChair, Barbershop, WaitingChair } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { Broom } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { DAD_FRESH, Phone } from "../ep5/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, len, voices } from "./beats";
import { Bedroom, Box, Cage, Counter, Lady, Towel, VINCE_APRONS, VWIFE } from "./art";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
const gab = (c: Ctx) => "AOEF".includes(mouthAt(c.b, "bird", c.t, voices));
const cage = (c: Ctx, open = false) => <g transform={`translate(${AT.b} 940)`}><Cage t={c.T} talk={gab(c)} open={open} hop={c.b.speaker === "bird" ? Math.abs(Math.sin(c.t * 9)) * 12 : 0} /></g>;
const Clip: React.FC = () => <g><Cut d={rect(-15, -56, 30, 74, 8)} fill="#2c2833" lift={4} /><Cut d={rect(-17, -70, 34, 16, 3)} fill="#c9ced6" lift={2} /></g>;
const dez = (c: Ctx, o: Partial<Pose> = {}) => <P s={DEZ_FRESH} T={c.T} p={{ x: AT.d, turn: -0.4, mood: "happy", ...say(c, "dez"), ...(c.b.speaker === "dez" ? { armL: talk(c.t) } : {}), ...o }} />;
const ras = (c: Ctx, o: Partial<Pose> = {}) => <P s={RASMID} T={c.T} p={{ x: AT.r, turn: 0, mood: "neutral", ...say(c, "rasmid"), ...(c.b.speaker === "rasmid" ? { armR: talk(c.t) } : {}), ...o }} />;
const HOLD = { armL: arm(24, 30), armR: arm(24, 30) };
/** Vince, and the towel he will not be putting down. */
const vin = (c: Ctx, o: Partial<Pose> = {}, towel = true) => <g><P s={VINCE_FRESH} T={c.T} p={{ x: AT.v, turn: 0, mood: "nervous", ...say(c, "vince"), ...(towel ? HOLD : {}), ...o }} />{towel && <Towel x={o.x ?? AT.v} />}</g>;

const s1 = (c: Ctx) => { const { b, t, T } = c, id = b.id, w = id === "walk", x = w ? lerp(180, AT.v, ramp(t, 0, 1.9)) : AT.v, low = id === "down" ? ramp(t, 0.1, 0.8) : is(id, "d01", "b01") ? 1 : 0; return <Barbershop t={T} bird="none" doorOpen={w && t < 1 ? 1 : 0}><BarberChair x={1640} />{cage(c)}
  {dez(c, { mood: id === "down" ? "deadpan" : id === "d01" ? "smug" : "neutral", armR: arm(lerp(78, 10, low), lerp(60, 8, low), <Clip />) })}{ras(c, { turn: -0.4, mood: is(id, "r01", "d01") ? "suspicious" : "neutral" })}
  {vin(c, { x, walk: w && t < 1.9 ? t * 3 : undefined, turn: w ? 0.4 : 0.3, mood: id === "b01" ? "nervous" : "sad", lean: 6, armL: arm(30, 100), ...(b.speaker === "vince" ? { armR: talk(t) } : {}) }, false)}</Barbershop>; };
const s2 = (c: Ctx) => { const { b, t, T } = c, id = b.id, sw = id === "sweep", stop = !sw || t > 1.2, tow = !is(id, "sweep", "v03", "r02"); return <Barbershop t={T} bird="none"><BarberChair x={1640} />{cage(c)}
  {dez(c, id === "d02" ? { mood: "bliss", lean: Math.sin(t * 14) * 5, armL: arm(30, 100) } : { mood: "neutral" })}{ras(c, { turn: -0.4, mood: is(id, "v04", "d02", "b02") ? "shock" : "neutral" })}
  {vin(c, { mood: stop ? "shock" : "sad", look: is(id, "v03", "r02") || (sw && stop) ? [0, 1] : undefined, headY: stop && !tow ? 8 : 0, ...(tow ? {} : { armL: arm(40, 70), armR: arm(44 + (stop ? 0 : Math.sin(t * 8) * 14), 70, <Broom />) }) }, tow)}{is(id, "sweep", "v03", "r02") && <g transform={`translate(${AT.v} 0)`}><Cut d={rect(-150, 890, 300, 90, 10)} fill="#8c5a3c" lift={7} /><Letters x={0} y={952} size={48} fill="#f2c53d" lift={0}>HAIR ONLY</Letters></g>}</Barbershop>; };
const s3 = (c: Ctx) => { const { b, t, T } = c, id = b.id, inn = id === "c01"; return <Barbershop t={T} bird="none" doorOpen={inn && t < 0.8 ? 1 : 0}><BarberChair x={1640} /><P s={DAD_FRESH} T={T} p={{ x: inn ? lerp(100, AT.c, ramp(t, 0, 0.7)) : AT.c, walk: inn && t < 0.7 ? t * 5 : undefined, turn: 0.4, mood: is(id, "c02", "d03", "r03") ? "suspicious" : "happy", ...say(c, "customer"), ...(inn && t > 0.8 ? { armR: talk(t) } : {}) }} />
  {dez(c, { mood: id === "d03" ? "smug" : "happy" })}{ras(c, { turn: id === "r03" ? 0.45 : -0.3, mood: id === "r03" ? "angry" : "nervous", ...(id === "r03" ? { armR: arm(94, 10) } : {}) })}{vin(c, { turn: -0.35 })}</Barbershop>; };
const s4 = (c: Ctx) => { const { b, t, T } = c, id = b.id; return <Barbershop t={T} bird="none">{cage(c)}<P s={VINCE_FRESH} T={T} p={{ x: 1080, y: 950, turn: is(id, "v07", "d04", "d05") ? 0.4 : 0, mood: id === "think" ? (t > 1.2 ? "sad" : "bliss") : id === "v08" ? "sad" : id === "v09" ? "angry" : "nervous", ...say(c, "vince"), ...(id === "v09" ? wild(t) : {}) }} /><Counter x={1080} />
  {dez(c, { x: 1420, mood: id === "d05" ? "deadpan" : "smug" })}<P s={RASMID} T={T} p={{ x: 730, turn: 0.4, mood: "deadpan", ...HIPS }} /></Barbershop>; };
const s5 = (c: Ctx) => { const { b, T } = c, id = b.id; return <Barbershop t={T} bird="none"><BarberChair x={1640} />{cage(c)}{dez(c, { mood: "smug" })}{ras(c, { turn: 0, look: id === "r04" ? [0.4, 0.7] : undefined, mood: id === "r04" ? "suspicious" : "deadpan", armR: arm(46, 96, <Box />) })}{vin(c, { mood: is(id, "v10", "r04") ? "shock" : id === "v11" ? "angry" : "sad", turn: id === "b04" ? -0.4 : 0.3 })}</Barbershop>; };
const s6 = (c: Ctx) => { const { b, t, T } = c, id = b.id, q = is(id, "silence", "d07", "b05"), ph = id !== "ring" || t > 1.1, look = id === "silence" && t > 0.6; return <Barbershop t={T} bird="none"><BarberChair x={1640} />{cage(c)}{dez(c, { mood: id === "d07" ? "shock" : look ? "suspicious" : "happy", turn: id === "d07" ? 0 : -0.4, ...(id === "d07" ? { armL: arm(130, 20), armR: arm(130, 20) } : {}) })}{ras(c, { turn: -0.4, mood: q ? "suspicious" : "neutral" })}
  {vin(c, { mood: id === "v14" ? "nervous" : id === "v13" ? "suspicious" : id === "silence" ? "neutral" : q ? "sad" : "nervous", look: id === "v14" ? [-0.8, -0.5] : undefined, armR: ph ? arm(36, 138, <Phone />) : arm(24, 30) })}</Barbershop>; };
const home = (c: Ctx) => <Bedroom><P s={VWIFE} T={c.T} p={{ x: 960, turn: c.b.id === "w02" ? 0 : 0.3, mood: c.b.id === "w02" ? "deadpan" : "suspicious", ...say(c, "vwife"), armL: HIPS.armL, armR: arm(36, 138, <Phone />) }} /></Bedroom>;
const s7 = (c: Ctx) => { const { b, t, T } = c, id = b.id, inn = id === "k01", cust = is(id, "k01", "v16", "k02", "fall", "b06"), f = id === "fall" ? ramp(t, 0.2, 0.75) : id === "b06" ? 1 : 0, on = id !== "aprons" || t > 0.2; return <Barbershop t={T} bird="none" doorOpen={inn && t < 0.8 ? 1 : 0}><WaitingChair x={AT.d} />{!cust && cage(c)}{id === "b06" && cage(c)}
  {ras(c, { turn: -0.4, mood: id === "k02" || f ? "shock" : "deadpan", ...(b.speaker ? {} : HIPS) })}<P s={DEZ_FRESH} T={T} p={{ x: lerp(AT.d, 1500, f), y: lerp(905, 950, f), seated: f < 0.5, lean: f * 84, turn: -0.3, mood: id === "k02" || f ? "bliss" : "happy", mouth: f ? "A" : undefined, ...(f ? wild(t) : {}) }} />
  <P s={on ? VINCE_APRONS : VINCE_FRESH} T={T} p={{ x: AT.v, turn: cust ? -0.35 : 0, mood: is(id, "aprons", "v15") ? "proud" : id === "k02" || f ? "shock" : "nervous", squash: id === "aprons" ? 1 + Math.max(0, Math.sin(t * 12)) * 0.04 : undefined, ...say(c, "vince"), armL: arm(34, 62), armR: arm(34, 62) }} />{!on && <Towel x={AT.v} />}
  {cust && id !== "b06" && <P s={WALTER_FRESH_OUT} T={T} p={{ x: inn ? lerp(100, AT.c, ramp(t, 0, 0.7)) : AT.c, walk: inn && t < 0.7 ? t * 5 : undefined, turn: 0.4, mood: "happy", ...say(c, "walter"), ...(b.speaker === "walter" && t > 0.7 ? { armR: arm(94, 20), armL: arm(94, 20) } : {}) }} />}</Barbershop>; };
const s8 = (c0: Ctx) => { const fr = c0.b.id === "freeze", c = fr ? { ...c0, T: Math.round((c0.T - c0.t) * 12) / 12 } : c0, { b, t, T } = c, id = b.id, op = is(id, "b07", "r07", "freeze"), near = is(id, "d08", "b07", "r07", "freeze"); return <Barbershop t={T} bird="none" clock={17.5}><BarberChair x={AT.v} />
  {op && <g opacity={0.5}>{[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${AT.b},400 L${AT.b + i * 260 - 60},1100 h120z`} fill={["#ff5a8a", "#ffd84a", "#7ad0ff"][(i + 2 + (fr ? 0 : Math.floor(t * 4))) % 3]} opacity={0.5} />)}</g>}{cage(c, op)}
  {op && (id !== "b07" || t > 1.4) && <g><Lady x={AT.b - 180} y={930} t={T} c="#ff5a8a" /><Lady x={AT.b + 205} y={930} t={T + 0.4} dir={-1} c="#f2c53d" /></g>}
  <P s={VINCE_FRESH} T={T} p={{ x: AT.v, y: 900, seated: true, turn: op ? -0.4 : 0, mood: op ? "shock" : "sad", headY: 6, ...say(c, "vince"), ...HOLD }} /><Towel x={AT.v} y={770} />
  {ras(c, { turn: id === "r07" || fr ? 0 : -0.4, mood: id === "r07" || fr ? "deadpan" : op ? "shock" : "neutral", mouth: fr ? undefined : say(c, "rasmid").mouth, armL: id === "r07" || fr ? arm(40, 140) : arm(12, 8) })}
  {dez(c, id === "d08" ? { x: 590, y: 960, turn: -0.4, mood: t > 0.5 + len("d08") ? "nervous" : "suspicious" } : { mood: near ? "shock" : "neutral" })}<path d={rect(-900, -1300, 3900, 3500)} fill="#e07a2f" opacity={0.13} />
  {fr && <g><path d={rect(-900, -1300, 3900, 3500)} fill="#fff" opacity={Math.max(0, 0.9 - c0.t * 4)} /><path d={rect(-900, -1300, 3900, 3500)} fill="#ffcf5a" opacity={0.14} /></g>}</Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d="M-510,-62 H510 L476,0 L510,62 H-510 L-476,0z" fill="#2f6fd0" lift={14} /><Letters x={0} y={28} size={88} fill="#ffffff" lift={5}>THE BLUE PILL</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => { const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25);
  return <g><Sunburst t={T} a="#2f6fd0" b="#3f82e0" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -660 : -340} size={tall ? 130 : 140} fill="#fbf3de" lift={9} rot={-2}>READ THE LABEL</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -500 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 92 : 104} fill="#ffd84a" lift={8}>(BIRDS TOO)</Letters></g>}
    <g transform={`translate(${tall ? 0 : -620} ${tall ? 330 : 560}) scale(${tall ? 1 : 0.95})`}><Cage t={T} open talk={Math.floor(t * 6) % 2 === 0} /></g>
    {([[VINCE_APRONS, -330, 850, 130], [RASMID, 0, 850, -220], [DEZ_FRESH, 330, 850, 480]] as [Spec, number, number, number][]).map(([s, x, y, w], k) => <P key={k} s={s} T={T} p={{ x: tall ? x : w, y: (tall ? y : 540) + ((n + k) % 2 ? -20 : 0), mood: ["proud", "deadpan", "happy"][k] as Pose["mood"], ...(k ? {} : { armL: arm(34, 62), armR: arm(34, 62) }) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { one: s1, two: s2, three: s3, four: s4, five: s5, six: s6, home, seven: s7, eight: s8, title, endCard, black: () => null };
