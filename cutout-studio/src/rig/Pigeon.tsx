import React from "react";
import { Cut, oval } from "./Paper";

export type PigeonProps = { x: number; y: number; t: number; scale?: number; dir?: 1 | -1; fly?: boolean; walk?: boolean; toupee?: boolean; cape?: boolean; rot?: number; /** sunglasses and a gold chain */ star?: boolean; /** beak open, mid-sentence */ talk?: boolean; /** chest out */ puff?: boolean };
/** The other regular. Origin at the feet, about 115 units tall at scale 1. */
export const Pigeon: React.FC<PigeonProps> = ({ x, y, t, scale = 1, dir = 1, fly, walk, toupee, cape, rot = 0, star, talk, puff }) => {
  const f = Math.floor(t * 12), bob = fly ? 0 : [0, 0, 7, 3, 0, 0, 0, 5][Math.floor(t * 5) % 8], blink = f % 31 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * dir} ${scale}) rotate(${rot})`}>
      {!fly && <path d={walk && f % 2 ? "M-14,-14 L-22,0 M10,-14 L16,0" : "M-6,-14 V0 l9,0 M10,-14 V0 l9,0"} stroke="#e07a5f" strokeWidth={5} strokeLinecap="round" fill="none" />}
      <Cut d="M-24,-44 L-78,-34 L-74,-16 L-20,-16z" fill="#6d7290" lift={3} />
      <Cut d={oval(0, -40, 40, 30)} fill="#8a8fa8" lift={4} />
      <g transform={`translate(${bob} 0)`}>
        <Cut d="M6,-60 Q14,-98 34,-104 L50,-76 Q46,-46 34,-34 Q10,-34 6,-60z" fill="#5f9c86" lift={2} />
        <Cut d={oval(32, -94, 21, 20)} fill="#6d7290" lift={3} />
        {puff && <Cut d={oval(34, -56, 34, 30)} fill="#6fb39a" lift={3} />}
        {talk ? <g><path d="M46,-94 L62,-90 L46,-76z" fill="#7a1f2c" /><Cut d="M46,-102 L74,-98 L48,-90z" fill="#f0a63c" lift={2} /><Cut d="M46,-82 L66,-74 L46,-74z" fill="#d98a2a" lift={2} /></g> : <Cut d="M48,-98 L70,-88 L48,-84z" fill="#f0a63c" lift={2} />}
        <circle cx={38} cy={-98} r={8} fill="#f6d04d" />{blink ? <path d="M30,-98h16" stroke="#17111a" strokeWidth={3} /> : <circle cx={39} cy={-98} r={4} fill="#17111a" />}
        {star && <g><path d="M8,-62 Q26,-40 46,-56" stroke="#f2c53d" strokeWidth={6} fill="none" /><Cut d={oval(28, -40, 9)} fill="#f2c53d" lift={2} /><Cut d="M22,-108 H54 Q54,-88 40,-88 Q24,-88 22,-108z" fill="#17111a" lift={2} /><path d="M24,-104 L8,-100" stroke="#17111a" strokeWidth={5} /><path d="M30,-103 l7,9" stroke="#fff" strokeWidth={3} opacity={0.6} /></g>}
        {toupee && <g transform="translate(30 -112) scale(.62)"><Cut d={TOUPEE} fill="#6b4226" lift={4} /></g>}
      </g>
      {cape && <Cut d="M4,-66 Q28,-52 48,-64 Q66,-34 60,-2 Q10,8 -40,-2 Q-34,-44 4,-66z" fill="#f1ead9" lift={4} />}
      {cape && <path d="M18,-58 L0,-2 M30,-56 L28,2 M42,-60 L52,-2" stroke="#8fb3d9" strokeWidth={6} />}
      {fly ? <Cut d={f % 2 ? "M-22,-50 Q-30,-130 30,-150 Q34,-90 22,-48z" : "M-22,-44 Q-40,24 16,50 Q32,0 22,-42z"} fill="#a4a9c2" lift={5} />
        : !cape && <Cut d="M-34,-46 Q-6,-66 20,-46 Q12,-20 -46,-20z" fill="#a4a9c2" lift={3} />}
    </g>
  );
};
/** Also worn, briefly, by the health inspector. */
export const TOUPEE = "M-84,16 C-104,-18 -80,-54 -40,-50 C-10,-74 52,-70 66,-44 C100,-40 104,-2 84,16 L66,4 L48,18 L28,4 L8,18 L-12,4 L-32,18 L-54,4z";
