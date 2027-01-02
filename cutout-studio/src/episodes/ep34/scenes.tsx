import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { BarberChair, Barbershop, Exterior } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { Cage } from "../ep23/art";
import { Clip } from "../ep26/art";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { Broccoli, Counter, DAD, DEZ, LANDLORD, MAN, Mobile, MOM, Money, OFFICER, OLD, RAS, RingLight, Spoon, TYLER, VINCE } from "./art";
import { AT, FAM, placed, voices, len } from "./beats";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
/** Hits a pose, holds it, snaps to the next. */
const POSES = [[60, 52], [104, 26], [38, 118], [82, 14], [52, 88], [118, 44]], talk = (t: number, k = 0) => { const n = Math.floor(t / 0.5), u = ramp(t - n * 0.5, 0, 0.17), a = POSES[(n + k + 5) % 6], b = POSES[(n + k) % 6], o = u > 0 && u < 1 ? 1.12 : 1; return arm(lerp(a[0], b[0], u * o), lerp(a[1], b[1], u * o)); }, wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
const over = ({ b, t }: Ctx) => !!b.line && t > b.lead! + len(b.line);
const tk = (c: Ctx, who: string): Partial<Pose> => { const { b, t } = c, on = b.speaker === who, l = b.lead ?? 0, n = Math.floor(t / 0.5); return { ...say(c, who), ...(on ? { armL: talk(t, who.length), lean: over(c) ? 0 : (n % 2 ? 3.5 : -3), squash: t < l - 0.09 ? 0.95 : t < l + 0.09 ? 1.06 : 1 } : { headY: Math.abs(Math.sin(t * 2.4 + who.length)) * -4 }) }; };
const cage = (c: Ctx, x = AT.b) => <g transform={`translate(${x} 940)`}><Cage t={c.T} talk={"AOEF".includes(mouthAt(c.b, "bird", c.t, voices))} hop={c.b.speaker === "bird" ? Math.abs(Math.sin(c.t * 9)) * 12 : 0} /></g>;
const birdAt = (c: Ctx) => cage(c, 210);
const who = (c: Ctx, s: Spec, x: number, name: string, o: Partial<Pose> = {}) => <P s={s} T={c.T} p={{ x, turn: -0.35, mood: "neutral", ...tk(c, name), ...o }} />;
const KID = 0.9;
const boy = (c: Ctx, x: number, o: Partial<Pose> = {}) => who(c, TYLER, x, "tyler", { scale: KID, turn: 0.2, ...o });
/** Tyler in the chair. */
const sat = (c: Ctx, o: Partial<Pose> = {}) => <P s={TYLER} T={c.T} p={{ x: AT.c, y: 880, scale: KID, seated: true, turn: 0.15, mood: "neutral", ...say(c, "tyler"), ...(c.b.speaker === "tyler" ? { armL: talk(c.t, 3) } : {}), ...o }} />;
const clip = arm(26, 70, <Clip />), HIPS = { armL: arm(46, -92), armR: arm(46, -92) };
const order = (id: string) => placed.findIndex((b) => b.id === id);
const opening = (c: Ctx) => { const { b, t, T } = c, id = b.id, walk = id === "enter" && t < 1.4, x = walk ? lerp(80, AT.t, ramp(t, 0.1, 1.4)) : AT.t, quiet = is(id, "silence", "k2");
  return <Barbershop t={T} bird="none" clock={15} doorOpen={id === "enter" && t < 1 ? 1 : 0}>{birdAt(c)}<BarberChair x={AT.c} />
    {who(c, RAS, AT.r, "rasmid", { mood: id === "t3" ? "sad" : id === "silence" ? "sad" : id === "k2" ? "smug" : "suspicious", armR: clip })}{who(c, DEZ, AT.d, "dez", { mood: quiet ? "sad" : "neutral" })}{who(c, VINCE, AT.v, "vince", { mood: quiet ? "sad" : "smug" })}
    <Counter x={850} cash={id !== "enter" || t > 1.45} />
    {boy(c, x, { turn: 0.35, walk: walk ? t * 5 : undefined, mood: id === "silence" ? "deadpan" : is(id, "t2", "t3") ? "sad" : "proud", armR: id === "enter" && t > 1.15 ? arm(t < 1.5 ? 120 : 70, 20) : arm(12, 8) })}</Barbershop>; };
const Qr = <g transform="translate(16 -82)"><Cut d={rect(-30, -30, 60, 60, 4)} fill="#fbf6e9" lift={2} />{[...Array(25)].map((_, i) => (rnd(i * 7) > 0.45 || is(String(i), "0", "4", "20")) && <path key={i} d={rect(-25 + (i % 5) * 10, -25 + Math.floor(i / 5) * 10, 10, 10)} fill="#17111a" />)}{[[-26, -26], [8, -26], [-26, 8]].map(([x, y]) => <g key={`${x}${y}`}><path d={rect(x, y, 18, 18)} fill="#17111a" /><path d={rect(x + 4, y + 4, 10, 10)} fill="#fbf6e9" /><path d={rect(x + 7, y + 7, 4, 4)} fill="#17111a" /></g>)}</g>;
const barbers = (c: Ctx, mood: Pose["mood"], o: Partial<Record<"r" | "d" | "v" | "g", Partial<Pose>>> = {}) => <g>{who(c, RAS, AT.r, "rasmid", { mood, armR: clip, ...o.r })}{who(c, DEZ, AT.d, "dez", { mood, ...o.d })}{who(c, VINCE, AT.v, "vince", { mood, ...o.v })}</g>;
const cut = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  return <Barbershop t={T} bird="none" clock={15.1}>{birdAt(c)}<BarberChair x={AT.c} />
    {who(c, OLD, AT.g - 40, "gus", { turn: 0.4, mood: id === "g2" ? "bliss" : is(id, "g1") ? "proud" : "neutral", armR: arm(70, 40, <Clip />) })}
    {barbers(c, "neutral", { v: { mood: "smug", armR: clip }, d: { mood: "happy" }, r: { mood: id === "k3" ? "deadpan" : id === "k4" ? "suspicious" : "neutral", ...(id === "k3" ? { armL: arm(70, 70, <Mobile />) } : {}) } })}
    {sat(c, { flags: { bad: true }, mood: id === "t4" ? "deadpan" : "nervous" })}{id === "d1" && <g transform={`translate(${AT.d - 150} 520) scale(${pop(t, 0.5, 0.25) * 1.5})`}><g transform="translate(-16 82)">{Qr}</g></g>}{id === "k3" && <g transform={`translate(${AT.r} 410) rotate(-3) scale(${pop(t, 0.7, 0.25)})`}><Cut d={rect(-170, -52, 340, 104, 10)} fill="#fbf6e9" lift={8} /><Letters x={0} y={-8} size={34} fill="#b8352b" lift={0}>DEZ OWES $340</Letters><Letters x={0} y={34} size={30} fill="#17111a" lift={0}>PARKING TICKETS</Letters></g>}</Barbershop>; };
const allcut = (c: Ctx) => { const { t, T } = c, j = (i: number) => ({ armL: arm(70 + Math.sin(t * 24 + i) * 30, 30), armR: arm(70 - Math.sin(t * 21 + i) * 30, 30, <Clip />) });
  return <Barbershop t={T} bird="none" clock={15.2}>{birdAt(c)}<BarberChair x={AT.c} />
    {who(c, OLD, lerp(AT.g, 560, 0.6), "gus", { turn: 0.4, mood: "bliss", ...j(1) })}{who(c, RAS, 1050, "rasmid", { mood: "angry", ...j(2) })}{who(c, DEZ, 1260, "dez", { mood: "happy", ...j(3) })}{who(c, VINCE, 1480, "vince", { mood: "smug", ...j(4) })}
    {sat(c, { flags: { bad: t > 1.9 }, mood: "shock" })}
    {[...Array(34)].map((_, i) => { const p = (t * 1.4 + rnd(i)) % 1, a = rnd(i + 9) * 6.28; return <path key={i} d="M-16,0 q8,-12 16,0 t16,0" stroke="#4a2c18" strokeWidth={9} fill="none" strokeLinecap="round" transform={`translate(${AT.c + Math.cos(a) * (150 + p * 320)} ${620 + Math.sin(a) * (150 + p * 160) + p * p * 220}) rotate(${p * 500 + i * 40})`} />; })}</Barbershop>; };
const spoon = (c: Ctx) => { const { b, t, T } = c, id = b.id, cry = id === "t5";
  return <Barbershop t={T} bird="none" clock={15.3}>{birdAt(c)}<BarberChair x={AT.c} />{barbers(c, "neutral", { v: { mood: "proud" }, d: { mood: "nervous" } })}{who(c, OLD, AT.g - 40, "gus", { turn: 0.4, mood: "proud" })}
    {sat(c, { flags: { bad: true }, mood: cry ? "bliss" : t < 1.2 ? "shock" : "sad", look: cry ? undefined : [-0.4, 0.2], armR: arm(68, 96, <Spoon />) })}
    {cry && [-1, 1].map((k) => { const p = (T * 1.3 + k * 0.3) % 1; return <Cut key={k} d="M0,-13 Q11,4 0,11 Q-11,4 0,-13z" fill="#8fd4f0" lift={2} transform={`translate(${AT.c + k * 46} ${640 + p * 80})`} />; })}</Barbershop>; };
const phone = () => arm(60, 100, <Mobile />);
const parents = (c: Ctx) => { const { b, t, T } = c, id = b.id, ent = id === "burst", seen = order(id) >= order("see"), yell = !seen && !ent, sue = is(id, "p2", "m3");
  return <Barbershop t={T} bird="none" clock={16.08} doorOpen={ent ? 1 : 0}>{birdAt(c)}<BarberChair x={AT.c} />{barbers(c, sue ? "shock" : "nervous", { r: { armR: arm(12, 8) } })}
    {sat(c, { flags: { bad: true }, mood: id === "t6" ? "bliss" : seen ? "happy" : "neutral", look: id === "t6" ? undefined : [id === "p1" || id === "p2" ? 0.9 : -0.9, -0.2], ...(id === "t6" ? { armR: arm(40, 120) } : {}) })}
    {who(c, MOM, ent ? lerp(60, FAM.m, ramp(t, 0.05, 1.2)) : FAM.m, "mom", { turn: 0.4, walk: ent && t < 1.2 ? t * 5 : undefined, mood: yell ? "angry" : id === "see" ? "shock" : id === "m3" ? "sad" : "suspicious", armR: id === "m3" || id === "p2" ? arm(12, 8) : phone(), look: id === "see" ? [t < 1.1 ? 0.9 : 0.9, t < 1.1 ? 0.3 : 0] : undefined })}
    {who(c, DAD, ent ? lerp(-160, FAM.d, ramp(t, 0.3, 1.7)) : FAM.d, "dad", { turn: -0.4, walk: ent && t > 0.3 && t < 1.7 ? t * 5 : undefined, mood: yell ? "angry" : id === "see" ? "shock" : "suspicious", armR: id === "p2" ? arm(94, 8) : arm(60, 100, <Mobile />), look: id === "see" && t > 1.1 ? [0.9, 0] : undefined })}</Barbershop>; };
const line = (c: Ctx) => { const { t, T, tall } = c, z = tall ? 1.05 : 1, k = tall ? 0.52 : 1; return <g transform={`scale(${z}) translate(-960 -600)`}><Exterior t={T} car={false} />
  {[VINCE, MAN, LANDLORD, OFFICER, MOM, DAD].map((s, i) => { const x = 960 + (-700 + i * 280) * k; return <g key={i}><P s={s} T={T} p={{ x, y: 980 + (i % 2) * 26 + Math.abs(Math.sin(t * 3 + i)) * -8, scale: 0.72, turn: -0.4, mood: i % 2 ? "happy" : "neutral", flags: { broc: true } }} />{!s.id.endsWith("-br") && <g transform={`translate(${x} ${980 + (i % 2) * 26 - 300 * 0.72 - 118}) scale(.72)`}><Broccoli /></g>}</g>; })}
  <g transform={`translate(960 ${tall ? 150 : 180}) rotate(-2) scale(${pop(t, 0.3, 0.25)})`}><Cut d="M-330,-56 H330 L300,0 L330,56 H-330 L-300,0z" fill="#b8352b" lift={10} /><Letters x={0} y={22} size={62} fill="#ffd84a" lift={4}>THE NEXT DAY</Letters></g></g>; };
const viral = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  return <Barbershop t={T} bird="none" clock={10} sign="OPEN">{birdAt(c)}<BarberChair x={AT.c} />
    {who(c, LANDLORD, 460, "grimes", { turn: 0.4, mood: id === "r1" ? "sad" : "neutral", flags: { broc: false }, ...(id === "r1" ? { armR: arm(50, 60, <Money />) } : {}) })}
    {barbers(c, "happy", { r: { mood: is(id, "k5", "k6") ? "bliss" : "smug", armR: arm(60, 60, <Money />) }, v: { mood: "suspicious" } })}
    {sat(c, { flags: { bad: true }, mood: id === "t7" ? "angry" : "sad", ...(id === "t7" ? wild(t) : {}) })}
    {id === "k6" && <g transform={`translate(${AT.r} 405) rotate(-3) scale(${pop(t, 0.5, 0.25)})`}><Cut d={rect(-215, -52, 430, 104, 8)} fill="#fbf6e9" lift={8} /><Letters x={0} y={22} size={48} fill="#b8352b" lift={0}>THE TRAGEDY $200</Letters></g>}</Barbershop>; };
const family = (c: Ctx) => { const { b, t, T } = c, id = b.id, on = is(id, "ring", "x1", "x2", "t8") ? id !== "ring" || t > 0.9 : id === "x3", off = !on && id !== "ring";
  const pose = (side: 1 | -1, s: Spec, x: number, name: string) => who(c, s, x, name, { flags: { broc: true }, turn: on ? 0.1 * side : off ? -0.35 * side : 0.35 * side, mood: on ? "happy" : off ? "angry" : "neutral", ...(on ? { armL: arm(120 + Math.sin(T * 9) * 16, 40), armR: arm(30, 50) } : off ? { armL: arm(24, -100), armR: arm(24, -100) } : {}) });
  return <Barbershop t={T} bird="none" clock={11} doorOpen={id === "ring" && t < 0.8 ? 1 : 0}>{birdAt(c)}<BarberChair x={AT.c} />{barbers(c, "shock", { r: { armR: arm(12, 8) } })}
    {pose(1, MOM, FAM.m, "mom")}{pose(-1, DAD, FAM.d, "dad")}{sat(c, { flags: { bad: true }, mood: id === "t8" ? "shock" : is(id, "x3", "m4", "p3") ? "sad" : "nervous", look: id === "t8" ? undefined : [0, 0.4] })}
    <RingLight x={1360} on={on} /></Barbershop>; };
const alone = (c: Ctx) => { const { b, t, T } = c, id = b.id, k = id === "look", money = k ? (t < 0.8 || (t > 1.6 ? true : false)) : false, glance: [number, number] = k ? (t < 0.8 ? [-0.9, -0.1] : t < 1.6 ? [-0.9, 0.7] : [-1, -0.2]) : [-0.9, 0.2];
  return <Barbershop t={T} bird="none" clock={11.3}>{birdAt(c)}<BarberChair x={AT.c} />
    {is(id, "n1", "look") && who(c, MAN, 470, "man", { turn: 0.4, mood: "happy", armR: arm(90, 20, <Money />) })}
    {who(c, RAS, AT.r, "rasmid", { mood: id === "k7" ? (t < b.lead! ? "sad" : "deadpan") : k ? (money && t > 1.6 ? "happy" : "nervous") : "sad", look: id === "k7" ? [0, 0] : glance, turn: id === "k7" && t > b.lead! ? 0 : -0.3 })}{who(c, DEZ, AT.d, "dez", { mood: "sad" })}{who(c, VINCE, AT.v, "vince", { mood: "neutral" })}
    {sat(c, { flags: { bad: true }, mood: "sad", look: [0, 0.8], tilt: 5, armR: arm(30, 110, <Spoon />) })}</Barbershop>; };
const good = (c: Ctx) => { const { b, t, T } = c, id = b.id, cutting = id === "goodcut", done = !cutting || t > 2.2;
  return <Barbershop t={T} bird="none" clock={11.5} sign="CLOSED">{birdAt(c)}<BarberChair x={AT.c} />
    {who(c, RAS, cutting && !done ? 990 : AT.r, "rasmid", { mood: cutting && !done ? "angry" : "proud", ...(cutting && !done ? { armL: arm(80 + Math.sin(t * 16) * 22, 30, <Clip />) } : { armR: clip }) })}{who(c, DEZ, AT.d, "dez", { mood: cutting ? "neutral" : "shock" })}{who(c, VINCE, AT.v, "vince", { mood: cutting ? "neutral" : "shock" })}
    {sat(c, { flags: done ? { good: true } : { bad: true }, mood: done ? "happy" : "neutral" })}
    {done && [[-130, 560], [130, 590], [-90, 470], [110, 460]].map(([dx, y], i) => <path key={i} d="M0,-26 L6,-6 L26,0 L6,6 L0,26 L-6,6 L-26,0 L-6,-6z" fill="#fff4a0" transform={`translate(${AT.c + dx} ${y}) scale(${0.6 + Math.abs(Math.sin(T * 5 + i)) * 0.7})`} />)}</Barbershop>; };
const ending = (c: Ctx) => { const { b, t, T } = c, id = b.id, soft = is(id, "m5", "p4", "hands"), fight = is(id, "m6", "p5"), gone = order(id) >= order("t10");
  return <Barbershop t={T} bird="none" clock={12} doorOpen={id === "t10" && t < 0.9 ? 1 : 0}>{birdAt(c)}<BarberChair x={AT.c} />{barbers(c, soft ? "happy" : "neutral", { r: { mood: id === "k9" ? "smug" : "neutral", armR: arm(12, 8) } })}
    {sat(c, { flags: { good: true }, mood: id === "t10" ? "happy" : id === "t11" ? "suspicious" : soft ? "happy" : "bliss", turn: gone && id !== "t10" ? 0.35 : 0.15 })}
    {!gone && <g>{who(c, MOM, FAM.m + (id === "hands" ? lerp(0, 60, ramp(t, 0.2, 0.9)) : soft ? 0 : 0), "mom", { flags: { broc: true }, turn: 0.4, mood: fight ? "angry" : "sad", ...(id === "hands" ? { armR: arm(70, 20) } : fight ? { armR: arm(94, 8) } : {}) })}{who(c, DAD, FAM.d - (id === "hands" ? lerp(0, 60, ramp(t, 0.2, 0.9)) : 0), "dad", { flags: { broc: true }, turn: -0.4, mood: fight ? "angry" : "sad", ...(id === "hands" ? { armL: arm(70, 20) } : id === "p5" ? wild(t) : {}) })}</g>}
    {id === "hands" && [0, 1, 2].map((i) => { const p = (t * 0.8 + i / 3) % 1; return <Cut key={i} d="M0,34 Q-56,-8 -32,-36 Q-10,-54 0,-24 Q10,-54 32,-36 Q56,-8 0,34z" fill="#ef5d84" lift={4} transform={`translate(${FAM.m + 120 + i * 170} ${470 - p * 220}) scale(${pop(t, 0.5 + i * 0.2, 0.2) * 0.8})`} />; })}</Barbershop>; };
const Hat = () => <g transform="translate(0 -6)"><Cut d="M-60,0 Q-56,-58 0,-62 Q56,-58 60,0z" fill="#25345c" lift={4} /><Cut d={rect(-66, -6, 132, 20, 8)} fill="#17203c" lift={3} /><path d="M0,-42 l7,14 h14 l-11,10 l4,14 l-14,-8 l-14,8 l4,-14 l-11,-10 h14z" fill="#f2c53d" /></g>;
const cop = (c: Ctx) => { const { b, t, T } = c, id = b.id, ent = id === "copIn" && t < 1.3, happy = id === "g3" && t > b.lead!;
  return <Barbershop t={T} bird="none" clock={12.2} doorOpen={ent ? 1 : 0}>{birdAt(c)}<BarberChair x={1200} />
    {who(c, OFFICER, ent ? lerp(80, 470, ramp(t, 0.1, 1.3)) : 470, "cop", { turn: 0.4, walk: ent ? t * 4 : undefined, mood: id === "c1" ? "sad" : "neutral", flags: { cut: id !== "copIn" }, ...(id !== "copIn" ? { armR: arm(40, 110, <Hat />) } : {}) })}
    {who(c, OLD, 860, "gus", { turn: -0.35, mood: id === "g3" ? (happy ? "bliss" : "shock") : "neutral", ...(happy ? { armL: arm(30, 120), armR: arm(120, 30, <Clip />) } : {}) })}
    {who(c, DEZ, 1480, "dez", { mood: "shock" })}{who(c, RAS, 1730, "rasmid", { mood: "shock" })}
    {id === "g3" && [-1, 1].map((k) => { const p = (T * 1.2 + k * 0.3) % 1; return <Cut key={k} d="M0,-13 Q11,4 0,11 Q-11,4 0,-13z" fill="#8fd4f0" lift={2} transform={`translate(${860 + k * 52} ${600 + p * 90})`} />; })}</Barbershop>; };
const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d="M-510,-62 H510 L476,0 L510,62 H-510 L-476,0z" fill="#2b57b0" lift={14} /><Letters x={0} y={27} size={58} fill="#ffd84a" lift={5}>THE WORST HAIRCUT</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => { const swap = pop(t, 1.4, 0.25), z = tall ? 2.3 : 1.5;
  return <g><Sunburst t={T} a="#1f6a8a" b="#2a7d9d" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -690 : -390} size={tall ? 170 : 130} fill="#fbf3de" lift={9} rot={-2}>ASK FOR</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -480 : -250}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 200 : 140} fill="#ffd84a" lift={8}>THE GUS.</Letters></g>}
    <g transform={`translate(0 ${tall ? 900 : 680})`}><P s={OLD} T={T} p={{ x: 0, y: 0, scale: z, mood: "proud", armL: arm(30, 50), armR: arm(120, 50, <Clip />), lean: Math.sin(T * 2) * 3 }} /></g></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { order: opening, cut, allcut, spoon, parents, line, viral, family, alone, good, end: ending, cop, title, endCard, black: () => null };
