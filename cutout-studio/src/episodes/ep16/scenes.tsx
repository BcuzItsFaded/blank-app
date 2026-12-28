import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Barbershop, BarberChair, Exterior } from "../../sets/Barbershop";
import { Sunburst } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { Broom, Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { DAD_FRESH, Phone } from "../ep5/cast";
import { BRENDA, TASHA } from "../ep9/cast";
import { Confetti } from "../ep11/cast";
import { GROOM } from "../ep14/cast";
import { MOM } from "../pilot/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { AT, len, R, voices } from "./beats";
import { Banner, Croissant, DEZ_AGENT, Feathers, Fry, GUS_FAN, News, Podium, RASMID_HIT, Splat, VINCE_FAN, WALTER_FAN, WALTER_HIT } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Partial<Pose> }> = ({ s, T, p }) => <Character s={s} time={T} p={{ x: 0, y: 932, turn: 0, mood: "neutral", ...REST, ...p }} />;
const talk = (t: number) => arm(60 + Math.sin(t * 6) * 14, 52), wild = (t: number) => ({ armL: arm(130 + Math.sin(t * 11) * 14, 30), armR: arm(130 - Math.sin(t * 11) * 14, 30) });
const is = (id: string, ...x: string[]) => x.includes(id);
const Tray: React.FC = () => <g><Cut d={oval(0, 0, 92, 15)} fill="#c9ced6" lift={4} /><g transform="translate(0 -26)"><Croissant /></g></g>;

/** How it started. */
const hit = ({ t, T }: Ctx) => { const x = lerp(1500, 760, ramp(t, 0, 1.4)), k = ramp(t, 0.25, 0.55), on = t >= 0.55;
  return <Exterior t={9} car={false}><P s={on ? WALTER_HIT : WALTER_FRESH_OUT} T={T} p={{ x: 960, y: 956, mood: on ? "shock" : "happy", look: on ? [0, -0.9] : [0, 0] }} /><Pigeon x={x} y={340} scale={1.9} dir={-1} t={T} fly />{t > 0.25 && !on && <g transform={`translate(${lerp(1190, 960, k)} ${lerp(330, 460, k)})`}><Splat s={0.5} /></g>}</Exterior>; };

const shop = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  return <Barbershop t={T} bird="sill">
    <P s={WALTER_HIT} T={T} p={{ x: AT.w, turn: id === "famous" ? 0 : 0.4, mood: id === "famous" ? "bliss" : "happy", ...say(c, "walter"), ...(id === "famous" ? wild(t) : {}) }} />{id === "famous" && <><Sparkle x={210} y={470} s={0.8 + Math.sin(t * 9) * 0.3} /><Sparkle x={450} y={450} s={0.8 + Math.cos(t * 9) * 0.3} /></>}
    <P s={VINCE_FRESH} T={T} p={{ x: AT.v, turn: id === "nine" ? 0 : 0.4, mood: id === "nine" ? "sad" : "neutral", ...say(c, "vince"), armR: arm(60, 100, <Phone />) }} />
    <P s={RASMID} T={T} p={{ x: AT.r, turn: id === "viral" ? 0.45 : id === "nobody" ? 0 : -0.4, mood: id === "nobody" ? "smug" : id === "viral" ? "suspicious" : "deadpan", ...say(c, "rasmid"), ...(id === "nobody" ? { armR: talk(t), armL: talk(t + 0.4) } : {}) }} />
    <P s={DEZ_FRESH} T={T} p={{ x: AT.d, turn: -0.4, mood: "happy", ...say(c, "dez"), armL: arm(92 + Math.sin(t * 8) * 5, 40, <g transform="scale(1.3)"><Phone /></g>) }} /></Barbershop>; };

const COPY: Record<string, [string, string]> = { news1: ["BREAKING NEWS", "BIRD BETTER THAN YOU"], mayor: ["PIGEON LEADS BY 40", "HIS PLAN: NONE"], economy: ["PIGEON LEADS BY 40", "HIS PLAN: NONE"], nun: ["PIGEON SCANDAL", "WE FOUND AN OLD VIDEO"] };
const news = (c: Ctx) => { const { b, t, T, tall } = c, id = b.id, a = t * 2.6, nun = id === "nun", hitN = t > 3.4;
  const pic = nun ? <g><path d={rect(-600, -300, 1200, 700)} fill="#8fb39a" /><g transform="translate(0 150) scale(1.05)"><P s={{ ...MOM, id: "nun", bodyFill: "#25222b", sleeve: "#25222b", cuff: "#fbf6e9", costume: undefined, behindHead: () => <Cut d="M-132,190 C-170,-60 -130,-172 0,-176 C130,-172 170,-60 132,190z" fill="#25222b" lift={6} />, hair: () => <g><Cut d="M-116,20 C-130,-110 -90,-160 0,-160 C90,-160 130,-110 116,20 Q104,-70 0,-76 Q-104,-70 -116,20z" fill="#25222b" lift={4} /><path d="M-104,0 Q-90,-84 0,-88 Q90,-84 104,0" stroke="#fbf6e9" strokeWidth={22} fill="none" />{hitN && <g transform="translate(0 -150)"><Splat s={1.3} /></g>}</g> }} T={T} p={{ x: 0, y: 220, mood: hitN ? "shock" : "happy" }} /></g><path d={rect(-600, -300, 1200, 700)} fill="#6d5a36" opacity={0.25} /></g>
    : <g><path d={rect(-600, -300, 1200, 700)} fill={id === "news1" ? "#e0762f" : "#2a60b3"} />{id !== "news1" && [...Array(9)].map((_, i) => <path key={i} d={rect(-600, -200 + i * 62, 1200, 28)} fill="#c9344a" opacity={0.55} />)}{id === "economy" ? <g><ellipse cx={0} cy={120} rx={170} ry={36} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="18 14" opacity={0.6} /><Pigeon x={Math.cos(a) * 170} y={120 + Math.sin(a) * 36} scale={1.9} dir={Math.sin(a) > 0 ? -1 : 1} t={T} walk star /></g> : <Pigeon x={-20} y={170} scale={2.7} t={T} star />}</g>;
  const [h, s] = COPY[id];
  return <News t={T} head={h} sub={s} pic={pic} tall={tall}><P s={BRENDA} T={T} p={{ x: tall ? 0 : -470, y: tall ? 690 : 540, scale: tall ? 1.6 : 1.9, turn: 0, mood: nun ? "shock" : id === "economy" ? "deadpan" : "neutral", ...say(c, "brenda") }} /></News>; };

const LINE: Spec[] = [GUS_FAN, WALTER_FAN, TASHA, DAD_FRESH, GROOM, VINCE_FAN, MOM];
const queue = (c: Ctx) => { const { t, T } = c; return <Exterior t={T} car={false}>{[...LINE].reverse().map((s, j) => { const i = LINE.length - 1 - j; return <P key={i} s={s} T={T} p={{ x: 980 - i * 215, y: 956, turn: i ? 0.4 : 0, mood: i === 0 ? "proud" : i === 3 ? "deadpan" : "happy", ...(i === 0 ? say(c, "gus") : i % 2 ? { armL: arm(130 + Math.sin(t * 9 + i) * 14, 20) } : {}) }} />; })}<Pigeon x={1260} y={952} scale={1.7} dir={-1} t={T} star /></Exterior>; };

const star = (c: Ctx) => { const { b, t, T } = c, id = b.id, tray = id === "here", talkB = id === "coo1" && t > 0.25 && t < 1;
  return <Barbershop t={T} bird="none"><BarberChair x={960} /><Sparkle x={860} y={560} s={0.6 + Math.sin(T * 7) * 0.3} /><Sparkle x={1070} y={600} s={0.6 + Math.cos(T * 7) * 0.3} />
    <Pigeon x={950} y={790} scale={1.75} dir={is(id, "sweep", "whatSay", "aint", "here") ? -1 : 1} t={T} star rot={talkB ? Math.sin(t * 22) * 6 : 0} />{talkB && <Letters x={1090} y={560} size={60} fill="#fbf3de" lift={5} rot={-8}>COO</Letters>}
    <P s={DEZ_AGENT} T={T} p={{ x: 1300, turn: id === "coo1" ? -0.45 : id === "agent" ? 0 : -0.35, mood: "smug", ...say(c, "dez"), ...(id === "agent" ? { armR: talk(t) } : id === "chair" ? { armL: arm(80, 20) } : { ...HIPS }) }} />
    <P s={RASMID} T={T} p={{ x: 620, turn: tray ? 0.3 : 0.45, mood: id === "aint" ? "angry" : tray ? "deadpan" : id === "sweep" ? "suspicious" : id === "chair" ? "shock" : "suspicious", ...say(c, "rasmid"), ...(tray ? { armR: arm(76, 20, <Tray />, 0) } : id === "aint" ? { armR: arm(70, 110) } : {}) }} /></Barbershop>; };

const shop2 = (c: Ctx) => { const { b, t, T } = c, id = b.id; return <Barbershop t={T} bird="none">
  <P s={WALTER_FAN} T={T} p={{ x: AT.w, turn: 0.4, mood: id === "parking" ? "bliss" : "happy", ...say(c, "walter") }} />
  <P s={VINCE_FAN} T={T} p={{ x: AT.v, turn: id === "parking" ? 0 : -0.35, mood: id === "parking" ? "deadpan" : "proud", ...say(c, "vince"), armL: arm(64, 90, <g><Cut d={rect(-26, -56, 52, 70, 8)} fill="#9fb6d8" lift={4} /><Cut d={rect(-11, -76, 22, 22, 3)} fill="#f2c53d" lift={2} /><g transform="translate(-6 4) scale(.38)"><Pigeon x={0} y={0} t={0} /></g></g>) }} />
  {id !== "smell" && <g opacity={0.7}>{[0, 1, 2].map((i) => { const p = (t * 0.7 + i / 3) % 1; return <path key={i} d={`M${560 + i * 24},${640 - p * 130} q14,-18 0,-36 q-14,-18 0,-36`} stroke="#8b9270" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - p} />; })}</g>}
  <P s={RASMID} T={T} p={{ x: AT.r, turn: -0.4, mood: id === "parking" ? "suspicious" : "deadpan", armR: arm(50 + Math.sin(t * 5) * 8, 60, <Broom />, 0) }} /></Barbershop>; };

const rally = (c: Ctx) => { const { b, t, T } = c, id = b.id, sour = is(id, "cancel", "hated"), cheer = id === "likeUs" && t > 0.2 + len("g03") * 0.5, fry = id === "fry", fall = ramp(t, 0.1, 0.55), ate = fry ? t > 1.15 : is(id, "floor", "likeUs");
  const threw = fry || is(id, "floor", "likeUs"), fly = fry && t > 0.7 && t < 1.1, down = fry ? ramp(t, 0.7, 1.1) : threw ? 1 : 0, bx = lerp(R.p, 800, down), by = lerp(742, 948, down);
  const mood = sour ? "angry" : cheer ? "bliss" : id === "floor" || (fry && ate) ? "shock" : "happy";
  return <Exterior t={9} car={false}><g transform="translate(960 40)"><Banner /></g><g transform={`translate(${R.p} 956)`}><Podium /></g>
    <P s={DEZ_AGENT} T={T} p={{ x: R.d, y: 956, turn: -0.3, mood: sour ? "nervous" : "smug", ...(cheer ? wild(t) : { ...HIPS }) }} />
    <P s={RASMID} T={T} p={{ x: R.r, y: 956, turn: id === "wake" ? -0.1 : 0.4, mood: id === "likeUs" ? "shock" : id === "wake" ? "angry" : sour ? "shock" : threw ? "smug" : "deadpan", ...say(c, "rasmid"), ...(id === "wake" ? { armL: arm(120 + Math.sin(t * 7) * 10, 30), armR: arm(60, 100, <Fry />) } : fry && t < 0.4 ? { armR: arm(100, 10) } : {}) }} />
    {fry && !ate && <g transform={`translate(${lerp(720, 850, fall)} ${lerp(640, 935, fall * fall)}) rotate(${fall * 300})`}><Fry /></g>}
    {sour ? <Feathers t={t + 0.3} x={R.p} y={760} /> : <Pigeon x={bx} y={by} scale={1.75} dir={1} t={T} star fly={fly} rot={fry && t > 1.1 && t < 1.6 ? 24 : 0} />}
    {cheer && <Confetti t={t + 1} x={960} y={-200} w={2400} n={70} />}
    <P s={WALTER_FAN} T={T} p={{ x: 330, y: 1010, scale: 1.08, turn: sour ? 0 : 0.4, mood, ...say(c, "walter"), ...(sour || cheer ? wild(t) : {}) }} /><P s={VINCE_FAN} T={T} p={{ x: 60, y: 1000, scale: 1.08, turn: 0.4, mood, ...(sour || cheer ? wild(t + 0.3) : {}) }} />
    <P s={TASHA} T={T} p={{ x: 1790, y: 1000, scale: 1.05, turn: -0.4, mood, ...(sour || cheer ? wild(t + 0.5) : {}) }} /><P s={id === "hated" ? { ...GUS, id: "gus-fan" } : GUS_FAN} T={T} p={{ x: 1510, y: 1010, scale: 1.08, turn: id === "getsIt" || sour ? 0 : -0.4, mood: id === "getsIt" ? "bliss" : mood, ...say(c, "gus"), ...(cheer ? wild(t + 0.2) : {}) }} /></Exterior>; };

const sad = (c: Ctx) => { const { b, t, T } = c, id = b.id, up = is(id, "speech", "splat"), jump = id === "speech" ? ramp(t, 0, 0.45) : 1, hitR = id === "splat" && t > 0.2;
  const RX = 940, x = up ? lerp(1290, RX - 4, jump) : 1290, y = up ? lerp(932, 452, jump) : 932;
  return <Barbershop t={T} bird="none" weather="rain">
    {id !== "alone" && <P s={hitR ? RASMID_HIT : RASMID} T={T} p={{ x: id === "hungry" ? lerp(560, RX, ramp(t, 0, 0.6)) : RX, walk: id === "hungry" && t < 0.6 ? t * 5 : undefined, turn: id === "hungry" ? 0.45 : 0, mood: id === "splat" ? (t < 1 ? "deadpan" : "sad") : id === "speech" ? (jump < 1 ? "shock" : "happy") : "neutral", look: id === "splat" ? [0, -0.9] : undefined, ...say(c, "rasmid"), ...(id === "hungry" ? { armR: arm(62, 20, <g transform="scale(.8)"><Croissant /></g>) } : {}) }} />}
    <Pigeon x={x} y={hitR ? y - 26 : y} scale={1.7} dir={id === "speech" || id === "splat" ? 1 : -1} t={T} fly={up && jump < 1} rot={!up ? 8 : 0} />
    {!up && <path d="M1200,938 l26,-10 M1370,936 l30,-8 M1330,944 l18,-14" stroke="#a4a9c2" strokeWidth={9} strokeLinecap="round" />}<path d={rect(-900, -1300, 3900, 3500)} fill="#1b2550" opacity={id === "splat" ? 0.18 : 0.34} /></Barbershop>; };

const end = (c: Ctx) => { const { b, t, T } = c, id = b.id, enter = id === "twenty" ? ramp(t, 0.05, 0.5) : 1, slow = id === "assistant" && t > 0.6;
  return <Barbershop t={T} bird="none"><P s={RASMID_HIT} T={T} p={{ x: 940, turn: id === "twenty" ? 0.45 : 0, mood: slow ? "smug" : id === "assistant" ? "deadpan" : "shock", ...say(c, "rasmid"), ...(slow ? { ...HIPS } : {}) }} /><Pigeon x={936} y={426} scale={1.7} dir={1} t={T} star={slow} />
    <P s={DEZ_FRESH} T={T} p={{ x: lerp(1900, 1270, enter), walk: enter < 1 ? t * 5 : undefined, turn: -0.4, mood: id === "assistant" ? "shock" : "happy", ...say(c, "dez"), armL: arm(92, 40, <g transform="scale(1.3)"><Phone /></g>) }} /></Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-510,-62 H510 L476,0 L510,62 H-510 L-476,0z" : "M-740,-62 H740 L702,0 L740,62 H-740 L-702,0z"} fill="#6d7290" lift={14} /><Letters x={0} y={26} size={tall ? 62 : 92} fill="#fbf3de" lift={5}>THE PIGEON GETS FAMOUS</Letters></g>}</g>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 1.4, 0.25), row: Spec[] = [WALTER_HIT, RASMID_HIT, DEZ_AGENT, GUS_FAN];
  return <g><Sunburst t={T} a="#5b4a9a" b="#6d5ab3" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -660 : -340} size={tall ? 130 : 140} fill="#fbf3de" lift={9} rot={-2}>FOLLOW US</Letters></g>{swap > 0 && <g transform={`translate(0 ${tall ? -510 : -190}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 96 : 108} fill="#ffd84a" lift={8}>OR HE'LL FIND YOU</Letters></g>}
    <Pigeon x={0} y={tall ? -190 : 540 + (n % 2 ? -22 : 0)} scale={tall ? 2.2 : 2.4} t={T} star />
    {row.map((s, k) => <P key={k} s={s} T={T} p={{ x: tall ? [-260, 260, -260, 260][k] : [-700, -350, 350, 700][k], y: (tall ? (k < 2 ? 290 : 830) : 540) + ((n + k) % 2 ? -22 : 0), mood: "happy", turn: (n + k) % 2 ? 0.35 : -0.35, armL: arm((n + k) % 2 ? 140 : 40, 30), armR: arm((n + k) % 2 ? 40 : 140, 30) }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { hit, shop, news, queue, star, shop2, rally, sad, end, title, endCard, black: () => null };
