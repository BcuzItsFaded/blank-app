import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { BarberChair, Barbershop, Exterior } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, GUS, RASMID, VINCE_FRESH } from "../crew";
import { Cage } from "../ep23/art";
import { C1, Clip, Fly } from "../ep26/art";
import { GERARDO } from "../ep27/cast";
import { MANNY } from "../ep28/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { Buzz, Chair2, HALF1, HALF2, MannyExt, MannyShop, Pack, RAS_DIAPER, Roll, Rubber } from "./art";
import { AT, len, MA, voices } from "./beats";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
/** Hits a pose, holds it, snaps to the next. */
const POSES = [[60, 52], [104, 26], [38, 118], [82, 14], [52, 88], [118, 44]], talk = (t: number, k = 0) => { const n = Math.floor(t / 0.5), u = ramp(t - n * 0.5, 0, 0.17), a = POSES[(n + k + 5) % 6], b = POSES[(n + k) % 6], o = u > 0 && u < 1 ? 1.12 : 1; return arm(lerp(a[0], b[0], u * o), lerp(a[1], b[1], u * o)); }, wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
const HA = (T: number, i: number): Partial<Pose> => ({ mood: "bliss", mouth: Math.floor(T * 7 + i) % 2 ? "A" : "E", lean: Math.sin(T * 9 + i) * 5, headY: Math.abs(Math.sin(T * 10 + i)) * -9 });
const over = ({ b, t }: Ctx) => !!b.line && t > b.lead + len(b.line);
const tk = (c: Ctx, who: string): Partial<Pose> => { const { b, t } = c, on = b.speaker === who, l = b.lead ?? 0, n = Math.floor(t / 0.5); return { ...say(c, who), ...(on ? { armL: talk(t, who.length), lean: over(c) ? 0 : (n % 2 ? 3.5 : -3), squash: t < l - 0.09 ? 0.95 : t < l + 0.09 ? 1.06 : 1 } : { headY: Math.abs(Math.sin(t * 2.4 + who.length)) * -4 }) }; };
const cage = (c: Ctx, x = AT.b) => <g transform={`translate(${x} 940)`}><Cage t={c.T} talk={"AOEF".includes(mouthAt(c.b, "bird", c.t, voices))} hop={c.b.speaker === "bird" ? Math.abs(Math.sin(c.t * 9)) * 12 : 0} /></g>;
const flick = (T: number) => Math.floor(T * 12) % 2 ? 1 : -1;
const clip = arm(26, 70, <Clip />);
const client = (T: number, s: Spec, x: number, mood: Pose["mood"], o: Partial<Pose> = {}) => <P s={s} T={T} p={{ x, y: 892, seated: true, turn: 0.2, mood, ...o }} />;
const dez = (c: Ctx, o: Partial<Pose> = {}) => <P s={DEZ_FRESH} T={c.T} p={{ x: AT.d, turn: -0.35, mood: "happy", ...tk(c, "dez"), ...o }} />;
const vince = (c: Ctx, o: Partial<Pose> = {}) => <P s={VINCE_FRESH} T={c.T} p={{ x: AT.v, turn: -0.35, mood: "deadpan", ...tk(c, "vince"), ...o }} />;
const manny = (c: Ctx, o: Partial<Pose> = {}) => <P s={MANNY} T={c.T} p={{ x: MA.m, y: 936, turn: -0.3, mood: "deadpan", ...tk(c, "manny"), ...o }} />;
const ras = (c: Ctx, x: number, o: Partial<Pose> = {}, s: Spec = RASMID) => <P s={s} T={c.T} p={{ x, turn: -0.35, mood: "neutral", armR: clip, ...tk(c, "rasmid"), ...o }} />;
const sweat = (T: number, x: number, y: number) => <g>{[0, 1, 2, 3].map((i) => { const p = (T * 1.6 + i / 4) % 1; return <Cut key={i} d="M0,-13 Q11,4 0,11 Q-11,4 0,-13z" fill="#8fd4f0" lift={2} transform={`translate(${x + (i % 2 ? 1 : -1) * (120 + p * 70)} ${y - 40 + p * p * 130})`} />; })}</g>;

const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id, back = id === "r06"; return <Barbershop t={T} bird="none">{cage(c)}<BarberChair x={AT.c} />{vince(c)}{dez(c, { mood: back || id === "r03" ? "suspicious" : "happy" })}{client(T, back ? HALF1 : C1, AT.c, back ? "nervous" : id === "r03" ? "shock" : "happy")}{id === "r01" && <Fly x={AT.c + 60} y={470} t={T} fill="#7a3f1e" n={8} w={180} />}
  {ras(c, AT.r, { mood: id === "r01" ? "proud" : id === "r02" ? "shock" : "nervous", ...(id === "r03" ? wild(t) : id === "r02" ? { armL: arm(54, 118) } : { armL: arm(96, 40) }) })}{back && sweat(T, AT.r, 480)}</Barbershop>; };
const phone = ({ t, T, tall }: Ctx) => <g><Sunburst t={T} a="#8c1020" b="#a8182c" /><g transform={`scale(${tall ? 1.5 : 1.12})`}><Buzz t={t} /></g></g>;
/** Out the little window, feet last. */
const ours = ({ t, T }: Ctx) => { const out = ramp(t, 1.0, 1.25), x = 120 - ramp(t, 1.25, 2.2) * 620; return <Exterior t={T} car={false}><Cut d={rect(24, 440, 236, 210, 10)} fill="#f4ead2" lift={8} /><rect x={44} y={460} width={196} height={170} fill="#241a3a" /><Letters x={142} y={424} size={34} fill="#fbf3de" lift={4}>RESTROOM</Letters>
  <clipPath id="wc"><rect x={44} y={330} width={196} height={300} /></clipPath>{t < 1.0 ? <g clipPath="url(#wc)"><P s={RASMID} T={T} p={{ x: 142, y: 1010 - ramp(t, 0.1, 0.5) * 60 - Math.abs(Math.sin(t * 13)) * 14, scale: 0.92, mood: "nervous", lean: Math.sin(t * 13) * 7, look: [Math.sin(t * 6), 0], armL: arm(120, 40), armR: arm(120, 40) }} /></g> : <P s={RASMID} T={T} p={{ x: out < 1 ? 142 : x + 22, y: lerp(860, 946, out), turn: -0.6, mood: "nervous", walk: out < 1 ? undefined : t * 8, lean: out < 1 ? 0 : -9, squash: out < 1 ? 1.08 : 1, ...wild(t) }} />}</Exterior>; };
const theirs = ({ t, T }: Ctx) => <MannyExt t={T}>{t < 1.45 && <P s={RASMID} T={T} p={{ x: lerp(1560, 1125, ramp(t, 0, 1.4)), y: 950, turn: -0.6, mood: "nervous", walk: t * 8, lean: -9, ...wild(t) }} />}</MannyExt>;
const up: [number, number] = [0.6, -0.8];
const mshop = (c: Ctx) => { const { b, t, T } = c, id = b.id, big = id === "r05", back = id === "r07"; return <MannyShop t={T}><Chair2 x={MA.c} />{client(T, HALF2, MA.c, back ? "angry" : "neutral")}{manny(c, { mood: id === "m02" ? "suspicious" : "deadpan", look: [-0.6, 0.5], armL: arm(18, 70), armR: arm(18, 70) })}
  {ras(c, MA.r, { turn: back ? -0.35 : 0.35, look: back ? undefined : up, mood: big ? (over(c) ? "nervous" : "smug") : "nervous", armR: back ? clip : arm(20, 10), ...(big && !over(c) ? { armL: arm(84, 20), armR: arm(84, 20) } : back ? wild(t) : {}) })}{sweat(T, MA.r, 480)}</MannyShop>; };
/** One Bcuz, two places, no brakes. */
const split = ({ t, T, tall }: Ctx) => { const S = [0.1, 0.9, 1.6, 2.2, 2.7, 3.1, 3.5, 3.8, 4.1], n = S.filter((a) => t > a).length, a = n ? S[n - 1] : 0, here = n % 2, go = ramp(t, a, a + 0.18), W = 1080, H = 960;
  const pane = (i: number) => { const on = here === i ? go : 1 - go, home = i ? 1080 : 800, x = i ? lerp(1700, home, on) : lerp(-100, home, on), who = on > 0.02 && <P s={RASMID} T={T} p={{ x, turn: i ? -0.4 : -0.4, mood: n > 6 ? "shock" : "nervous", walk: go < 1 ? t * 9 : undefined, lean: go < 1 ? (i ? -12 : 12) : 0, armR: arm(26, 70, <Clip />), armL: arm(96 + Math.sin(t * 22) * 18, 40) }} />, cut = here === i && go >= 1;
    return <svg key={i} x={tall ? -540 : i ? 6 : -960} y={tall ? (i ? 6 : -960) : -540} width={tall ? W : 954} height={tall ? 954 : 1080} viewBox={tall ? (i ? "440 230 860 760" : "270 230 860 760") : i ? "560 180 740 838" : "300 180 740 838"} preserveAspectRatio="xMidYMid slice">
      {i ? <Barbershop t={T} bird="none"><BarberChair x={AT.c} />{client(T, HALF1, AT.c, cut ? "bliss" : "nervous")}{who}{cut && <Fly x={AT.c + 60} y={470} t={T} fill="#7a3f1e" n={12} w={220} />}</Barbershop> : <MannyShop t={T}><Chair2 x={MA.c} />{client(T, HALF2, MA.c, cut ? "bliss" : "angry")}{who}{cut && <Fly x={MA.c + 60} y={470} t={T} fill="#1d1519" n={12} w={220} />}</MannyShop>}</svg>; };
  return <g><rect x={-960} y={-960} width={1920} height={1920} fill="#fbf6e9" />{pane(0)}{pane(1)}<g transform={`rotate(-4) scale(${(tall ? 1 : 0.86) * lerp(1.25, 1, ramp(t, a, a + 0.2))})`}><Cut d={rect(-230, -74, 460, 140, 14)} fill="#17111a" lift={12} /><Letters x={0} y={36} size={104} fill="#ffd84a" lift={0}>{`TRIP ${Math.min(6, Math.max(1, Math.ceil(n * 0.67)))}`}</Letters></g></g>; };
const wonder = (c: Ctx) => { const { b, t, T } = c, id = b.id, ha = id === "b01"; return <Barbershop t={T} bird="none">{cage(c)}<BarberChair x={AT.c} />{client(T, HALF1, AT.c, "sad")}{vince(c, { mood: id === "v02" ? "shock" : "suspicious", ...(id === "v02" && t < 0.45 ? { mood: "deadpan" } : {}), ...(ha ? HA(T, 1) : {}) })}{dez(c, { turn: id === "v02" || id === "v01" ? 0.35 : -0.35, mood: id === "v02" ? "shock" : id === "d01" ? "sad" : "neutral", ...(ha ? HA(T, 2) : {}) })}</Barbershop>; };
const gift = (c: Ctx) => { const { b, t, T } = c, id = b.id, hold = id === "m03" ? ramp(t, 0.2, 0.45) : 1; return <MannyShop t={T}><Chair2 x={MA.c} />{client(T, HALF2, MA.c, id === "m04" ? "happy" : "angry")}
  {ras(c, MA.r - 40, { turn: 0.35, look: id === "r08" ? up : id === "m03" && t > 0.4 ? [0.7, 0.4] : up, mood: id === "r08" ? "angry" : id === "m04" && over(c) ? "deadpan" : t > 0.5 ? "shock" : "nervous", armR: arm(20, 10), ...(id === "r08" ? { armL: arm(130 + Math.sin(t * 11) * 14, 30) } : {}) })}
  {manny(c, { look: [-0.6, 0.5], mood: id === "m04" ? (over(c) ? "smug" : "deadpan") : "deadpan", armL: arm(lerp(10, 58, hold), 34, <g transform="scale(-1 1)"><Pack /></g>) })}</MannyShop>; };
/** Gus, M.D. (Mail Delivery). */
const doctor = (c: Ctx) => { const { b, t, T } = c, id = b.id, snapT = id === "glove" ? t : 9, bend = id === "g02"; return <Barbershop t={T} bird="none">{cage(c)}<BarberChair x={AT.c} />{client(T, HALF1, AT.c, bend ? "shock" : "nervous")}<P s={DEZ_FRESH} T={T} p={{ x: AT.v, turn: -0.35, mood: id === "d02" ? "suspicious" : bend ? "shock" : "happy", ...tk(c, "dez") }} /><P s={VINCE_FRESH} T={T} p={{ x: AT.v + 300, turn: -0.35, mood: "nervous" }} />
  {ras(c, id === "glove" ? lerp(760 + 320, AT.r, ramp(t, 0, 0.3)) : id === "r09" ? AT.r - ramp(t, len("r09") * 0.75, len("r09") + 0.1) * 700 : AT.r, { turn: id === "r09" ? -0.4 : 0.35, armR: arm(20, 10), mood: id === "r09" || bend ? "shock" : snapT > 1.1 ? "nervous" : "neutral", ...(id === "r09" ? { ...wild(t), walk: t > len("r09") * 0.75 ? t * 9 : undefined } : {}) }, RAS_DIAPER)}
  <P s={GUS} T={T} p={{ x: AT.d, turn: -0.35, mood: bend ? "smug" : id === "d02" ? "deadpan" : "proud", ...say(c, "gus"), armL: arm(bend ? 118 : snapT < 0.6 ? 70 : 128, bend ? 24 : 34, <g transform="scale(-1 1)"><Rubber /></g>), armR: snapT > 0.6 && snapT < 1.1 ? arm(-96, -60) : arm(14, 20), squash: snapT > 1.1 && snapT < 1.25 ? 0.92 : 1 }} /></Barbershop>; };
const runner = (s: Spec, T: number, t: number, x: number, o: Partial<Pose>) => <P s={s} T={T} p={{ x, y: 950, turn: -0.6, walk: t * 7, lean: -8, ...wild(t), ...o }} />;
const run = ({ t, T }: Ctx) => { const x = 2050 - t * 620; return <MannyExt t={T}>{runner(VINCE_FRESH, T, t + 0.3, x + 1080, { mood: "nervous" })}{runner(DEZ_FRESH, T, t + 0.6, x + 740, { mood: "shock" })}{runner(GUS, T, t + 0.1, x + 400, { mood: "happy", armL: arm(100, 20, <g transform="scale(-1 1)"><Rubber /></g>) })}{runner(RAS_DIAPER, T, t, x, { mood: "shock" })}{sweat(T, x, 500)}</MannyExt>; };
/** Everybody in one room, finally. */
const truth = (c: Ctx) => { const { b, t, T } = c, id = b.id, late = is(id, "turn", "flush", "x01", "faint"), burst = id === "burst", inn = burst ? ramp(t, 0.05, 0.55) : 1, open = id === "flush" ? ramp(t, 2.6, 2.75) : is(id, "x01", "faint") ? 1 : 0, face = (k: number) => id === "turn" ? lerp(-0.35, 0.6, ramp(t, 0.35 + k * 0.4, 0.55 + k * 0.4)) : 0.6, wait = id === "m06" && t < b.lead!, down = id === "faint" ? ramp(t, 0.45, 0.8) : 0;
  const crew = (s: Spec, x: number, who: string, mood: Pose["mood"], o: Partial<Pose> = {}) => <P s={s} T={T} p={{ x: x - (1 - inn) * 900, turn: 0.4, mood: late ? "shock" : mood, walk: burst && inn < 1 ? t * 7 : undefined, ...tk(c, who), ...o }} />;
  const ger = <P s={GERARDO} T={T} p={{ x: MA.door, y: 936, turn: id === "faint" ? -0.4 : -0.2, mood: id === "flush" ? "bliss" : "smug", ...say(c, "gerardo"), armL: arm(40, 60, <Roll />) }} />;
  return <MannyShop t={T} bath={open} stink={open > 0} inBath={open > 0 && id === "flush" ? ger : undefined}><Chair2 x={MA.c} />{client(T, HALF2, MA.c, late ? "shock" : "suspicious", late ? { turn: 0.6 } : {})}
    {crew(VINCE_FRESH, MA.v, "vince", "nervous")}{crew(GUS, MA.g, "gus", "proud", { armR: arm(118, 24, <Rubber />) })}{crew(DEZ_FRESH, MA.d, "dez", id === "d03" ? "angry" : is(id, "r10", "r11") ? "shock" : "suspicious", id === "d03" ? { armR: arm(82, 6) } : {})}
    {open > 0 && id !== "flush" && ger}
    <g transform={down ? `rotate(${-84 * down} ${MA.r} 930)` : undefined}>{ras(c, MA.r + (1 - inn) * -700, { turn: late ? face(1) : id === "d03" || id === "m05" ? 0 : 0.35, look: is(id, "r11", "r12", "m06") ? up : undefined, armR: arm(20, 10), mood: late ? "shock" : id === "r12" ? "angry" : id === "m06" ? "nervous" : id === "r10" ? "sad" : "nervous", ...(is(id, "r10", "r12") ? wild(t) : {}) }, RAS_DIAPER)}</g>
    {manny(c, { turn: late ? face(0) : -0.35, look: late ? undefined : wait ? [Math.sin(t * 3) * 0.8, 0.3] : [-0.6, 0.4], mood: id === "m05" || id === "m07" ? "suspicious" : id === "x01" || id === "faint" ? "angry" : "deadpan", armR: arm(12, 8) })}</MannyShop>; };
const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d="M-510,-62 H510 L476,0 L510,62 H-510 L-476,0z" fill="#2b57b0" lift={14} /><Letters x={0} y={27} size={80} fill="#ffd84a" lift={5}>THE SIDE JOB</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => { const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25);
  return <g><Sunburst t={T} a="#2b57a0" b="#3464b4" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -660 : -340} size={tall ? 150 : 150} fill="#fbf3de" lift={9} rot={-2}>TWO SHOPS.</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -480 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 160 : 150} fill="#ffd84a" lift={8}>ONE TOILET.</Letters></g>}
    {([[MANNY, 0, 300], [RAS_DIAPER, -330, 880], [GERARDO, 0, 880], [DEZ_FRESH, 330, 880], [GUS, -340, 270], [VINCE_FRESH, 340, 270]] as [Spec, number, number][]).map(([s, x, y], k) => <P key={k} s={s} T={T} p={{ x: tall ? x : [0, -290, -570, 290, -840, 570][k], y: (tall ? y : 540) + ((n + k) % 2 ? -20 : 0), scale: tall ? 0.94 : 0.9, mood: k === 1 || k === 0 ? "deadpan" : "happy" }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { shop, phone, ours, theirs, mshop, split, wonder, gift, doctor, run, truth, title, endCard, black: () => null };
