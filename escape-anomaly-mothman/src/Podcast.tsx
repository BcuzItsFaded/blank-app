import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, continueRender, delayRender } from "remotion";
import timing from "./timing.json";
import { Host, smoothLevel } from "./Host";
import { Defs, Txt, W, H, clamp, ease, INK, rand } from "./art";
import { SCENES, SHOTS, Shot } from "./shots";

export const FPS = 30;
export const TOTAL_FRAMES = Math.ceil(timing.duration * FPS);
const RED = "#ff3b3b", CREAM = "#fff3df";

const useFonts = () => {
  const [h] = React.useState(() => delayRender("font"));
  React.useEffect(() => {
    new FontFace("Oswald", `url(${staticFile("fonts/Oswald.ttf")})`, { weight: "200 700" }).load()
      .then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

type Line = (typeof timing.sections)[number]["lines"][number];
const lineStart = (s: number, l: number) => timing.sections[s].lines[l].start;
/** shot start times (seconds), end = next shot start */
const SHOT_T = SHOTS.map((s, i) => (i === 0 ? 0 : lineStart(s.at[0], s.at[1]) - 0.15));
const shotAt = (t: number) => { let k = 0; SHOT_T.forEach((s, i) => { if (t >= s) k = i; }); return k; };
const secAt = (t: number) => { let k = 0; timing.sections.forEach((s, i) => { if (t >= s.start - 0.6) k = i; }); return k; };

/* ------------------------------------------------------------------ captions */
const pagesOf = (words: Line["words"], max = 9) => {
  const n = words.length, pages = Math.ceil(n / max), per = Math.ceil(n / pages);
  return Array.from({ length: pages }, (_, i) => words.slice(i * per, (i + 1) * per));
};
const Caption: React.FC<{ t: number; cx: number; width: number }> = ({ t, cx, width }) => {
  let line: Line | undefined;
  for (const s of timing.sections) for (const l of s.lines) if (t >= l.start - 0.08 && t < l.end + 0.5) line = l;
  if (!line) return null;
  const pages = pagesOf(line.words);
  let pi = 0; pages.forEach((p, i) => { if (t >= p[0].s - 0.05) pi = i; });
  const pg = pages[pi], p0 = pg[0].s;
  const op = interpolate(t, [line.start - 0.08, line.start + 0.06, line.end + 0.25, line.end + 0.5], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lift = interpolate(t, [p0 - 0.05, p0 + 0.1], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: cx - width / 2, width, bottom: 44, display: "flex", justifyContent: "center", opacity: op, transform: `translateY(${lift}px)` }}>
      <div style={{ background: "rgba(6,8,16,0.74)", borderRadius: 22, padding: "12px 34px 16px", textAlign: "center", border: "2px solid rgba(255,255,255,0.08)", fontFamily: "Oswald", fontWeight: 700, fontSize: 54, lineHeight: 1.16, textTransform: "uppercase", letterSpacing: 1 }}>
        {pg.map((wd, i) => {
          const on = t >= wd.s && t < wd.e + 0.02;
          return <span key={i} style={{ color: on ? "#ffd23f" : t >= wd.e ? CREAM : "#b9ae9a", display: "inline-block", transform: on ? "scale(1.08)" : "none", margin: "0 11px" }}>{wd.w}</span>;
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ HUD */
const TAGC: Record<string, string> = { DOCUMENTED: "#35c97a", REPORTED: "#ffb12a", DISPUTED: "#ff5a5a", ACCOUNT: "#6aa8ff" };
const TAGL: Record<string, string> = { DOCUMENTED: "DOCUMENTED", REPORTED: "REPORTED", DISPUTED: "DISPUTED", ACCOUNT: "CLAIM" };
const Hud: React.FC<{ t: number; f: number; shot: Shot; shotT0: number }> = ({ t, f, shot, shotT0 }) => {
  const si = secAt(t), local = t - shotT0;
  const tg = shot.tag, tp = clamp((local - 0.5) / 0.3);
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 28, fontFamily: "Oswald", color: CREAM, display: "flex", alignItems: "center", gap: 14, textShadow: "0 2px 8px #000" }}>
        <span style={{ width: 18, height: 18, borderRadius: 18, background: RED, opacity: 0.55 + 0.45 * Math.sin(f / 9), boxShadow: `0 0 16px ${RED}` }} />
        <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: 3 }}>ESCAPE</span><span style={{ fontSize: 40, fontWeight: 700, letterSpacing: 3, color: "#ff6a5a" }}>ANOMALY</span>
      </div>
      <div style={{ position: "absolute", right: 40, top: 26, display: "flex", gap: 7, fontFamily: "Oswald" }}>
        {timing.sections.map((s, i) => (
          <div key={i} style={{ padding: "5px 11px", borderRadius: 999, background: i === si ? RED : "rgba(8,10,20,0.62)", color: i === si ? "#fff" : "#9aa3b8", fontSize: 22, fontWeight: 600, letterSpacing: 1.5, border: "2px solid rgba(255,255,255,0.12)", opacity: i === si ? 1 : 0.8 }}>
            {i === si ? `${s.clock} · ${s.title}` : s.clock}
          </div>
        ))}
      </div>
      {tg && (
        <div style={{ position: "absolute", right: 40, top: 92, opacity: tp, transform: `translateX(${(1 - ease(tp)) * 60}px)`, display: "flex", alignItems: "center", gap: 0, fontFamily: "Oswald", fontWeight: 600, letterSpacing: 2, boxShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>
          <span style={{ background: TAGC[tg.k], color: "#10131f", padding: "7px 14px", fontSize: 26 }}>{TAGL[tg.k]}</span>
          <span style={{ background: "rgba(8,10,20,0.85)", color: CREAM, padding: "7px 16px", fontSize: 26 }}>{tg.t}</span>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${(t / timing.duration) * 100}%`, background: RED }} />
    </>
  );
};

/* ------------------------------------------------------------------ scene stack */
const SceneView: React.FC<{ shot: Shot; t0: number; t1: number; t: number; f: number }> = ({ shot, t0, t1, t, f }) => {
  const Sc = SCENES[shot.id], local = Math.max(0, t - t0), d = Math.max(0.5, t1 - t0);
  // cinematic camera: each shot gets one of five moves (push, pull, pan left/right, crane up), eased, plus handheld drift
  const idx = SHOTS.indexOf(shot), mv = shot.host === "center" ? 0 : (idx * 7 + 3) % 5, k = ease(clamp(local / d));
  const [z0, z1, x0, x1, y0, y1] = ([[1.0, 1.1, 0, -30, 0, 0], [1.12, 1.0, -20, 0, 0, 0], [1.08, 1.08, 50, -50, 0, 0], [1.08, 1.08, -50, 50, 0, 0], [1.1, 1.06, 0, 0, 40, -30]] as const)[mv];
  const z = z0 + (z1 - z0) * k, cx = x0 + (x1 - x0) * k + Math.sin(f / 47) * 4 + Math.sin(f / 13) * 1.2, cy = y0 + (y1 - y0) * k + Math.cos(f / 53) * 3 + Math.sin(f / 11) * 1;
  const inK = clamp(local / 0.5), zin = 1 + 0.04 * (1 - ease(inK));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <g transform={`translate(960 540) scale(${z * zin}) translate(${-960 + cx} ${-540 + cy})`}><Sc t={local} d={d} f={f} /></g>
      <rect width={W} height={H} fill="url(#vig)" />
      <Grain f={f} />
    </svg>
  );
};
/** light-leak sweep at every chapter change */
const Flare: React.FC<{ t: number }> = ({ t }) => {
  let k = -1; timing.sections.forEach((s, i) => { if (i > 0) { const q = (t - (s.start - 0.9)) / 1.3; if (q > 0 && q < 1) k = q; } });
  if (k < 0) return null;
  const x = -400 + 2800 * ease(k), o = Math.sin(k * Math.PI);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
    <defs><radialGradient id="leak"><stop offset="0" stopColor="#ffd8a0" stopOpacity={0.9} /><stop offset="0.4" stopColor="#ff7a4a" stopOpacity={0.45} /><stop offset="1" stopColor="#ff3b3b" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x} cy={540} rx={700} ry={900} fill="url(#leak)" opacity={o * 0.85} transform={`rotate(-20 ${x} 540)`} />
    <rect width={W} height={H} fill="#fff4e0" opacity={Math.max(0, Math.sin(k * Math.PI) - 0.6) * 0.5} />
  </svg>;
};
/** film grain + dust specks, re-seeded every other frame */
const Grain: React.FC<{ f: number }> = ({ f }) => {
  const r = rand(Math.floor(f / 2) * 7919 + 13);
  return <g style={{ mixBlendMode: "screen" }}>{Array.from({ length: 220 }, (_, i) => <rect key={i} x={r() * W} y={r() * H} width={1.5 + r() * 2} height={1.5 + r() * 2} fill={i % 3 ? "#ffffff" : "#9fc4ff"} opacity={0.04 + r() * 0.07} />)}
    {r() < 0.12 && <path d={`M ${r() * W},0 l ${(r() - 0.5) * 40},${H}`} stroke="#fff" strokeWidth={1.2} opacity={0.08} />}</g>;
};

export const Podcast: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(), t = f / FPS;
  const k = shotAt(t), shot = SHOTS[k], t0 = SHOT_T[k], t1 = k + 1 < SHOTS.length ? SHOT_T[k + 1] : timing.duration;
  const XF = 0.4, prev = k > 0 && t - t0 < XF ? k - 1 : -1;

  // host: corner (small, lower left) ⇄ center (brand + outro)
  const mode = (s: Shot) => (s.host === "center" ? 1 : 0);
  const m = prev >= 0 ? mode(SHOTS[prev]) + (mode(shot) - mode(SHOTS[prev])) * ease(clamp((t - t0) / 0.6)) : mode(shot);
  const size = 540 + (620 - 540) * m, left = -20 + (650 - -20) * m, top = 560 + (390 - 560) * m;
  const capCx = 1215 + (960 - 1215) * m, capW = 1300 + (1500 - 1300) * m;
  const fade = interpolate(f, [TOTAL_FRAMES - 20, TOTAL_FRAMES - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const intro = interpolate(f, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#05070f", opacity: fade * intro + 0.001 }}>
      <Audio src={staticFile("audio/mix.wav")} />
      {prev >= 0 && <SceneView shot={SHOTS[prev]} t0={SHOT_T[prev]} t1={t0} t={t} f={f} />}
      <div style={{ position: "absolute", inset: 0, opacity: prev >= 0 ? clamp((t - t0) / XF) : 1 }}>
        <SceneView shot={shot} t0={t0} t1={t1} t={t} f={f} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: "linear-gradient(to top, rgba(4,6,12,0.82), rgba(4,6,12,0))" }} />
      <div style={{ position: "absolute", left, top, width: size, height: size }}>
        <Host f={f} size={size} ring />
      </div>
      <Flare t={t} />
      <Hud t={t} f={f} shot={shot} shotT0={t0} />
      <Caption t={t} cx={capCx} width={capW} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ thumbnail (1280×720) */
export const Thumb: React.FC = () => {
  useFonts();
  const hot = React.useMemo(() => { const lv = timing.level as number[]; const i = lv.findIndex((v, j) => j > 60 && v > 0.95 && lv[j + 1] > 0.9); return Math.max(60, i); }, []);
  const Sc = SCENES.mothSighting;
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <svg width={1280} height={720} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <g transform="translate(150 -40) scale(1.0)"><Sc t={2.6} d={5} f={40} /></g>
        <rect width={1920} height={1080} fill="url(#vig)" />
        <rect x={0} y={0} width={1000} height={1080} fill="#000" opacity={0.25} />
      </svg>
      <div style={{ position: "absolute", left: 10, top: 400, width: 320, height: 320 }}><Host f={hot} size={320} ring /></div>
      <svg width={1280} height={720} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(60 360)">
          <Txt x={0} y={0} s={200} a="start" c="#fff3df" stroke={0.2}>WAS IT A</Txt>
          <Txt x={0} y={200} s={230} a="start" c="#ff3b3b" stroke={0.2}>WARNING?</Txt>
        </g>
        <g transform="translate(60 60)">
          <rect x={0} y={0} width={900} height={96} fill="#ffd23f" stroke={INK} strokeWidth={8} /><Txt x={450} y={70} s={60} a="middle" c="#10131f" stroke={0}>POINT PLEASANT · 1966</Txt>
        </g>
        <g transform="translate(1860 100)"><Txt x={0} y={0} s={56} a="end" c="#fff3df">ESCAPE</Txt><Txt x={0} y={58} s={56} a="end" c="#ff6a5a">ANOMALY</Txt></g>
      </svg>
    </AbsoluteFill>
  );
};
