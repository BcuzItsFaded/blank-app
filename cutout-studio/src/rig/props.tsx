import React from "react";
import { Cut, Letters, oval, rect } from "./Paper";

export const Clippers: React.FC<{ on?: boolean; t?: number }> = ({ on, t = 0 }) => (
  <g transform={`translate(${on ? (Math.floor(t * 12) % 2) * 4 - 2 : 0} 0)`}>
    <Cut d="M-20,30 L-24,-54 Q-22,-64 0,-64 Q22,-64 24,-54 L20,30 Q0,40 -20,30z" fill="#d8402f" lift={4} />
    <Cut d={rect(-9, -34, 18, 26, 7)} fill="#f6d04d" lift={2} />
    <Cut d="M-27,-62 h54 v-13 l-6,-9 l-6,9 l-6,-9 l-6,9 l-6,-9 l-6,9 l-6,-9 l-6,9 l-6,-9z" fill="#c9ced6" lift={2} />
  </g>
);
export const HandMirror: React.FC = () => (
  <g>
    <Cut d={rect(-12, -44, 24, 84, 10)} fill="#8a4fbf" lift={4} />
    <Cut d={oval(0, -104, 66, 72)} fill="#8a4fbf" lift={6} />
    <Cut d={oval(0, -104, 52, 58)} fill="#bfe6ee" lift={0} />
    <path d="M-28,-84 L14,-142 M-8,-74 L30,-124" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.85} />
  </g>
);
export const Newspaper: React.FC = () => (
  <g>
    <Cut d="M-150,-96 L-4,-88 L-4,104 L-146,98z" fill="#ece6d3" lift={6} />
    <Cut d="M4,-88 L150,-96 L146,98 L4,104z" fill="#e2dbc5" lift={6} />
    <Letters x={-76} y={-52} size={30} fill="#2c2833" lift={0} rot={2}>THE DAILY</Letters>
    <Letters x={-76} y={-14} size={35} fill="#b8352b" lift={0} rot={2}>BALD IS</Letters>
    <Letters x={-76} y={20} size={35} fill="#b8352b" lift={0} rot={2}>BACK!</Letters>
    <path d="M-130,40h108M-130,56h108M-130,72h80" stroke="#8d8679" strokeWidth={6} />
    <path d={rect(24, -66, 104, 72)} fill="#a9b7b0" />
    <path d={oval(76, -28, 26, 30)} fill="#e8bd95" />
    <path d="M24,26h104M24,42h104M24,58h104M24,74h62" stroke="#8d8679" strokeWidth={6} />
  </g>
);
export const Tuft: React.FC<{ s?: number; fill?: string }> = ({ s = 1, fill = "#e0752d" }) => (
  <g transform={`scale(${s})`}><Cut d="M-52,22 C-72,0 -50,-20 -40,-14 C-40,-44 -8,-48 2,-26 C16,-52 50,-36 44,-10 C66,-8 62,20 48,24 L30,14 L16,28 L0,14 L-16,28 L-32,14z" fill={fill} lift={5} /></g>
);
export const Beanie: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cut d="M-122,0 Q-122,-112 0,-116 L0,0z" fill="#3f7fd0" lift={6} />
    <Cut d="M122,0 Q122,-112 0,-116 L0,0z" fill="#f2c53d" lift={6} />
    <Cut d="M-46,0 Q-46,-104 0,-116 Q46,-104 46,0z" fill="#d8402f" lift={0} />
    <Cut d={rect(-134, -12, 268, 28, 13)} fill="#2f5fa6" lift={5} />
    <Cut d={rect(-5, -150, 10, 38)} fill="#5a5563" lift={2} />
    <g transform={`translate(0 -152) scale(${[1, 0.35, -0.6, -1, -0.35, 0.6][Math.floor(t * 12) % 6]} 1)`}>
      <Cut d="M0,0 Q-20,-20 -84,-14 Q-84,8 0,6z" fill="#6cc04a" lift={3} />
      <Cut d="M0,0 Q20,20 84,14 Q84,-10 0,-6z" fill="#e85fa0" lift={3} />
    </g>
    <Cut d={oval(0, -152, 9)} fill="#d8402f" lift={2} />
  </g>
);
