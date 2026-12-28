import React from "react";
import { lerp, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { BarberChair, Barbershop, Exterior } from "../../sets/Barbershop";
import { Lowrider } from "../../sets/BcuzShop";
import { Night } from "../../sets/Fire";
import { Sunburst, VinceShop } from "../../sets/Places";
import { GUS } from "../demo/cast";
import { Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { arm, Ctx, HIPS, REST, scenes as pilot } from "../pilot/scenes";
import { len, MEN, RING, voices, WOMEN } from "./beats";
import { Bell, Belt, BRENDA, GUS_REF, Hearts, Mic, RASMID_WINK, TASHA, Torta, WIFE } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Pose }> = ({ s, T, p }) => <Character s={s} time={T} p={p} />;
const BIG = 1.08;
const torta = (a = 28, b = 104) => arm(a, b, <g transform="translate(0 -14)"><Torta s={0.8} /></g>);
const WHO: Record<string, [Spec, string]> = { v: [VINCE_FRESH, "vince"], r: [RASMID, "rasmid"], d: [DEZ_FRESH, "dez"] };
const guys = (c: Ctx, at: Record<string, number>, p: (k: string) => Partial<Pose>) => ["v", "r", "d"].map((k) => <P key={k} s={WHO[k][0]} T={c.T} p={{ x: at[k], y: 932, turn: 0, mood: "neutral", ...REST, ...say(c, WHO[k][1]), ...p(k) }} />);
const LADY: Record<string, [Spec, string]> = { w: [WIFE, "wife"], b: [BRENDA, "brenda"], t: [TASHA, "tasha"] };
const ladies = (c: Ctx, p: (k: string) => Partial<Pose>, skip = "") => ["t", "b", "w"].filter((k) => !skip.includes(k)).map((k) => <P key={k} s={LADY[k][0]} T={c.T} p={{ x: WOMEN[k as "b"], y: 932, scale: k === "w" ? 1 : BIG, turn: 0.35, look: [0.6, 0], mood: "smug", ...HIPS, ...say(c, LADY[k][1]), ...p(k) }} />);

const wink = (c: Ctx) => { const { b, t, T } = c, id = b.id, w = id === "heyVatos" ? t - 0.7 - len("r12") : -1, shut = (w > 0.25 && w < 0.55) || (w > 0.8 && w < 1.1);
  return <Barbershop t={T} bird="sill">{id === "realVoice" && <g transform={`translate(960 560) rotate(${Math.floor(T * 12) * 1.4})`} opacity={0.55}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-100,-1500 L100,-1500z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>}
    {guys(c, RING, (k) => k === "r" ? { x: 960 } : { turn: k === "v" ? 0.5 : -0.5, look: [k === "v" ? 0.8 : -0.8, 0], mood: id === "heyVatos" ? "neutral" : id === "faking" && k === "d" ? "suspicious" : "shock", armR: k === "v" ? torta() : REST.armR }).filter((e) => e.key !== "r")}
    <P s={RASMID_WINK} T={T} p={{ x: 960, y: 932, turn: id === "faking" || id === "wholeTime" ? 0.4 : 0, look: id === "faking" || id === "wholeTime" ? [0.7, 0] : [0, 0], mood: id === "heyVatos" ? "happy" : id === "realVoice" ? "proud" : "smug", ...REST, ...say(c, "rasmid"), flags: { wink: shut }, ...(shut ? { tilt: 7 } : {}), ...(id === "realVoice" ? { armL: arm(70 + Math.sin(t * 5) * 8, 40), armR: arm(70 + Math.sin(t * 5) * 8, 40) } : id === "heyVatos" ? { armR: arm(36, 108 + (w < 0 ? Math.sin(t * 8) * 8 : 0)) } : {}) }} /></Barbershop>; };
const lunch = (c: Ctx) => { const { b, t, T } = c, id = b.id, eat = id === "bigTorta" && t < 1.4;
  return <Barbershop t={T} bird="sill">{guys(c, RING, (k) => k === "v" ? { turn: id === "bigger" ? 0 : 0.3, mood: id === "bigger" ? "smug" : id === "nobody" ? "proud" : eat ? "bliss" : "happy", armR: eat ? arm(20, 132 + Math.sin(t * 10) * 6, <g transform="translate(-30 -10)"><Torta s={0.8} /></g>) : torta(), ...(eat ? { mouth: Math.floor(t * 6) % 2 ? "A" : "M" } : {}) }
    : k === "d" ? { turn: -0.4, mood: id === "sandwich" ? "suspicious" : id === "thenI" ? "proud" : "neutral", ...(id === "thenI" ? { armL: arm(80, 40), armR: arm(80, 40) } : {}) }
    : { turn: id === "bigTorta" ? -0.5 : id === "hotWife" ? 0 : 0.4, mood: id === "hotWife" ? "smug" : id === "noFoo" ? "happy" : "neutral", ...(id === "hotWife" ? { armL: arm(70, 60), armR: arm(70, 60) } : id === "noFoo" ? { armL: arm(66 + Math.sin(t * 5) * 8, 30), armR: arm(66 + Math.sin(t * 5) * 8, 30) } : {}) })}</Barbershop>; };

const title = (c: Ctx) => { const { t, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-515,-62 H515 L482,0 L515,62 H-515 L-482,0z" : "M-600,-62 H600 L562,0 L600,62 H-600 L-562,0z"} fill="#c94438" lift={14} /><Letters x={0} y={tall ? 26 : 32} size={tall ? 70 : 84} fill="#fbf3de" lift={5}>THE TORTA CHAMPIONSHIP</Letters></g>}</g>; };

/** The shop, dressed for a title fight. */
const Ring: React.FC<{ c: Ctx; children: React.ReactNode }> = ({ c, children }) => <Barbershop t={c.T} bird="none"><Night o={0.5} />
  {[[RING.v, -70], [RING.r, 0], [RING.d, 70]].map(([x, dx], i) => <path key={i} d={`M${x + dx - 26},-400 L${x - 190},932 H${x + 190} L${x + dx + 26},-400z`} fill="#fff1b0" opacity={0.17} />)}
  {[660, 740, 820].map((y, i) => <path key={y} d={`M400,${y} Q960,${y + 14} 1420,${y}`} fill="none" stroke={["#c22f3a", "#fbf3de", "#3b6fb5"][i]} strokeWidth={14} />)}
  {[400, 1420].map((x) => <g key={x}><Cut d={rect(x - 16, 620, 32, 312, 6)} fill="#4a4656" lift={5} /><Cut d={rect(x - 24, 606, 48, 34, 8)} fill="#f2c53d" lift={4} /></g>)}
  {children}<g transform={`translate(1110 ${lerp(-300, 330, ramp(c.b.id === "contest" ? c.t : 9, 0.3, 1))})`}><Mic /></g></Barbershop>;
const ref = (c: Ctx, x = RING.g, ring = false): React.ReactNode => <P s={GUS_REF} T={c.T} p={{ x, y: 932, turn: -0.2, mood: "neutral", look: [0, 0], ...REST, ...say(c, "gus"), armR: arm(30, 100, <g transform="translate(0 -20)"><Bell hit={ring && Math.floor(c.t * 8) % 2 === 0} /></g>) }} />;
const ring = (c: Ctx) => { const { b, t } = c, id = b.id;
  return <Ring c={c}>{guys(c, RING, (k) => id === "contest" ? { mood: "proud", armL: arm(140, 30), armR: arm(140, 30), y: 932 - Math.abs(Math.sin(t * 6 + RING[k as "v"])) * 26 } : k === "d" ? { mood: id === "pickedUp" ? "bliss" : "neutral", turn: -0.2 } : k === "v" ? { mood: id === "normal" ? "deadpan" : "neutral", turn: 0.3, look: [0.8, 0] } : { mood: "smug" })}{ref(c, RING.g, id === "roundOne" && t < 0.8)}</Ring>; };
const fight = (c: Ctx) => { const { t } = c, w = Math.sin(t * 16) * 6;
  return <Ring c={c}>{guys(c, { v: 690, r: 960, d: 1230 }, (k) => k === "r" ? { mood: "deadpan", look: [0, 0] } : { turn: k === "v" ? 0.7 : -0.7, mood: "angry", armL: k === "v" ? arm(82 + w, 10) : arm(50 + w, 96), armR: k === "d" ? arm(82 - w, 10) : arm(50 - w, 96) })}{ref(c)}</Ring>; };

/** Memories, all of them pink. */
const Pink: React.FC<{ c: Ctx; children: React.ReactNode }> = ({ c, children }) => <g><Sunburst t={c.T} a="#d9738a" b="#e58a9d" /><Hearts t={c.T} w={c.tall ? 1000 : 1840} h={c.tall ? 1900 : 1080} />{children}</g>;
const flashV = (c: Ctx) => { const { t, T, tall } = c, y = tall ? 560 : 470, sq = t > 0.5, w = Math.sin(t * 18) * 10, day = t < 2.3 ? "MON" : "WED", x = tall ? 0 : -300;
  return <Pink c={c}><g transform={`translate(${x} ${y}) scale(${tall ? 1.35 : 1.3})`}>
    <P s={BRENDA} T={T} p={{ x: 0, y: -70, scale: 1.2, turn: 0, mood: "bliss", tilt: sq ? Math.sin(t * 6) * 5 : 0, ...(sq ? {} : { armL: arm(80, 20), armR: arm(80, 20) }) }} />
    <P s={VINCE_FRESH} T={T} p={{ x: sq ? Math.sin(t * 6) * 5 : 300, y: 40, scale: 0.68, squash: sq ? 1.12 : 1, turn: sq ? 0 : -0.6, mood: sq ? "shock" : "happy", look: [0, 0], ...(sq ? { armL: arm(100 + w, 40), armR: arm(100 - w, 40) } : REST) }} />
    {sq && <g transform={`translate(${Math.sin(t * 6) * 5} 0)`}><Cut d="M-146,-196 Q-170,-60 -40,-52 L60,-58 L58,-98 L-40,-98 Q-96,-110 -92,-200z" fill="#1f7a5c" lift={6} /><Cut d={oval(74, -78, 30, 26)} fill="#f0c4a4" lift={3} /><Cut d="M146,-196 Q170,-36 40,-22 L-60,-26 L-58,-66 L40,-66 Q96,-84 92,-200z" fill="#24896a" lift={6} /><Cut d={oval(-74, -46, 30, 26)} fill="#f0c4a4" lift={3} /></g>}</g>
    <g transform={`translate(${tall ? 0 : 520} ${tall ? -620 : -60}) rotate(${t > 2.3 && t < 2.5 ? 8 : 4}) scale(1.25)`}><Cut d={rect(-170, -150, 340, 320, 16)} fill="#fbf3de" lift={9} /><Cut d={rect(-170, -150, 340, 84, 16)} fill="#c22f3a" lift={3} /><Letters x={0} y={92} size={150} fill="#2c2833" lift={0}>{day}</Letters></g></Pink>; };
const flashD = (c: Ctx) => { const { t, T, tall } = c, up = pop(t, 0.3, 0.25), b = Math.sin(t * 5) * 8, k = tall ? 1.25 : 0.98;
  return <Pink c={c}><g transform={`translate(0 ${tall ? 800 : 500}) scale(${k})`}>
    <P s={TASHA} T={T} p={{ x: -60, y: 0, scale: BIG, turn: 0.1, look: [0.4, -0.6], mood: "smug", armL: arm(46, -92), armR: up > 0.3 ? arm(122, 34) : arm(90, 0) }} />
    <g transform={`translate(${lerp(300, 196, up)} ${lerp(0, -372, up) + b})`}><P s={DEZ_FRESH} T={T} p={{ x: 0, y: 0, scale: 0.98, turn: -0.2, mood: up > 0.5 ? "bliss" : "happy", armL: arm(100, 30), armR: arm(100, 30) }} /></g>
</g></Pink>; };
const flashR = (c: Ctx) => { const { t, T, tall } = c, on = t > 4.9, f = on && Math.floor(t * 8) % 2 === 0, g = tall ? 640 : 480, w = tall ? 1080 : 1920;
  return <Pink c={c}>{[-1, 1].map((k) => <g key={k}>{f && <path d={oval(k * w * 0.33, g - 250, 260, 170)} fill="#fff0a0" opacity={0.6} />}<Lowrider x={k * w * 0.33} y={g - 130} s={tall ? 1.15 : 1.5} hop={f ? 1 : 0} t={T} /></g>)}
    <g transform={`translate(${lerp(-w * 0.34, w * 0.2, Math.min(1, t / 6.6))} ${g}) scale(${tall ? 1.6 : 1.55})`}><P s={WIFE} T={T} p={{ x: 0, y: 0, walk: t * 2, turn: 0.3, look: [0, 0], mood: "smug", tilt: Math.sin(t * 6) * 5, armL: HIPS.armL, armR: arm(30 + Math.sin(t * 6) * 16, 20) }} /></g>
    {[[-300, -260], [280, -330], [380, 40], [-420, 80]].map(([x, y], i) => <Sparkle key={i} x={x * (tall ? 1 : 1.6)} y={y} s={Math.abs(Math.sin((t + i * 0.4) * 3)) * 1.6} r={t * 50} />)}</Pink>; };
const pomona = (c: Ctx) => { const { t, T, tall } = c, f = Math.floor(t * 8) % 2, g = tall ? 560 : 300;
  return <g><path d={rect(-1200, -1200, 2400, 2400)} fill="#26305c" />{[...Array(16)].map((_, i) => <circle key={i} cx={((i * 397) % 1900) - 950} cy={((i * 211) % 700) - (tall ? 900 : 520)} r={5} fill="#fbf3de" />)}
    {[-820, -560, -300, 220, 500, 800].map((x, i) => <g key={x}><Cut d={rect(x - 120, g - 330 - (i % 3) * 70, 240, 700, 4)} fill={["#3d4678", "#4a3f70", "#354a74"][i % 3]} lift={5} />{[0, 1, 2, 3].map((j) => <rect key={j} x={x - 70 + (j % 2) * 90} y={g - 270 + Math.floor(j / 2) * 90} width={44} height={50} fill={(i + j + f) % 3 ? "#f6d77a" : "#2b3260"} />)}</g>)}
    <Cut d={rect(-1200, g, 2400, 1400)} fill="#4a4656" lift={0} />
    <g transform={`translate(${tall ? 0 : -560} ${tall ? -330 : -40})`}><Cut d={rect(-10, 60, 20, 600)} fill="#9aa0ac" lift={3} /><Cut d={rect(-230, -110, 460, 190, 18)} fill="#2f7d4f" lift={8} /><Letters x={0} y={-22} size={86} fill="#fbf3de" lift={0}>LYNWOOD</Letters><Letters x={0} y={48} size={46} fill="#fbf3de" lift={0}>CITY LIMIT</Letters></g>
    {f === 0 && [[-1, 0], [1, 0]].map(([k], i) => <path key={i} d={oval((tall ? 0 : 260) + k * 360, g - 20, 150, 110)} fill="#ffcf4a" opacity={0.45} />)}
    <Lowrider x={tall ? 0 : 260} y={g + 110} s={tall ? 1.6 : 1.9} hop={f ? 1 : 0} t={T} /></g>; };

const arrive = (c: Ctx) => { const { t, T } = c;
  return <Barbershop t={T} bird="none" doorOpen={1}><rect x={8} y={234} width={160} height={576} fill="#fff3c0" /><g transform={`translate(420 480) rotate(${Math.floor(T * 12) * 1.2})`} opacity={0.45}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-90,-1300 L90,-1300z" fill="#ffd9e0" transform={`rotate(${i * 30})`} />)}</g>
    {["w", "t", "b"].map((k, i) => { const p = ramp(t, i * 0.3, 1.8 + i * 0.3), x = lerp(-420, WOMEN[k as "b"], p); return <P key={k} s={LADY[k][0]} T={T} p={{ x, y: 932, scale: k === "w" ? 1 : BIG, walk: p < 1 ? t * 1.8 : undefined, turn: 0.4, look: [0.5, 0], mood: "smug", tilt: Math.sin(t * 2.4 + i) * 5, ...HIPS }} />; })}
    {[[330, 330], [700, 300], [960, 420], [480, 640]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.4) * 3)) * 1.4} r={t * 50} />)}
    {guys(c, MEN, (k) => ({ turn: -0.6, look: [-0.9, 0], mood: k === "r" ? "bliss" : "shock" }))}</Barbershop>; };

const face = (c: Ctx) => { const { b, t } = c, id = b.id;
  return <Barbershop t={c.T} bird="none">{ladies(c, (k) => k === "w" ? { mood: id === "isW" ? "happy" : "smug", turn: id === "isW" || id === "gossip" ? (id === "gossip" ? 0 : 0.5) : 0.2, look: id === "gossip" ? [0, 0] : [0.7, 0], ...(id === "gossip" ? { armR: arm(60, 100) } : {}) } : id === "smallest" && k === "b" ? { armR: arm(58, 100) } : id === "neverAgain" && k === "b" ? { turn: 0, look: [0, 0] } : {})}
    {guys(c, MEN, (k) => k === "r" ? { turn: -0.5, look: [-0.8, 0], mood: id === "isW" ? (t > 1.6 ? "bliss" : "proud") : "smug", ...(id === "isW" ? { armL: arm(70, 30) } : {}) } : { turn: id === "whatContest" ? 0 : -0.5, look: id === "whatContest" ? [0.8, -0.3] : [-0.8, 0], mood: id === "knowEach" ? "shock" : "nervous", armR: k === "v" ? torta() : REST.armR })}</Barbershop>; };
const gulp = (c: Ctx) => { const { b, t } = c, ok = b.id === "thankGod", look: [number, number] = b.id === "gulp" ? (t < 1.1 ? [t < 0.6 ? -0.8 : 0.8, 0] : [0, 0.9]) : [-0.7, 0];
  return <Barbershop t={c.T} bird="none">{ladies(c, () => ({}))}{guys(c, MEN, (k) => k === "r" ? { mood: "smug", turn: 0.5, look: [0.8, 0] } : { turn: ok ? 0 : -0.1, look: ok ? [0, 0] : look, mood: ok ? "bliss" : "nervous", armL: ok ? REST.armL : arm(16, 58), armR: k === "v" ? (ok ? torta() : arm(10, 74, <g transform="translate(-58 0)"><Torta s={0.8} /></g>)) : ok ? REST.armR : arm(16, 58) })}</Barbershop>; };
const judge = (c: Ctx) => { const { b } = c, id = b.id, love = id === "stillMarried";
  return <Barbershop t={c.T} bird="none">{love && <g transform="translate(1010 560)"><Hearts t={c.T * 2 + 3} w={1100} h={900} n={16} /></g>}{ladies(c, (k) => love && k === "w" ? { mood: "bliss", turn: 0.5, armR: arm(60, 30) } : (id === "twoDollars" && k === "b") || (id === "momsHouse" && k === "t") || ((id === "owned" || id === "burned") && k === "w") ? { mood: id === "burned" ? "deadpan" : "suspicious", armR: arm(60, 96) } : { mood: "happy" })}
    {guys(c, MEN, (k) => k === "r" ? { turn: -0.5, look: [-0.7, 0], mood: id === "barely" ? "angry" : id === "iDid" ? "proud" : love ? "bliss" : id === "owned" || id === "burned" ? "nervous" : "smug", ...(id === "barely" ? { armL: arm(70, 60), armR: arm(70, 60) } : love ? { armL: arm(60, 30) } : {}) } : { turn: -0.3, look: [-0.6, 0], mood: "sad", armR: k === "v" ? torta() : REST.armR })}</Barbershop>; };
const BELT = <g transform="translate(1575 796)"><Belt w={620} a="WORLD'S SMALLEST" b="TIPPERS" /></g>;
const award = (c: Ctx) => { const { t } = c, at = 0.7 + len("g02") + 0.1, on = pop(t, at, 0.2);
  return <Barbershop t={c.T} bird="none">{ladies(c, () => ({ mood: "proud" }))}{guys(c, MEN, (k) => k === "r" ? { mood: t > at ? "happy" : "smug", turn: 0.5, look: [0.8, 0.2] } : { mood: t > at ? "sad" : "nervous", turn: 0, look: t > at ? [0, 0.8] : [0.5, 0], armR: k === "v" ? torta(60, 100) : REST.armR })}
    <P s={GUS_REF} T={c.T} p={{ x: 1970, y: 932, turn: -0.6, mood: "happy", ...REST, ...say(c, "gus") }} />{on > 0 && <g transform={`translate(1575 796) scale(${on})`}><Belt w={620} a="WORLD'S SMALLEST" b="TIPPERS" /></g>}</Barbershop>; };
const take = (c: Ctx) => { const { b, t } = c, id = b.id, got = id === "theTorta" && t > 0.35;
  return <Barbershop t={c.T} bird="none"><P s={TASHA} T={c.T} p={{ x: 320, y: 932, scale: BIG, turn: 0.4, mood: "happy", ...HIPS }} /><P s={WIFE} T={c.T} p={{ x: 640, y: 932, turn: 0.4, mood: "happy", ...HIPS }} />
    {guys(c, { r: 890, v: 1570, d: 1810 }, (k) => k === "r" ? { mood: "smug", turn: 0.5 } : { mood: k === "v" ? (id === "relation" ? "sad" : got ? "shock" : "nervous") : "sad", turn: -0.4, look: [-0.6, got ? 0.3 : 0], armL: k === "v" && !got ? arm(34, 100, <g transform="translate(0 -14)"><Torta s={0.8} /></g>) : REST.armL })}
    <P s={BRENDA} T={c.T} p={{ x: 1210, y: 932, scale: BIG, turn: got ? 0 : 0.5, look: got ? [0, 0] : [0.7, 0], mood: "smug", ...HIPS, ...say(c, "brenda"), ...(got ? { armR: torta(40, 100) } : {}) }} /></Barbershop>; };
const alone = (c: Ctx) => { const { b, t } = c, id = b.id, away = id === "missHer" && t < 0.7;
  return <Barbershop t={c.T} bird="none"><P s={WIFE} T={c.T} p={{ x: 880, y: 932, turn: 0.4, mood: "happy", armL: HIPS.armL, armR: arm(60, 30) }} />{guys(c, MEN, (k) => k === "r" ? { x: 1130, mood: "smug", turn: id === "goHome" && t < 2 ? 0.4 : -0.5, look: [id === "goHome" && t < 2 ? 0.7 : -0.8, 0], armL: arm(56, 34) } : { mood: "sad", turn: away ? -0.6 : 0, look: [away ? -0.9 : 0, k === "d" ? 0 : 0.2] })}{BELT}</Barbershop>; };
const windowS = (c: Ctx) => <Barbershop t={c.T} bird="none"><BarberChair x={960} />{guys(c, MEN, () => ({ mood: "shock", turn: -0.6, look: [-0.9, -0.1] })).filter((e) => e.key !== "r")}{BELT}</Barbershop>;
const street = (c: Ctx) => { const { t, T } = c, walk = t * 1.6, dx = t * 16;
  return <Exterior t={9} car={false}><VinceShop /><Night o={0.24} fill="#d8602c" />
    <g transform={`translate(${dx} 0)`}><P s={BRENDA} T={T} p={{ x: 1230, y: 940, scale: BIG, walk, turn: -0.3, mood: "bliss", armL: arm(30, 60), armR: torta(30, 104) }} /><P s={TASHA} T={T} p={{ x: 630, y: 940, scale: BIG, walk, turn: 0.4, mood: "proud", armL: HIPS.armL, armR: arm(66, 14) }} />
      <P s={GUS} T={T} p={{ x: 930, y: 962, walk: walk + 0.5, turn: 0, look: [0, 0], mood: "smug", ...say(c, "gus"), armL: arm(40, 60), armR: arm(40, 60) }} /><Pigeon x={1470} y={960} t={T} walk dir={1} scale={1.1} /></g></Exterior>; };
const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 168)), swap = pop(t, 2.4, 0.25), dance = (i: number): Partial<Pose> => ({ turn: n % 2 ? 0.4 : -0.4, lean: n % 2 ? 5 : -5, armL: arm(n % 2 ? 150 : 40, 30), armR: arm(n % 2 ? 40 : 150, 30), mood: i % 2 ? "proud" : "bliss" }), hop = n % 2 ? -24 : 0;
  return <g><Sunburst t={T} a="#a8324a" b="#b83d56" /><g transform={`scale(${pop(t, 0.05, 0.3)})`}><Letters x={0} y={tall ? -600 : -320} size={tall ? 170 : 170} fill="#fbf3de" lift={9} rot={-2}>TAG YOUR EX</Letters></g>
    {swap > 0 && <g transform={`translate(0 ${tall ? -430 : -180}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 104 : 104} fill="#ffd84a" lift={8}>{tall ? "ACTUALLY, DON'T" : "ACTUALLY, DON'T"}</Letters></g>}
    {[BRENDA, GUS, TASHA].map((s, i) => <P key={s.id} s={s} T={T} p={{ x: (i - 1) * (tall ? 340 : 470), y: (tall ? 330 : 520) + hop, scale: tall ? 0.98 : 1.1, ...dance(i) }} />)}
    {tall && [VINCE_FRESH, DEZ_FRESH, RASMID, WIFE].map((s, i) => <P key={s.id} s={s} T={T} p={{ x: (i - 1.5) * 255, y: 860 - hop / 2, scale: 0.82, ...dance(i + 1), mood: i < 2 ? "sad" : "proud" }} />)}</g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { wink, lunch, title, ring, fight, flashV, flashD, flashR, pomona, arrive, face, gulp, judge, award, take, alone, window: windowS, street, endCard, black: () => null };
