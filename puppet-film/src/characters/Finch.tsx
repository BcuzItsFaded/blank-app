import React from "react";
import { cut, ellipse, limb, poly, rect, spline, torn } from "../lib/shapes";
import { Brad, Joint, Piece } from "../puppet/Paper";
import { Brows, Face } from "../puppet/Face";
import type { Design } from "../puppet/Puppet";

const HEAD = cut(spline([[-58, -66], [0, -86], [58, -66], [78, -4], [66, 52], [28, 82], [-28, 82], [-66, 52], [-78, -4]]), 61, 1);
const HAIR = cut(spline([[-88, 20], [-92, -40], [-54, -92], [0, -104], [54, -92], [92, -40], [88, 20], [60, 40], [-60, 40]]), 62, 2.6, 10);
const FRINGE = cut(spline([[-78, -26], [-66, -72], [0, -96], [66, -72], [78, -26], [44, -50], [4, -62], [-40, -48]]), 63, 1.6, 9), BUN = cut(ellipse(0, 0, 38, 33), 64, 2.4, 9), CURL = cut(ellipse(0, 0, 17, 15), 65, 1.2, 7);
const NOSE = cut(spline([[-7, -14], [5, -14], [15, 6], [8, 16], [-8, 16], [-14, 6]]), 66, 0.6, 6), BROW = cut(rect(-18, -4, 36, 7, 3), 67, 1, 6), CHEEK = cut(ellipse(0, 0, 14, 11), 68, 0.6, 7), PEARL = cut(ellipse(0, 0, 7), 69, 0.3, 5);
const DRESS = cut(poly([[-52, -160], [52, -160], [68, -90], [70, 0], [112, 196], [-112, 196], [-70, 0], [-68, -90]], 16), 70, 1.2);
const HEM = torn(rect(-112, 172, 224, 22), 71, 2, 8), SHOE = cut(ellipse(0, 0, 32, 13), 72, 0.6, 8);
const CARDI = cut(poly([[-60, -164], [-6, -164], [-14, 34], [-78, 40], [-74, -90]], 12), 73, 1.1), LACE = cut(spline([[-40, -8], [0, -16], [40, -8], [46, 12], [24, 22], [12, 12], [0, 24], [-12, 12], [-24, 22], [-46, 12]]), 74, 0.7, 6);
const APRON = cut(poly([[-34, -4], [34, -4], [58, 150], [-58, 150]], 12), 75, 1.1), DOT = cut(ellipse(0, 0, 5), 76, 0.4, 4);
const PALM = cut(spline([[-12, -6], [12, -6], [16, 12], [9, 28], [-8, 28], [-15, 12]]), 77, 0.6, 7), FINGER = cut(rect(-5, 14, 10, 34, 5), 78, 0.4, 6), THUMB = cut(spline([[6, 2], [16, 0], [22, 13], [17, 19], [9, 14]]), 79, 0.4, 6);
const hand = [{ d: PALM, tex: "skinB" as const, t: 4 }, { d: THUMB, tex: "skinB" as const, t: 2.6 }];

export const Finch: Design = {
  hipHeight: 200, hipGap: 24, thigh: 0, shin: 0, upper: 88, fore: 82, shoulderY: -138, nearShoulderX: -46, farShoulderX: 44, neckY: -162,
  parts: {
    upper: { d: cut(limb(22, 18, 88), 80), tex: "teal", t: 5 }, fore: { d: cut(limb(18, 14, 74), 81), tex: "teal", t: 5 }, cuff: { d: cut(rect(-17, 60, 34, 13, 4), 82, 0.9, 7), tex: "cream", t: 2.6 },
    hands: { mitt: hand, fist: hand, point: [{ d: FINGER, tex: "skinB", t: 3 }, ...hand] },
  },
  BackBody: () => <g><Joint x={-34} y={194}><Piece d={SHOE} tex="black" t={4} /></Joint><Joint x={44} y={194}><Piece d={SHOE} tex="black" t={4} /></Joint></g>,
  Body: () => (
    <g>
      <Piece d={DRESS} tex="plum" t={8} /><Piece d={HEM} tex="cream" t={2.6} />
      <Piece d={APRON} tex="cream" t={3} />
      {[[-18, 30], [16, 44], [-26, 84], [6, 92], [32, 110], [-8, 128], [-40, 126], [28, 74]].map(([x, y], i) => <Joint key={i} x={x} y={y}><Piece d={DOT} tex="red" t={1} noShadow /></Joint>)}
      <Piece d={CARDI} tex="teal" t={5} /><Joint sx={-1}><Piece d={CARDI} tex="teal" t={5} /></Joint>
      {[-110, -74, -38].map((y) => <Brad key={y} x={-22} y={y} s={0.7} />)}
    </g>
  ),
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 12;
    return (
      <g>
        <Joint y={-76}>
          <Joint x={-y * 1.5} y={-104} r={p.swing}><Piece d={BUN} tex="grey" t={7} /></Joint>
          <Joint x={-y * 0.6}><Piece d={HAIR} tex="grey" t={6} /></Joint>
          <Piece d={HEAD} tex="skinB" t={8} />
          <Joint x={-44 + y * 1.6} y={24 + f.pitch * 8}><Piece d={CHEEK} tex="pink" t={1} noShadow /></Joint><Joint x={46 + y * 1.6} y={24 + f.pitch * 8}><Piece d={CHEEK} tex="pink" t={1} noShadow /></Joint>
          <Face f={f} skin="skinB" nose={<Piece d={NOSE} tex="pink" t={4} />} glasses mouthY={46} />
          <Joint x={y * 0.4}><Piece d={FRINGE} tex="grey" t={5} />{[-70, 72].map((x) => <Joint key={x} x={x} y={-22}><Piece d={CURL} tex="grey" t={4} /></Joint>)}</Joint>
          <Brows f={f} d={BROW} tex="slate" />
          {[-76, 76].map((x) => <Joint key={x} x={x - y * 0.6} y={36}><Piece d={PEARL} tex="mustard" t={2.6} /></Joint>)}
        </Joint>
        <Joint y={4}><Piece d={LACE} tex="white" t={4} /></Joint>
      </g>
    );
  },
};
