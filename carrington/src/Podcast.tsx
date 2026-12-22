import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, continueRender, delayRender } from "remotion";
import timing from "./timing.json";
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
const SHOT_T = SHOTS.map((s, i) => (i === 0 ? 0 : s.end ? timing.duration - 3.2 : lineStart(s.at[0], s.at[1]) - 0.12 + (s.dt ?? 0)));
const shotAt = (t: number) => { let k = 0; SHOT_T.forEach((s, i) => { if (t >= s) k = i; }); return k; };
const secAt = (t: number) => { let k = 0; timing.sections.forEach((s, i) => { if (t >= s.start - 0.6) k = i; }); return k; };

/* ------------------------------------------------------------------ captions */
const pagesOf = (words: Line["words"], max = 5) => {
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
    <div style={{ position: "absolute", left: cx - width / 2, width, bottom: 400, display: "flex", justifyContent: "center", opacity: op, transform: `translateY(${lift}px)` }}>
      <div style={{ background: "rgba(6,8,16,0.74)", borderRadius: 22, padding: "12px 34px 16px", textAlign: "center", border: "2px solid rgba(255,255,255,0.08)", fontFamily: "Oswald", fontWeight: 700, fontSize: 62, lineHeight: 1.18, textTransform: "uppercase", letterSpacing: 1 }}>
        {pg.map((wd, i) => {
          const on = t >= wd.s && t < wd.e + 0.02;
          return <span key={i} style={{ color: on ? "#ffd23f" : t >= wd.e ? CREAM : "#b9ae9a", display: "inline-block", transform: on ? "scale(1.05)" : "none", margin: "0 13px" }}>{wd.w}</span>;
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ HUD (vertical: safe zones for Shorts UI) */
const TAGC: Record<string, string> = { PLOT: "#ffb12a", CANON: "#35c97a", SPOILER: "#ff5a5a", FILM: "#6aa8ff" };
const Hud: React.FC<{ t: number; f: number; shot: Shot; shotT0: number }> = ({ t, f, shot, shotT0 }) => {
  const si = secAt(t), local = t - shotT0, sec = timing.sections[si];
  const tg = shot.tag, tp = clamp((local - 0.4) / 0.3);
  return (
    <>
      <div style={{ position: "absolute", left: 44, top: 150, fontFamily: "Oswald", color: CREAM, display: "flex", alignItems: "center", gap: 12, textShadow: "0 2px 8px #000" }}>
        <span style={{ width: 16, height: 16, borderRadius: 16, background: RED, opacity: 0.55 + 0.45 * Math.sin(f / 9), boxShadow: `0 0 16px ${RED}` }} />
        <span style={{ fontSize: 38, fontWeight: 700, letterSpacing: 3 }}>WAIT <span style={{ color: "#ff6a5a" }}>RG</span></span>
      </div>
      <div style={{ position: "absolute", right: 44, top: 148, fontFamily: "Oswald", padding: "6px 16px", borderRadius: 999, background: RED, color: "#fff", fontSize: 26, fontWeight: 600, letterSpacing: 2, border: "2px solid rgba(255,255,255,0.18)" }}>
        {si > 0 ? `${si}/${timing.sections.length - 1} · ${sec.title}` : "INTRO"}
      </div>
      {tg && (
        <div style={{ position: "absolute", left: 44, top: 214, opacity: tp, transform: `translateX(${(1 - ease(tp)) * -60}px)`, display: "flex", alignItems: "center", fontFamily: "Oswald", fontWeight: 600, letterSpacing: 2, boxShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>
          <span style={{ background: TAGC[tg.k], color: "#10131f", padding: "7px 14px", fontSize: 26 }}>{({ CANON: "FACT", PLOT: "STORY", SPOILER: "WAIT…", FILM: "TODAY" } as Record<string, string>)[tg.k]}</span>
          <span style={{ background: "rgba(8,10,20,0.88)", color: CREAM, padding: "7px 16px", fontSize: 26 }}>{tg.t}</span>
        </div>
      )}
      {!shot.center && (
      <div style={{ position: "absolute", left: 0, right: 0, top: 1296, textAlign: "center", fontFamily: "Oswald", fontSize: 24, letterSpacing: 3, color: CREAM, opacity: 0.6 }}>ILLUSTRATIVE RECONSTRUCTION</div>
      )}
      <div style={{ position: "absolute", left: 0, top: 0, height: 8, width: `${(t / timing.duration) * 100}%`, background: RED }} />
    </>
  );
};

/* ------------------------------------------------------------------ scene stack */
const SceneView: React.FC<{ shot: Shot; t0: number; t1: number; t: number; f: number }> = ({ shot, t0, t1, t, f }) => {
  const Sc = SCENES[shot.id], local = Math.max(0, t - t0), d = Math.max(0.5, t1 - t0);
  // cinematic camera: each shot gets one of five moves (push, pull, pan left/right, crane up), eased, plus handheld drift
  const idx = SHOTS.indexOf(shot), mv = shot.center ? 0 : (idx * 7 + 3) % 5, k = ease(clamp(local / d));
  const [z0, z1, x0, x1, y0, y1] = ([[1.0, 1.1, 0, -16, 0, 0], [1.12, 1.0, -12, 0, 0, 0], [1.07, 1.07, 36, -36, 0, 0], [1.07, 1.07, -36, 36, 0, 0], [1.1, 1.05, 0, 0, 40, -30]] as const)[mv];
  const z = z0 + (z1 - z0) * k, cx = x0 + (x1 - x0) * k + Math.sin(f / 47) * 3 + Math.sin(f / 13) * 1, cy = y0 + (y1 - y0) * k + Math.cos(f / 53) * 3 + Math.sin(f / 11) * 1;
  const inK = clamp(local / 0.5), zin = 1 + 0.04 * (1 - ease(inK));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <g transform={`translate(540 960) scale(${z * zin}) translate(${-540 + cx} ${-960 + cy})`}><Sc t={local} d={d} f={f} /></g>
      <rect width={W} height={H} fill="url(#vig)" />
      <Grain f={f} />
    </svg>
  );
};
/** light-leak sweep at every chapter change */
const Flare: React.FC<{ t: number }> = ({ t }) => {
  let k = -1; timing.sections.forEach((s, i) => { if (i > 0) { const q = (t - (s.start - 0.8)) / 1.1; if (q > 0 && q < 1) k = q; } });
  if (k < 0) return null;
  const y = -300 + 2500 * ease(k), o = Math.sin(k * Math.PI);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
    <defs><radialGradient id="leak"><stop offset="0" stopColor="#ffd8a0" stopOpacity={0.9} /><stop offset="0.4" stopColor="#ff7a4a" stopOpacity={0.45} /><stop offset="1" stopColor="#ff3b3b" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={540} cy={y} rx={900} ry={520} fill="url(#leak)" opacity={o * 0.85} transform={`rotate(-12 540 ${y})`} />
    <rect width={W} height={H} fill="#fff4e0" opacity={Math.max(0, Math.sin(k * Math.PI) - 0.6) * 0.5} />
  </svg>;
};
/** film grain + dust specks, re-seeded every other frame */
const Grain: React.FC<{ f: number }> = ({ f }) => {
  const r = rand(Math.floor(f / 2) * 7919 + 13);
  return <g style={{ mixBlendMode: "screen" }}>{Array.from({ length: 200 }, (_, i) => <rect key={i} x={r() * W} y={r() * H} width={1.5 + r() * 2} height={1.5 + r() * 2} fill={i % 3 ? "#ffffff" : "#9fc4ff"} opacity={0.04 + r() * 0.07} />)}
    {r() < 0.12 && <path d={`M ${r() * W},0 l ${(r() - 0.5) * 40},${H}`} stroke="#fff" strokeWidth={1.2} opacity={0.08} />}</g>;
};

export const Podcast: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(), t = f / FPS;
  const k = shotAt(t), shot = SHOTS[k], t0 = SHOT_T[k], t1 = k + 1 < SHOTS.length ? SHOT_T[k + 1] : timing.duration;
  const XF = 0.35, prev = k > 0 && t - t0 < XF ? k - 1 : -1;
  const fade = interpolate(f, [TOTAL_FRAMES - 20, TOTAL_FRAMES - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const intro = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#05070f", opacity: fade * intro + 0.001 }}>
      <Audio src={staticFile("audio/mix.wav")} />
      {prev >= 0 && <SceneView shot={SHOTS[prev]} t0={SHOT_T[prev]} t1={t0} t={t} f={f} />}
      <div style={{ position: "absolute", inset: 0, opacity: prev >= 0 ? clamp((t - t0) / XF) : 1 }}>
        <SceneView shot={shot} t0={t0} t1={t1} t={t} f={f} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 300, height: 420, background: "linear-gradient(to top, rgba(4,6,12,0.7), rgba(4,6,12,0))" }} />
      <Flare t={t} />
      <Hud t={t} f={f} shot={shot} shotT0={t0} />
      <Caption t={t} cx={540} width={980} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ thumbnail (1080×1920) */
export const Thumb: React.FC = () => {
  useFonts();
  const Sc = SCENES.thumbArt;
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Sc t={3} d={6} f={50} />
      </svg>
    </AbsoluteFill>
  );
};
