import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval } from "../../rig/Paper";
import { Barbershop, Exterior } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { DAD_FRESH } from "../ep5/cast";
import { CHUY } from "../ep10/cast";
import { GROOM } from "../ep14/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, ST, TR, voices } from "./beats";
import { Bag, Label, Meadow, Pen, Plates, Taco, TacoTray, TeamSign, Thin, Trunk, VINCE_ABS, WALTER_ABS } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const FLEX = { armL: arm(96, 104), armR: arm(96, 104) };
const is = (id: string, ...x: string[]) => x.includes(id);

/** Four scenes, one argument. */
const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id, sc = b.scene, first = sc === "shop", abs = sc === "abs" || sc === "back", back = sc === "back";
  const enter = id === "tacos" ? ramp(t, 0, 0.35) : 1, showV = abs, showW = back || is(id, "moreAbs", "ink"), after = is(id, "whatT", "forty", "opposite");
  return <Barbershop t={T} bird={is(id, "tacos") ? "sill" : "street"} doorOpen={id === "tacos" ? 1 : 0}>
    <P s={showV ? VINCE_ABS : VINCE_FRESH} T={T} p={{ x: AT.v, turn: is(id, "nothing", "abs") ? 0 : is(id, "tacos", "good", "candle") || back ? -0.4 : 0.45, mood: id === "tacos" || id === "good" ? "deadpan" : id === "nothing" ? "bliss" : is(id, "what", "commercial", "doctor", "bag", "guy") ? "angry" : id === "abs" ? "proud" : is(id, "moreAbs", "cute", "podcast") ? "suspicious" : after ? "shock" : back ? "happy" : "deadpan", ...say(c, "vince"), ...(id === "abs" ? FLEX : is(id, "commercial", "doctor") ? { armL: arm(60 + Math.sin(t * 9) * 12, 90, <Pen />) } : sc === "fight" ? { armL: arm(40, 90, <Pen />) } : id === "nothing" ? { armR: talk(t) } : {}) }} />
    <P s={showW ? WALTER_ABS : WALTER_FRESH_OUT} T={T} p={{ x: AT.w, turn: is(id, "moreAbs", "brand") ? 0 : -0.45, mood: is(id, "cute", "podcast", "brand") ? "smug" : is(id, "bag", "guy", "commercial", "doctor") ? "angry" : id === "moreAbs" ? "proud" : id === "ink" ? "nervous" : after ? "shock" : back ? "happy" : first ? "deadpan" : "suspicious", ...say(c, "walter"), ...(id === "moreAbs" ? FLEX : sc === "fight" ? { armR: arm(is(id, "bag", "guy") ? 62 + Math.sin(t * 9) * 12 : 44, 90, <Bag />) } : id === "podcast" ? { armR: talk(t) } : {}) }} />
    {is(id, "abs") && <><Sparkle x={560} y={760} s={0.8 + Math.sin(t * 9) * 0.3} /><Sparkle x={735} y={820} s={0.8 + Math.cos(t * 9) * 0.3} /></>}
    {!first && <g>{back && <><g transform={`translate(${AT.d + 215} 924)`}><Plates /></g><Cut d={oval(AT.d - 150, 932, 26, 8)} fill="#f2c25c" lift={2} /></>}<Thin x={AT.d} k={back ? 1.3 : 1}><P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: back ? 0 : -0.45, mood: id === "whatT" ? "nervous" : id === "opposite" ? "bliss" : back ? "happy" : id === "ink" ? "suspicious" : "neutral", ...say(c, "dez"), ...(back ? { armR: arm(16, 30, <g transform="scale(.6)"><Taco /></g>) } : {}) }} /></Thin>{back && <g>{[[-46, 36], [52, 30], [-30, 62]].map(([x, y], i) => <Cut key={i} d={oval(AT.d + x * 1.3, 594 + y, 9, 7)} fill={i % 2 ? "#6cc04a" : "#d8402f"} lift={2} />)}</g>}</g>}
    <P s={RASMID} T={T} p={{ x: lerp(-40, AT.r, enter), walk: enter < 1 ? t * 5 : undefined, turn: is(id, "listen") ? 0.15 : 0.45, mood: id === "tacos" ? "happy" : id === "candle" ? "suspicious" : id === "listen" ? "neutral" : id === "pass" ? "happy" : id === "forty" ? "shock" : after ? "shock" : back ? "happy" : "deadpan", ...say(c, "rasmid"), ...(first ? { armR: arm(74, 34, <g transform="scale(.9)"><TacoTray /></g>, 0) } : id === "listen" ? { armR: talk(t) } : id === "ink" ? { armR: arm(84, 10) } : {}) }} /></Barbershop>; };

const label = (c: Ctx) => <g><Sunburst t={c.T} a="#5b3a7a" b="#6d4a90" /><Label /></g>;
const ad = (c: Ctx) => { const { t, T, tall } = c; return <Meadow t={t}><P s={WALTER_ABS} T={T} p={{ x: 0, y: tall ? 480 : 380, scale: tall ? 1.35 : 1.1, walk: t * 1.6, turn: 0.35, mood: "bliss", tilt: Math.sin(t * 2.5) * 6, armL: arm(100 + Math.sin(t * 2.5) * 24, 10), armR: arm(100 - Math.sin(t * 2.5) * 24, 10) }} /><g transform={`translate(${tall ? 0 : -430} ${tall ? -560 : -120}) scale(${pop(t, 0.1, 0.3)})`}><Letters x={0} y={0} size={tall ? 190 : 150} fill="#7a4fa0" lift={7}>RETA</Letters><Letters x={0} y={tall ? 74 : 58} size={tall ? 46 : 38} fill="#fbf6e9" lift={3}>ASK YOUR BARBER</Letters></g></Meadow>; };
const adTaco = ({ t, tall }: Ctx) => <Meadow t={0}><g transform={`translate(0 ${tall ? 150 : 120}) rotate(${Math.sin(t * 3) * 4}) scale(3)`}><Taco face /></g>{t > 1 && <Cut d="M0,-16 Q14,4 0,12 Q-14,4 0,-16z" fill="#6cc4ec" lift={2} transform={`translate(96 ${130 + ((t - 1) % 0.9) * 130}) scale(1.6)`} />}</Meadow>;

const street = (c: Ctx) => { const { b, t, T } = c, id = b.id, blow = id === "blow", gone = is(id, "door", "who"), out = is(id, "hey", "blow", "door", "who");
  const fly = (k: number, dir: 1 | -1, node: React.ReactNode, x: number) => { const p = blow ? Math.max(0, t - 0.2 - k * 0.15) : 0; if (gone || p > 1.95) return null; return <g transform={`translate(${dir * Math.sin(p * 4) * 90 - dir * p * 60} ${-150 * p - 330 * p * p}) rotate(${dir * p * 300} ${x} 700)`}>{node}</g>; };
  const team = (s: Spec, x: number, who: string, o: Partial<Pose>) => <Thin x={x} k={0.6}><P s={s} T={T} p={{ x, y: 956, ...say(c, who), ...o }} /></Thin>, mad = blow ? "shock" as const : "angry" as const;
  return <Exterior t={9} car={false}>
    <P s={GUS} T={T} p={{ x: ST.g, y: 956, turn: id === "broke" ? 0 : 0.3, mood: id === "broke" ? "proud" : out && !is(id, "hey") ? "shock" : "deadpan", ...say(c, "gus") }} />
    {out && <P s={DEZ_FRESH} T={T} p={{ x: ST.d, y: 950, turn: gone ? -0.3 : 0, mood: id === "hey" ? "happy" : "nervous", ...say(c, "dez"), ...(id === "hey" ? { armR: arm(130 + Math.sin(t * 9) * 14, 20) } : id === "door" ? { armL: arm(70, 60), armR: arm(70, 60) } : {}) }} />}
    <P s={RASMID} T={T} p={{ x: ST.r, y: 956, turn: is(id, "teamR") ? 0.45 : id === "teamO" ? -0.45 : 0, mood: id === "who" ? "angry" : blow || id === "door" ? "shock" : "deadpan", look: blow ? [t % 0.6 < 0.3 ? -0.8 : 0.8, -0.8] : undefined, ...say(c, "rasmid"), ...(id === "who" ? { armR: arm(70, 110) } : {}) }} />
    {fly(1, -1, team(DAD_FRESH, ST.v2, "x", { turn: 0.4, mood: mad, ...(blow ? wild(t) : {}) }), ST.v2)}{fly(0, -1, team(VINCE_ABS, ST.v, "vince", { turn: id === "teamO" ? 0.2 : 0.4, mood: mad, ...(blow ? wild(t) : { armR: arm(24, 20), armL: arm(70, 100, <g transform="scale(-1 1)"><TeamSign a="OZEMPIC" fill="#2467c9" /></g>, 0) }) }), ST.v)}
    {fly(1, 1, team(GROOM, ST.w2, "x", { turn: -0.4, mood: mad, ...(blow ? wild(t) : {}) }), ST.w2)}{fly(0, 1, team(WALTER_ABS, ST.w, "walter", { turn: id === "teamR" ? -0.2 : -0.4, mood: id === "teamR" && t > 1.6 ? "sad" : mad, ...(blow ? wild(t) : { armL: arm(24, 20), armR: arm(70, 100, <TeamSign a="RETA" fill="#7a4fa0" />, 0) }) }), ST.w)}
    {blow && t < 1.2 && [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${1260 + (i % 2 ? 1 : -1) * (160 + t * 900)},${560 + i * 60} q${(i % 2 ? 1 : -1) * 90},-24 ${(i % 2 ? 1 : -1) * 190},0`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />)}</Exterior>; };

const trunk = (c: Ctx) => { const { b, t, T } = c, id = b.id; return <Exterior t={9} car={false}><g transform={`translate(${TR.car} 1000) scale(.95)`}><Trunk /></g>
  <P s={CHUY} T={T} p={{ x: TR.c, y: 966, turn: id === "ranch" ? 0.2 : 0.4, mood: id === "ranch" ? (t < 0.6 ? "nervous" : "smug") : id === "whatsIn" ? "nervous" : "happy", ...say(c, "chuy"), ...(id === "primo" ? { armR: arm(84 + Math.sin(t * 5) * 6, 10), armL: arm(60, 100, <Pen fill="#ef6aa5" />) } : id === "ranch" ? { armL: arm(66, 62), armR: arm(66, 62) } : {}) }} />
  <Thin x={TR.w} k={0.75}><P s={WALTER_ABS} T={T} p={{ x: TR.w, y: 966, turn: id === "inject" ? 0 : -0.45, mood: id === "inject" ? "shock" : id === "ranch" ? "shock" : "happy", ...say(c, "walter"), ...(id === "inject" ? wild(t) : { armL: arm(50, 90, <Bag />) }) }} /></Thin>
  <P s={RASMID} T={T} p={{ x: TR.r, y: 966, turn: -0.45, mood: id === "whatsIn" ? "suspicious" : id === "inject" ? "deadpan" : "angry", ...say(c, "rasmid"), ...(id === "whatsIn" ? { ...HIPS } : {}) }} /></Exterior>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-500,-62 H500 L466,0 L500,62 H-500 L-466,0z" : "M-580,-62 H580 L542,0 L580,62 H-580 L-542,0z"} fill="#7a4fa0" lift={14} /><Letters x={0} y={28} size={tall ? 84 : 94} fill="#fbf3de" lift={5}>OZEMPIC VS. RETA</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25), row: Spec[] = [VINCE_ABS, RASMID, DEZ_FRESH, WALTER_ABS];
  return <g><Sunburst t={T} a="#1f7a5c" b="#28916e" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -340} size={tall ? 104 : 130} fill="#fbf3de" lift={9} rot={-2}>ASK A DOCTOR</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -490 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 92 : 100} fill="#ffd84a" lift={8}>NOT YOUR BARBER</Letters></g>}
    {row.map((s, k) => <P key={k} s={s} T={T} p={{ x: tall ? [-260, 260, -260, 260][k] : (k - 1.5) * 380, y: (tall ? (k < 2 ? 240 : 800) : 540) + ((n + k) % 2 ? -22 : 0), mood: "happy", turn: (n + k) % 2 ? 0.35 : -0.35, armL: arm((n + k) % 2 ? 140 : 40, 30), armR: arm((n + k) % 2 ? 40 : 140, 30) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { shop, fight: shop, abs: shop, back: shop, label, ad, adTaco, street, trunk, title, endCard, black: () => null };
