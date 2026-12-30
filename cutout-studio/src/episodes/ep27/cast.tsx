import React from "react";
import { AbsoluteFill } from "remotion";
import { rnd } from "../../engine/motion";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, PaperProvider, rect } from "../../rig/Paper";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../crew";
import { arm, REST } from "../pilot/scenes";

const HAIR = "#2a2022", HEAD = "M-107,-58 Q-108,-140 -70,-158 Q0,-172 70,-158 Q108,-140 107,-58 L113,28 Q110,92 60,120 Q0,140 -60,120 Q-110,92 -113,28z";
const FADE = ["#d3a383", "#b88b70", "#94705c", "#6c5047", "#463536", "#30262a"];
const clump = (n: number, f: (i: number) => string) => [...Array(n)].map((_, i) => f(i)).join(" ");
/** A tall forehead, a mid fade, and what is left on top combed back over it. flags.stripe: the practice cut. */
const hair = (id: string): Spec["hair"] => (p) => { const t = p.turn ?? 0; return <g><clipPath id={`ch-${id}`}><path d={HEAD} /></clipPath>
  <g clipPath={`url(#ch-${id})`}><g transform={`translate(${t * 10} 0)`}>{[-1, 1].map((k) => FADE.map((c, i) => <path key={`${k}${i}`} d={`M${k * 130},${-12 - i * 13} L${k * (101 - i * 3.4)},${-12 - i * 13} L${k * (97 - i * 3.4)},${-26 - i * 13} L${k * 130},${-26 - i * 13}z`} fill={c} />))}</g></g>
  <g clipPath={`url(#ch-${id})`} display={p.flags?.young ? "none" : undefined}><path transform={`translate(${t * 22} 0)`} d="M-170,-14 L-104,-14 Q-101,38 -76,58 Q-56,64 -50,56 L0,60 L50,56 Q56,64 76,58 Q101,38 104,-14 L170,-14 V160 H-170z" fill="#7d5d50" /><path transform={`translate(${t * 22} 0)`} d="M-170,20 L-109,20 Q-104,66 -70,82 L0,96 L70,82 Q104,66 109,20 L170,20 V160 H-170z" fill="#5f463e" /><ellipse cx={t * 6} cy={84} rx={46} ry={24} fill="#e9b48f" /></g>
  {p.flags?.young ? <g transform={`translate(${t * 14} 0)`}><Cut d="M-108,-74 Q-112,-150 -58,-172 Q0,-188 62,-172 Q112,-150 108,-74 L90,-78 Q92,-122 70,-142 Q44,-154 26,-147 Q0,-158 -26,-147 Q-44,-154 -70,-142 Q-92,-122 -90,-78z" fill={HAIR} lift={5} />
    <path d="M-66,-146 Q-62,-160 -46,-169 M-34,-152 Q-30,-166 -16,-176 M2,-156 Q6,-168 14,-178 M34,-152 Q40,-164 42,-173 M66,-146 Q70,-154 64,-164" stroke="#66514f" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-30,-176 q-6,-18 -22,-20 M6,-182 q2,-18 -10,-26 M34,-178 q12,-14 26,-12" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" />
    {p.flags?.stripe && <g><Cut d="M-24,-176 Q0,-181 26,-177 L27,-146 H-25z" fill="#e9b48f" lift={0} /><path d="M-27,-178 l8,9 l-9,9 l7,12 M27,-179 l-8,9 l10,9 l-8,13" stroke={HAIR} strokeWidth={7} fill="none" strokeLinejoin="round" /></g>}</g> : <g transform={`translate(${t * 14} 0)`}><path d="M-6,-160 Q26,-164 50,-152" stroke="#fff" strokeOpacity={0.45} strokeWidth={9} fill="none" strokeLinecap="round" />
    {[-1, 1].map((k) => <Cut key={k} d={`M${k * 109},-74 Q${k * 113},-138 ${k * 74},-162 Q${k * 66},-150 ${k * 72},-138 Q${k * 90},-116 ${k * 90},-78z`} fill={HAIR} lift={4} />)}
    {p.flags?.stripe ? <path d="M10,-168 q4,-22 -10,-34" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" /> : <g><Cut d="M-92,-128 Q-96,-160 -52,-180 Q4,-198 62,-180 Q100,-160 92,-128 Q84,-142 66,-146 Q46,-134 30,-145 Q8,-134 -10,-146 Q-30,-135 -46,-147 Q-76,-146 -92,-128z" fill={HAIR} lift={5} /><path d="M-72,-150 Q-64,-168 -44,-178 M-40,-154 Q-34,-172 -14,-184 M-8,-154 Q0,-174 18,-185 M26,-154 Q34,-170 48,-179 M58,-152 Q68,-162 68,-172" stroke="#66514f" strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M-20,-186 q-4,-14 -18,-18 M18,-188 q8,-14 24,-12" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" /></g>}</g>}</g>; };
/** Short full beard, joined to the mustache, darker round the mouth. */
const beard = () => <g>
  <path fillRule="evenodd" d="M0,53 Q-26,42 -50,56 Q-62,74 -58,100 Q-44,132 0,135 Q44,132 58,100 Q62,74 50,56 Q26,42 0,53z M-40,78 Q-42,97 -22,101 Q0,98 22,101 Q42,97 40,78 Q34,68 0,68 Q-34,68 -40,78z" fill="#33272a" />
  <path d={clump(46, (i) => { const k = i % 2 ? 1 : -1, a = rnd(i + 5), x = k * (104 - a * 44), y = 44 + a * 62 + rnd(i + 60) * 16; return `M${x.toFixed(0)},${y.toFixed(0)} l${-k * 3},8`; })} stroke="#3d2d2b" strokeOpacity={0.6} strokeWidth={2.6} strokeLinecap="round" /><path d="M-34,112 l3,9 M-14,117 l2,10 M8,117 l-1,10 M30,112 l-4,9 M-46,62 l-6,9 M46,62 l6,9 M-20,55 l-5,8 M20,55 l5,8" stroke="#66514f" strokeWidth={2.8} strokeLinecap="round" /></g>;
/** Drawn from the real one: olive henley. */
const OLIVE = "#3f3d2b";
const henley = () => <g><Cut d="M-36,-244 Q0,-226 36,-244 L30,-222 Q0,-208 -30,-222z" fill="#55523a" lift={3} /><path d="M0,-214 V-70" stroke="#2b2a1d" strokeWidth={4} />{[-194, -166, -138].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#8a8668" />)}<Cut d="M36,-190 H78 V-152 Q57,-138 36,-152z" fill="#4a4833" lift={2} /><path d="M36,-180 H78" stroke="#2b2a1d" strokeWidth={3} /></g>;
export const base: Omit<Spec, "id" | "hair"> = { seed: 611, skin: "#e9b48f", lid: "#cb936f", ear: "#dda27e", head: HEAD, brow: { fill: "#2f2426", w: 68, h: 18 }, iris: "#4a2c1a", eyeGap: 43, eye: [33, 31], eyeY: -4, mouthY: 82, mouthScale: 0.82,
  nose: { d: "M-27,46 Q-33,28 -15,18 Q-11,0 0,-2 Q11,0 15,18 Q33,28 27,46 Q0,58 -27,46z", fill: "#d58f70" }, body: "M-84,-226 Q0,-250 84,-226 Q112,-140 106,-60 Q0,-46 -106,-60 Q-112,-140 -84,-226z", bodyFill: OLIVE, shoulder: [88, -198], sleeve: OLIVE, cuff: "#55523a", pants: "#3a4a68", shoes: "#8a5a34", face: beard, costume: henley };
export const GERARDO: Spec = { ...base, id: "gerardo", hair: hair("a") };
/** What Bcuz sees: the same head from behind. */
export const GerardoBack: React.FC = () => <g><Cut d="M-84,150 Q0,120 84,150 L112,330 H-112z" fill={OLIVE} lift={6} /><path d="M-70,168 Q0,144 70,168" stroke="#2b2a1d" strokeWidth={4} fill="none" /><Cut d="M-46,100 H46 V152 Q0,170 -46,152z" fill="#dda27e" lift={3} />{[-1, 1].map((k) => <Cut key={k} d={oval(k * 114, 10, 20, 27)} fill="#dda27e" lift={3} />)}<Cut d={HEAD} fill="#e9b48f" lift={6} /><clipPath id="ch-back"><path d={HEAD} /></clipPath><g clipPath="url(#ch-back)">{FADE.map((c, i) => <path key={i} d={rect(-130, 62 - i * 15, 260, 16)} fill={c} />)}<path d={rect(-130, -200, 260, 188)} fill={HAIR} /><path d="M-44,-86 Q-46,-122 0,-126 Q46,-122 44,-86 Q40,-54 0,-52 Q-40,-54 -44,-86z" fill="#e0a883" stroke={HAIR} strokeWidth={5} strokeDasharray="4 7" /><path d="M-20,-108 Q0,-116 20,-108" stroke="#fff" strokeOpacity={0.55} strokeWidth={10} fill="none" strokeLinecap="round" /><path d={clump(7, (i) => `M${-36 + i * 12},-132 q${5 + i % 3 * 3},16 ${-2 + i % 2 * 6},${26 + (i * 5) % 12}`)} stroke={HAIR} strokeWidth={3.4} fill="none" strokeLinecap="round" /><path d={clump(30, (i) => `M${-100 + (i * 37) % 200},${-30 + (i * 17) % 34} l${i % 2 ? 4 : -4},14`)} stroke="#66514f" strokeWidth={3} /></g></g>;

const tux = (fill: string, tie: string) => () => <g><Cut d="M-40,-242 Q0,-250 40,-242 L0,-110z" fill="#fbf6e9" lift={0} /><Cut d="M0,-212 l-32,-16 v32z M0,-212 l32,-16 v32z" fill={tie} lift={3} />{[-1, 1].map((k) => <Cut key={k} d={`M${k * 38},-244 L${k * 64},-234 L${k * 48},-170 L0,-104z`} fill={fill} lift={4} />)}</g>;
/** Dressed for whatever the free cut is for. */
export const GERARDO_GROOM: Spec = { ...base, id: "gerardo-g", hair: hair("g"), bodyFill: "#25222b", sleeve: "#25222b", cuff: "#fbf6e9", costume: tux("#3a3642", "#17111a") };
export const GERARDO_SPLIT: Spec = { ...base, id: "gerardo-s", hair: hair("s"), bodyFill: "#d9d2c0", sleeve: "#d9d2c0", cuff: undefined, costume: () => <g><path d="M-36,-236 Q0,-204 36,-236" stroke="#b3aa94" strokeWidth={6} fill="none" /><Letters x={0} y={-140} size={38} fill="#b8352b" lift={0}>SHE GOT</Letters><Letters x={0} y={-98} size={38} fill="#b8352b" lift={0}>THE HOUSE</Letters></g> };
export const GERARDO_AGAIN: Spec = { ...base, id: "gerardo-n", hair: hair("n"), bodyFill: "#7fc4e0", sleeve: "#7fc4e0", cuff: "#fbf6e9", costume: tux("#5aa8c8", "#ef6aa5") };
/** Funeral clothes. Same tux as Monday. */
const mourn = (s: Spec, id: string): Spec => ({ ...s, id, bodyFill: "#25222b", sleeve: "#25222b", shortSleeve: undefined, cuff: "#fbf6e9", costume: tux("#3a3642", "#17111a") });
export const DEZ_BLACK = mourn(DEZ_FRESH, "dez-b"), VINCE_BLACK = mourn(VINCE_FRESH, "vince-b");
/** After the shoes go. */
export const RAS_SOCKS: Spec = { ...RASMID, id: "ras-socks", shoes: "#d9d2e6" };
export const GerardoSheet: React.FC = () => { const P = (s: Spec, x: number, p: Partial<Pose>) => <Character s={s} time={0} p={{ x, y: 330, scale: 1.25, turn: 0, mood: "neutral", ...REST, ...p }} />; return <AbsoluteFill><PaperProvider><svg width={1920} height={1080} viewBox="-960 -540 1920 1080"><Sunburst t={0} a="#2b57a0" b="#3464b4" /><Letters x={0} y={-400} size={110} fill="#ffd84a" lift={8}>GERARDO</Letters>
  {P(GERARDO, -690, { mood: "happy" })}{P(GERARDO, -230, { mood: "smug", turn: 0.4, armL: arm(110, 40) })}<g transform="translate(230 -40) scale(1.35)"><GerardoBack /></g>{P(GERARDO, 690, { mood: "shock", flags: { stripe: 1 } })}
  {["THE USUAL, FOO", "I'M LEGACY", "FROM THE BACK", "AFTER"].map((w, i) => <Letters key={w} x={-690 + i * 460} y={450} size={46} fill="#fff" lift={4}>{w}</Letters>)}</svg></PaperProvider></AbsoluteFill>; };
