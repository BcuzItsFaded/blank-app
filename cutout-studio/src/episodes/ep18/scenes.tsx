import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Barbershop, BarberChair, Exterior } from "../../sets/Barbershop";
import { Lowrider } from "../../sets/BcuzShop";
import { Night, Smoke } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { WIFE } from "../ep9/cast";
import { ABUELA, CHUY } from "../ep10/cast";
import { GUS_CAPE, Confetti } from "../ep11/cast";
import { ROBOT } from "../ep15/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, CH, SC, voices } from "./beats";
import { Block, BRYCE, ClockSign, DEZ_SELL, GUS_COOL, Lease, ROBOT_SCALP, ScalpShop, Scooter, Shades, TipScreen, Vac, VINCE_SELL } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who && who !== "robot" ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
const Clipper: React.FC = () => <g><Cut d="M-15,-62 h30 l5,80 h-40z" fill="#2c2833" lift={4} /><path d="M-15,-62 v-14 h5 v8 h5 v-8 h5 v8 h5 v-8 h5 v8 h5 v-8 v14z" fill="#8a94a4" /></g>;
const Dark = <g><rect x={250} y={230} width={440} height={340} fill="#17204d" opacity={0.82} /><circle cx={610} cy={300} r={26} fill="#fbf3de" /></g>;
/** Bryce talks with both hands, like his podcast is always on. */
const pitch = (c: Ctx) => c.b.speaker === "bryce" ? { armL: arm(62 + Math.sin(c.t * 5) * 10, 60), armR: arm(62 - Math.sin(c.t * 5) * 10, 60) } : {};

const trailer = (c: Ctx) => { const { t, T } = c; return <g><Sunburst t={T} a="#2b1a3a" b="#3a2450" /><g transform={`rotate(${t * 4}) scale(${1 + t * 0.05})`}><Vac /></g><P s={RASMID} T={T} p={{ x: 0, y: 470, scale: 1.35, mood: "angry", armR: arm(112, 20, <Clipper />), armL: arm(46, -92) }} /></g>; };
const front = (c: Ctx) => { const late = c.b.id === "n04"; return <Exterior t={9} car={false}>{late && <Night o={0.55} />}{late && <g><rect x={582} y={442} width={476} height={286} fill="#ffd98a" opacity={0.75} /></g>}{!late && <Cut d="M600,130 q30,-60 90,-40 q50,-40 90,10 q60,-10 60,30z" fill="#5b3b2e" lift={5} />}</Exterior>; };

/** One room, six days' worth of trouble. */
const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id, sc = b.scene!, spk = b.speaker;
  const night = is(sc, "night", "late", "cool", "stolen"), after = is(sc, "night", "sat", "late", "cool"), gusIn = after || is(sc, "sit"), end = sc === "end", early = is(id, "w01", "d01");
  const crew = is(sc, "open", "lease", "sit", "night"), bryce = (sc === "open" && !early) || sc === "cool" || is(id, "b18", "v10"), alive = is(id, "g04", "a05", "g05", "b15"), body = is(sc, "late") || (sc === "cool" && !alive), chuy = is(id, "r17") || (sc === "cool" && !alive) || sc === "stolen";
  const bEnter = is(id, "b01", "b12", "b18") ? ramp(t, 0, 0.35) : 1, clock = night ? (sc === "night" ? 10 : id === "b12" || sc === "cool" ? 11.9 : 11.5) : undefined, bird = is(id, "bird", "r25", "d10", "r26", "d11", "r27");
  const dSpeak = id === "d01";
  return <Barbershop t={T} bird={night || is(sc, "sat", "end") ? "none" : "sill"} atWindow={night ? Dark : undefined} clock={clock} doorOpen={bryce ? 1 : 0} sign={after ? "HELP" : "OPEN"}>{night && <Night o={0.3} />}
    {bryce && <P s={BRYCE} T={T} p={{ x: lerp(-90, AT.b, bEnter), walk: bEnter < 1 ? t * 5 : undefined, turn: 0.4, mood: end ? "angry" : is(id, "b12", "b13", "b14") ? "suspicious" : is(id, "c01", "g04", "a05") ? "shock" : is(id, "b15") ? "angry" : is(id, "r01", "r02") ? "deadpan" : id === "b06" ? "smug" : "happy", ...say(c, "bryce"), ...pitch(c) }} />}
    {!end && sc !== "stolen" && <BarberChair x={AT.c} />}{sc === "stolen" && <g>{[-60, 0, 70].map((x) => <path key={x} d={`M${AT.c + x},940 q-160,20 -420,-10`} stroke="#2c2833" strokeWidth={7} fill="none" opacity={0.35} />)}</g>}
    {end && <BarberChair x={AT.c} />}
    {chuy && <P s={CHUY} T={T} p={{ x: sc === "cool" ? AT.c + 118 : AT.c + 30 + (id === "r17" ? 130 : 0), y: sc === "cool" ? 905 : 932, turn: -0.4, mood: sc === "stolen" ? "happy" : is(id, "c01") ? "nervous" : "smug", ...say(c, "chuy"), ...(id === "r17" ? { armL: arm(70, 60, <g transform="scale(.6)"><Shades /></g>) } : id === "c02" ? { armR: talk(t) } : {}) }} />}
    {early && <P s={WALTER_FRESH} T={T} p={{ x: AT.c, y: 900, seated: true, turn: -0.35, mood: dSpeak ? "nervous" : "happy", ...say(c, "walter") }} />}
    {(gusIn) && <P s={is(sc, "cool") ? GUS_COOL : GUS_CAPE} T={T} p={{ x: AT.c, y: 900, seated: true, turn: alive ? 0 : 0.1, lean: body ? 5 : 0, headY: body ? 14 : 0, mood: alive ? "angry" : body ? "bliss" : id === "g01" ? "deadpan" : sc === "night" ? "nervous" : sc === "sat" ? "bliss" : "deadpan", ...say(c, "gus"), ...(body ? { tilt: 13 } : {}), ...(id === "c01" ? { armL: arm(120 + Math.sin(t * 13) * 40, 20), armR: arm(70 + Math.cos(t * 11) * 50, 40), tilt: 13 + Math.sin(t * 12) * 9 } : alive && id !== "a05" ? wild(t) : sc === "night" ? { armL: arm(20, 100), armR: arm(20, 100) } : {}) }} />}
    {is(sc, "sat", "late") && <Pigeon x={AT.c + 6} y={sc === "late" ? 466 : 452} t={T} scale={1.1} />}
    {crew && !early && <P s={GUS} T={T} p={{ x: sc === "open" || sc === "lease" ? AT.c : -900, turn: sc === "open" ? -0.35 : 0, mood: "deadpan", ...say(c, "gus") }} />}
    {(crew || end) && <><P s={VINCE_FRESH} T={T} p={{ x: early ? 1300 : end ? 1450 : AT.v, turn: end ? (id === "r24" || bird ? -0.4 : 0.1) : -0.4, mood: bird ? "shock" : id === "v02" || sc === "lease" ? "neutral" : is(id, "b02", "b04", "b06", "b07") ? "shock" : end ? "happy" : sc === "night" ? "deadpan" : "suspicious", ...say(c, "vince"), ...(sc === "lease" ? { armL: arm(54, 96, <g transform="scale(-1 1)"><Lease s={0.22} /></g>) } : {}) }} />
      <P s={DEZ_FRESH} T={T} p={{ x: early ? 560 : end ? 1700 : AT.d, turn: early ? 0.4 : -0.4, mood: early ? "nervous" : id === "d02" ? "shock" : bird ? "nervous" : end ? "happy" : "neutral", ...say(c, "dez"), ...(early ? { armR: arm(90, 20, <Clipper />) } : {}) }} /></>}
    {(end || (crew && !early)) && <P s={WALTER_FRESH_OUT} T={T} p={{ x: end ? 1950 : AT.w, turn: -0.4, mood: bird ? "shock" : end ? "happy" : "neutral" }} />}
    {(is(sc, "sat", "late", "cool", "stolen") || end) && <P s={WIFE} T={T} p={{ x: end ? 1200 : AT.a, turn: -0.4, mood: id === "a05" ? "happy" : is(id, "a06", "a01") ? "deadpan" : sc === "late" ? "nervous" : sc === "sat" ? "neutral" : end ? "happy" : "shock", ...say(c, "wife"), ...(is(id, "a01", "a06") ? HIPS : spk === "wife" ? { armR: talk(t) } : {}) }} />}
    {is(sc, "late", "cool") && <P s={ROBOT} T={T} p={{ x: 1570, turn: -0.35, mood: id === "o05" ? "deadpan" : "neutral", ...say(c, "robot") }} />}
    {!early && <P s={RASMID} T={T} p={{ x: AT.r, turn: id === "r24" ? 0 : sc === "open" || is(id, "r18", "r19", "b13", "b14", "b15", "b12", "b18") ? -0.4 : 0.4, mood: is(id, "r01", "r02", "b06", "r08", "b18") ? "angry" : is(id, "r18", "b12", "b13", "r19") ? "nervous" : is(id, "r20", "c02", "r15", "c01", "g04") ? "shock" : bird ? (id === "r27" ? "deadpan" : "shock") : end ? "proud" : id === "r06" ? "smug" : id === "r09" ? "proud" : "suspicious", ...say(c, "rasmid"), ...(is(id, "r05", "r06", "r15") ? { armR: arm(82, 14) } : id === "r24" || id === "r17" ? { armR: talk(t) } : id === "r08" || id === "r20" ? wild(t) : is(id, "r18", "r19") ? { armL: talk(t) } : {}) }} />}
    {end && <Pigeon x={AT.c} y={bird ? 776 : 470} t={T} scale={bird ? 2.3 : 1.2} star={bird} />}
  </Barbershop>; };

const doc = (c: Ctx) => <g><Sunburst t={c.T} a="#7a3b2a" b="#8f4a36" /><Lease s={1.25} /></g>;
const block = () => <Block />;
const alley = (c: Ctx) => { const { b, t, T } = c, id = b.id, dez = is(id, "d04", "b11", "d05"), go = id === "d05" ? ramp(t, 0.5, 1.4) : 0; return <Exterior t={9} car={false}><Night o={0.5} />
  <P s={BRYCE} T={T} p={{ x: 1110, y: 950, turn: -0.4, mood: is(id, "b10", "b11") ? "smug" : "happy", ...say(c, "bryce"), ...pitch(c), ...(id === "b10" ? { armL: arm(40, 120 + Math.sin(t * 20) * 8) } : {}) }} />
  <P s={dez ? DEZ_FRESH : VINCE_FRESH} T={T} p={{ x: lerp(760, 1420, go), y: 950, walk: go > 0 && go < 1 ? t * 7 : undefined, turn: 0.4, mood: id === "d04" ? "angry" : dez ? "happy" : id === "v06" ? "sad" : id === "v04" ? "proud" : id === "b10" ? "shock" : "suspicious", ...say(c, dez ? "dez" : "vince"), ...(id === "d04" ? { armR: arm(150, 20) } : id === "d05" ? { armL: arm(130 + Math.sin(t * 12) * 16, 20) } : id === "v06" ? { armL: arm(50, 100) } : {}) }} /></Exterior>; };
const scalp = (c: Ctx) => { const { b, t, T } = c, id = b.id, free = id === "o04", babies = id === "o03"; return <ScalpShop t={T}>
  {[SC.v + 0, 1800].map((x) => <g key={x} opacity={x > 1500 ? 1 : 0}><BarberChair x={x} /></g>)}
  <P s={BRYCE} T={T} p={{ x: 1800, y: 900, seated: true, turn: -0.4, mood: babies ? "shock" : "happy" }} />
  <P s={free ? ROBOT : ROBOT_SCALP} T={T} p={{ x: SC.o, turn: free ? 0 : 0.35, mood: free ? "angry" : babies ? "neutral" : id === "o02" ? "sad" : "deadpan", ...say(c, "robot"), ...(babies ? { armR: arm(90, 0) } : free ? wild(t) : {}) }} />
  <P s={VINCE_SELL} T={T} p={{ x: SC.v, turn: babies ? -0.45 : is(id, "v07", "v08") ? -0.25 : -0.35, look: id === "v07" ? [Math.sin(t * 5) > 0 ? 0.8 : -0.8, 0] : undefined, mood: babies ? "shock" : id === "v07" ? "nervous" : is(id, "v08", "v09", "r14") ? "sad" : "deadpan", ...say(c, "vince") }} />
  <P s={DEZ_SELL} T={T} p={{ x: SC.d, turn: -0.35, mood: babies ? "shock" : id === "d08" || id === "r14" ? "sad" : "nervous", ...say(c, "dez"), ...(id === "d06" ? { armL: arm(64, 60, <g transform="scale(-.17 .17)"><TipScreen /></g>) } : {}) }} />
  <P s={RASMID} T={T} p={{ x: SC.r, turn: babies ? 0 : is(id, "o01", "r10", "o02") ? -0.4 : 0.4, mood: babies ? "nervous" : id === "r14" ? "angry" : id === "o04" ? "happy" : is(id, "v07", "v08", "o02") ? "shock" : "suspicious", ...say(c, "rasmid"), ...(id === "r14" ? { armR: talk(t), armL: arm(120, 20) } : {}) }} /></ScalpShop>; };
const tip = (c: Ctx) => <g><Sunburst t={c.T} a="#2b7a68" b="#348c78" /><TipScreen press={c.b.id === "d07" && c.t > 0.8} /></g>;

const chase = (c: Ctx) => { const { b, t, T, all } = c, id = b.id, start = all.find((x) => x.id === "n05")!.from / 12, go = (T - start) * 14, mid = b.scene === "midnight", fried = id === "fried", dead = mid || (fried && t > 0.8), late = is(id, "g06", "b17", "fried") || mid, on = is(id, "r22", "r23", "g06", "b17", "fried") || mid, shake = dead ? 0 : Math.floor(T * 8) % 2 * 3;
  const won = id === "d09", gran = id === "granny" ? lerp(-60, 1900, t / 2.6) : -900;
  return <g><g transform={`translate(${-go * 1.0} 0)`}><Exterior t={9} car={false}><Night o={0.5} /></Exterior></g>
    {fried && t > 0.1 && t < 0.8 && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${CH.b - 80 + i * 40},${930 - rnd(i + Math.floor(t * 12)) * 160} l22,-34 l-26,-4 l26,-44`} stroke="#ffe25a" strokeWidth={9} fill="none" />)}
    <path d={`M${CH.c + 130},790 Q${CH.b - 260},850 ${CH.b - 90},950`} stroke="#c9a06a" strokeWidth={10} fill="none" />
    <P s={mid ? VINCE_FRESH : VINCE_SELL} T={T} p={{ x: CH.c + 200, y: 965, walk: dead ? undefined : t * 1.2, turn: mid ? -0.3 : 0.4, mood: won ? "happy" : late ? "shock" : "deadpan", ...say(c, "vince"), ...(won ? wild(t) : { armL: arm(80, 10) }) }} />
    <P s={mid ? DEZ_FRESH : DEZ_SELL} T={T} p={{ x: CH.c + 370, y: 965, walk: dead ? undefined : t * 1.2 + 0.5, turn: mid ? -0.3 : 0.4, mood: won ? "happy" : late ? "nervous" : "neutral", ...say(c, "dez"), ...(won ? wild(t + 1) : { armL: arm(80, 10) }) }} />
    <g transform={`translate(${CH.b + (mid ? 130 : 0)} ${990 + shake}) rotate(${dead ? 14 : 0}) scale(1.15)`}><Scooter /></g><P s={BRYCE} T={T} p={{ x: CH.b + (mid ? 130 : 0), y: 960 + shake, turn: is(id, "b16", "r21") ? -0.45 : late ? -0.2 : 0.4, look: id === "b17" ? [0, -0.9] : undefined, mood: mid ? "sad" : fried ? "shock" : id === "b17" ? "suspicious" : id === "b16" ? "neutral" : "smug", ...say(c, "bryce"), ...(mid ? {} : fried ? wild(t) : { armR: arm(62, 30), armL: arm(30, 60) }) }} />
    {is(id, "b17", "fried") && [...Array(22)].map((_, i) => { const p = (t * 1.5 + rnd(i)) % 1; return <Cut key={i} d="M0,-14 Q10,4 0,10 Q-10,4 0,-14z" fill="#f4dc4a" lift={2} transform={`translate(${CH.b - 150 + rnd(i + 7) * 300} ${380 + p * 560})`} />; })}
    <g transform={`translate(0 ${30 + shake})`}><BarberChair x={CH.c} /><P s={GUS_CAPE} T={T} p={{ x: CH.c, y: 900, seated: true, turn: id === "r23" ? -0.3 : 0, mood: is(id, "b17", "fried") || mid ? "bliss" : id === "g06" ? "nervous" : id === "r23" ? "suspicious" : "deadpan", ...say(c, "gus"), ...(id === "g06" ? wild(t) : won ? wild(t) : {}) }} /></g>
    <Lowrider x={CH.car} y={1010} s={2.1} t={T} roll={!dead} hop={dead ? 0 : (Math.floor(T * 1.5) % 4 === 0 ? 0.35 : 0)} />
    {on && !mid ? <g transform={`translate(520 885) rotate(72)`}><P s={RASMID} T={T} p={{ x: 0, y: 0, scale: 0.92, turn: 0.2, mood: is(id, "b17", "fried") ? "shock" : id === "g06" ? "nervous" : "angry", ...say(c, "rasmid"), armL: arm(150, 10, <Clipper />), armR: arm(130, 10), tilt: -34 }} /></g> : <P s={RASMID} T={T} p={{ x: mid ? 760 : CH.r, y: mid ? 965 : 948, turn: 0.4, mood: won ? "happy" : mid ? "proud" : id === "r21" ? "neutral" : "angry", ...say(c, "rasmid"), walk: mid ? undefined : t * 1.2, ...(won ? wild(t + 2) : { armR: arm(84, 10, <Clipper />) }) }} />}
    <P s={CHUY} T={T} p={{ x: mid ? 300 : on ? 330 : 280, y: mid ? 965 : 850, turn: 0.4, mood: id === "r22" ? "shock" : "happy", ...say(c, "chuy"), ...(on && !mid ? { armR: arm(84, 0), armL: arm(84, 0) } : won ? wild(t) : {}) }} />{!mid && <g transform="translate(0 0)"><clipPath id="doorc"><path d="M-300,900 H820 V1200 H-300z" /></clipPath><g clipPath="url(#doorc)"><Lowrider x={CH.car} y={1010} s={2.1} t={T} roll={!dead} /></g></g>}
    {mid && <P s={ROBOT} T={T} p={{ x: 530, y: 965, turn: 0.35, mood: won ? "happy" : "deadpan", ...say(c, "robot"), armR: arm(150, 0), armL: arm(150, 0) }} />}{mid && <g transform="translate(530 440)"><ClockSign s="12:00" /></g>}
    {gran > -900 && <P s={ABUELA} T={T} p={{ x: gran, y: 1060, scale: 1.05, walk: t * 5, turn: 0.4, mood: "deadpan" }} />}
    {dead && <g transform={`translate(${CH.b + 130} 960)`}><Smoke t={T} n={5} s={0.6} /></g>}{won && <Confetti t={t} x={200} y={60} w={1700} n={70} />}</g>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d="M-520,-62 H520 L482,0 L520,62 H-520 L-482,0z" fill="#a32c2c" lift={14} /><Letters x={0} y={30} size={94} fill="#fbf3de" lift={5}>THE LAST CHAIR</Letters></g>}</g>; };
const endCard = ({ t, T }: Ctx) => { const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25), row: Spec[] = [VINCE_FRESH, DEZ_FRESH, RASMID, GUS, WIFE, ROBOT];
  return <g><Sunburst t={T} a="#a32c2c" b="#b83a34" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={-350} size={130} fill="#fbf3de" lift={9} rot={-2}>SAVE YOUR BARBERSHOP</Letters></g>{swap > 0 && <g transform={`translate(0 -210) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={96} fill="#ffd84a" lift={8}>RENT IS DUE FRIDAY</Letters></g>}
    {row.map((s, k) => <P key={k} s={s} T={T} p={{ x: (k - 2.5) * 300 + (k > 2 ? 0 : 0), y: 520 + ((n + k) % 2 ? -22 : 0), mood: "happy", turn: (n + k) % 2 ? 0.35 : -0.35, armL: arm((n + k) % 2 ? 140 : 40, 30), armR: arm((n + k) % 2 ? 40 : 140, 30) }} />)}<Pigeon x={-150} y={72} t={T} scale={1.2} star /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { trailer, front, open: shop, lease: shop, sit: shop, night: shop, sat: shop, late: shop, cool: shop, stolen: shop, end: shop, doc, block, alley, scalp, tip, chase, midnight: chase, title, endCard, black: () => null };
