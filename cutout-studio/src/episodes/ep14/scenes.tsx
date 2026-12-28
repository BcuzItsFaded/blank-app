import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Barbershop, BarberChair } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { Tears } from "../ep11/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, len, voices, W } from "./beats";
import { Bouquet, BRIDE, Chapel, GROOM, GROOM_CAPE, GUS_PRIEST, Marker } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(120 + Math.sin(t * 11) * 14, 40), armR: arm(120 - Math.sin(t * 11) * 14, 40) });
const Clipper: React.FC = () => <g><Cut d="M-15,-62 h30 l5,80 h-40z" fill="#2c2833" lift={4} /><path d="M-15,-62 v-14 h5 v8 h5 v-8 h5 v8 h5 v-8 h5 v8 h5 v-8 v14z" fill="#c9ced6" /></g>;

/** Everything that happens in the chair. The forehead only ever gets bigger. */
const seat = (c: Ctx) => { const { b, t, T } = c, id = b.id, i = (...x: string[]) => x.includes(id), sc = b.scene, cutting = i("almost", "other", "first"), done = i("dont", "whyCry");
  const push = id === "almost" ? lerp(0.1, 0.4, ramp(t, 0.3, 2)) : id === "other" ? lerp(0.4, 0.7, ramp(t, 0, 1.2)) : id === "first" ? lerp(0.7, 1, ramp(t, 0, 1.2)) : 1, freak = i("where", "married");
  return <Barbershop t={T} bird={sc === "bird" ? "none" : "sill"}><BarberChair x={AT.m} />
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: 0.45, mood: id === "congrats" ? "nervous" : id === "everybody" ? "proud" : done ? "happy" : "shock", ...say(c, "vince"), ...(id === "everybody" ? { ...HIPS } : {}) }} />
    {cutting && <g><Cut d={rect(1130, 812, 130, 20, 6)} fill="#8c5a3c" lift={5} /><Cut d="M1144,832 h18 l-8,106 h-18z M1228,832 h18 l8,106 h-18z" fill="#5e3c27" lift={3} /></g>}
    <P s={DEZ_FRESH} T={T} p={{ x: cutting ? 1195 : AT.d, y: cutting ? 816 : 932, turn: -0.45, mood: cutting ? "happy" : id === "still" ? "proud" : i("inBack", "noMirror", "step", "where", "married") ? "nervous" : "happy", ...say(c, "dez"), armL: cutting ? arm(128 + Math.sin(t * 14) * 4, id === "other" ? 4 : 12, <g transform="rotate(-60) scale(1.15)"><Clipper /></g>) : id === "inBack" || id === "still" ? talk(t) : arm(12, 8) }} />
    <P s={GROOM_CAPE} T={T} p={{ x: AT.m, y: 900, seated: true, mood: freak ? "shock" : cutting ? "neutral" : id === "mirror" || id === "step" ? "suspicious" : sc === "floor" ? "nervous" : id === "wet" ? "nervous" : sc === "bird" ? "deadpan" : done ? "happy" : id === "marker" ? "sad" : "nervous", ...say(c, "groom"), flags: { push, floor: sc === "floor" || undefined, bird: sc === "bird" ? T + 0.1 : undefined, marker: done || undefined }, ...(freak ? wild(t) : {}) }} />
    {id === "wet" && t > 0.3 && <Cut d={oval(1015, 470 + Math.min(1, (t - 0.3) * 0.8) * 60, 13, 22)} fill="#fbf6e9" lift={3} />}
    {i("mirror", "where") && <Sparkle x={1000} y={455} s={0.9 + Math.sin(t * 9) * 0.3} />}{id === "dont" && t < 1.6 && <><Sparkle x={870} y={430} s={1} /><Sparkle x={1050} y={460} s={0.8} /></>}
    <P s={RASMID} T={T} p={{ x: AT.r, turn: id === "marker" ? 0 : 0.45, mood: id === "step" ? "suspicious" : i("panic", "marker") ? "smug" : done ? "proud" : i("inBack", "noMirror", "everybody", "warm", "still", "wet") ? "deadpan" : "shock", ...say(c, "rasmid"), ...(sc === "marker" ? { armR: arm(id === "marker" ? 60 : 84, id === "marker" ? 100 : 44, <Marker />) } : i("step", "panic") ? { armR: arm(84 + Math.sin(t * 6) * 6, 20) } : {}) }} /></Barbershop>; };

const wedding = (c: Ctx) => { const { b, t, T } = c, id = b.id, i = (...x: string[]) => x.includes(id), up = 0.5 + len("b02") * 0.45;
  const drip = id === "cried" ? ramp(t, 1.2, 4) * 0.45 : id === "beautiful" ? 0.45 + ramp(t, 0, 2) * 0.25 : 0.9, veil = i("cried", "beautiful", "melting", "sorry") || (id === "mine" && t < up), late = i("surprise", "kiss", "lots");
  return <Chapel>
    <P s={VINCE_FRESH} T={T} p={{ x: W.v, turn: 0.45, mood: id === "surprise" ? "nervous" : id === "cried" ? "happy" : "shock", ...say(c, "vince") }} />
    <P s={DEZ_FRESH} T={T} p={{ x: W.d, turn: id === "surprise" ? 0 : 0.45, mood: id === "surprise" ? "proud" : id === "cried" ? "happy" : "nervous", ...say(c, "dez"), ...(id === "surprise" && t > 0.8 ? { armL: arm(120, 40), armR: arm(120, 40) } : {}) }} />
    <P s={RASMID} T={T} p={{ x: W.r, turn: id === "surprise" ? -0.45 : 0.45, mood: id === "surprise" ? "deadpan" : id === "cried" ? "proud" : "nervous", ...say(c, "rasmid") }} />
    <P s={GUS_PRIEST} T={T} p={{ x: W.g, y: 905, turn: 0, mood: late ? "deadpan" : i("mine", "named") ? "shock" : "neutral", ...say(c, "gus"), ...(id === "kiss" ? { armL: arm(70, 50), armR: arm(70, 50) } : {}) }} />
    <P s={GROOM} T={T} p={{ x: W.m, turn: 0.35, mood: i("cried", "beautiful") ? "sad" : id === "who" ? "angry" : i("mine", "named") ? "shock" : late ? "happy" : "nervous", ...say(c, "groom"), flags: { marker: true, drip }, ...(id === "sorry" ? wild(t) : {}) }} />
    {i("cried", "beautiful", "sorry") && <Tears t={t} x={W.m + 12} y={610} />}
    <P s={BRIDE} T={T} p={{ x: W.b, turn: -0.35, mood: id === "named" ? "angry" : i("melting", "sorry") ? "shock" : id === "mine" ? (veil ? "suspicious" : "angry") : late ? "happy" : id === "who" ? "sad" : "happy", ...say(c, "bride"), flags: { veil }, armL: arm(30, 70, <Bouquet />), ...(id === "mine" && !veil ? { armR: arm(150, 20) } : {}) }} />
  </Chapel>; };

const after = (c: Ctx) => { const { b, t, T } = c, id = b.id, k = id === "caught" ? ramp(t, 0.05, 0.42) : 1, hit = k >= 1;
  return <Chapel>
    <P s={VINCE_FRESH} T={T} p={{ x: W.v + 40, turn: id === "news" ? 0.3 : 0.45, mood: i(id, "news") ? "proud" : id === "awF" ? "happy" : "shock", ...say(c, "vince"), ...(id === "news" ? { armR: talk(t) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: W.d + 20, turn: 0, mood: hit ? "proud" : "shock", lean: id === "caught" && t > 0.4 && t < 0.7 ? -9 : 0, ...say(c, "dez"), ...(hit ? { armR: arm(id === "caught" && t < 0.8 ? 150 : 70, 96, <Bouquet />) } : {}) }} />
    {!hit && <g transform={`translate(${lerp(1300, W.d + 60, k)} ${lerp(520, 560, k)}) rotate(${t * 900}) scale(1.3)`}><Bouquet /></g>}
    {hit && ["#ef6aa5", "#fbf6e9", "#f2c53d", "#ef6aa5"].map((f, n) => <Cut key={n} d={oval(W.d - 40 + n * 38, 480 + ((n * 13) % 40), 11)} fill={f} lift={2} />)}
    <P s={RASMID} T={T} p={{ x: W.r + 20, turn: id === "awF" ? 0 : -0.45, mood: id === "awF" ? "shock" : "deadpan", ...say(c, "rasmid") }} />
    <P s={GROOM} T={T} p={{ x: W.g - 20, turn: 0.35, mood: "happy", flags: { drip: 0.9, marker: true } }} /><P s={BRIDE} T={T} p={{ x: W.b - 40, turn: -0.35, mood: id === "caught" ? "angry" : "happy" }} />
  </Chapel>; };
const i = (id: string, ...x: string[]) => x.includes(id);

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-510,-62 H510 L476,0 L510,62 H-510 L-476,0z" : "M-740,-62 H740 L702,0 L740,62 H-740 L-702,0z"} fill="#2467c9" lift={14} /><Letters x={0} y={26} size={tall ? 62 : 94} fill="#fbf3de" lift={5}>BRING BACK MY HAIRLINE</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25), row: Spec[] = [RASMID, DEZ_FRESH, GROOM, BRIDE];
  return <g><Sunburst t={T} a="#1f4f9a" b="#2a60b3" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -340} size={tall ? 106 : 140} fill="#fbf3de" lift={9} rot={-2}>PROTECT YOUR</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -490 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 150 : 120} fill="#ffd84a" lift={8}>HAIRLINE</Letters></g>}
    {row.map((s, k) => <P key={k} s={s} T={T} p={{ x: tall ? [-260, 260, -260, 260][k] : (k - 1.5) * 380, y: (tall ? (k < 2 ? 240 : 800) : 540) + ((n + k) % 2 ? -22 : 0), mood: "happy", turn: (n + k) % 2 ? 0.35 : -0.35, armL: arm((n + k) % 2 ? 140 : 40, 30), armR: arm((n + k) % 2 ? 40 : 140, 30) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { chair: seat, floor: seat, bird: seat, marker: seat, wedding, after, title, endCard, black: () => null };
