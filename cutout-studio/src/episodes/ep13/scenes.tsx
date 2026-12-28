import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { Barbershop, BarberChair } from "../../sets/Barbershop";
import { Night, Smoke } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { Sparkle } from "../ep2/cast";
import { RASMID, VINCE_FRESH } from "../ep3/cast";
import { WIFE } from "../ep9/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, len, M, voices } from "./beats";
import { DEZ_BOLT, DEZ_BOLT_CAPE, DEZ_TOWEL, GUS_TOWEL, MARCO, MarcoShop, Stakeout } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wide = (t: number) => ({ armL: arm(100 + Math.sin(t * 9) * 14, 40), armR: arm(100 - Math.sin(t * 9) * 14, 40) });

const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  return <Barbershop t={T} bird="sill">
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: 0.45, mood: id === "another" ? "shock" : "suspicious", ...say(c, "vince"), ...(id === "notMe" ? { armL: arm(70, 60), armR: arm(70, 60) } : {}) }} />
    <P s={DEZ_BOLT} T={T} p={{ x: AT.d, turn: id === "genes" ? 0 : -0.4, mood: id === "genes" ? "proud" : id === "another" ? "shock" : "nervous", ...say(c, "dez"), ...(id === "genes" ? { ...HIPS } : id === "grew" ? { armR: arm(120, 60) } : {}) }} />
    {(id === "who" || id === "grew") && <Sparkle x={AT.d + 40} y={420} s={0.9 + Math.sin(t * 8) * 0.3} />}
    <P s={RASMID} T={T} p={{ x: AT.r, turn: 0.45, mood: id === "another" ? "angry" : id === "genes" ? "deadpan" : "suspicious", ...say(c, "rasmid"), ...(id === "who" || id === "bolt" || id === "another" ? { armR: arm(84 + Math.sin(t * 6) * 6, 20) } : {}) }} /></Barbershop>; };

/** Alma steps in to run forensics. She leans over to sniff him. */
const smell = (c: Ctx) => { const { b, t, T } = c, id = b.id, sniff = id === "smell" && t > 0.9 && t < 2.4 ? Math.sin(t * 16) * 5 : 0;
  return <Barbershop t={T} bird="sill">
    <P s={VINCE_FRESH} T={T} p={{ x: AT.a, turn: 0.45, mood: id === "jim" ? "deadpan" : "suspicious", ...say(c, "vince"), ...(id === "jim" ? { armR: talk(t) } : {}) }} />
    <P s={RASMID} T={T} p={{ x: AT.v + 60, turn: 0.45, mood: id === "useNothing" ? "proud" : id === "nice" ? "deadpan" : "suspicious", ...say(c, "rasmid"), ...(id === "useNothing" ? { ...HIPS } : {}) }} />
    <P s={WIFE} T={T} p={{ x: 1040 + sniff, turn: 0.5, lean: id === "smell" ? 5 : 0, mood: id === "smell" && t < 2.4 ? "suspicious" : id === "nice" ? "deadpan" : "smug", ...say(c, "wife"), ...(id === "smell" && t > 2.6 ? { armR: arm(80, 60) } : { ...HIPS }) }} />
    <P s={DEZ_BOLT} T={T} p={{ x: AT.d + 20, turn: id === "nice" ? 0 : -0.45, mood: id === "nice" ? "happy" : "nervous", ...say(c, "dez"), ...(id === "gym" ? wide(t) : {}) }} /></Barbershop>; };

const car = (c: Ctx) => { const { b, t, T } = c, id = b.id, s0 = 0.2 + len("r05");
  const hop = id === "low" ? (t > s0 ? Math.abs(Math.sin((t - s0) * 6)) : 0) : id === "bouncing" ? Math.abs(Math.sin(t * 4)) : id === "thisIsLow" ? Math.abs(Math.sin(t * 4)) * 0.6 : 0, y = 935;
  return <Stakeout hop={hop}>
    <P s={VINCE_FRESH} T={T} p={{ x: 965, y: y - 75, scale: 0.8, turn: 0, mood: hop > 0.05 ? "nervous" : "suspicious", ...say(c, "vince") }} />
    <P s={RASMID} T={T} p={{ x: 725, y, turn: id === "bouncing" || id === "thisIsLow" ? 0.3 : 0, mood: id === "thisIsLow" ? "smug" : id === "mira" ? "shock" : "suspicious", ...say(c, "rasmid") }} />
    <P s={WIFE} T={T} p={{ x: 1205, y, turn: id === "mira" ? 0.2 : -0.2, mood: id === "mira" ? "shock" : id === "thisIsLow" ? "deadpan" : "suspicious", ...say(c, "wife"), ...(id === "mira" ? { armR: arm(110, 60) } : {}) }} /></Stakeout>; };

const Glow: React.FC = () => <path d={rect(-900, -1300, 3900, 3500)} fill="#ff9ac8" opacity={0.13} />;
const salon = (c: Ctx) => { const { t, T } = c;
  return <MarcoShop t={T}><BarberChair x={M.d} /><P s={DEZ_BOLT_CAPE} T={T} p={{ x: M.d, y: 900, seated: true, turn: 0.15, mood: c.b.id === "beautiful" ? "bliss" : "happy", ...say(c, "dez") }} />
    <P s={MARCO} T={T} p={{ x: M.m, turn: -0.45, mood: "smug", ...say(c, "marco"), armL: arm(96 + Math.sin(t * 3) * 6, 44) }} /><BarberChair x={M.g} /><P s={GUS_TOWEL} T={T} p={{ x: M.g, y: 900, seated: true }} />
    <Sparkle x={870} y={330} s={0.7 + Math.sin(t * 5) * 0.3} /><Sparkle x={1080} y={420} s={0.7 + Math.cos(t * 5) * 0.3} /><Glow /></MarcoShop>; };

const caught = (c: Ctx) => { const { b, t, T } = c, id = b.id, i = (...x: string[]) => x.includes(id), late = i("early", "usual", "never", "cries", "toldMe", "jimAgain"), end = i("sick", "dye", "aw");
  const enter = id === "dez" ? lerp(-420, 0, ramp(t, 0, 0.35)) : 0;
  return <MarcoShop t={T}>
    <P s={VINCE_FRESH} T={T} p={{ x: M.v + enter, turn: 0.45, mood: id === "aw" ? "nervous" : id === "dye" ? "shock" : i("sick", "howLong") ? "angry" : late && id !== "early" ? "deadpan" : "shock", ...say(c, "vince"), ...(id === "howLong" || id === "sick" ? { armR: talk(t) } : {}) }} />
    <P s={WIFE} T={T} p={{ x: M.a + enter, turn: id === "dez" ? 0.45 : late || end ? (i("sick", "dye", "aw") ? -0.45 : 0.5) : 0.45, mood: i("usual", "toldMe") ? "angry" : i("jimAgain", "never", "cries") ? "deadpan" : id === "dye" || id === "aw" ? "smug" : "shock", ...say(c, "wife"), ...HIPS }} />
    <P s={RASMID} T={T} p={{ x: M.r + enter, turn: i("usual", "toldMe") ? -0.3 : id === "jimAgain" ? 0 : 0.45, mood: late ? (id === "never" ? "nervous" : id === "cries" ? "sad" : "nervous") : end ? "nervous" : "angry", look: id === "jimAgain" ? [0.9, -0.3] : undefined, ...say(c, "rasmid"), ...(i("dez", "cape") ? { armR: arm(86 + Math.sin(t * 8) * 6, 14) } : id === "nextTo" ? wide(t) : id === "never" ? { armL: arm(80, 60), armR: arm(80, 60) } : {}) }} />
    <BarberChair x={M.d} /><P s={DEZ_BOLT_CAPE} T={T} p={{ x: M.d, y: 900, seated: true, turn: -0.4, mood: id === "towel" ? "angry" : id === "nine" ? "sad" : late || end ? "shock" : "nervous", ...say(c, "dez") }} />
    <P s={MARCO} T={T} p={{ x: M.m, turn: -0.45, mood: i("early", "dye", "cries") ? "happy" : "smug", ...say(c, "marco"), ...(i("early", "dye") ? { armL: arm(130 + Math.sin(t * 9) * 14, 30) } : id === "cries" ? { armL: talk(t) } : {}) }} />
    <BarberChair x={M.g} /><P s={GUS_TOWEL} T={T} p={{ x: M.g, y: 900, seated: true }} /></MarcoShop>; };

const gus = (c: Ctx) => { const { b, t, T } = c, off = b.id === "closed" || t > 0.5, dark = b.id === "closed" && t > 0.3 + len("m05");
  return <MarcoShop t={T}><P s={MARCO} T={T} p={{ x: M.m, turn: 0.45, mood: "deadpan", ...say(c, "marco") }} /><BarberChair x={M.g} />
    <P s={off ? GUS : GUS_TOWEL} T={T} p={{ x: M.g, y: 900, seated: true, turn: -0.3, mood: b.id === "closed" ? "sad" : "angry", ...say(c, "gus") }} />{dark && <Night o={0.72} />}</MarcoShop>; };

const home = (c: Ctx) => { const { b, t, T } = c, id = b.id, zapT = id === "youWhat" ? t - 0.4 - len("r13") : -1, hot = id === "plugged" || id === "youWhat", f = Math.floor(T * 12) % 3 === 0;
  return <Barbershop t={T} bird="sill">
    <P s={VINCE_FRESH} T={T} p={{ x: 600, turn: 0.4, mood: id === "youWhat" ? "shock" : hot ? "nervous" : "happy", ...say(c, "vince") }} />
    <BarberChair x={960} />{hot && <path d="M1040,640 q60,120 20,190 q-60,110 200,120 h700" fill="none" stroke="#d8402f" strokeWidth={12} />}
    <P s={hot && id === "youWhat" ? DEZ_TOWEL : id === "plugged" ? DEZ_BOLT_CAPE : DEZ_BOLT_CAPE} T={T} p={{ x: 960, y: 900, seated: true, mood: "happy", ...say(c, "dez"), headY: hot && f ? -5 : 0 }} />
    <P s={RASMID} T={T} p={{ x: 1240, turn: -0.45, mood: id === "youWhat" ? "shock" : hot ? "deadpan" : "happy", ...say(c, "rasmid"), armL: arm(id === "youWhat" ? 40 : 84, 50) }} />
    {hot && <g transform="translate(960 480)"><Smoke t={T} n={6} s={0.7} /></g>}
    {hot && f && [[-120, 0], [130, 30], [60, -150]].map(([x, y], i) => <path key={i} d="M8,-40 L-20,4 L-4,4 L-12,42 L22,-8 L6,-8z" fill="#ffe14a" transform={`translate(${960 + x} ${480 + y}) rotate(${i * 50})`} />)}
    {zapT > 0 && zapT < 0.2 && <path d={rect(-900, -1300, 3900, 3500)} fill="#fff" opacity={0.85} />}{zapT >= 0.35 && <Night o={0.86} />}</Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-500,-62 H500 L466,0 L500,62 H-500 L-466,0z" : "M-640,-62 H640 L602,0 L640,62 H-640 L-602,0z"} fill="#c2416f" lift={14} /><Letters x={0} y={28} size={tall ? 74 : 94} fill="#fbf3de" lift={5}>THE CHEATING BARBER</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25), row: Spec[] = [VINCE_FRESH, RASMID, DEZ_BOLT, MARCO];
  return <g><Sunburst t={T} a="#6b2350" b="#7d2c5e" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -620 : -340} size={tall ? 104 : 140} fill="#fbf3de" lift={9} rot={-2}>WHO'S YOUR BARBER?</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -450 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 110 : 108} fill="#ffd84a" lift={8}>TAG THEM, FOO</Letters></g>}
    {row.map((s, i) => <P key={i} s={s} T={T} p={{ x: tall ? [-260, 260, -260, 260][i] : (i - 1.5) * 380, y: (tall ? (i < 2 ? 240 : 780) : 540) + ((n + i) % 2 ? -22 : 0), mood: i === 3 ? "smug" : "happy", turn: (n + i) % 2 ? 0.35 : -0.35, armL: arm((n + i) % 2 ? 140 : 40, 30), armR: arm((n + i) % 2 ? 40 : 140, 30) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { shop, smell, car, salon, caught, gus, home, title, endCard, black: () => null };
