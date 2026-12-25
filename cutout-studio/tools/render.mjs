// node tools/render.mjs Wide|Tall [concurrency]     full MP4 into out/
// SCALE=0.4 in front makes a fast draft
// node tools/render.mjs --stills Wide|Tall 1.5,4.2   single frames (seconds) into out/stills/
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync, renameSync } from "node:fs";
import { execFileSync } from "node:child_process";
const local = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell";
const browserExecutable = existsSync(local) ? local : null;
if (!browserExecutable) await ensureBrowser();
const a = process.argv.slice(2), stills = a[0] === "--stills"; if (stills) a.shift();
const id = a[0] ?? "Wide";
const serveUrl = await bundle({ entryPoint: new URL("../src/index.ts", import.meta.url).pathname });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
if (stills) {
  mkdirSync("out/stills", { recursive: true });
  const times = a[1].split(",").map(Number); let i = 0;
  await Promise.all([0, 1].map(async () => { while (i < times.length) { const n = i++; await renderStill({ serveUrl, composition, browserExecutable, frame: Math.min(composition.durationInFrames - 1, Math.round(times[n] * composition.fps)), output: `out/stills/${id}-${String(n).padStart(2, "0")}.jpeg`, imageFormat: "jpeg", scale: 0.5 }); } }));
} else {
  const t0 = Date.now(); let last = -1;
  const out = `out/little-off-the-top-${id.toLowerCase()}${process.env.SCALE ? "-draft" : ""}.mp4`;
  await renderMedia({ serveUrl, composition, browserExecutable, codec: "h264", crf: 17, scale: Number(process.env.SCALE ?? 1), imageFormat: "jpeg", jpegQuality: 92, concurrency: Number(a[1] ?? 2), outputLocation: out,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(id, p * 10 + "%", Math.round((Date.now() - t0) / 1000) + "s"); } } });
  // master to -16 LUFS, the usual level for web video; the picture is copied untouched
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", `${out}.tmp.mp4`]);
  renameSync(`${out}.tmp.mp4`, out);
  console.log("done", out);
}
