// node scripts/stills.mjs <comp> <frame,frame,...>  -> out/still-<comp>-<frame>.png
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const [comp = "PodcastWide", fr = "30,150"] = process.argv.slice(2);
const shell = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(shell) ? shell : undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
fs.mkdirSync("out", { recursive: true });
for (const f of fr.split(",").map(Number)) {
  await renderStill({ composition, serveUrl, frame: f, output: `out/still-${comp}-${f}.png`, browserExecutable, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000 });
  console.log("still", f);
}
