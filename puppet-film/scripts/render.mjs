// node scripts/render.mjs Sample-Vertical|Sample-Horizontal [workers]
// Chrome keeps about 0.3 GB more for every frame of a moving close-up, so the film is rendered in short
// segments, each in a fresh browser, then joined. Finished segments are reused if a run is interrupted;
// delete out/seg-* after changing the film.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const [id, workers = "3"] = process.argv.slice(2), STEP = 32, seg = `out/seg-${id}`;
if (!id) throw new Error("Which composition? Sample-Vertical or Sample-Horizontal");
mkdirSync(seg, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER || null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const withBrowser = async (fn) => { const b = await openBrowser("chrome", { browserExecutable }); try { return await fn(b); } finally { await b.close({ silent: true }); } };
const composition = await withBrowser((b) => selectComposition({ serveUrl, id, puppeteerInstance: b }));
const total = composition.durationInFrames, parts = [];
for (let a = 0; a < total; a += STEP) {
  const name = `p${String(a).padStart(5, "0")}.mp4`, end = Math.min(total, a + STEP) - 1;
  parts.push(name);
  if (existsSync(`${seg}/${name}`)) continue;
  await withBrowser((b) => renderMedia({ serveUrl, composition, codec: "h264", crf: 18, jpegQuality: 92, frameRange: [a, end], muted: true, concurrency: Number(workers), outputLocation: `${seg}/tmp.mp4`, puppeteerInstance: b, logLevel: "error" }));
  renameSync(`${seg}/tmp.mp4`, `${seg}/${name}`);
  console.log(`${end + 1}/${total}`);
}
await withBrowser((b) => renderMedia({ serveUrl, composition, codec: "wav", outputLocation: `${seg}/audio.wav`, puppeteerInstance: b, logLevel: "error" }));
writeFileSync(`${seg}/list.txt`, parts.map((p) => `file '${p}'`).join("\n"));
const out = `out/${id.toLowerCase()}.mp4`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-i", `${seg}/list.txt`, "-i", `${seg}/audio.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
rmSync(seg, { recursive: true });
// The grain makes the master very large, so also write a copy sized and levelled for sharing.
const share = out.replace(".mp4", "-share.mp4");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-c:v", "libx264", "-crf", "22", "-maxrate", "14M", "-bufsize", "28M", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", share], { stdio: "inherit" });
console.log("wrote", out, share);
process.exit(0);
