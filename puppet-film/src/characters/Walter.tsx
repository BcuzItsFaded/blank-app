import React from "react";
import { cut, ellipse, limb, poly, rect, spline } from "../lib/shapes";
import { Brad, Joint, Piece } from "../puppet/Paper";
import { Brows, Face } from "../puppet/Face";
import type { Design } from "../puppet/Puppet";

const HEAD = cut(spline([[-66, -70], [0, -96], [66, -70], [84, 0], [74, 62], [36, 96], [-34, 96], [-74, 62], [-84, 0]]), 21, 1);
const EAR = cut(ellipse(0, 0, 17, 23), 22, 0.8, 8), HAIR = cut(spline([[-86, -40], [-70, -72], [70, -72], [86, -40], [92, 18], [70, 34], [-70, 34], [-92, 18]]), 23, 2.2, 9);
const NOSE = cut(spline([[-9, -22], [6, -22], [20, 10], [12, 24], [-12, 24], [-19, 10]]), 24, 0.7, 7);
const BROW = cut(poly([[-22, -4], [-10, -8], [20, -6], [23, 4], [-20, 6]], 3), 25, 1.3, 6);
const TACHE = cut(spline([[0, -9], [22, -11], [44, 3], [52, 13], [26, 12], [0, 6], [-26, 12], [-52, 13], [-44, 3], [-22, -11]]), 26, 1.4, 6);
const CAP = cut(spline([[-92, 0], [-98, -46], [-56, -78], [20, -86], [84, -62], [98, -30], [92, 0], [0, 6]]), 27, 1.1);
const BAND = cut(rect(-90, -16, 180, 28, 5), 28, 0.9), VISOR = cut(spline([[-72, 0], [0, 4], [72, 0], [84, 16], [40, 27], [-40, 27], [-84, 16]]), 29, 0.9);
const BADGE = cut(poly([[0, -20], [17, -12], [15, 10], [0, 20], [-15, 10], [-17, -12]], 3), 30, 0.6, 7);
const HORN = cut(spline([[-9, 3], [2, 0], [9, -6], [9, 9], [2, 5], [-9, 6]]), 31, 0.3, 5);

const COAT = cut(poly([[-60, -178], [60, -178], [80, -120], [78, 10], [96, 66], [-94, 66], [-80, 10], [-80, -120]], 20), 32, 1.2);
const PLACKET = cut(rect(-4, -160, 30, 218, 4), 33, 1), POCKET = cut(poly([[-56, 4], [-18, 4], [-20, 38], [-54, 38]], 5), 34, 0.8, 8), FLAP = cut(rect(-60, -3, 46, 15, 4), 35, 0.8, 8);
const BTN = cut(ellipse(0, 0, 7), 36, 0.4, 5), LAPEL = cut(poly([[0, 0], [44, -4], [26, 48]], 5), 37, 0.8), BELT = cut(rect(-82, -26, 164, 22, 3), 38, 0.9);
const SCARF = cut(spline([[-56, -10], [0, -22], [56, -10], [58, 14], [0, 26], [-58, 14]]), 39, 1.3), TAIL = cut(poly([[-15, 0], [15, 0], [20, 88], [12, 84], [8, 94], [1, 86], [-5, 95], [-10, 86], [-17, 91]], 2), 40, 1, 9);
const STRIPE = cut(rect(-17, 0, 35, 11), 41, 0.8, 8);
const BAG = cut(poly([[-52, 0], [40, 0], [46, 78], [-56, 78]], 9), 42, 1), BAGFLAP = cut(poly([[-54, -4], [42, -4], [40, 34], [-6, 50], [-54, 34]], 9), 43, 1), STRAP = cut(poly([[-66, 12], [-54, 6], [58, -168], [46, -176]], 2), 44, 0.8);
const ENV = cut(rect(-26, -30, 50, 40, 2), 45, 0.7);

const mitt = (s: number) => cut(spline([[-15, -6], [15, -6], [19, 14], [12, 34], [-9, 35], [-18, 14]]), s, 0.7, 8);
const THUMB = cut(spline([[8, 2], [20, 2], [28, 16], [22, 24], [12, 17]]), 47, 0.5, 7), FIST = cut(spline([[-17, -6], [16, -7], [21, 10], [14, 25], [-12, 26], [-20, 10]]), 48, 0.7, 8);
const FINGER = cut(rect(-6, 16, 13, 36, 6), 49, 0.4, 7), WRIST = cut(rect(-17, -13, 34, 13, 4), 50, 0.7, 8);

export const Walter: Design = {
  hipHeight: 214, hipGap: 27, thigh: 104, shin: 100, upper: 100, fore: 94, shoulderY: -152, nearShoulderX: -52, farShoulderX: 50, neckY: -180,
  parts: {
    upper: { d: cut(limb(25, 21, 100), 51), tex: "navy", t: 5 }, fore: { d: cut(limb(21, 17, 82), 52), tex: "navy", t: 5 }, cuff: { d: cut(rect(-21, 66, 42, 17, 4), 53, 0.8, 9), tex: "navydk", t: 3 },
    thigh: { d: cut(limb(27, 22, 104), 54), tex: "slate", t: 5 }, shin: { d: cut(limb(22, 18, 98), 55), tex: "slate", t: 5 },
    boot: [{ d: cut(spline([[-22, -34], [18, -34], [24, -8], [56, 2], [60, 22], [-24, 22], [-26, 0]]), 56, 0.8), tex: "brown", t: 5 }, { d: cut(rect(-26, 14, 87, 10, 3), 57, 0.7), tex: "black", t: 2 }],
    hands: {
      mitt: [{ d: mitt(46), tex: "mustard", t: 4 }, { d: THUMB, tex: "mustard", t: 3 }, { d: WRIST, tex: "red", t: 2 }],
      fist: [{ d: FIST, tex: "mustard", t: 5 }, { d: THUMB, tex: "mustard", t: 3 }, { d: WRIST, tex: "red", t: 2 }],
      point: [{ d: FINGER, tex: "mustard", t: 4 }, { d: FIST, tex: "mustard", t: 5 }, { d: WRIST, tex: "red", t: 2 }],
    },
  },
  BackBody: () => null,
  Body: ({ p }) => (
    <g>
      <Piece d={COAT} tex="navy" t={8} />
      <Piece d={PLACKET} tex="navydk" t={2} /><Piece d={BELT} tex="navydk" t={3} />
      {[-122, -80, 14, 44].map((y) => <Joint key={y} x={11} y={y}><Piece d={BTN} tex="mustard" t={2.4} /></Joint>)}
      <Joint x={8}><Piece d={POCKET} tex="navy" t={2.6} /><Piece d={FLAP} tex="navydk" t={2.6} /></Joint>
      <Joint x={8} y={-162}><Piece d={LAPEL} tex="navydk" t={3} /></Joint><Joint x={2} y={-162} sx={-1}><Piece d={LAPEL} tex="navydk" t={3} /></Joint>
      <Piece d={STRAP} tex="brown" t={3} />
      <Joint x={-66} y={6} r={-p.lean * 0.8 - p.swing * 0.5}><Joint x={0} y={0} r={6}><Piece d={ENV} tex="cream" t={2} /></Joint><Piece d={BAG} tex="brown" t={7} /><Piece d={BAGFLAP} tex="brown" t={4} /><Brad y={30} x={-8} /></Joint>
    </g>
  ),
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 13;
    return (
      <g>
        <Joint x={-34 - y * 0.4} y={10} r={12 + p.swing}><Piece d={TAIL} tex="red" t={4} />{[18, 44].map((s) => <Joint key={s} y={s}><Piece d={STRIPE} tex="cream" t={1.5} /></Joint>)}</Joint>
        <Joint y={-91}>
          <Joint x={-y * 0.5}><Piece d={HAIR} tex="grey" t={5} /></Joint>
          <Joint x={-84 - y * 0.5} y={6}><Piece d={EAR} tex="skinA" t={4} /></Joint><Joint x={84 - y * 0.9} y={6}><Piece d={EAR} tex="skinA" t={4} /></Joint>
          <Piece d={HEAD} tex="skinA" t={9} />
          <Face f={f} skin="skinA" nose={<Piece d={NOSE} tex="pink" t={6} />} moustache={{ d: TACHE, tex: "grey" }} mouthY={59} />
          <Joint x={y * 0.3} y={-70 + f.pitch * 4} r={-2}>
            <Piece d={CAP} tex="navy" t={8} /><Piece d={BAND} tex="navydk" t={4} />
            <Joint x={y} y={8}><Piece d={VISOR} tex="black" t={5} /></Joint>
            <Joint x={y * 1.4} y={-28}><Piece d={BADGE} tex="mustard" t={3.5} /><Piece d={HORN} tex="brown" t={1} noShadow /></Joint>
          </Joint>
          <Brows f={f} d={BROW} tex="grey" />
        </Joint>
        <Joint y={17}><Piece d={SCARF} tex="red" t={7} /></Joint>
      </g>
    );
  },
};
