import { Config } from "@remotion/cli/config";
import { existsSync } from "node:fs";
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCrf(18);
Config.setOverwriteOutput(true);
// Use a preinstalled browser when there is one; otherwise Remotion downloads its own.
const shell = process.env.REMOTION_BROWSER;
if (shell && existsSync(shell)) Config.setBrowserExecutable(shell);
