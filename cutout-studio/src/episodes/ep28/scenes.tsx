import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Letters } from "../../rig/Paper";
import { BarberChair, Barbershop } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../crew";
import { Cage } from "../ep23/art";
import { Clip } from "../ep26/art";
import { arm, Ctx, REST } from "../pilot/scenes";
import { AT, len, voices } from "./beats";
import { MANNY, MANNY_CAPE } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
const HA = (T: number, i: number): Partial<Pose> => ({ mood: "bliss", mouth: Math.floor(T * 7 + i) % 2 ? "A" : "E", lean: Math.sin(T * 9 + i) * 5, headY: Math.abs(Math.sin(T * 10 + i)) * -9 });
const over = ({ b, t }: Ctx) => !!b.line && t > b.lead + len(b.line);
const tk = (c: Ctx, who: string): Partial<Pose> => ({ ...say(c, who), ...(c.b.speaker === who ? { armL: talk(c.t) } : {}) });
const cage = (c: Ctx, x = AT.b) => <g transform={`translate(${x} 940)`}><Cage t={c.T} talk={"AOEF".includes(mouthAt(c.b, "bird", c.t, voices))} hop={c.b.speaker === "bird" ? Math.abs(Math.sin(c.t * 9)) * 12 : 0} /></g>;
const flick = (T: number) => Math.floor(T * 12) % 2 ? 1 : -1;
const card = ({ t, T, tall }: Ctx) => <g><Sunburst t={T} a="#2b57a0" b="#3464b4" /><P s={MANNY} T={T} p={{ x: 0, y: (tall ? 800 : 500) + (1 - ramp(t, 0.1, 0.5)) * 900, scale: tall ? 1.75 : 1.2, turn: t < 1.4 ? 0 : Math.sin((t - 1.4) * 3) * 0.35, mood: t > 1.4 ? "smug" : "neutral", armL: t > 1.4 ? arm(126 + Math.sin(t * 9) * 12, 34) : arm(20, 10) }} /><g transform={`translate(0 ${tall ? -560 : -235}) rotate(-3) scale(${pop(t, 0.7, 0.25)})`}><Letters x={0} y={0} size={tall ? 260 : 190} fill="#ffd84a" lift={10}>MANNY</Letters></g></g>;
/** Bcuz only wants to see the side. The head follows him. */
const chair = (c: Ctx) => { const { b, t, T } = c, id = b.id, d = id === "duck", hop = (a: number) => ramp(t, a, a + 0.3);
  const rx = d ? lerp(lerp(lerp(1080, 470, hop(0.2)), 1080, hop(1.5)), 470, hop(2.7)) : id === "r01" || id === "look1" ? 1080 : 1080, back = d && t > 4.1 ? lerp(470, 1080, ramp(t, 4.1, 4.5)) : rx, side = back < 760 ? -1 : 1;
  const turn = id === "r01" ? 0 : id === "look1" ? lerp(0, 0.95, ramp(t, 0.3, 0.45)) : d ? lerp(lerp(lerp(lerp(0.95, -0.95, ramp(t, 0.8, 0.92)), 0.95, ramp(t, 2.0, 2.12)), -0.95, ramp(t, 3.1, 3.22)), 0.95, ramp(t, 4.45, 4.55)) : 0.95, ha = id === "b01" || id === "end", mv = Math.abs(back - rx) > 0 || (d && [0.2, 1.5, 2.7].some((a) => t > a && t < a + 0.3));
  return <Barbershop t={T} bird="none">{cage(c)}<BarberChair x={AT.c} />{!d && <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: -0.35, mood: "happy", ...(ha ? HA(T, 1) : {}) }} />}<P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.35, mood: id === "m02" ? "shock" : "happy", ...(ha ? HA(T, 2) : {}) }} />
    <P s={RASMID} T={T} p={{ x: back, turn: -0.4 * side, walk: mv ? t * 6 : undefined, lean: d && !mv ? -8 * side : 0, mood: id === "r03" ? "angry" : id === "m02" ? "shock" : id === "r04" ? (t < 0.5 ? "deadpan" : "smug") : ha ? "nervous" : d || id === "r02" ? "suspicious" : "neutral", look: id === "end" && t > 0.7 ? [-0.5, -1] : undefined, ...say(c, "rasmid"), ...(id === "r03" ? wild(t) : { armR: arm(26, 70, <Clip />), armL: b.speaker === "rasmid" ? talk(t) : arm(20, 10) }) }} />
    <P s={MANNY_CAPE} T={T} p={{ x: AT.c, y: id === "end" && t >= 0.4 ? lerp(1010, 936, ramp(t, 0.4, 0.62)) : 892, seated: id !== "end" || t < 0.4, turn, mood: id === "m02" && over(c) ? "smug" : ha || id === "r04" ? "smug" : "deadpan", look: [turn, 0], ...say(c, "manny"), flags: { bare: 1 } }} /></Barbershop>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { card, chair, black: () => null };
