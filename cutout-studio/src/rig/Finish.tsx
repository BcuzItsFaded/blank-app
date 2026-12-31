import React from "react";
import { AbsoluteFill } from "remotion";

/** Last pass over the picture: a little darkness in the corners, so the eye goes to the faces. */
export const Finish: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(20,8,30,0) 52%, rgba(20,8,30,0.34) 100%)" }} />;
