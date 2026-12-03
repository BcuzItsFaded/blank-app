import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, continueRender, delayRender } from "remotion";
import timing from "./timing.json";
import episode from "./episode.json";
import { Host, smoothLevel } from "./Host";

export const FPS = 30;
export const TOTAL_FRAMES = Math.ceil((timing.duration + 0.8) * FPS);

const useFonts = () => {
  const [h] = React.useState(() => delayRender("font"));
  React.useEffect(() => {
    new FontFace("Oswald", `url(${staticFile("fonts/Oswald.ttf")})`, { weight: "200 700" }).load()
      .then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const RED = "#ff3b3b";
const CREAM = "#fff3df";

const Caption: React.FC<{ f: number; w: number; size: number; bottom: number }> = ({ f, w, size, bottom }) => {
  const t = f / FPS;
  const line = timing.lines.find((l) => t >= l.start - 0.05 && t < l.end + 0.35);
  if (!line) return null;
  const op = interpolate(t, [line.start - 0.05, line.start + 0.08, line.end + 0.2, line.end + 0.35], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = interpolate(t, [line.start - 0.05, line.start + 0.12], [14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, width: w, bottom, textAlign: "center", padding: "0 70px", boxSizing: "border-box", opacity: op, transform: `translateY(${pop}px)` }}>
      <div style={{ display: "inline-block", fontFamily: "Oswald", fontWeight: 700, fontSize: size, lineHeight: 1.18, textTransform: "uppercase", color: CREAM, WebkitTextStroke: `${size * 0.16}px #0a0d16`, paintOrder: "stroke fill", letterSpacing: 1 }}>
        {line.words.map((wd, i) => {
          const on = t >= wd.s && t < wd.e + 0.02;
          return <span key={i} style={{ color: on ? "#ffd23f" : t >= wd.e ? CREAM : "#e0d4bf", display: "inline-block", transform: on ? "scale(1.08)" : "none", margin: `0 ${size * 0.13}px` }}>{wd.w}</span>;
        })}
      </div>
    </div>
  );
};

const Background: React.FC<{ f: number; w: number; h: number; level: number }> = ({ f, w, h, level }) => (
  <AbsoluteFill style={{ background: "#0a0d16" }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 30% 45%, rgba(255,59,59,${0.16 + level * 0.14}) 0%, rgba(10,13,22,0) 62%), radial-gradient(ellipse at 100% 0%, rgba(40,70,140,0.35) 0%, rgba(10,13,22,0) 55%)` }} />
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
      {Array.from({ length: 26 }, (_, i) => Array.from({ length: 15 }, (_, j) => {
        const x = ((i * 90 + (f * 0.35)) % (w + 90)) - 45, y = j * 90 + 20 + ((i % 2) * 45);
        return <circle key={`${i}-${j}`} cx={x} cy={y % h} r={2.2} fill="#8fa0c8" opacity={0.18 + 0.12 * Math.sin((f + i * 7 + j * 13) / 20)} />;
      }))}
    </svg>
  </AbsoluteFill>
);

const Title: React.FC<{ f: number; wide: boolean }> = ({ f, wide }) => {
  const e = (d: number) => interpolate(f, [d, d + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const live = 0.55 + 0.45 * Math.sin(f / 9);
  return (
    <div style={{ textAlign: wide ? "left" : "center", fontFamily: "Oswald", color: CREAM }}>
      <div style={{ opacity: e(8), transform: `translateY(${(1 - e(8)) * 20}px)`, display: "inline-flex", alignItems: "center", gap: 14, fontSize: wide ? 38 : 40, letterSpacing: 6, fontWeight: 600, color: "#ffb3a8" }}>
        <span style={{ width: 20, height: 20, borderRadius: 20, background: RED, opacity: live, boxShadow: `0 0 18px ${RED}` }} />ON AIR · {episode.episode}
      </div>
      <div style={{ opacity: e(14), transform: `translateY(${(1 - e(14)) * 26}px)`, fontSize: wide ? 168 : 170, lineHeight: 0.95, fontWeight: 700, letterSpacing: 2, marginTop: 10, textShadow: `0 6px 0 #7a1010, 0 0 40px rgba(255,59,59,0.35)` }}>{episode.show}</div>
      <div style={{ opacity: e(22), transform: `translateY(${(1 - e(22)) * 26}px)`, marginTop: 22, fontSize: wide ? 52 : 50, fontWeight: 500, letterSpacing: 1, color: "#d8d2c6", borderLeft: wide ? `10px solid ${RED}` : "none", borderTop: wide ? "none" : `8px solid ${RED}`, paddingLeft: wide ? 24 : 0, paddingTop: wide ? 0 : 18, display: "inline-block", maxWidth: wide ? 820 : 900 }}>{episode.topic}</div>
    </div>
  );
};

export const Podcast: React.FC<{ layout: "wide" | "tall" }> = ({ layout }) => {
  useFonts();
  const f = useCurrentFrame();
  const wide = layout === "wide";
  const W = wide ? 1920 : 1080, H = wide ? 1080 : 1920;
  const L = smoothLevel(f);
  const pop = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 120 } });
  const size = wide ? 760 : 880;
  const fade = interpolate(f, [TOTAL_FRAMES - 12, TOTAL_FRAMES - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: 0.001 + fade * 0.999 }}>
      <Background f={f} w={W} h={H} level={L} />
      <Audio src={staticFile("audio/voice.wav")} />
      {wide ? (
        <>
          <div style={{ position: "absolute", left: 140, top: 120, width: size, height: size, transform: `scale(${0.55 + 0.45 * pop})`, opacity: Math.min(1, pop * 2) }}>
            <Host f={f} size={size} />
          </div>
          <div style={{ position: "absolute", left: 960, top: 230 }}><Title f={f} wide /></div>
          <Caption f={f} w={W} size={62} bottom={46} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, width: W, top: 90, display: "flex", justifyContent: "center" }}><Title f={f} wide={false} /></div>
          <div style={{ position: "absolute", left: (W - size) / 2, top: 470, width: size, height: size, transform: `scale(${0.55 + 0.45 * pop})`, opacity: Math.min(1, pop * 2) }}>
            <Host f={f} size={size} />
          </div>
          <Caption f={f} w={W} size={64} bottom={130} />
        </>
      )}
    </AbsoluteFill>
  );
};
