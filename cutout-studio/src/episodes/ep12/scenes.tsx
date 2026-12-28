import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Barbershop, BarberChair } from "../../sets/Barbershop";
import { Night } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, len, voices } from "./beats";
import { GUS_HARES, Notepad, Popcorn, RASMID_HOOD, Score } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52);

/** A dark movie theater, one very happy customer. */
const theater = (c: Ctx) => { const { t, T } = c;
  return <g><Cut d={rect(-900, -900, 3800, 3000)} fill="#1c1430" lift={0} />
    <path d="M960,-700 L-300,1400 H2200z" fill="#8fc8ff" opacity={0.14 + (Math.floor(T * 6) % 3) * 0.02} />
    {[0, 1].map((row) => <g key={row}>{[...Array(9)].map((_, i) => <Cut key={i} d={rect(-40 + i * 250 + row * 120, 690 + row * 120, 210, 420, 80)} fill={row ? "#8c2035" : "#6d1a2c"} lift={6} />)}</g>)}
    <P s={RASMID} T={T} p={{ x: 960, y: 940, seated: true, mood: "happy", look: [0, -0.5], ...say(c, "rasmid"), armL: arm(40, 106, <g transform="translate(62 10) scale(.95)"><Popcorn t={T} /></g>), armR: arm(70 + Math.sin(t * 8) * 30, 100) }} />
    {[...Array(14)].map((_, i) => <Cut key={i} d={oval(960 + (rnd(i) - 0.5) * 420, 820 + ((rnd(i + 20) * 200 + t * 260) % 230), 12, 11)} fill="#fbe9a8" lift={1} />)}
    {[-1, 1].map((k) => <Cut key={k} d={oval(960 + k * 560, 1090, 190, 200)} fill="#0d0a18" lift={8} />)}</g>; };

const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  if (id === "saw" && t >= 1.6) return theater(c);
  const vPoint = id === "bad" || id === "nostalgia";
  return <Barbershop t={T} bird="sill">
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: 0.45, mood: id === "score" ? "proud" : vPoint ? "smug" : id === "didYou" ? "nervous" : "suspicious", ...say(c, "vince"), ...(id === "score" ? { armR: arm(58, 96, <g transform="translate(6 -48)"><Score /></g>) } : vPoint ? { armR: talk(t) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.45, mood: id === "worst" ? "smug" : id === "tooMany" ? "nervous" : "neutral", ...say(c, "dez"), ...(id === "tooMany" || id === "worst" ? { armL: talk(t) } : {}) }} />
    <P s={RASMID} T={T} p={{ x: AT.r, turn: ["why", "saw", "smiling"].includes(id) ? 0 : ["oneGuy", "nothing"].includes(id) ? 0.35 : -0.35, mood: id === "why" ? "angry" : id === "didYou" ? "suspicious" : id === "score" ? "deadpan" : id === "saw" || id === "smiling" ? "happy" : id === "nothing" ? "angry" : "neutral", ...say(c, "rasmid"), ...(id === "why" ? { armL: arm(100 + Math.sin(t * 9) * 16, 40), armR: arm(100 - Math.sin(t * 9) * 16, 40) } : id === "oneGuy" ? { armL: arm(84, 30), armR: arm(84, 30) } : id === "smiling" ? { armL: arm(40, 120), armR: arm(40, 120) } : {}) }} /></Barbershop>; };

const walter = (c: Ctx) => { const { b, t, T } = c, id = b.id, first = id === "critic", x = first ? lerp(20, AT.w, ramp(t, 0.1, 0.9)) : AT.w, dim = id === "doomFoo" ? ramp(t, 0.1, 1.6) : 0;
  return <Barbershop t={T} bird="sill" doorOpen={first ? 1 : 0}>{dim > 0 && <Night o={dim * 0.5} />}
    <P s={WALTER_FRESH_OUT} T={T} p={{ x, walk: first && t < 0.9 ? t * 5 : undefined, turn: 0.4, mood: id === "standBy" ? "proud" : id === "doomFoo" ? "nervous" : "smug", ...say(c, "walter"), armR: arm(52, 100, <Notepad />) }} />
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: first || id === "standBy" ? -0.45 : 0.45, mood: id === "doomFoo" ? "nervous" : id === "soGood" ? "suspicious" : "neutral", ...say(c, "vince") }} />
    <P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.45, mood: id === "doomFoo" ? "nervous" : "neutral" }} />
    <P s={RASMID} T={T} p={{ x: AT.r, turn: id === "twoStars" ? -0.45 : id === "doomFoo" ? 0 : -0.3, mood: id === "twoStars" ? "deadpan" : id === "doomFoo" ? "smug" : "neutral", look: id === "doomFoo" ? [0, 0] : undefined, ...say(c, "rasmid"), ...(id === "doomFoo" ? { armR: arm(70, 110) } : {}) }} /></Barbershop>; };

const Rays: React.FC<{ T: number }> = ({ T }) => <g transform={`translate(960 560) rotate(${Math.floor(T * 12) * 1.3})`} opacity={0.45}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-90,-1400 L90,-1400z" fill="#6fe08f" transform={`rotate(${i * 30})`} />)}</g>;
const hood = (c: Ctx) => { const { b, t, T } = c, id = b.id, q = id === "quote", d = id === "doom" || id === "lastDoom", dark = q || d, flash = (q && t < 0.25) || (id === "lastDoom" && t < 0.17);
  return <Barbershop t={T} bird="none">{dark && <><Night o={0.62} fill="#0d2418" /><Rays T={T} /></>}
    <P s={WALTER_FRESH_OUT} T={T} p={{ x: AT.w, turn: 0.4, mood: dark ? "shock" : "neutral", armR: arm(52, 100, <Notepad />) }} />
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: 0.45, mood: dark || id === "chills" ? "shock" : id === "voice" ? "deadpan" : id === "getIt" ? "deadpan" : "neutral", ...say(c, "vince"), ...(id === "voice" ? { armR: talk(t) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.45, mood: id === "chills" ? "shock" : id === "joke" || id === "getIt" ? "happy" : id === "answer" ? "angry" : d ? "nervous" : q ? "shock" : "neutral", ...say(c, "dez"), ...(id === "chills" ? { armL: arm(40, 122), armR: arm(40, 122) } : id === "joke" || id === "getIt" || id === "answer" ? { armL: talk(t) } : {}) }} />
    <P s={RASMID_HOOD} T={T} p={{ x: AT.r, turn: q || d ? 0 : id === "getIt" || id === "joke" || id === "answer" ? 0.3 : -0.3, look: q || d ? [0, 0] : undefined, mood: q ? "angry" : d ? "proud" : "smug", ...say(c, "rasmid"), ...(q ? { armL: arm(20, 30), armR: arm(84 + Math.sin(t * 3) * 6, 96) } : d ? { ...HIPS } : {}) }} />
    {flash && <path d={rect(-900, -1300, 3900, 3500)} fill="#d8ffe4" opacity={0.7} />}</Barbershop>; };

const hares = (c: Ctx) => { const { T } = c;
  return <Barbershop t={T} bird="none"><BarberChair x={960} /><P s={GUS_HARES} T={T} p={{ x: 960, y: 900, seated: true, mood: "deadpan", look: [0, -0.6], flags: { tuft: undefined } }} /></Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-500,-62 H500 L466,0 L500,62 H-500 L-466,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#2f7d4f" lift={14} /><Letters x={0} y={30} size={tall ? 92 : 94} fill="#fbf3de" lift={5}>CRITICS VS. DOOM</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25);
  const row: [Spec, number][] = [[VINCE_FRESH, 0], [RASMID_HOOD, 1], [DEZ_FRESH, 2], [WALTER_FRESH_OUT, 3]];
  return <g><Sunburst t={T} a="#1f5c3c" b="#27704a" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -620 : -340} size={tall ? 116 : 140} fill="#fbf3de" lift={9} rot={-2}>DOOM OR TRASH?</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -440 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 110 : 108} fill="#ffd84a" lift={8}>COMMENT, FOO</Letters></g>}
    {row.map(([s, i]) => <P key={i} s={s} T={T} p={{ x: tall ? [-260, 260, -260, 260][i] : (i - 1.5) * 380, y: (tall ? (i < 2 ? 240 : 780) : 540) + ((n + i) % 2 ? -22 : 0), mood: i === 1 ? "proud" : i === 3 ? "smug" : "happy", turn: (n + i) % 2 ? 0.35 : -0.35, armL: arm((n + i) % 2 ? 140 : 40, 30), armR: arm((n + i) % 2 ? 40 : 140, 30) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { shop, walter, hood, hares, title, endCard, black: () => null };
