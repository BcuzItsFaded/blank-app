// node scripts/thumb.mjs -> out/thumbnail.png (1280×720) + out/thumbnail.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const shell = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(shell) ? shell : undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Thumbnail", browserExecutable });
fs.mkdirSync("out", { recursive: true });
await renderStill({ composition, serveUrl, output: "out/thumbnail.png", browserExecutable, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000, scale: 1 });
await renderStill({ composition, serveUrl, output: "out/thumbnail.jpg", imageFormat: "jpeg", jpegQuality: 92, browserExecutable, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000 });
console.log("thumbnail done");
