import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters } from "../../rig/Paper";
import { Barbershop, BarberChair } from "../../sets/Barbershop";
import { Night, Plug } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { Broom, Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { Outlet } from "../ep11/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, F, len, voices } from "./beats";
import { GUS_BARE, Receipt, ROBOT, ROBOT_APRON, RobotFront, RobotShop } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who && who !== "robot" ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(120 + Math.sin(t * 11) * 14, 40), armR: arm(120 - Math.sin(t * 11) * 14, 40) });
const is = (id: string, ...x: string[]) => x.includes(id);
const Clipper: React.FC = () => <g><Cut d="M-15,-62 h30 l5,80 h-40z" fill="#2c2833" lift={4} /><path d="M-15,-62 v-14 h5 v8 h5 v-8 h5 v8 h5 v-8 h5 v8 h5 v-8 v14z" fill="#8a94a4" /></g>;

/** It lands in the first third of a second. Then somebody steps out. */
const street = (c: Ctx) => { const { t, T } = c, k = lerp(0.45, 1, ramp(t, 0, 0.33)), hit = t - 0.33, out = ramp(t, 1.6, 2.1);
  return <g transform={hit >= 0 && hit < 0.6 ? `translate(0 ${(Math.floor(t * 12) % 2 ? 1 : -1) * 26 * (1 - hit / 0.6)})` : undefined}><RobotFront t={T} drop={k}>
    {hit >= 0 && hit < 1 && [...Array(14)].map((_, i) => { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); return <g key={i} opacity={1 - hit * 0.6}><Cut d="M-60,20 Q-80,-20 -34,-32 Q0,-66 36,-30 Q80,-20 60,20z" fill={i % 3 ? "#e8dfcc" : "#cfc4ae"} lift={5} transform={`translate(${960 + s * (420 + r * 60 + hit * (260 + r * 60))} ${890 - (r % 3) * 46 * (1 + hit)}) scale(${(1 + (r % 3) * 0.4) * (1 - hit * 0.45)})`} /></g>; })}
    {out > 0 && <P s={ROBOT} T={T} p={{ x: lerp(1040, 960, out), y: 900 + out * 40, scale: 0.86 + out * 0.14, mood: "happy", walk: out < 1 ? t * 5 : undefined, armL: arm(14, 10), armR: out < 1 ? arm(14, 10) : arm(130 + (Math.floor(t * 4) % 2) * 26, 20) }} />}
  </RobotFront></g>; };
const robot = (c: Ctx) => { const { t, T } = c; return <RobotFront t={T} drop={1}><P s={ROBOT} T={T} p={{ x: 960, y: 940, mood: "happy", ...say(c, "robot"), armL: arm(40, 90), armR: arm(130 + (Math.floor(t * 4) % 2) * 26, 20) }} /></RobotFront>; };

/** Four scenes, one room. */
const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id, sc = b.scene, w = sc === "walter" || sc === "feel", enter = is(id, "cancel", "feelings"), x = enter ? lerp(20, AT.w, ramp(t, 0.1, 0.7)) : AT.w;
  return <Barbershop t={T} bird={sc === "shop" || sc === "walter" ? "sill" : "none"} doorOpen={enter ? 1 : 0}>
    {w && <P s={WALTER_FRESH_OUT} T={T} p={{ x, walk: enter && t < 0.7 ? t * 5 : undefined, turn: 0.4, mood: id === "what" ? "nervous" : sc === "feel" ? (id === "done" ? "deadpan" : "bliss") : "happy", ...say(c, "walter"), ...(id === "cancel" ? { armR: arm(130 + Math.sin(t * 9) * 14, 30) } : {}) }} />}
    {sc === "feel" && <><Sparkle x={AT.w - 90} y={440} s={0.8 + Math.sin(t * 6) * 0.3} /><Sparkle x={AT.w + 100} y={410} s={0.8 + Math.cos(t * 6) * 0.3} /></>}
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: w ? -0.45 : 0.4, mood: id === "relax" ? "smug" : sc === "empty" ? "sad" : id === "sandwich" ? "neutral" : "shock", ...say(c, "vince"), ...(id === "relax" ? { armR: talk(t) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.4, mood: sc === "empty" ? "sad" : w ? "shock" : "neutral", ...say(c, "dez") }} />
    <P s={RASMID} T={T} p={{ x: AT.r, turn: id === "toaster" ? 0 : w ? -0.45 : id === "sandwich" ? 0 : 0.2, mood: sc === "empty" ? "deadpan" : is(id, "toaster", "iAsk") ? "angry" : id === "done" ? "nervous" : id === "everything" ? "shock" : "suspicious", ...say(c, "rasmid"), ...(id === "sandwich" ? { armL: arm(84, 30), armR: arm(84, 30) } : id === "toaster" ? { armR: arm(70, 110) } : {}) }} /></Barbershop>; };

const fight = (c: Ctx) => { const { b, t, T } = c, id = b.id, all = ["versus", "scan", "again", "found", "brows", "taught", "learned", "stare", "knows", "divorce", "both", "complete", "eighty", "sitDown", "nine", "blinked", "plug", "doIt", "blenders", "goodbye"], n = all.indexOf(id);
  const zapped = 0.3 + len("b03") + 0.1, bare = n >= 4 || (id === "found" && t > zapped + 0.7), cutting = id === "found" && t > zapped, late = n >= 16, off = id === "goodbye" && t > 1.0 + len("b08") - 0.2, pulled = id === "goodbye" && t > 0.2;
  return <RobotShop t={T}>
    <P s={VINCE_FRESH} T={T} p={{ x: F.v, turn: 0.45, mood: id === "stare" ? "deadpan" : late ? "nervous" : is(id, "brows", "sitDown", "blinked") ? "shock" : "suspicious", ...say(c, "vince") }} />
    <BarberChair x={F.w} /><P s={WALTER_FRESH} T={T} p={{ x: F.w, y: 900, seated: true, turn: n >= 11 ? 0.4 : id === "stare" ? -0.45 : -0.1, mood: id === "both" ? "sad" : is(id, "nine", "sitDown") ? "angry" : is(id, "blinked", "brows") ? "shock" : late ? "nervous" : "happy", ...say(c, "walter") }} />
    <P s={RASMID} T={T} p={{ x: F.r, turn: id === "divorce" ? 0.2 : id === "stare" ? 0 : 0.45, look: id === "stare" ? [t < 0.7 ? -0.8 : 0.8, 0] : undefined, mood: id === "stare" ? "nervous" : id === "knows" ? "smug" : id === "divorce" ? "proud" : id === "doIt" ? "smug" : is(id, "brows", "sitDown", "blinked") ? "shock" : late ? "happy" : "suspicious", ...say(c, "rasmid"), armR: id === "doIt" ? arm(70, 110) : id === "stare" ? arm(12, 8) : n < 16 ? arm(100 + Math.sin(t * 12) * 4, 26, <Clipper />) : arm(12, 8), ...(id === "divorce" ? { armL: talk(t) } : {}) }} />
    <BarberChair x={F.g} /><P s={bare ? GUS_BARE : GUS} T={T} p={{ x: F.g, y: 900, seated: true, turn: id === "again" ? 0.4 : 0, mood: id === "brows" ? "shock" : cutting ? "nervous" : id === "again" ? "deadpan" : bare ? "sad" : "neutral", ...say(c, "gus"), ...(id === "brows" ? wild(t) : {}) }} />
    {id === "scan" && <path d={`M${F.g - 130},${440 + ((t * 260) % 230)} h260`} stroke="#5fe0ea" strokeWidth={12} opacity={0.8} />}
    {cutting && !bare && <g transform={`translate(${lerp(F.g + 90, F.g - 70, ramp(t, zapped, zapped + 0.65))} 505) rotate(-70)`}><Clipper /></g>}
    <path d={pulled ? "M1590,920 q90,60 200,20 q60,-30 120,40" : "M1590,920 q90,60 200,20 q120,-40 150,-190"} fill="none" stroke="#2c2833" strokeWidth={13} />
    <P s={ROBOT} T={T} p={{ x: F.b, turn: is(id, "blenders", "goodbye", "plug", "doIt") ? 0.4 : id === "blinked" ? 0 : -0.4, mood: is(id, "blenders", "doIt") ? "sad" : id === "plug" ? "shock" : id === "goodbye" ? "deadpan" : id === "blinked" ? "deadpan" : "happy", ...(off ? {} : say(c, "robot")), lean: off ? 6 : 0, headY: off ? 16 : 0, flags: { off: off || undefined }, armL: off ? arm(4, 0) : n < 4 ? arm(110 + Math.sin(t * 9) * 5, 20, cutting ? undefined : <Clipper />) : id === "complete" ? arm(84, 40) : arm(14, 10), ...(id === "blenders" ? { armL: arm(60, 100), armR: arm(60, 100) } : {}) }} />
    <g transform="translate(1970 690)"><Outlet /></g>
    <P s={DEZ_FRESH} T={T} p={{ x: F.d, turn: -0.4, mood: id === "plug" ? "happy" : pulled ? "proud" : late ? "nervous" : "neutral", ...say(c, "dez"), ...(pulled ? { armR: arm(150, 10, <g transform="scale(1.9)"><Plug /></g>, 0) } : late ? { armR: arm(78, 20) } : {}) }} />{off && <Night o={0.3} />}</RobotShop>; };

const receipt = (c: Ctx) => { const { t, T } = c, k = ramp(t, 0, 1.1); return <g><Sunburst t={T} a="#1b2a3c" b="#24384f" /><Receipt y={lerp(-1100, 0, Math.floor(k * 9) / 9)} /></g>; };

const home = (c: Ctx) => { const { b, t, T } = c, id = b.id, n = ["back", "learn", "people", "brought", "newest", "awF", "twoMore"].indexOf(id), come = id === "brought" ? lerp(700, 0, ramp(t, 0.1, 0.6)) : 0;
  return <Barbershop t={T} bird="sill">
    <P s={WALTER_FRESH_OUT} T={T} p={{ x: 360, turn: 0.4, mood: n >= 4 ? "shock" : "happy", ...say(c, "walter") }} /><P s={GUS_BARE} T={T} p={{ x: 100, turn: 0.4, mood: n >= 4 ? "angry" : "deadpan" }} />
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: 0.45, mood: n >= 3 ? "shock" : "proud", ...say(c, "vince") }} />
    <P s={RASMID} T={T} p={{ x: AT.r, turn: n >= 3 ? 0.45 : 0, mood: id === "awF" ? "deadpan" : n >= 3 ? "shock" : "happy", ...say(c, "rasmid"), ...(id === "learn" ? { ...HIPS } : {}) }} />
    {n >= 3 && <><P s={DEZ_FRESH} T={T} p={{ x: AT.d + come, turn: -0.3, mood: "proud", ...say(c, "dez"), ...(n === 3 ? { armR: arm(84, 20) } : {}) }} />
      <P s={ROBOT_APRON} T={T} p={{ x: 1590 + come, turn: -0.35, mood: id === "twoMore" ? "deadpan" : "happy", ...say(c, "robot"), armL: arm(50 + Math.sin(t * 5) * 8, 60, <Broom />, 0) }} /></>}
    </Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-500,-62 H500 L466,0 L500,62 H-500 L-466,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#1b2a3c" lift={14} /><Letters x={0} y={30} size={tall ? 92 : 94} fill="#5fe0ea" lift={5}>THE $5 HAIRCUT</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25), row: Spec[] = [VINCE_FRESH, RASMID, DEZ_FRESH, ROBOT_APRON];
  return <g><Sunburst t={T} a="#1f5f7a" b="#28718f" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -640 : -340} size={tall ? 112 : 140} fill="#fbf3de" lift={9} rot={-2}>TIP YOUR BARBER</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -480 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 110 : 108} fill="#ffd84a" lift={8}>THEY'RE HUMAN</Letters></g>}
    {row.map((s, k) => <P key={k} s={s} T={T} p={{ x: tall ? [-260, 260, -260, 260][k] : (k - 1.5) * 380, y: (tall ? (k < 2 ? 240 : 800) : 540) + ((n + k) % 2 ? -22 : 0), mood: "happy", turn: (n + k) % 2 ? 0.35 : -0.35, armL: arm((n + k) % 2 ? 140 : 40, 30), armR: arm((n + k) % 2 ? 40 : 140, 30) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { street, robot, shop, walter: shop, empty: shop, feel: shop, fight, receipt, home, title, endCard, black: () => null };
