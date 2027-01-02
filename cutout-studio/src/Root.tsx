import React from "react";
import { Composition, Still } from "remotion";
import { FPS } from "./engine/motion";
import { Demo, totalFrames } from "./episodes/demo/Demo";
import { totalFrames as pilotFrames } from "./episodes/pilot/beats";
import { totalFrames as ep2Frames } from "./episodes/ep2/beats";
import { totalFrames as ep3Frames } from "./episodes/ep3/beats";
import { totalFrames as ep4Frames } from "./episodes/ep4/beats";
import { totalFrames as ep5Frames } from "./episodes/ep5/beats";
import { Banner } from "./Banner";
import { Profile } from "./Profile";
import { totalFrames as ep6Frames } from "./episodes/ep6/beats";
import { totalFrames as ep7Frames } from "./episodes/ep7/beats";
import { totalFrames as ep8Frames } from "./episodes/ep8/beats";
import { totalFrames as ep9Frames } from "./episodes/ep9/beats";
import { totalFrames as snapFrames } from "./episodes/snap/beats";
import { Snap } from "./episodes/snap/Snap";
import { GerardoSheet } from "./episodes/ep27/cast";
import { totalFrames as ep28Frames } from "./episodes/ep28/beats";
import { Ep28 } from "./episodes/ep28/Ep28";
import { MannySheet } from "./episodes/ep28/cast";
import { totalFrames as ep32Frames } from "./episodes/ep32/beats";
import { totalFrames as ep34Frames } from "./episodes/ep34/beats";
import { totalFrames as ep33Frames } from "./episodes/ep33/beats";
import { totalFrames as ep31Frames } from "./episodes/ep31/beats";
import { totalFrames as ep30Frames } from "./episodes/ep30/beats";
import { totalFrames as ep29Frames } from "./episodes/ep29/beats";
import { totalFrames as ep27Frames } from "./episodes/ep27/beats";
import { Ep32, Thumbnail32 } from "./episodes/ep32/Ep32";
import { Ep33 } from "./episodes/ep33/Ep33";
import { Ep34, Thumbnail34 } from "./episodes/ep34/Ep34";
import { Ep31, Thumbnail31 } from "./episodes/ep31/Ep31";
import { Ep30, Thumbnail30 } from "./episodes/ep30/Ep30";
import { Ep29, Thumbnail29 } from "./episodes/ep29/Ep29";
import { Ep27, Thumbnail27 } from "./episodes/ep27/Ep27";
import { totalFrames as ep26Frames } from "./episodes/ep26/beats";
import { Ep26, Thumbnail26 } from "./episodes/ep26/Ep26";
import { totalFrames as ep25Frames } from "./episodes/ep25/beats";
import { Ep25, Thumbnail25 } from "./episodes/ep25/Ep25";
import { totalFrames as ep24Frames } from "./episodes/ep24/beats";
import { Ep24, Thumbnail24 } from "./episodes/ep24/Ep24";
import { totalFrames as ep23Frames } from "./episodes/ep23/beats";
import { Ep23, Thumbnail23 } from "./episodes/ep23/Ep23";
import { totalFrames as ep22Frames } from "./episodes/ep22/beats";
import { Ep22, Thumbnail22 } from "./episodes/ep22/Ep22";
import { totalFrames as ep21Frames } from "./episodes/ep21/beats";
import { Ep21, Thumbnail21 } from "./episodes/ep21/Ep21";
import { totalFrames as ep20Frames } from "./episodes/ep20/beats";
import { Ep20, Thumbnail20 } from "./episodes/ep20/Ep20";
import { totalFrames as ep19Frames } from "./episodes/ep19/beats";
import { Ep19, Thumbnail19 } from "./episodes/ep19/Ep19";
import { totalFrames as ep18Frames } from "./episodes/ep18/beats";
import { Ep18, Thumbnail18 } from "./episodes/ep18/Ep18";
import { totalFrames as ep17Frames } from "./episodes/ep17/beats";
import { Ep17, Thumbnail17 } from "./episodes/ep17/Ep17";
import { totalFrames as ep16Frames } from "./episodes/ep16/beats";
import { Ep16, Thumbnail16 } from "./episodes/ep16/Ep16";
import { totalFrames as ep15Frames } from "./episodes/ep15/beats";
import { Ep15, Thumbnail15 } from "./episodes/ep15/Ep15";
import { totalFrames as ep14Frames } from "./episodes/ep14/beats";
import { Ep14, Thumbnail14 } from "./episodes/ep14/Ep14";
import { totalFrames as ep13Frames } from "./episodes/ep13/beats";
import { Ep13, Thumbnail13 } from "./episodes/ep13/Ep13";
import { totalFrames as ep12Frames } from "./episodes/ep12/beats";
import { Ep12, Thumbnail12 } from "./episodes/ep12/Ep12";
import { totalFrames as ep11Frames } from "./episodes/ep11/beats";
import { Ep11, Thumbnail11 } from "./episodes/ep11/Ep11";
import { totalFrames as ep10Frames } from "./episodes/ep10/beats";
import { Ep10, Thumbnail10 } from "./episodes/ep10/Ep10";
import { Ep9, Thumbnail9 } from "./episodes/ep9/Ep9";
import { Ep8, Thumbnail8 } from "./episodes/ep8/Ep8";
import { Ep7, Thumbnail7 } from "./episodes/ep7/Ep7";
import { Ep6, Thumbnail6 } from "./episodes/ep6/Ep6";
import { Ep5, Thumbnail5 } from "./episodes/ep5/Ep5";
import { Ep4, Thumbnail4 } from "./episodes/ep4/Ep4";
import { Ep3, Thumbnail3 } from "./episodes/ep3/Ep3";
import { RasmidSheet } from "./episodes/ep3/Sheet";
import { Ep2, Thumbnail2 } from "./episodes/ep2/Ep2";
import { Pilot, Thumbnail } from "./episodes/pilot/Pilot";

const wide = { width: 1920, height: 1080 }, tall = { width: 1080, height: 1920 };
export const Root: React.FC = () => (
  <>
    <Composition id="SnapTall" component={Snap} durationInFrames={snapFrames} fps={FPS} {...tall} />
    <Composition id="Ep28Wide" component={Ep28} durationInFrames={ep28Frames} fps={FPS} {...wide} />
    <Composition id="Ep28Tall" component={Ep28} durationInFrames={ep28Frames} fps={FPS} {...tall} />
    <Composition id="Ep34Wide" component={Ep34} durationInFrames={ep34Frames} fps={FPS} {...wide} />
    <Composition id="Ep32Wide" component={Ep32} durationInFrames={ep32Frames} fps={FPS} {...wide} />
    <Composition id="Ep31Wide" component={Ep31} durationInFrames={ep31Frames} fps={FPS} {...wide} />
    <Composition id="Ep30Wide" component={Ep30} durationInFrames={ep30Frames} fps={FPS} {...wide} />
    <Composition id="Ep29Wide" component={Ep29} durationInFrames={ep29Frames} fps={FPS} {...wide} />
    <Composition id="Ep27Wide" component={Ep27} durationInFrames={ep27Frames} fps={FPS} {...wide} />
    <Composition id="Ep34Tall" component={Ep34} durationInFrames={ep34Frames} fps={FPS} {...tall} />
    <Composition id="Ep32Tall" component={Ep32} durationInFrames={ep32Frames} fps={FPS} {...tall} />
    <Composition id="Ep33Tall" component={Ep33} durationInFrames={ep33Frames} fps={FPS} {...tall} />
    <Composition id="Ep31Tall" component={Ep31} durationInFrames={ep31Frames} fps={FPS} {...tall} />
    <Composition id="Ep30Tall" component={Ep30} durationInFrames={ep30Frames} fps={FPS} {...tall} />
    <Composition id="Ep29Tall" component={Ep29} durationInFrames={ep29Frames} fps={FPS} {...tall} />
    <Composition id="Ep27Tall" component={Ep27} durationInFrames={ep27Frames} fps={FPS} {...tall} />
    <Composition id="Ep26Wide" component={Ep26} durationInFrames={ep26Frames} fps={FPS} {...wide} />
    <Composition id="Ep26Tall" component={Ep26} durationInFrames={ep26Frames} fps={FPS} {...tall} />
    <Composition id="Ep25Wide" component={Ep25} durationInFrames={ep25Frames} fps={FPS} {...wide} />
    <Composition id="Ep25Tall" component={Ep25} durationInFrames={ep25Frames} fps={FPS} {...tall} />
    <Composition id="Ep24Wide" component={Ep24} durationInFrames={ep24Frames} fps={FPS} {...wide} />
    <Composition id="Ep24Tall" component={Ep24} durationInFrames={ep24Frames} fps={FPS} {...tall} />
    <Composition id="Ep23Wide" component={Ep23} durationInFrames={ep23Frames} fps={FPS} {...wide} />
    <Composition id="Ep23Tall" component={Ep23} durationInFrames={ep23Frames} fps={FPS} {...tall} />
    <Composition id="Ep22Wide" component={Ep22} durationInFrames={ep22Frames} fps={FPS} {...wide} />
    <Composition id="Ep22Tall" component={Ep22} durationInFrames={ep22Frames} fps={FPS} {...tall} />
    <Composition id="Ep21Wide" component={Ep21} durationInFrames={ep21Frames} fps={FPS} {...wide} />
    <Composition id="Ep21Tall" component={Ep21} durationInFrames={ep21Frames} fps={FPS} {...tall} />
    <Composition id="Ep20Wide" component={Ep20} durationInFrames={ep20Frames} fps={FPS} {...wide} />
    <Composition id="Ep20Tall" component={Ep20} durationInFrames={ep20Frames} fps={FPS} {...tall} />
    <Composition id="Ep19Wide" component={Ep19} durationInFrames={ep19Frames} fps={FPS} {...wide} />
    <Composition id="Ep19Tall" component={Ep19} durationInFrames={ep19Frames} fps={FPS} {...tall} />
    <Composition id="Ep18Wide" component={Ep18} durationInFrames={ep18Frames} fps={FPS} {...wide} />
    <Composition id="Ep17Wide" component={Ep17} durationInFrames={ep17Frames} fps={FPS} {...wide} />
    <Composition id="Ep17Tall" component={Ep17} durationInFrames={ep17Frames} fps={FPS} {...tall} />
    <Composition id="Ep16Wide" component={Ep16} durationInFrames={ep16Frames} fps={FPS} {...wide} />
    <Composition id="Ep16Tall" component={Ep16} durationInFrames={ep16Frames} fps={FPS} {...tall} />
    <Composition id="Ep15Wide" component={Ep15} durationInFrames={ep15Frames} fps={FPS} {...wide} />
    <Composition id="Ep15Tall" component={Ep15} durationInFrames={ep15Frames} fps={FPS} {...tall} />
    <Composition id="Ep14Wide" component={Ep14} durationInFrames={ep14Frames} fps={FPS} {...wide} />
    <Composition id="Ep14Tall" component={Ep14} durationInFrames={ep14Frames} fps={FPS} {...tall} />
    <Composition id="Ep13Wide" component={Ep13} durationInFrames={ep13Frames} fps={FPS} {...wide} />
    <Composition id="Ep13Tall" component={Ep13} durationInFrames={ep13Frames} fps={FPS} {...tall} />
    <Composition id="Ep12Wide" component={Ep12} durationInFrames={ep12Frames} fps={FPS} {...wide} />
    <Composition id="Ep12Tall" component={Ep12} durationInFrames={ep12Frames} fps={FPS} {...tall} />
    <Composition id="Ep11Wide" component={Ep11} durationInFrames={ep11Frames} fps={FPS} {...wide} />
    <Composition id="Ep11Tall" component={Ep11} durationInFrames={ep11Frames} fps={FPS} {...tall} />
    <Composition id="Ep10Wide" component={Ep10} durationInFrames={ep10Frames} fps={FPS} {...wide} />
    <Composition id="Ep10Tall" component={Ep10} durationInFrames={ep10Frames} fps={FPS} {...tall} />
    <Composition id="Ep9Wide" component={Ep9} durationInFrames={ep9Frames} fps={FPS} {...wide} />
    <Composition id="Ep9Tall" component={Ep9} durationInFrames={ep9Frames} fps={FPS} {...tall} />
    <Composition id="Ep8Wide" component={Ep8} durationInFrames={ep8Frames} fps={FPS} {...wide} />
    <Composition id="Ep8Tall" component={Ep8} durationInFrames={ep8Frames} fps={FPS} {...tall} />
    <Composition id="Ep7Wide" component={Ep7} durationInFrames={ep7Frames} fps={FPS} {...wide} />
    <Composition id="Ep7Tall" component={Ep7} durationInFrames={ep7Frames} fps={FPS} {...tall} />
    <Composition id="Ep6Wide" component={Ep6} durationInFrames={ep6Frames} fps={FPS} {...wide} />
    <Composition id="Ep6Tall" component={Ep6} durationInFrames={ep6Frames} fps={FPS} {...tall} />
    <Composition id="Ep5Wide" component={Ep5} durationInFrames={ep5Frames} fps={FPS} {...wide} />
    <Composition id="Ep5Tall" component={Ep5} durationInFrames={ep5Frames} fps={FPS} {...tall} />
    <Composition id="Ep4Wide" component={Ep4} durationInFrames={ep4Frames} fps={FPS} {...wide} />
    <Composition id="Ep4Tall" component={Ep4} durationInFrames={ep4Frames} fps={FPS} {...tall} />
    <Composition id="Ep3Wide" component={Ep3} durationInFrames={ep3Frames} fps={FPS} {...wide} />
    <Composition id="Ep3Tall" component={Ep3} durationInFrames={ep3Frames} fps={FPS} {...tall} />
    <Composition id="Ep2Wide" component={Ep2} durationInFrames={ep2Frames} fps={FPS} {...wide} />
    <Composition id="Ep2Tall" component={Ep2} durationInFrames={ep2Frames} fps={FPS} {...tall} />
    <Composition id="PilotWide" component={Pilot} durationInFrames={pilotFrames} fps={FPS} {...wide} />
    <Composition id="PilotTall" component={Pilot} durationInFrames={pilotFrames} fps={FPS} {...tall} />
    <Composition id="Wide" component={Demo} durationInFrames={totalFrames} fps={FPS} {...wide} />
    <Composition id="Tall" component={Demo} durationInFrames={totalFrames} fps={FPS} {...tall} />
    <Still id="Banner" component={Banner} width={2560} height={1440} />
    <Still id="ProfileFace" component={Profile} width={1600} height={1600} />
    <Still id="ProfileCrew" component={Profile} defaultProps={{ crew: true }} width={1600} height={1600} />
    <Still id="MannySheet" component={MannySheet} width={1920} height={1080} />
    <Still id="GerardoSheet" component={GerardoSheet} width={1920} height={1080} />
    <Still id="Thumb32Wide" component={Thumbnail32} width={1280} height={720} />
    <Still id="Thumb34Wide" component={Thumbnail34} width={1280} height={720} />
    <Still id="Thumb31Wide" component={Thumbnail31} width={1280} height={720} />
    <Still id="Thumb30Wide" component={Thumbnail30} width={1280} height={720} />
    <Still id="Thumb29Wide" component={Thumbnail29} width={1280} height={720} />
    <Still id="Thumb27Wide" component={Thumbnail27} width={1280} height={720} />
    <Still id="Thumb32Tall" component={Thumbnail32} {...tall} />
    <Still id="Thumb34Tall" component={Thumbnail34} {...tall} />
    <Still id="Thumb31Tall" component={Thumbnail31} {...tall} />
    <Still id="Thumb30Tall" component={Thumbnail30} {...tall} />
    <Still id="Thumb29Tall" component={Thumbnail29} {...tall} />
    <Still id="Thumb27Tall" component={Thumbnail27} {...tall} />
    <Still id="Thumb26Wide" component={Thumbnail26} width={1280} height={720} />
    <Still id="Thumb26Tall" component={Thumbnail26} {...tall} />
    <Still id="Thumb25Wide" component={Thumbnail25} width={1280} height={720} />
    <Still id="Thumb25Tall" component={Thumbnail25} {...tall} />
    <Still id="Thumb24Wide" component={Thumbnail24} width={1280} height={720} />
    <Still id="Thumb24Tall" component={Thumbnail24} {...tall} />
    <Still id="Thumb23Wide" component={Thumbnail23} width={1280} height={720} />
    <Still id="Thumb23Tall" component={Thumbnail23} {...tall} />
    <Still id="Thumb22Wide" component={Thumbnail22} width={1280} height={720} />
    <Still id="Thumb22Tall" component={Thumbnail22} {...tall} />
    <Still id="Thumb21Wide" component={Thumbnail21} width={1280} height={720} />
    <Still id="Thumb21Tall" component={Thumbnail21} {...tall} />
    <Still id="Thumb20Wide" component={Thumbnail20} width={1280} height={720} />
    <Still id="Thumb20Tall" component={Thumbnail20} {...tall} />
    <Still id="Thumb19Wide" component={Thumbnail19} width={1280} height={720} />
    <Still id="Thumb19Tall" component={Thumbnail19} {...tall} />
    <Still id="Thumb18Wide" component={Thumbnail18} width={1280} height={720} />
    <Still id="Thumb18Tall" component={Thumbnail18} {...tall} />
    <Still id="Thumb17Wide" component={Thumbnail17} width={1280} height={720} />
    <Still id="Thumb17Tall" component={Thumbnail17} {...tall} />
    <Still id="Thumb16Wide" component={Thumbnail16} width={1280} height={720} />
    <Still id="Thumb16Tall" component={Thumbnail16} {...tall} />
    <Still id="Thumb15Wide" component={Thumbnail15} width={1280} height={720} />
    <Still id="Thumb15Tall" component={Thumbnail15} {...tall} />
    <Still id="Thumb14Wide" component={Thumbnail14} width={1280} height={720} />
    <Still id="Thumb14Tall" component={Thumbnail14} {...tall} />
    <Still id="Thumb13Wide" component={Thumbnail13} width={1280} height={720} />
    <Still id="Thumb13Tall" component={Thumbnail13} {...tall} />
    <Still id="Thumb12Wide" component={Thumbnail12} width={1280} height={720} />
    <Still id="Thumb12Tall" component={Thumbnail12} {...tall} />
    <Still id="Thumb11Wide" component={Thumbnail11} width={1280} height={720} />
    <Still id="Thumb11Tall" component={Thumbnail11} {...tall} />
    <Still id="Thumb10Wide" component={Thumbnail10} width={1280} height={720} />
    <Still id="Thumb10Tall" component={Thumbnail10} {...tall} />
    <Still id="Thumb9Wide" component={Thumbnail9} width={1280} height={720} />
    <Still id="Thumb9Tall" component={Thumbnail9} {...tall} />
    <Still id="Thumb8Wide" component={Thumbnail8} width={1280} height={720} />
    <Still id="Thumb8Tall" component={Thumbnail8} {...tall} />
    <Still id="Thumb7Wide" component={Thumbnail7} width={1280} height={720} />
    <Still id="Thumb7Tall" component={Thumbnail7} {...tall} />
    <Still id="Thumb6Wide" component={Thumbnail6} width={1280} height={720} />
    <Still id="Thumb6Tall" component={Thumbnail6} {...tall} />
    <Still id="Thumb5Wide" component={Thumbnail5} width={1280} height={720} />
    <Still id="Thumb5Tall" component={Thumbnail5} {...tall} />
    <Still id="Thumb4Wide" component={Thumbnail4} width={1280} height={720} />
    <Still id="Thumb4Tall" component={Thumbnail4} {...tall} />
    <Still id="Thumb3Wide" component={Thumbnail3} width={1280} height={720} />
    <Still id="Thumb3Tall" component={Thumbnail3} {...tall} />
    <Still id="RasmidSheet" component={RasmidSheet} {...wide} />
    <Still id="ThumbWide" component={Thumbnail} width={1280} height={720} />
    <Still id="Thumb2Wide" component={Thumbnail2} width={1280} height={720} />
    <Still id="Thumb2Tall" component={Thumbnail2} {...tall} />
    <Still id="ThumbTall" component={Thumbnail} {...tall} />
  </>
);
