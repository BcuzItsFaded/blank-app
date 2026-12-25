import React from "react";
import { Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Beanie, Tuft } from "../../rig/props";

export const DEZ: Spec = {
  id: "dez", seed: 3, skin: "#a56a43", lid: "#8a5535", ear: "#965d39",
  head: "M-112,-40 Q-112,-112 -40,-112 L40,-112 Q112,-112 112,-40 L108,40 Q98,108 0,112 Q-98,108 -108,40z",
  brow: { fill: "#1c1216", w: 58, h: 15 }, iris: "#5a3418", eyeGap: 42, eye: [35, 39], eyeY: -8, mouthY: 64,
  nose: { d: "M-17,38 Q-20,20 0,16 Q20,20 17,38 Q0,46 -17,38z", fill: "#874f2f" },
  body: "M-78,-226 Q0,-250 78,-226 L98,-62 Q0,-48 -98,-62z", bodyFill: "#2f9c95", shoulder: [80, -200], sleeve: "#2f9c95", cuff: "#f4ead2", pants: "#38405e", shoes: "#f0ece0",
  hair: (p) => {
    const t = (p.turn ?? 0) * 10;
    return (
      <g transform={`translate(${t} 0)`}>
        <Cut d="M-114,-24 L-116,-100 L116,-100 L114,-24 Q106,-84 88,-90 L-88,-90 Q-106,-84 -114,-24z" fill="#5b3b2e" lift={2} />
        <Cut d="M-106,-74 L-122,-176 Q-120,-196 -96,-196 L98,-206 Q122,-204 122,-182 L108,-94 Q0,-102 -106,-94z" fill="#43313a" lift={6} />
        <g transform="translate(62 -196) rotate(16)"><Cut d="M-34,-20 h68 v18 h-5 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7z" fill="#ef6aa5" lift={4} /></g>
      </g>
    );
  },
  face: () => <Cut d="M-20,92 Q0,84 20,92 Q18,122 0,126 Q-18,122 -20,92z" fill="#2a1f22" lift={3} />,
  costume: () => (
    <g>
      <Cut d="M-26,-240 L0,-206 L26,-240 L36,-230 L4,-186 L-4,-186 L-36,-230z" fill="#f4ead2" lift={3} />
      <Cut d={rect(-4, -188, 8, 126)} fill="#f4ead2" lift={0} />
      <Cut d={rect(24, -168, 48, 44, 5)} fill="#24827c" lift={2} />
      <Letters x={-44} y={-142} size={24} fill="#f4ead2" lift={2}>DEZ</Letters>
    </g>
  ),
};

const GINGER = "#e0752d";
export const WALTER: Spec = {
  id: "walter", seed: 11, skin: "#f3c6a0", lid: "#e0a981", ear: "#e8b48d",
  head: "M-92,-60 Q-80,-114 0,-114 Q80,-114 92,-60 Q104,-10 118,36 Q116,112 0,114 Q-116,112 -118,36 Q-104,-10 -92,-60z",
  brow: { fill: "#b9561c", w: 60, h: 17 }, iris: "#3d8a5b", eyeGap: 41, eye: [36, 41], eyeY: -12, mouthY: 78,
  nose: { d: "M-24,42 Q-30,12 0,6 Q32,12 25,42 Q0,58 -24,42z", fill: "#e79a78" },
  body: "M-70,-226 Q0,-246 70,-226 L90,-60 Q0,-48 -90,-60z", bodyFill: "#e9b83f", shoulder: [84, -192], sleeve: "#e9b83f", pants: "#7c5a3c", shoes: "#4a2f27",
  costume: () => (
    <g>
      <clipPath id="cape"><path d="M-52,-246 Q0,-226 52,-246 Q112,-214 142,-36 Q70,-14 0,-22 Q-70,-14 -142,-36 Q-112,-214 -52,-246z" /></clipPath>
      <Cut d="M-52,-246 Q0,-226 52,-246 Q112,-214 142,-36 Q70,-14 0,-22 Q-70,-14 -142,-36 Q-112,-214 -52,-246z" fill="#f1ead9" lift={8} />
      <g clipPath="url(#cape)" fill="#8fb3d9" opacity={0.75}>{[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 17 - 5},-250 L${i * 17 + 5},-250 L${i * 42 + 10},0 L${i * 42 - 10},0z`} />)}</g>
      <Cut d={rect(-58, -254, 116, 24, 12)} fill="#d8402f" lift={3} />
    </g>
  ),
  hair: (p) => {
    const f = p.flags ?? {}, t = (p.turn ?? 0) * 10;
    return (
      <g transform={`translate(${t} 0)`}>
        <Cut d="M-106,-40 L-92,-40 L-90,34 L-114,30z" fill={GINGER} lift={2} /><Cut d="M106,-40 L92,-40 L90,34 L114,30z" fill={GINGER} lift={2} />
        {!f.mowed ? (
          <g>
            <Cut d="M-112,-18 C-172,-62 -172,-146 -116,-172 C-104,-236 -14,-256 22,-216 C78,-250 154,-206 142,-146 C182,-100 162,-46 112,-18 C112,-54 92,-76 60,-70 C20,-92 -40,-88 -68,-66 C-96,-68 -110,-46 -112,-18z" fill={GINGER} lift={8} />
            <path d="M-84,-150 Q-60,-206 -14,-196 M30,-178 Q84,-204 108,-150 M-120,-90 Q-118,-120 -92,-122 M-20,-130 Q20,-160 52,-124" fill="none" stroke="#bb5a1d" strokeWidth={7} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <Cut d="M-46,-84 Q0,-98 46,-84 L46,-104 Q0,-124 -46,-104z" fill="#eab48c" lift={0} />
            {[...Array(13)].map((_, i) => <path key={i} d={`M${-36 + i * 6},${-108 + (i * 7) % 18} l${(i % 3) - 1},-8`} stroke="#b9561c" strokeWidth={3} strokeLinecap="round" />)}
            <Cut d="M-112,-18 C-172,-62 -172,-146 -116,-172 C-108,-206 -80,-218 -54,-214 L-44,-184 L-58,-158 L-42,-130 L-56,-104 L-44,-78 C-90,-74 -110,-46 -112,-18z" fill={GINGER} lift={7} />
            <Cut d="M112,-18 C162,-46 182,-100 142,-146 C152,-190 112,-222 62,-220 L48,-190 L64,-162 L44,-134 L60,-108 L46,-78 C92,-76 112,-54 112,-18z" fill={GINGER} lift={7} />
            <path d="M-120,-90 Q-118,-130 -84,-150 M84,-160 Q118,-140 120,-96" fill="none" stroke="#bb5a1d" strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
        {typeof f.hat === "number" && <g transform={`translate(0 ${-104 + f.hat})`}><Beanie t={Number(f.hatT ?? 0)} /></g>}
      </g>
    );
  },
};

export const GUS: Spec = {
  id: "gus", seed: 23, skin: "#e9a98c", lid: "#d08f73", ear: "#dc997b",
  head: "M-122,14 Q-126,-104 0,-108 Q126,-104 122,14 Q120,104 0,106 Q-120,104 -122,14z",
  brow: { fill: "#e9e6e0", w: 62, h: 22 }, iris: "#4b74b8", eyeGap: 45, eye: [32, 35], eyeY: -16, mouthY: 80, mouthScale: 0.85,
  nose: { d: "M-26,40 Q-34,10 0,4 Q34,10 26,40 Q0,54 -26,40z", fill: "#d97d66" },
  body: "M-88,-226 Q0,-250 88,-226 Q128,-130 112,-60 Q0,-42 -112,-60 Q-128,-130 -88,-226z", bodyFill: "#7a4a86", shoulder: [94, -194], sleeve: "#7a4a86", cuff: "#5e3669", pants: "#5d6468", shoes: "#2e2a30",
  hair: (p) => p.flags?.tuft !== undefined ? <g transform={`translate(${(p.turn ?? 0) * 10} ${-122 + Number(p.flags.tuft)})`}><Tuft s={1.05} /></g>
    : <path d="M-14,-104 q-12,-26 -24,-28 M2,-106 q0,-28 6,-36 M16,-104 q10,-24 24,-24" fill="none" stroke="#e9e6e0" strokeWidth={5} strokeLinecap="round" />,
  face: () => <Cut d="M0,44 Q30,34 58,54 Q82,66 90,52 Q92,88 52,82 Q22,78 0,62 Q-22,78 -52,82 Q-92,88 -90,52 Q-82,66 -58,54 Q-30,34 0,44z" fill="#f1eee8" lift={4} />,
  costume: () => (
    <g>
      <Cut d="M-34,-238 L0,-150 L34,-238z" fill="#f4ead2" lift={0} />
      <Cut d="M-10,-226 L10,-226 L16,-172 L0,-154 L-16,-172z" fill="#c9a53a" lift={3} />
      {[-126, -96].map((y) => <Cut key={y} d={oval(0, y, 7)} fill="#f4ead2" lift={2} />)}
    </g>
  ),
};
