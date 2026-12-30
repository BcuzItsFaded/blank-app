import React from "react";
import { AbsoluteFill } from "remotion";
import { rnd } from "../../engine/motion";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, PaperProvider } from "../../rig/Paper";
import { Sunburst } from "../../sets/Places";
import { arm, REST } from "../pilot/scenes";

const HAIR = "#2a2022", HEAD = "M-107,-58 Q-108,-140 -70,-158 Q0,-172 70,-158 Q108,-140 107,-58 L113,28 Q110,92 60,120 Q0,140 -60,120 Q-110,92 -113,28z";
const FADE = ["#d3a383", "#b88b70", "#94705c", "#6c5047", "#463536", "#30262a"];
const clump = (n: number, f: (i: number) => string) => [...Array(n)].map((_, i) => f(i)).join(" ");
/** A tall forehead, a mid fade, and what is left on top combed back over it. flags.stripe: the practice cut. */
const hair = (id: string): Spec["hair"] => (p) => { const t = p.turn ?? 0; return <g><clipPath id={`ch-${id}`}><path d={HEAD} /></clipPath>
  <g clipPath={`url(#ch-${id})`}><g transform={`translate(${t * 10} 0)`}>{[-1, 1].map((k) => FADE.map((c, i) => <path key={`${k}${i}`} d={`M${k * 130},${-12 - i * 13} L${k * (101 - i * 3.4)},${-12 - i * 13} L${k * (97 - i * 3.4)},${-26 - i * 13} L${k * 130},${-26 - i * 13}z`} fill={c} />))}</g></g>
  <g clipPath={`url(#ch-${id})`}><path transform={`translate(${t * 22} 0)`} d="M-170,-14 L-104,-14 Q-101,38 -76,58 Q-56,64 -50,56 L0,60 L50,56 Q56,64 76,58 Q101,38 104,-14 L170,-14 V160 H-170z" fill="#7d5d50" /><path transform={`translate(${t * 22} 0)`} d="M-170,20 L-109,20 Q-104,66 -70,82 L0,96 L70,82 Q104,66 109,20 L170,20 V160 H-170z" fill="#5f463e" /><ellipse cx={t * 6} cy={84} rx={46} ry={24} fill="#e9b48f" /></g>
  <g transform={`translate(${t * 14} 0)`}><Cut d="M-108,-74 Q-112,-150 -58,-172 Q0,-188 62,-172 Q112,-150 108,-74 L90,-78 Q92,-122 70,-142 Q44,-154 26,-147 Q0,-158 -26,-147 Q-44,-154 -70,-142 Q-92,-122 -90,-78z" fill={HAIR} lift={5} />
    <path d="M-66,-146 Q-62,-160 -46,-169 M-34,-152 Q-30,-166 -16,-176 M2,-156 Q6,-168 14,-178 M34,-152 Q40,-164 42,-173 M66,-146 Q70,-154 64,-164" stroke="#66514f" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-30,-176 q-6,-18 -22,-20 M6,-182 q2,-18 -10,-26 M34,-178 q12,-14 26,-12" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" />
    {p.flags?.stripe && <g><Cut d="M-24,-176 Q0,-181 26,-177 L27,-146 H-25z" fill="#e9b48f" lift={0} /><path d="M-27,-178 l8,9 l-9,9 l7,12 M27,-179 l-8,9 l10,9 l-8,13" stroke={HAIR} strokeWidth={7} fill="none" strokeLinejoin="round" /></g>}</g></g>; };
/** Short full beard, joined to the mustache, darker round the mouth. */
const beard = () => <g>
  <path fillRule="evenodd" d="M0,53 Q-26,42 -50,56 Q-62,74 -58,100 Q-44,132 0,135 Q44,132 58,100 Q62,74 50,56 Q26,42 0,53z M-40,78 Q-42,97 -22,101 Q0,98 22,101 Q42,97 40,78 Q34,68 0,68 Q-34,68 -40,78z" fill="#33272a" />
  <path d={clump(46, (i) => { const k = i % 2 ? 1 : -1, a = rnd(i + 5), x = k * (104 - a * 44), y = 44 + a * 62 + rnd(i + 60) * 16; return `M${x.toFixed(0)},${y.toFixed(0)} l${-k * 3},8`; })} stroke="#3d2d2b" strokeOpacity={0.6} strokeWidth={2.6} strokeLinecap="round" /><path d="M-34,112 l3,9 M-14,117 l2,10 M8,117 l-1,10 M30,112 l-4,9 M-46,62 l-6,9 M46,62 l6,9 M-20,55 l-5,8 M20,55 l5,8" stroke="#66514f" strokeWidth={2.8} strokeLinecap="round" /></g>;
/** Drawn from the real one: work vest, olive henley. */
const VEST = "#2b57b0", NEON = "#dfe84a", OLIVE = "#3f3d2b";
const vest = () => <g><Cut d="M-36,-244 Q0,-226 36,-244 L30,-222 Q0,-208 -30,-222z" fill="#55523a" lift={3} /><path d="M0,-214 V-70" stroke="#2b2a1d" strokeWidth={4} />{[-194, -166].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#8a8668" />)}
  {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><Cut d="M38,-243 Q64,-238 88,-226 Q104,-140 106,-60 Q70,-52 34,-52 L30,-150z" fill={VEST} lift={6} />
    <path d={clump(20, (i) => `M${48 + (i % 4) * 14 + (i > 9 ? 6 : 0)},${-214 + Math.floor(i / 4) * 32} h5`)} stroke="#1c3c80" strokeWidth={4} />
    <path d="M62,-238 L70,-54" stroke={NEON} strokeWidth={30} /><path d="M62,-238 L70,-54" stroke="#c9ccd0" strokeWidth={17} /><path d="M32,-112 L104,-108" stroke={NEON} strokeWidth={28} /><path d="M32,-112 L104,-108" stroke="#c9ccd0" strokeWidth={15} /></g>)}</g>;
const base: Omit<Spec, "id" | "hair"> = { seed: 611, skin: "#e9b48f", lid: "#cb936f", ear: "#dda27e", head: HEAD, brow: { fill: "#2f2426", w: 68, h: 18 }, iris: "#4a2c1a", eyeGap: 43, eye: [33, 31], eyeY: -4, mouthY: 82, mouthScale: 0.82,
  nose: { d: "M-27,46 Q-33,28 -15,18 Q-11,0 0,-2 Q11,0 15,18 Q33,28 27,46 Q0,58 -27,46z", fill: "#d58f70" }, body: "M-84,-226 Q0,-250 84,-226 Q112,-140 106,-60 Q0,-46 -106,-60 Q-112,-140 -84,-226z", bodyFill: OLIVE, shoulder: [88, -198], sleeve: OLIVE, cuff: "#55523a", pants: "#3a4a68", shoes: "#8a5a34", face: beard, costume: vest };
export const CHRIS: Spec = { ...base, id: "chris", hair: hair("a") };
/** In the chair: a loud yellow cape. */
export const CHRIS_CAPE: Spec = { ...base, id: "chris-cape", hair: hair("b"), bodyFill: "#f0bf32", sleeve: "#f0bf32", cuff: "#2c2833", costume: () => <g><Cut d="M-50,-242 Q0,-222 50,-242 L46,-222 Q0,-204 -46,-222z" fill="#2c2833" lift={4} />{[...Array(15)].map((_, i) => <g key={i} transform={`translate(${-74 + (i % 5) * 37 + (Math.floor(i / 5) % 2 ? 10 : -6)} ${-182 + Math.floor(i / 5) * 46}) rotate(${i * 25})`}>{i % 2 ? <path d="M2,-13 L-9,3 H0 L-3,13 L9,-3 H0z" fill="#2c2833" /> : <g stroke="#2c2833" strokeWidth={4}><circle cx={-6} cy={7} r={5} fill="none" /><circle cx={6} cy={7} r={5} fill="none" /><path d="M-3,3 L7,-13 M3,3 L-7,-13" /></g>}</g>)}</g> };

export const ChrisSheet: React.FC = () => { const P = (s: Spec, x: number, p: Partial<Pose>) => <Character s={s} time={0} p={{ x, y: 330, scale: 1.25, turn: 0, mood: "neutral", ...REST, ...p }} />; return <AbsoluteFill><PaperProvider><svg width={1920} height={1080} viewBox="-960 -540 1920 1080"><Sunburst t={0} a="#2b57a0" b="#3464b4" /><Letters x={0} y={-400} size={110} fill="#ffd84a" lift={8}>CHRIS</Letters>
  {P(CHRIS, -690, { mood: "happy" })}{P(CHRIS, -230, { mood: "smug", turn: 0.4, armL: arm(110, 40) })}{P(CHRIS_CAPE, 230, { mood: "suspicious", turn: -0.25 })}{P(CHRIS_CAPE, 690, { mood: "shock", flags: { stripe: 1 } })}
  {["THE USUAL, FOO", "I'M LEGACY", "PRACTICE ON ME", "AFTER"].map((w, i) => <Letters key={w} x={-690 + i * 460} y={450} size={46} fill="#fff" lift={4}>{w}</Letters>)}</svg></PaperProvider></AbsoluteFill>; };
