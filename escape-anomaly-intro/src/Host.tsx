import React from "react";
import { staticFile } from "remotion";
import timing from "./timing.json";

/**
 * The podcast host, rigged from the single flat badge image.
 *   • mouth   – the drawn mouth is cropped out and re-posed (closed / small / mid / wide) from the voice level
 *   • eyes    – periodic blinks (skin patch + closed-eye arc)
 *   • body    – breathing, idle sway, and a talk-bounce that follows the voice
 *   • ring    – voice-reactive glow + radial level bars behind him (the "faceless" show's visual pulse)
 * Everything works in the image's own 1254×1254 coordinate space.
 */
const LEVEL = timing.level as number[];
const lv = (f: number) => LEVEL[Math.max(0, Math.min(LEVEL.length - 1, Math.round(f)))] ?? 0;
export const smoothLevel = (f: number) => (lv(f - 2) + 2 * lv(f - 1) + 3 * lv(f) + 2 * lv(f + 1)) / 8;

const SKIN = "#fbaa5a";
const BLINKS = (() => { // deterministic blink times (frames), every ~2.4–4.6 s
  const out: number[] = []; let t = 40, s = 7;
  while (t < 60 * 30 * 10) { out.push(t); s = (s * 9301 + 49297) % 233280; t += 72 + Math.floor((s / 233280) * 66); }
  return out;
})();
const blinkAmt = (f: number) => {
  for (const b of BLINKS) { const d = f - b; if (d >= 0 && d < 7) return [0.5, 1, 1, 1, 0.5, 0.2, 0.05][d]; if (b > f) break; }
  return 0;
};

/** 0 closed · 1 small · 2 mid · 3 wide — quantised and held on twos for a cartoon cadence */
const mouthState = (f: number) => {
  const g = f - (f % 2); const l = Math.max(lv(g), lv(g + 1) * 0.9);
  return l < 0.10 ? 0 : l < 0.30 ? 1 : l < 0.58 ? 2 : 3;
};
// patch that hides the drawn mouth (bbox 592–750 × 527–658) and the tight clip that cuts it out of the art
const MOUTH_PATCH = "M 584,522 L 760,538 L 758,556 Q 742,640 682,668 Q 606,668 586,600 Z";
const MOUTH_CLIP = "M 588,523 L 756,538 L 754,554 Q 740,640 680,664 Q 606,664 588,600 Z";
const MOUTH_SCALE = [0, 0.38, 0.68, 1];

export const Host: React.FC<{ f: number; size: number; ring?: boolean }> = ({ f, size, ring = true }) => {
  const L = smoothLevel(f);
  const speaking = Math.min(1, L * 1.6);
  const st = mouthState(f);
  const blink = blinkAmt(f);

  // body motion
  const breathe = 1 + 0.006 * Math.sin(f / 22);
  const sway = Math.sin(f / 37) * 0.9 + Math.sin(f / 13) * 0.5 * speaking + Math.sin(f / 5.5) * 0.7 * speaking;
  const bob = Math.sin(f / 26) * 3 - speaking * 9 + Math.max(0, lv(f) - lv(f - 3)) * 10;
  const sq = 1 + speaking * 0.012;

  // glow ring
  const bars = 64;
  return (
    <svg width={size} height={size} viewBox="-220 -220 1694 1694" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="glow"><stop offset="0.55" stopColor="#ff2a2a" stopOpacity={0.55} /><stop offset="1" stopColor="#ff2a2a" stopOpacity={0} /></radialGradient>
      </defs>
      {ring && (
        <g transform="translate(627 627)">
          <circle r={820 + L * 90} fill="url(#glow)" opacity={0.35 + 0.65 * speaking} />
          {Array.from({ length: bars }, (_, i) => {
            const a = (i / bars) * Math.PI * 2 - Math.PI / 2;
            const k = Math.abs(i - bars / 2) / (bars / 2);            // mirrored left/right
            const h = 14 + 150 * Math.min(1, lv(f - Math.round(k * 14)) * (0.55 + 0.45 * Math.sin(i * 1.7 + f / 6) ** 2));
            const r0 = 668;
            return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (r0 + h)} y2={Math.sin(a) * (r0 + h)} stroke={i % 2 ? "#ff4a4a" : "#ffd9c0"} strokeWidth={14} strokeLinecap="round" opacity={0.9} />;
          })}
        </g>
      )}
      <g transform={`translate(627 1254) rotate(${sway}) scale(${breathe} ${breathe * sq}) translate(-627 -1254) translate(0 ${bob})`}>
        <image href={staticFile("brand/host.png")} x={0} y={0} width={1254} height={1254} />

        {/* mouth: feathered skin patch (covers the drawn mouth, bbox 592–750 × 527–658), then the mouth re-posed */}
        {[[22, 0.16], [14, 0.3], [7, 0.55], [0, 1]].map(([m, o], i) => (
          <path key={i} d={MOUTH_PATCH} fill={SKIN} stroke={SKIN} strokeWidth={m} strokeLinejoin="round" opacity={o} />
        ))}
        {st === 0 ? (
          <path d="M 604,556 Q 672,606 744,548" fill="none" stroke="#150402" strokeWidth={11} strokeLinecap="round" />
        ) : (
          <g transform={`translate(672 540) scale(${0.9 + 0.1 * MOUTH_SCALE[st]} ${MOUTH_SCALE[st]}) translate(-672 -540)`}>
            <svg x={585} y={515} width={175} height={150} viewBox="585 515 175 150">
              <clipPath id="mouthClip"><path d={MOUTH_CLIP} /></clipPath>
              <image href={staticFile("brand/host.png")} x={0} y={0} width={1254} height={1254} clipPath="url(#mouthClip)" />
            </svg>
          </g>
        )}

        {/* blinks: a skin lid slides down over each eye; fully closed adds a closed-eye arc */}
        {blink > 0 && (
          <g>
            {([[600, 408, 76, 112, 637], [744, 436, 72, 104, 778]] as const).map(([x, y, w, h, cx], i) => {
              const hh = h * blink, bottom = y + hh;
              return (
                <g key={i}>
                  {[[6, 0.3], [0, 1]].map(([m, o], j) => <rect key={j} x={x - m} y={y} width={w + 2 * m} height={hh + m} rx={22} fill={SKIN} opacity={o} />)}
                  {blink > 0.95 && <path d={`M ${cx - 32},${bottom - 36} Q ${cx},${bottom - 12} ${cx + 32},${bottom - 36}`} fill="none" stroke="#150402" strokeWidth={9} strokeLinecap="round" />}
                </g>
              );
            })}
          </g>
        )}
      </g>
    </svg>
  );
};
