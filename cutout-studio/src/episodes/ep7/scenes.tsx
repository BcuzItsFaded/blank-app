import React from "react";
import { lerp, pop, ramp, rnd } from "../../engine/motion";
import { bleepAt, mouthAt } from "../../engine/timeline";
import { Character, Pose, Spec } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers, Tuft } from "../../rig/props";
import { BarberChair, Exterior } from "../../sets/Barbershop";
import { Lights, SleighRide, Tree, XmasShop } from "../../sets/Christmas";
import { Night } from "../../sets/Fire";
import { Room, Sunburst, VinceShop } from "../../sets/Places";
import { Precip } from "../../sets/Weather";
import { Sparkle } from "../ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { MOM } from "../pilot/cast";
import { arm, Ctx, REST, scenes as pilot } from "../pilot/scenes";
import { len, voices } from "./beats";
import { Gift, GUS_ROBE, MRS, NaughtyList, Nog, SANTA, SANTA_CAPE, SANTA_JAW, SANTA_JAW_CAPE, Wine } from "./cast";

const say = ({ b, t }: Ctx, who: string): Partial<Pose> => ({ mouth: mouthAt(b, who, t, voices), censored: bleepAt(b, who, t, voices), tilt: b.speaker === who ? Math.sin(t * 7) * 2.5 : 0 });
const P: React.FC<{ s: Spec; T: number; p: Pose }> = ({ s, T, p }) => <Character s={s} time={T} p={p} />;
const Rays: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g transform={`translate(${x} ${y}) rotate(${Math.floor(t * 12) * 1.5})`} opacity={0.5}>{[...Array(12)].map((_, i) => <path key={i} d="M0,0 L-80,-1100 L80,-1100z" fill="#ffe89a" transform={`rotate(${i * 30})`} />)}</g>;
const Step: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 822)`}><Cut d={rect(-100, 0, 200, 112, 8)} fill="#8c5a3c" lift={6} /><Cut d={rect(-110, -6, 220, 22, 8)} fill="#f4ead2" lift={4} /></g>;
const CUP = arm(34, 100, <Nog />), BOTTLE = arm(34, 100, <Wine />);
/** On the counter, next to somebody's drink. */
const Bird: React.FC<{ T: number; dip?: boolean; rot?: number; still?: boolean }> = ({ T, dip, rot = 0, still }) => <g><g transform="translate(1590 616) scale(1.15)"><Nog /></g><Pigeon x={1478} y={640} scale={1.35} dir={1} t={still ? 0.5 : T} toupee rot={dip ? 26 : rot} /></g>;

const eve = ({ t, T }: Ctx) => <Exterior t={T} snow car={false}><VinceShop snow /><Night o={0.5} />
  <path d="M582,442h476v286h-476z M1194,466h132v210h-132z" fill="#ffd98a" opacity={0.55} /><Lights t={T} x={380} y={176} w={1160} n={7} /><Lights t={T} x={1640} y={84} w={980} n={6} />
  <Precip kind="snow" t={t} x={-300} y={-600} w={3100} h={2000} n={160} /></Exterior>;

const nog = (c: Ctx) => { const { b, t, T } = c, id = b.id;
  const d: Pose = { x: 660, y: 932, turn: 0.5, mood: "proud", ...REST, armR: CUP, ...say(c, "dez") }, r: Pose = { x: 1260, y: 932, turn: -0.5, mood: "suspicious", ...REST, armL: CUP, ...say(c, "rasmid") }, v: Pose = { x: 960, y: 932, turn: 0, mood: "bliss", ...REST, armR: CUP, tilt: Math.sin(t * 2) * 6 };
  if (id === "whatsIn") r.look = t < 0.9 ? [-0.3, 0.8] : [-0.8, 0];
  if (id === "egg") { d.mood = "happy"; d.turn = 0.2; }
  if (id === "tequila") { d.mood = t < 0.6 ? "nervous" : "proud"; d.turn = 0; d.look = [t < 0.6 ? 0.8 : 0, 0]; }
  if (id === "howMuch") r.mood = "deadpan";
  if (id === "one") { d.mood = t < 0.7 ? "nervous" : "proud"; d.turn = 0; d.look = [t < 0.7 ? -0.7 : 0, 0]; }
  const dip = id === "birdDrinks" && t > 0.2 && t < 1.05, hic = id === "birdDrinks" && t > 1.2 && t < 1.4;
  return <XmasShop t={T}><Bird T={T} dip={dip} rot={hic ? -14 : id === "birdDrinks" && t > 1.4 ? Math.sin(t * 5) * 10 : 0} />{id !== "birdDrinks" && <><P s={DEZ_FRESH} T={T} p={d} /><P s={RASMID} T={T} p={r} /></>}<P s={VINCE_FRESH} T={T} p={v} /></XmasShop>; };

const title = (c: Ctx) => { const { t, T, tall } = c, on = pop(t, (60 / 168) * 13, 0.22);
  return <g>{pilot.title(c)}<Precip kind="snow" t={T} x={-1000} y={-1000} w={2000} h={2000} n={90} />{on > 0 && <g transform={`translate(0 ${tall ? 862 : 452}) rotate(-2) scale(${on})`}><Cut d={tall ? "M-515,-62 H515 L482,0 L515,62 H-515 L-482,0z" : "M-560,-62 H560 L522,0 L560,62 H-560 L-522,0z"} fill="#c94438" lift={14} /><Letters x={0} y={32} size={tall ? 92 : 96} fill="#fbf3de" lift={5}>THE NAUGHTY LIST</Letters></g>}</g>; };

const gift = (c: Ctx) => { const { b, t, T } = c, id = b.id, mine = id !== "secret" || t > 0.7 + len("v01") - 0.3, open = id === "gracias", jit = mine && !open ? (Math.floor(t * 12) % 2 ? 5 : -5) : 0;
  const box = <g transform={`translate(${jit} -22) rotate(${jit * 0.7})`}><Gift /></g>;
  const v: Pose = { x: 960, y: 932, turn: 0.4, mood: "proud", ...REST, ...say(c, "vince"), armR: mine ? arm(20, 20) : arm(44, 40, box) }, r: Pose = { x: 1260, y: 932, turn: -0.4, mood: "neutral", ...REST, ...say(c, "rasmid"), armL: mine && !open ? arm(40, 96, box) : arm(20, 12) };
  if (id === "vibrating") { r.turn = 0; r.mood = t < 1.2 ? "nervous" : "suspicious"; r.look = t < 1.2 ? [-0.5, 0.9] : [-0.8, 0]; }
  if (id === "speeds") { v.turn = 0.2; v.mood = "smug"; v.armL = arm(120, 40); }
  if (id === "notOpening") { r.turn = 0.3; r.mood = "nervous"; r.look = [0.8, 0]; }
  if (id === "clippers") { v.mood = "shock"; v.armL = arm(70, 110); v.armR = arm(70, 110); }
  if (open) { r.mood = t < 0.6 ? "shock" : "happy"; r.turn = -0.2; r.look = [-0.5, t < 0.7 ? 0.6 : 0]; r.armL = arm(44, 96, <g><Clippers on t={t} /><Cut d="M0,22 C-34,2 -38,42 0,28 C38,42 34,2 0,22z" fill="#d8342c" lift={3} /></g>); v.mood = "proud"; }
  return <XmasShop t={T}><Bird T={T} still={id === "birdLook" && t < 0.5} />{id !== "birdLook" && <P s={RASMID} T={T} p={r} />}<P s={VINCE_FRESH} T={T} p={v} /><P s={DEZ_FRESH} T={T} p={{ x: 660, y: 932, turn: 0.5, mood: "happy", ...REST, armR: CUP }} /></XmasShop>; };

const mom = (c: Ctx) => { const { b, t, T } = c, id = b.id, here = ramp(t, 0, 0.6);
  const m: Pose = { x: id === "wrapping" ? lerp(150, 520, here) : 520, y: 932, walk: id === "wrapping" && t < 0.6 ? t * 5 : undefined, turn: id === "thePresent" ? 0 : 0.4, mood: "smug", ...REST, ...say(c, "mom"), armR: BOTTLE };
  if (id === "thePresent") { m.look = [0, 0]; m.mood = "deadpan"; if (t > 0.5 + len("m02") + 0.2) { m.armR = arm(108, 62, <Wine />, 150); m.mood = "bliss"; } }
  return <XmasShop t={T} doorOpen={id === "wrapping" ? 1 - ramp(t, 0.6, 0.9) : 0}><P s={MOM} T={T} p={m} /><P s={VINCE_FRESH} T={T} p={{ x: 860, y: 932, turn: -0.5, mood: "happy", ...REST, ...say(c, "vince"), look: [-0.6, id === "wine" ? 0.7 : 0] }} /><P s={RASMID} T={T} p={{ x: 1260, y: 932, turn: -0.4, mood: "neutral", ...REST }} /></XmasShop>; };

const burst = (c: Ctx) => { const { b, t, T } = c, id = b.id, in_ = id === "hoHo" ? pop(t, 0, 0.2) : 1, down = id === "hush" && t > 0.7;
  const s: Pose = { x: 340, y: 932, scale: 1.04, turn: 0.2, look: [0.5, 0], mood: id === "hoHo" ? "nervous" : "sad", squash: 0.9 + in_ * 0.1, ...REST, ...say(c, "santa") };
  if (id === "hoHo") { s.armL = arm(30, 118); s.armR = arm(30, 118); s.x += Math.floor(t * 12) % 2 ? 4 : -4; }
  if (id === "allOfIt") { s.turn = 0.3; s.mood = "deadpan"; s.armR = arm(60, 108); }
  if (id === "forty") { s.turn = 0; s.look = [0, 0.2]; }
  if (id === "myChin") { s.mood = "angry"; s.turn = 0.1; s.armR = arm(50, 124); }
  const hush: Partial<Pose> = { mood: id === "hush" || id === "seenWhat" ? "nervous" : id === "isSanta" ? "shock" : id === "myChin" ? "happy" : "neutral", look: id === "hush" ? (down ? [-0.6, 0.95] : [0, 0]) : [-0.8, 0], turn: -0.4 };
  const r: Pose = { x: 1260, y: 932, ...REST, ...hush, ...say(c, "rasmid") };
  return <XmasShop t={T} doorOpen={id === "hoHo" ? 1 : 0}>
    <P s={DEZ_FRESH} T={T} p={{ x: 960, y: 932, ...REST, armR: CUP, ...hush }} /><P s={VINCE_FRESH} T={T} p={{ x: 1560, y: 932, ...REST, ...hush }} /><P s={RASMID} T={T} p={r} /><P s={SANTA} T={T} p={s} />
    {id === "hoHo" && <g>{[[250, 690], [420, 700], [300, 420]].map(([x, y], i) => <Cut key={i} d={`M${x - 40},${y} q40,-34 80,0 q-40,14 -80,0z`} fill="#fbf8ee" lift={3} />)}<Precip kind="snow" t={t * 3} x={-60} y={200} w={760} h={740} n={70} /></g>}</XmasShop>; };

const chairSet = (c: Ctx, santa: React.ReactNode, over: { r?: Partial<Pose>; m?: Partial<Pose>; v?: Partial<Pose>; d?: Partial<Pose> } = {}) => { const { T } = c;
  return <XmasShop t={T}><BarberChair x={960} />{santa}<Step x={600} />
    <P s={RASMID} T={T} p={{ x: 600, y: 822, turn: 0.4, mood: "neutral", ...REST, ...say(c, "rasmid"), ...over.r }} />
    <P s={DEZ_FRESH} T={T} p={{ x: 1890, y: 932, turn: -0.4, mood: "neutral", ...REST, armL: CUP, ...say(c, "dez"), ...over.d }} /><P s={VINCE_FRESH} T={T} p={{ x: 1640, y: 932, turn: -0.4, mood: "neutral", ...REST, ...say(c, "vince"), ...over.v }} />
    <P s={MOM} T={T} p={{ x: 1360, y: 932, turn: -0.4, mood: "smug", ...REST, armR: BOTTLE, ...say(c, "mom"), ...over.m }} /></XmasShop>; };
const chair = (c: Ctx) => { const { b, t, T } = c, id = b.id, list = ["naughty", "arson"].includes(id);
  const s: Pose = { x: 960, y: 896, seated: true, turn: 0, mood: "neutral", look: [0, 0], ...say(c, "santa") };
  if (id === "bigMan") { s.look = [-0.7, 0]; s.mood = "sad"; } if (id === "chimney") s.mood = "proud"; if (id === "asleep") s.mood = "sad";
  if (list) { s.mood = "suspicious"; s.look = id === "arson" && t > 0.4 + 2.6 ? [0.9, 0] : [0, 0]; s.armR = arm(54, 86, <g transform="translate(84 -44)"><NaughtyList /></g>); }
  return chairSet(c, <P s={SANTA_CAPE} T={T} p={s} />, { r: id === "bigMan" ? { mood: "smug", armR: arm(80, 30, <Clippers />) } : { armR: arm(40, 96, <Clippers />) }, m: id === "theyAll" ? { turn: 0, look: [-0.6, 0], armL: arm(40, 80) } : list ? { x: 1440 } : {}, d: id === "forWhat" ? { mood: "shock", turn: -0.2 } : {}, v: id === "iDo" ? { mood: t < 1 ? "nervous" : "sad", turn: 0, look: [0, t < 1 ? 0 : 0.7] } : id === "forWhat" ? { mood: "nervous", look: [0.8, 0] } : {} }); };

const shave = (c: Ctx) => { const { t, T } = c, off = t > 3.4;
  return chairSet(c, <g><P s={off ? SANTA_JAW_CAPE : SANTA_CAPE} T={T} p={{ x: 960, y: 896, seated: true, turn: off ? 0.9 : 0, mood: "bliss", look: [0, 0] }} />
    <g transform="translate(960 930)">{[...Array(26)].map((_, i) => t > i * 0.12 && <g key={i} transform={`translate(${(rnd(i) - 0.5) * 420} ${-Math.floor(i / 6) * 44 - rnd(i + 5) * 20}) scale(${1 + rnd(i + 2) * 0.7})`}><Tuft fill="#fdfaf0" /></g>)}</g>
    {!off && [...Array(12)].map((_, i) => { const p = (t * 1.3 + rnd(i)) % 1; return <g key={i} transform={`translate(${800 + rnd(i + 3) * 320} ${600 + p * 300}) rotate(${p * 300 + i * 50}) scale(${0.5 + rnd(i + 8) * 0.4})`}><Tuft fill="#fdfaf0" /></g>; })}</g>,
  { r: { mood: "suspicious", turn: 0.7, look: [0.9, 0.2], armR: off ? arm(46, 96, <Clippers />) : arm(96 + Math.sin(t * 24) * 7, 6, <Clippers on t={t} />, 60) }, m: { mood: "neutral", look: [-0.8, 0] } }); };

const jaw = (c: Ctx) => { const { b, t, T } = c, id = b.id, gone = id === "merry";
  const s: Pose = { x: 960, y: 896, seated: true, turn: 0, mood: "smug", look: [0, 0], ...say(c, "santa") };
  if (id === "howLook") { s.turn = t < 0.8 ? 0.8 : 0; s.mood = t < 1.6 ? "smug" : "proud"; } if (id === "butThe") { s.mood = "nervous"; s.look = [0.5, 0.7]; } if (id === "takeIt") s.mood = "shock";
  return chairSet(c, <g>{id === "howLook" && <Rays t={t} x={960} y={520} />}<P s={SANTA_JAW_CAPE} T={T} p={s} />{id === "howLook" && [[800, 420], [1130, 460], [1060, 720]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={Math.abs(Math.sin((t + i * 0.3) * 4)) * 1.2} r={t * 60} />)}</g>,
    { m: gone ? { mood: t < 0.6 ? "shock" : "smug", turn: -0.3, look: [-0.9, 0], armR: arm(20, 20), armL: arm(34, 118) } : { mood: "shock" }, r: { mood: "smug", armL: arm(46, -92) }, v: { mood: "shock" }, d: { mood: "shock" } }); };

/** Home, on the phone. */
const call = (c: Ctx) => { const { b, T } = c, id = b.id;
  return <g><Sunburst t={T} a="#2f7d4f" b="#388a59" /><Cut d={rect(-330, -560, 660, 1120, 60)} fill="#25212b" lift={18} /><clipPath id="call"><path d={rect(-300, -510, 600, 1000, 24)} /></clipPath>
    <g clipPath="url(#call)"><rect x={-300} y={-510} width={600} height={1000} fill="#c9574c" />{[0, 1, 2, 3].map((i) => <rect key={i} x={-300 + i * 170} y={-510} width={60} height={1000} fill="#bf4c42" />)}<Lights t={T} x={-330} y={-440} w={660} n={3} />
      <P s={MRS} T={T} p={{ x: 0, y: 700, scale: 1.62, turn: 0, mood: id === "isThat" ? "shock" : "smug", look: [0, 0], ...REST, ...say(c, "mrs") }} /></g>
    <Cut d={rect(-190, 420, 380, 62, 14)} fill="#25212b" lift={3} /><Letters x={0} y={463} size={36} fill="#fbf3de" lift={0}>MRS. CLAUS</Letters></g>; };

const runs = (c: Ctx) => { const { t, T } = c, p = ramp(t, 0.15, 1.05), shut = t > 1.1, up: Partial<Pose> = { mood: "shock", look: [-0.9, 0], turn: -0.5 };
  return <XmasShop t={T} doorOpen={shut ? 0 : ramp(t, 0.1, 0.4)}><BarberChair x={960} />{!shut && <P s={SANTA_JAW} T={T} p={{ x: lerp(900, 66, p), y: 932, turn: -0.9, mood: "proud", walk: t * 7, lean: -12, armL: arm(110, 20), armR: arm(20, 90) }} />}
    <P s={RASMID} T={T} p={{ x: 1180, y: 932, ...REST, ...up }} /><P s={DEZ_FRESH} T={T} p={{ x: 1440, y: 932, ...REST, armL: CUP, ...up }} /><P s={VINCE_FRESH} T={T} p={{ x: 1690, y: 932, ...REST, ...up }} /></XmasShop>; };

const sleigh = (c: Ctx) => { const { b, t, T } = c, id = b.id, d: Partial<Pose> = { turn: 0.3, mood: "proud", ...REST, ...say(c, "dez") }, v: Partial<Pose> = { turn: 0.4, mood: "neutral", ...REST, ...say(c, "vince") }, r: Partial<Pose> = { turn: 0.4, mood: "nervous", look: [0.8, 0], ...REST, ...say(c, "rasmid") };
  if (id === "driving") { d.mood = "happy"; d.look = [0.6, 0]; } if (id === "theBird") v.mood = "deadpan"; if (id === "isDrunk") { r.mood = "suspicious"; }
  if (id === "gonnaDie") { r.turn = 0; r.look = [0, 0]; r.mood = "deadpan"; } if (id === "dive") for (const p of [d, v, r]) { p.mood = "shock"; p.mouth = "A"; p.armL = arm(160, 10); p.armR = arm(160, 10); }
  return <SleighRide t={T} dive={id === "dive" ? ramp(t, 0.15, 1.45) ** 1.6 * 1.3 : 0} crew={[{ s: DEZ_FRESH, p: d }, { s: VINCE_FRESH, p: v }, { s: RASMID, p: r }]} />; };

const gus = (c: Ctx) => { const { b, t, T } = c, id = b.id, n = id === "morning" ? 0 : id === "miracle" ? 3 : t > 0.2 ? 2 : 3;
  const p: Pose = { x: 960, y: 932, turn: 0, mood: id === "morning" ? "neutral" : id === "miracle" ? "proud" : t < 0.3 ? "proud" : t < 1.1 ? "shock" : "sad", look: id === "morning" ? [0, 0.8] : id === "miracle" ? [0, -0.8] : [0, t < 1.1 ? -0.9 : 0], ...REST, ...say(c, "gus"), flags: { n } };
  if (id === "morning") p.armR = p.armL = arm(34, -70); if (id === "miracle") { p.armL = arm(76, 100); p.armR = arm(76, 100); }
  return <Room wall="#7fa88f" stripe="#8bb39a" t={T} weather="snow"><Lights t={T} x={-900} y={110} w={3800} n={13} /><Tree t={T} x={520} y={936} s={1.15} /><P s={GUS_ROBE} T={T} p={p} />
    {id === "morning" ? <g transform="translate(960 812)"><Gift fill="#d8342c" /></g> : <g transform="translate(1250 890)"><Gift open fill="#d8342c" /></g>}
    {id === "gusTwo" && t > 0.2 && t < 2.6 && <path d="M0,0 q12,-28 32,-28" fill="none" stroke="#fbf6e9" strokeWidth={8} strokeLinecap="round" transform={`translate(${985 + Math.sin(t * 5) * 34} ${480 + (t - 0.2) * 190}) rotate(${t * 60})`} />}</Room>; };

const endCard = ({ t, T, tall }: Ctx) => {
  const n = Math.floor(t / (60 / 184)), s = tall ? 0.92 : 1, base = tall ? 700 : 540, swap = pop(t, 1.5, 0.25);
  const slot = (i: number) => tall ? { x: [-340, 340, 0, -200, 200][i], y: base + (i < 3 ? -370 : 60) } : { x: [-740, -370, 0, 370, 740][i], y: base };
  const dance = (i: number): Pose => ({ ...slot(i), y: slot(i).y + ((n + i) % 2 ? -26 : 0), scale: s, turn: (n + i) % 2 ? 0.5 : -0.5, lean: (n + i) % 2 ? 6 : -6, mood: "proud", armL: arm((n + i) % 2 ? 150 : 40, 30), armR: arm((n + i) % 2 ? 40 : 150, 30) });
  return <g><Sunburst t={T} a="#a8362f" b="#bb4239" /><Precip kind="snow" t={T} x={-1000} y={-1000} w={2000} h={2000} n={120} /><Lights t={T} x={-1100} y={tall ? -880 : -540} w={2200} n={10} />
    <g transform={`scale(${pop(t, 0.05, 0.3)})`}>{tall ? <><Letters x={0} y={-620} size={180} fill="#fbf3de" lift={9} rot={-2}>MERRY</Letters><Letters x={0} y={-450} size={150} fill="#fbf3de" lift={9} rot={-2}>CHRISTMAS</Letters></> : <Letters x={0} y={-310} size={150} fill="#fbf3de" lift={9} rot={-2}>MERRY CHRISTMAS</Letters>}</g>
    {swap > 0 && <g transform={`translate(0 ${tall ? -330 : -170}) rotate(-2) scale(${swap})`}><Letters x={0} y={0} size={tall ? 92 : 104} fill="#ffd84a" lift={8}>FROM THE HOMIES</Letters></g>}
    <P s={VINCE_FRESH} T={T} p={dance(0)} /><P s={DEZ_FRESH} T={T} p={dance(1)} /><P s={SANTA_JAW} T={T} p={dance(3)} /><P s={MOM} T={T} p={dance(4)} /><P s={RASMID} T={T} p={{ ...dance(2), mood: "smug" }} />
    <Pigeon x={tall ? 0 : 190} y={(tall ? 830 : 545) + (n % 2 ? -13 : 0)} scale={tall ? 2 : 1.35} t={T} toupee rot={Math.sin(t * 5) * 10} /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { eve, nog, title, gift, mom, burst, chair, shave, jaw, call, runs, sleigh, gus, endCard, black: () => null };
