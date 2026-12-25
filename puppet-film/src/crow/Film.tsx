import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, nudge, poseIndex, poseTime, track } from "../lib/motion";
import { rng } from "../lib/shapes";
import { Joint, PaperDefs, SoftShadows, texUrl, useTextures } from "../puppet/Paper";
import { Puppet } from "../puppet/Puppet";
import { Cam, Cue, Layer, mix, Pool } from "../puppet/Stage";
import { Lantern } from "../attic/Cast";
import * as A from "./acting";
import { Crow, CrowLook, Grandpa, GrandpaRobbed, Grip, Ivy, makeCrow } from "./Cast";
import * as S from "./Set";
import { BOLTED, cameraAt, CODA, DARK, DURATION, END, FIREOUT, isNight, isOut, JUMP, LASTWAVE, LineId, LINES, SNAP, VANISH } from "./timeline";

const vol = (keys: [number, number][]) => (f: number) => interpolate(f / FPS, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const Bed: React.FC<{ from: number; src: string; keys: [number, number][] }> = ({ from, src, keys }) => <Sequence from={Math.round(from * FPS)} layout="none"><Audio src={staticFile(`audio/${src}.wav`)} volume={vol(keys.map(([t, v]) => [t - from, v]))} /></Sequence>;
const HEART = [38.9, 39.9, 40.9, 41.9, 42.8, 43.6, 44.3, 48.6, 49.1, 49.55, 49.95, 50.3];
const Sound: React.FC = () => (
  <>
    {(Object.keys(LINES) as LineId[]).map((id) => <Cue key={id} at={LINES[id]} src={id} v={id === "s-lock" ? 0.55 : id === "s-who" ? 0.55 : id === "s-good" ? 0.7 : /s-n\d/.test(id) ? 0.95 : 0.88} />)}
    <Cue at={5.6} src="s-caw" v={0.3} /><Cue at={6.7} src="s-post" v={0.45} /><Cue at={7.0} src="s-straw" v={0.6} /><Cue at={8.5} src="s-post" v={0.35} /><Cue at={9.0} src="s-flock" v={0.45} />
    <Cue at={12.0} src="d-lid" v={0.4} /><Cue at={12.35} src="d-thump" v={0.4} /><Cue at={15.0} src="s-paper" v={0.55} /><Cue at={17.7} src="s-paper" v={0.45} />
    <Cue at={20.1} src="s-post" v={0.4} /><Cue at={22.0} src="s-straw" v={0.55} />
    <Cue at={26.2} src="s-chair" v={0.35} /><Cue at={28.4} src="s-straw" v={0.7} /><Cue at={29.6} src="s-straw" v={0.5} />
    <Cue at={34.75} src="d-thump" v={0.75} /><Cue at={BOLTED - 0.26} src="s-bolt" v={0.95} />
    <Cue at={42.8} src="s-paper" v={0.7} /><Cue at={43.5} src="s-paper" v={0.5} /><Cue at={44.0} src="s-chair" v={0.45} /><Cue at={47.9} src="s-chair" v={0.35} />
    <Cue at={FIREOUT - 0.05} src="s-fireout" v={0.8} /><Cue at={FIREOUT + 0.3} src="s-strawbig" v={0.9} /><Cue at={49.0} src="s-pound" v={0.55} /><Cue at={49.8} src="s-rip" v={0.5} />
    {HEART.map((t, i) => <Cue key={t} at={t} src="a-heart" v={0.32 + i * 0.03} />)}
    <Cue at={44.9} src="a-riser" v={0.28} /><Cue at={JUMP} src="s-sting" v={1} />
    <Cue at={52.6} src="s-caw" v={0.22} /><Cue at={60.8} src="s-post" v={0.4} /><Cue at={LASTWAVE} src="s-straw" v={0.6} /><Cue at={62.2} src="s-post" v={0.4} /><Cue at={SNAP} src="s-flock" v={0.6} /><Cue at={SNAP} src="s-sting" v={0.55} />
    <Bed from={0} src="wind" keys={[[0, 0], [0.7, 0.4], [1.3, 0.17], [5, 0.17], [11.4, 0.25], [11.6, 0.06], [18, 0.06], [18.2, 0]]} />
    <Bed from={0} src="s-crickets" keys={[[0, 0.3], [6.6, 0.25], [6.9, 0], [18.1, 0], [18.3, 0.35], [20.9, 0.35], [21.1, 0]]} />
    <Bed from={0} src="s-banjo" keys={[[0, 0], [0.4, 0.4], [1.2, 0.2], [6.5, 0.2], [6.8, 0]]} />
    <Bed from={11.5} src="s-fire" keys={[[11.5, 0.95], [18.1, 0.95], [18.2, 0], [23.8, 0], [23.9, 0.9], [30.7, 0.9], [30.8, 0], [33.5, 0], [33.6, 0.9], [FIREOUT, 0.9], [FIREOUT + 0.1, 0]]} />
    <Bed from={0} src="d-drone" keys={[[0, 0], [6.8, 0], [7.4, 0.35], [11.4, 0.45], [11.8, 0.05], [18.2, 0.1], [21.5, 0.5], [30, 0.6], [33.5, 0.65], [35.6, 0.3], [38.2, 0.2], [42, 0.55], [50.6, 0.85], [DARK, 0], [57, 0], [60, 0.3], [END - 0.05, 0.6], [END, 0]]} />
    <Bed from={CODA} src="s-banjo" keys={[[CODA, 0.35], [53.8, 0.2], [60.6, 0.2], [60.9, 0]]} /><Bed from={CODA} src="s-crickets" keys={[[CODA, 0.3], [60.6, 0.25], [60.8, 0]]} />
  </>
);
export const Scarecrow: React.FC = () => { const ready = useTextures(); return <AbsoluteFill style={{ background: "#030308" }}><style>{`@font-face{font-family:CaveatFilm;src:url(${staticFile("Caveat.ttf")});font-weight:400 700}`}</style><Sound />{ready && <Picture />}</AbsoluteFill>; };

const Straw: React.FC<{ pose: A.Shown; index: number }> = ({ pose, index }) => <Puppet design={makeCrow(pose.look as CrowLook)} pose={pose.pose} index={index} seed={9} />;
/** Straw shaken loose at (x, y) from time a. */
const Falling: React.FC<{ t: number; a: number; b: number; x: number; y: number; floor: number; n: number }> = ({ t, a, b, x, y, floor, n }) => {
  const r = rng(Math.round(a * 10));
  return <g>{Array.from({ length: n }, (_, i) => { const at = a + (i / n) * (b - a), u = t - at, dx = (r() - 0.5) * 90, rot = r() * 180, f = floor + r() * 34, l = 18 + r() * 20; if (u < 0) return null; const yy = Math.min(f, y + u * 120 + u * u * 190), land = yy >= f; return <rect key={i} x={-l / 2} width={l} height={3.6} fill={i % 2 ? "#e3bd62" : "#c99a3c"} transform={`translate(${x + dx * Math.min(1, u * 1.4) + (land ? 0 : Math.sin(u * 7 + i) * 7)} ${yy}) rotate(${rot + (land ? 0 : u * 160)})`} />; })}</g>;
};

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), now = frame / FPS, t = poseTime(frame), pose = poseIndex(frame);
  if (now >= END || (now >= DARK && now < CODA)) return null;
  const out = isOut(now), night = isNight(now), { cam: base, shot } = cameraAt(now, width > height), h = shot.hand ?? 0;
  const cam: Cam = [base[0] + nudge(pose, 90) * 0.3 * (1 + h) + h * Math.sin(now * 1.7) * 3, base[1] + nudge(pose, 91) * 0.3 * (1 + h) + h * Math.sin(now * 2.3 + 1) * 3, base[2]];
  const L = (p: number, blur: number, k: React.ReactNode) => <Layer p={p} cam={cam} blur={blur}>{k}</Layer>;
  const scare = now >= JUMP && now < DARK, dread = track(now, [[17, 0], [21, 0.6], [42, 0.8], [FIREOUT, 1], [CODA, 1], [CODA + 0.01, 0], [60, 0], [62, 0.7]]);
  return (
    <AbsoluteFill>
      <PaperDefs />
      {out ? <Outside t={t} now={now} pose={pose} night={night} cam={cam} L={L} f={shot.focus} /> : <Inside t={t} now={now} pose={pose} cam={cam} scare={scare} f={shot.focus} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, transparent ${mix(48, 32, dread)}%, rgba(4,2,8,${mix(0.62, 0.92, dread)}) ${mix(118, 98, dread)}%)` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${texUrl("grain")})`, backgroundPosition: `${(pose * 173) % 512}px ${(pose * 311) % 512}px`, mixBlendMode: "overlay", opacity: 0.25 }} />
      <AbsoluteFill style={{ background: "#030308", opacity: Math.max(track(now, [[0, 1], [1.0, 0]]), now >= CODA ? track(now, [[CODA, 1], [CODA + 0.9, 0]]) : 0) }} />
    </AbsoluteFill>
  );
};

type P = { t: number; now: number; pose: number; cam: Cam; f: number };
const Outside: React.FC<P & { night: boolean; L: (p: number, blur: number, k: React.ReactNode) => React.ReactNode }> = ({ t, now, pose, night, cam, L, f }) => {
  const wind = A.windAt(t), moon = A.moonAt(now), gp = now >= 30.8 && now < 33.5, coda = now >= CODA, snap = coda ? track(now, [[SNAP, 0], [SNAP + 0.1, 1]]) : 0, show = A.onPost(now);
  const amb = night ? [mix(14, 92, moon), mix(16, 108, moon), mix(34, 168, moon)] : [mix(206, 96, snap), mix(170, 60, snap), mix(168, 70, snap)], fly = track(now, [[SNAP, 0], [SNAP + 1, 1]]), g = A.grandpaRuns(t);
  return <>
    {L(0.35, 0, <S.Sky night={night} t={t} />)}
    {L(0.7, f * 0.4, <S.Hills />)}
    <Layer p={1} cam={cam}>
      <S.Soil /><S.Corn i={0} t={t} wind={wind} />
      <Joint x={S.POST.x} y={S.POST.y} sx={S.POST.s} sy={S.POST.s}><S.Post ropes={!show} /><SoftShadows.Provider value>{show && <Straw pose={A.crowOnPost(t)} index={pose} />}</SoftShadows.Provider></Joint>
      {!show && now < 24 && <Falling t={t} a={VANISH - 0.1} b={VANISH + 1.4} x={S.POST.x} y={1010} floor={1330} n={12} />}
      {coda && [-196, 150].map((x, i) => <Joint key={x} x={S.POST.x + x * 0.62 + fly * (i ? 210 : -190)} y={S.POST.y - 312 - fly * 330} sx={0.62} sy={0.62}><Crow look={i ? -1 : 1} flap={fly > 0 ? Math.sin(t * 30) : undefined} /></Joint>)}
      {gp && <SoftShadows.Provider value><Joint x={g.x - g.farHand.x * 0.62} y={g.y + (g.farHand.y - 8) * 0.62} r={Math.sin(t * 8) * 9} sx={0.62} sy={0.62}><Lantern lit={1} /></Joint><Puppet design={GrandpaRobbed} pose={g} index={pose} seed={5} /></SoftShadows.Provider>}
      <S.Corn i={1} t={t} wind={wind} shove={gp ? { x: g.x, k: 0.8 } : undefined} />
      <S.Lawn /><S.Corn i={2} t={t} wind={wind} />
      <S.PorchBack />{(now < 11.5) && <SoftShadows.Provider value><Puppet design={Ivy} pose={A.ivyOut(t)} index={pose} seed={3} /></SoftShadows.Provider>}<S.PorchFront />
    </Layer>
    <Layer p={1} cam={cam} blend="multiply">
      <rect x={-3000} y={-3000} width={8000} height={8000} fill={`rgb(${amb.map(Math.round).join(",")})`} />
      {!night && <><Pool id="sd" x={700} y={960} rx={820} ry={620} c="#ffe0ae" o={0.9 * (1 - snap)} /><Pool id="si" x={330} y={1360} rx={380} ry={380} c="#fff0d6" o={now < 11.5 ? 0.85 : 0.3} /></>}
      <Pool id="ss" x={S.POST.x} y={1010} rx={night ? 300 : 260} ry={night ? 330 : 280} c={night ? "#dbe5ff" : "#fff1d8"} o={(night ? 0.85 * moon : 0.8)} />
      {gp && <Pool id="sg" x={g.x - 50} y={1010} rx={330} ry={330} c="#ffd893" o={0.95} />}
    </Layer>
    <Layer p={1} cam={cam} blend="screen">
      {!night && <Pool id="sh1" x={620} y={960} rx={560} ry={330} c="#b2521e" o={0.45 * (1 - snap)} />}
      {night && <Pool id="sh2" x={540} y={700} rx={520} ry={420} c="#41589c" o={0.4 * moon} />}
      {gp && <Pool id="sh3" x={g.x - 108} y={1008} rx={150} ry={150} c="#ffae3d" o={0.7} />}
    </Layer>
  </>;
};

const Inside: React.FC<P & { scare: boolean }> = ({ t, now, pose, cam, scare }) => {
  const fire = A.fireAt(t), door = A.doorAt(t), paper = A.paperAt(t), real = now < 18.2, look = A.inChair(t), dark = now >= FIREOUT, amb = [mix(24, 104, fire), mix(28, 84, fire), mix(56, 84, fire)], standing = now >= FIREOUT + 0.35, eye = look.look.glow * (dark ? 1 : 0);
  // glow sits on the eyes wherever the lean and the tilt of the head carry them
  const eyeAt = (ex: number, ey: number) => { const p = look.pose, q = (p.lean * Math.PI) / 180, r = ((p.lean * 0.4 + p.headR) * Math.PI) / 180, a = ex + p.face.yaw * 22, b = -84 + ey + p.face.pitch * 12; return { x: p.x - (184 * Math.sin(q) + a * Math.cos(r) - b * Math.sin(r)), y: p.y - 285 + p.hip.y - 184 * Math.cos(q) + a * Math.sin(r) + b * Math.cos(r) }; };
  const jump = scare ? A.lunge(t, now) : null, hx = look.pose.x + 4;
  const grips = paper.shown && now < FIREOUT + 0.2 && <Joint x={paper.x} y={paper.y} r={paper.r}><Joint x={-128} y={38}><Joint sx={-1}><Grip real={real} /></Joint></Joint><Joint x={128} y={38}><Grip real={real} /></Joint></Joint>;
  return <>
    <Layer p={1} cam={cam}>
      <S.Logs /><S.Window t={t} lantern={A.lanternAt(t)} crow={now < 18.2 ? <Puppet design={makeCrow({ rip: 0, glow: 0, coat: "own" })} pose={A.crowOnPost(19).pose} index={0} seed={9} /> : null} />
      <S.Door {...door} /><S.Photo r={now > 30 ? 5 : 1}><Joint y={196} sx={0.72} sy={0.72}><Puppet design={Grandpa} pose={{ ...A.grandpaSits(17), x: 0, y: 270, flip: false, hip: { x: 0, y: 0 }, lean: 0, headR: 0, nearHand: { x: -50, y: -260 }, farHand: { x: 50, y: -260 } }} index={0} seed={2} /></Joint></S.Photo>
      <S.Floor /><S.Hearth t={t} lit={fire} /><S.Rug />{!real && <S.Trail n={1} />}
      <S.ChairBack />
      <SoftShadows.Provider value>
        {!standing && (real ? <Puppet design={Grandpa} pose={A.grandpaSits(t)} index={pose} seed={2} /> : <Straw pose={look} index={pose} />)}
      </SoftShadows.Provider>
      <S.ChairFront />
      <SoftShadows.Provider value>
        {standing && !scare && <Straw pose={look} index={pose} />}
        {paper.shown && <S.Paper {...paper} />}{grips}
        {now >= 26 && now < 42 && <Falling t={t} a={27.6} b={30.6} x={1080} y={1180} floor={1512} n={22} />}
        {now >= 42 && <Falling t={t} a={43} b={50.4} x={look.pose.x - 20} y={1230} floor={1512} n={46} />}
        {(now < 18.2 || (now >= 23.8 && now < 42)) && <Puppet design={Ivy} pose={A.ivyIn(t)} index={pose} seed={3} />}
      </SoftShadows.Provider>
      {jump && <SoftShadows.Provider value><Straw pose={jump} index={pose} /></SoftShadows.Provider>}
    </Layer>
    <Layer p={1} cam={cam} blend="multiply">
      <rect x={-3000} y={-3000} width={8000} height={8000} fill={`rgb(${(scare ? [44, 34, 48] : amb).map(Math.round).join(",")})`} />
      {!scare && <><Pool id="if" x={1560} y={1330} rx={1050} ry={720} c="#ffc27a" o={0.95 * fire} /><Pool id="ii" x={A.ivyIn(t).x} y={1270} rx={360} ry={380} c="#ffe9cf" o={now < 42 ? 0.85 * fire : 0} /><Pool id="ic" x={1150} y={1170} rx={330} ry={370} c="#ffe2bd" o={0.75 * fire} /></>}
      <Pool id="iw" x={620} y={1000} rx={330} ry={360} c="#b9c8f6" o={0.6} />
      {dark && !scare && <Pool id="id" x={hx} y={1130} rx={300} ry={470} c="#8fa3dc" o={0.62} />}
      {scare && <Pool id="ij" x={1100} y={1010} rx={620} ry={640} c="#fff2dc" o={1} />}
    </Layer>
    <Layer p={1} cam={cam} blend="screen">
      <Pool id="ig" x={S.FIRE.x} y={1390} rx={430} ry={330} c="#d9701f" o={0.75 * fire} />
      {eye > 0.05 && !scare && <><Pool id="e1" {...eyeAt(-29, -12)} rx={46} ry={46} c="#ffb53c" o={eye} /><Pool id="e2" {...eyeAt(30, -16)} rx={42} ry={42} c="#ffb53c" o={eye} /></>}
    </Layer>
  </>;
};
export const CROW_FRAMES = Math.round(DURATION * FPS);
