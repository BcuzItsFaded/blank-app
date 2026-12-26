import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Clippers } from "../../rig/props";
import { BcuzShop, GoldChair } from "../../sets/BcuzShop";
import { arm, REST } from "../pilot/scenes";
import { RASMID } from "./cast";
/** Rasmid's design sheet. */
export const RasmidSheet: React.FC = () => <AbsoluteFill><PaperProvider><svg width={1920} height={1080} viewBox="330 50 1660 934"><BcuzShop t={1}><GoldChair x={1160} />
  <Character s={RASMID} time={0} p={{ x: 520, y: 932, turn: 0.6, mood: "neutral", ...REST }} />
  <Character s={RASMID} time={0} p={{ x: 860, y: 932, turn: 0, mood: "smug", scale: 1.12, armL: arm(46, -92), armR: arm(60, 90, <Clippers />) }} />
  <Character s={RASMID} time={0} p={{ x: 1450, y: 932, turn: -0.5, mood: "proud", armL: arm(60, 60), armR: arm(14, 8) }} />
  <Character s={RASMID} time={0} p={{ x: 1800, y: 932, turn: -0.3, mood: "shock", mouth: "A", ...REST }} />
</BcuzShop></svg></PaperProvider></AbsoluteFill>;
