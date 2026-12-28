import React from "react";
import { pop } from "../../engine/motion";
import { mouthAt } from "../../engine/timeline";
import { Character } from "../../rig/Character";
import { Cut, Letters, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID } from "../ep3/cast";
import { arm, Ctx, REST } from "../pilot/scenes";
import { voices } from "./beats";

/** Everything sits in the middle of the frame, clear of the app's buttons. */
const go = (c: Ctx) => { const { b, t, T } = c, a = pop(t, 0.02, 0.22), n = pop(t, 2.2, 0.22);
  return <g><Sunburst t={T} a="#1f4f9a" b="#2a60b3" />
    <g transform={`translate(0 -640) rotate(-2) scale(${a})`}><Letters x={0} y={0} size={104} fill="#fbf3de" lift={8}>FULL EPISODE</Letters><Letters x={0} y={118} size={104} fill="#fbf3de" lift={8}>ON YOUTUBE</Letters></g>
    {n > 0 && <g transform={`translate(0 -365) rotate(-2) scale(${n})`}><Cut d={rect(-420, -84, 840, 160, 26)} fill="#d8342c" lift={10} /><Letters x={0} y={32} size={92} fill="#ffd84a" lift={5}>BARELY BARBERS</Letters></g>}
    <Character s={DEZ_FRESH} time={T} p={{ x: 280, y: 480, scale: 1.2, turn: -0.3, mood: "happy", ...REST, armL: arm(140 + Math.sin(t * 10) * 12, 20) }} />
    <Character s={RASMID} time={T} p={{ x: -130, y: 540, scale: 1.5, turn: 0, mood: "smug", mouth: mouthAt(b, "rasmid", t, voices), tilt: Math.sin(t * 7) * 2.5, ...REST, armL: arm(150, 20) }} />
    <Pigeon x={330} y={590} scale={1.7} dir={-1} t={T} star /></g>; };
export const scenes: Record<string, (c: Ctx) => React.ReactNode> = { go };
