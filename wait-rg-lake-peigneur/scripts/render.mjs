// node scripts/render.mjs [PodcastWide|PodcastTall]  -> out/<comp>.mp4   (voice track is baked in by Remotion's <Audio>)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const comp = process.argv[2] || "PodcastWide";
const shell = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(shell) ? shell : undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
fs.mkdirSync("out", { recursive: true });
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: `out/${comp}.mp4`, browserExecutable,
  crf: 18, pixelFormat: "yuv420p", audioBitrate: "256k", concurrency: 4, chromiumOptions: { gl: "swangle" },
  timeoutInMilliseconds: 120000, onProgress: ({ progress }) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`${Math.round(progress * 100)}% `); },
});
console.log("\nwrote", `out/${comp}.mp4`);
