import React from "react";
import { clamp, lerp, pick, pop, ramp } from "../../engine/motion";
import { bleepAt, mouthAt, Placed } from "../../engine/timeline";
import { Pose } from "../../rig/Character";
import { Clippers, HandMirror } from "../../rig/props";
import { voices } from "./beats";

export type Stage = { dez: Pose; walter: Pose; gus: Pose; paper?: { x: number; y: number; r: number }; door: number; reach?: { x: number; y: number; on: boolean }; mirrorFly?: number; hairFly?: number };
const clippers = (on = false, t = 0) => React.createElement(Clippers, { on, t });
const mirror = React.createElement(HandMirror);
const after = (all: Placed[], b: Placed, id: string) => b.from > all.find((x) => x.id === id)!.from;

/** All the acting, beat by beat. t is seconds into the beat, already held on twos. */
export const direct = (b: Placed, t: number, T: number, all: Placed[]): Stage => {
  const nod = b.speaker ? Math.sin(t * 7) * 2.5 : 0;
  const s: Stage = {
    door: 0,
    dez: { x: 1335, y: 932, turn: -0.7, mood: "happy", armL: { shoulder: 12, elbow: 8 }, armR: { shoulder: 12, elbow: 10 }, mouth: mouthAt(b, "dez", t, voices), tilt: b.speaker === "dez" ? nod : 0 },
    walter: { x: 1040, y: 900, seated: true, turn: 0.35, mood: "happy", armL: { shoulder: 0, elbow: 0, hidden: true }, armR: { shoulder: 0, elbow: 0, hidden: true }, mouth: mouthAt(b, "walter", t, voices), tilt: b.speaker === "walter" ? nod : 0, flags: { mowed: after(all, b, "theCut") } },
    gus: { x: 430, y: 922, seated: true, turn: 0.2, mood: "neutral", armL: { shoulder: 0, elbow: 0, hidden: true }, armR: { shoulder: 0, elbow: 0, hidden: true }, mouth: mouthAt(b, "gus", t, voices), flags: { tuft: after(all, b, "gusSees") ? 0 : undefined } },
    paper: { x: 430, y: 682 + Math.floor(T * 1.2) % 2 * 2, r: 0 },
  };
  const { dez, walter, gus } = s;
  // Listeners carry the mood of the scene: Dez knows, and Walter works it out line by line.
  if (after(all, b, "theCut")) dez.mood = "nervous";
  if (after(all, b, "whyHat")) walter.mood = "suspicious", walter.turn = 0.6;
  dez.censored = bleepAt(b, "dez", t, voices); walter.censored = bleepAt(b, "walter", t, voices); gus.censored = bleepAt(b, "gus", t, voices);
  switch (b.id) {
    case "topPlease":
      dez.armR = { shoulder: 40, elbow: 105, prop: clippers(), propAngle: 10 };
      dez.headY = Math.floor(t * 3) % 2 * 5; walter.look = [0.7, 0]; break;
    case "gotIt":
      dez.mood = pick(t, [[0, "happy"], [1.1, "smug"]]); dez.turn = pick(t, [[0, -0.6], [1.1, 0]]);
      dez.armR = { shoulder: pop(t, 0.05) * 58, elbow: 88 + (t > 1.9 ? Math.floor(t * 12) % 2 * 5 : 0), prop: clippers(t > 1.95, t), propAngle: -8 };
      dez.armL = { shoulder: 46, elbow: -92 }; break;
    case "theCut": {
      walter.mood = t < 2.75 ? "bliss" : pick(t, [[2.75, "happy"], [3.3, "neutral"]]) as Pose["mood"];
      walter.turn = 0; walter.look = [pick(t, [[0, 0], [3.0, 0.7], [3.5, 0]]), t > 3.5 ? 0 : -0.5];
      const cutting = t >= 1 && t < 2.6, jig = Math.floor(t * 12) % 2 ? 1 : -1;
      if (cutting) { walter.tilt = jig * 2.5; walter.headY = jig * 3; }
      walter.flags = { mowed: t >= 2.0 };
      const hx = lerp(1780, 1052, ramp(t, 0.35, 0.85)) + (cutting ? jig * 4 : 0);
      s.reach = { x: t > 2.95 ? lerp(1052, 1780, ramp(t, 2.95, 3.35)) : hx, y: t < 1 ? 330 : lerp(330, 455, ramp(t, 1, 2.0)), on: cutting };
      s.hairFly = t - 1.0; dez.x = 4000; break;
    }
    case "dezShock":
      dez.mood = "shock"; dez.turn = pick(t, [[0, -0.7], [1, 0]]); dez.look = pick<[number, number]>(t, [[0, [-0.7, -0.1]], [1, [0, 0]]]);
      dez.armR = { shoulder: 40, elbow: 105, prop: clippers(), propAngle: 10 }; dez.squash = t < 0.25 ? 1.05 : 1; break;
    case "gusSees": {
      const down = pop(t, 1.25, 0.25) - ramp(t, 2.75, 2.95);
      gus.flags = { tuft: t < 0.6 ? lerp(-420, 0, ramp(t, 0.1, 0.6)) : 0 };
      gus.squash = t >= 0.6 && t < 0.78 ? 0.95 : 1;
      s.paper = { x: 430, y: 682 + down * 118, r: down * 2 };
      gus.mood = t > 1.3 ? "shock" : "neutral"; gus.turn = t > 1.75 ? 0.75 : 0; gus.look = t > 1.75 ? [0.8, 0] : [0, -0.9]; 
      break;
    }
    case "hats":
      dez.mood = "nervous"; dez.turn = pick(t, [[0, 0], [1.7, -0.7]]); dez.look = pick<[number, number]>(t, [[0, [0.8, -0.3]], [0.8, [-0.8, 0]], [1.2, [0.8, 0]], [1.7, [-0.6, 0]]]);
      dez.armL = { shoulder: 46, elbow: t > 1.7 ? 55 : -92 }; dez.armR = { shoulder: 30, elbow: -100 }; break;
    case "whyHat":
      walter.mood = pick(t, [[0, "happy"], [0.8, "suspicious"]]); walter.turn = 0.7; walter.look = [0.7, 0]; walter.tilt = t > 0.8 ? 7 : 0; break;
    case "noReason": {
      const up = pop(t, 0.1, 0.25);
      dez.mood = "nervous"; dez.turn = -0.3; dez.look = [Math.floor(t * 4) % 2 ? 0.9 : -0.9, 0];
      dez.armL = { shoulder: 30 + up * 30, elbow: up * 80 }; dez.armR = { shoulder: 30 + up * 30, elbow: up * 80 }; dez.headY = up * 16; break;
    }
    case "july": walter.mood = "deadpan"; walter.turn = 0.5; walter.look = [0.6, 0]; walter.tilt = 0; break;
    case "giveMirror":
      walter.mood = "suspicious"; walter.turn = 0.7; walter.look = [0.7, 0];
      walter.armR = { shoulder: lerp(10, 62, pop(t, 0.75)), elbow: 34, hidden: t < 0.75 };
      dez.mood = "nervous"; dez.look = pick<[number, number]>(t, [[0, [-0.7, 0]], [1.3, [0.8, -0.5]]]); dez.armR = { shoulder: 16, elbow: -40 }; break;
    case "broken":
      dez.mood = "nervous"; dez.turn = pick(t, [[0, -0.6], [1.3, 0.1]]); dez.look = pick<[number, number]>(t, [[0, [-0.6, 0]], [1.3, [0.9, 0]], [1.6, [-0.8, 0]]]);
      dez.armR = { shoulder: pop(t, 0.05) * 68, elbow: 84, prop: mirror }; break;
    case "holdingIt":
      walter.mood = "deadpan"; walter.turn = 0.7; walter.look = [0.8, 0]; walter.armR = { shoulder: 80, elbow: 12 };
      dez.mood = "nervous"; dez.armR = { shoulder: 68, elbow: 84, prop: mirror }; break;
    case "smash": {
      const gone = t >= 1.08;
      walter.armR = { shoulder: 80, elbow: 12, hidden: t > 1.6 }; walter.turn = 0.7; walter.look = [0.8, 0];
      walter.mood = pick(t, [[0, "deadpan"], [1.5, "shock"]]); walter.headY = t >= 1.55 && t < 1.8 ? 14 : 0;
      dez.mood = pick(t, [[0, "nervous"], [0.33, "shock"], [0.75, "deadpan"], [1.9, "proud"]]);
      dez.turn = pick(t, [[0, -0.7], [0.33, 0.7], [0.75, -0.7]]); dez.look = pick<[number, number]>(t, [[0, [-0.7, 0]], [0.33, [0.9, -0.3]], [0.75, [-0.8, 0]]]);
      dez.armR = gone ? { shoulder: 105, elbow: 18 } : { shoulder: 68 - ramp(t, 0.75, 1) * 34, elbow: 84, prop: mirror };
      if (gone) s.mirrorFly = t - 1.08; break;
    }
    case "whatThe": walter.mood = "angry"; walter.turn = 0.5; walter.look = [0.7, 0]; walter.squash = t < 0.17 ? 1.06 : 1; break;
    case "nowBroken":
      dez.mood = "proud"; dez.turn = pick(t, [[0, -0.6], [1.05, 0]]); dez.armL = { shoulder: 46, elbow: -92 }; dez.armR = { shoulder: 46, elbow: -92 }; walter.mood = "angry"; break;
    case "growOut":
      gus.mood = pick(t, [[0, "deadpan"], [1.2, "neutral"], [1.7, "suspicious"]]); gus.turn = pick(t, [[0, 0.7], [1.2, 0]]);
      s.paper = undefined; gus.armL = { shoulder: 14, elbow: 6 };
      gus.armR = t > 1.2 ? { shoulder: 56, elbow: 118 } : { shoulder: 30, elbow: 60 }; gus.y = 922 - pop(t, 0.1) * 8; gus.seated = false; break;
    case "gusLeaves": {
      const d = clamp(t / 2); s.paper = undefined; s.door = t > 1.3 && t < 2.16 ? 1 : 0;
      gus.seated = false; gus.x = lerp(430, 64, d); gus.y = lerp(944, 880, ramp(t, 1.3, 2)); gus.turn = -0.85; gus.mood = "deadpan"; gus.walk = t * 3; gus.scale = lerp(1, 0.93, ramp(t, 1.3, 2));
      gus.armL = { shoulder: 18 + Math.sin(t * 9) * 16, elbow: 6 }; gus.armR = { shoulder: 18 - Math.sin(t * 9) * 16, elbow: 6 };
      if (t >= 2) gus.x = -2000;
      walter.mood = "shock"; walter.turn = -0.8; dez.mood = "neutral"; dez.turn = -0.8;
      break;
    }
    case "silence": walter.mood = "deadpan"; walter.turn = 0; walter.look = pick<[number, number]>(t, [[0, [-0.8, 0]], [0.5, [0, 0]], [0.95, [0, -0.95]]]); walter.mood = t > 0.95 ? "sad" : "deadpan"; break;
    case "whatKind": walter.mood = "sad"; walter.turn = 0.5; walter.look = [0.7, 0.1]; walter.tilt = 5; break;
    case "beanie": {
      const land = 0.42, d = ramp(t, 0.1, land);
      walter.mood = t < land ? "sad" : t < b.frames / 24 - 0.95 ? "deadpan" : "proud"; walter.turn = 0; walter.look = [0, t < land ? -0.8 : 0];
      walter.squash = t >= land && t < land + 0.17 ? 0.9 : 1; walter.flags = { mowed: true, hat: lerp(-520, 0, d), hatT: t };
      dez.mood = "proud"; dez.turn = -0.5; dez.armL = { shoulder: 12, elbow: 10 }; dez.armR = { shoulder: 50, elbow: t > 0.8 ? 112 : 30 }; break;
    }
  }
  if (b.id !== "growOut" && b.id !== "gusLeaves" && all.find((x) => x.id === "gusLeaves")!.from < b.from) gus.x = -2000, s.paper = undefined;
  return s;
};
