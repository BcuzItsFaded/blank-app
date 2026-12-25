// node tools/render.mjs PilotWide [concurrency]      finished MP4 into out/
// SCALE=0.4 node tools/render.mjs PilotWide          fast draft
// node tools/render.mjs --stills PilotWide 1.5,4.2   single frames (seconds) into out/stills/
//
// The picture is rendered in short sections, so a crash only costs one of them. They are then joined,
// graded and given the soundtrack, which is rendered once and shared by the wide and tall versions.
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";

/** The deep-colour grade: darker midtones, richer colour, whites left white. */
const GRADE = "eq=gamma=0.76:saturation=1.34:contrast=1.05";
const NAMES = { PilotWide: "shear-luck-wide", PilotTall: "shear-luck-tall", Wide: "little-off-the-top-wide", Tall: "little-off-the-top-tall" };
const local = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell";
const browserExecutable = existsSync(local) ? local : null;
if (!browserExecutable) await ensureBrowser();
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });

const a = process.argv.slice(2), stills = a[0] === "--stills"; if (stills) a.shift();
const id = a[0] ?? "PilotWide", scale = Number(process.env.SCALE ?? 1);
const serveUrl = await bundle({ entryPoint: new URL("../src/index.ts", import.meta.url).pathname });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
const base = { serveUrl, composition, browserExecutable, logLevel: "error" };

if (stills) {
  mkdirSync("out/stills", { recursive: true });
  const times = (a[1] ?? "0").split(",").map(Number); let i = 0;
  await Promise.all([0, 1].map(async () => {
    while (i < times.length) {
      const n = i++, raw = `out/stills/${id}-${n}.raw.png`;
      await renderStill({ ...base, frame: Math.min(composition.durationInFrames - 1, Math.round(times[n] * composition.fps)), output: raw, scale });
      ff("-i", raw, "-vf", GRADE, "-q:v", "2", `out/stills/${id}-${String(n).padStart(2, "0")}.jpg`); rmSync(raw);
    }
  }));
} else {
  const total = composition.durationInFrames, size = 240, t0 = Date.now(), dir = `out/parts-${id}${scale === 1 ? "" : "-draft"}`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const say = (m) => console.log(id, m, Math.round((Date.now() - t0) / 1000) + "s");
  const retry = async (what, job) => { for (let n = 1; ; n++) { try { return await job(n); } catch (e) { say(`${what} failed (${String(e.message).slice(0, 80)})`); if (n === 4) throw e; } } };
  const parts = [];
  for (let from = 0; from < total; from += size) {
    const file = `${dir}/${String(from).padStart(6, "0")}.mp4`, to = Math.min(total, from + size) - 1;
    await retry(`section ${from}`, (n) => renderMedia({ ...base, codec: "h264", crf: 12, muted: true, imageFormat: "jpeg", jpegQuality: 95, scale, frameRange: [from, to], concurrency: n > 1 ? 1 : Number(a[1] ?? 2), outputLocation: file }));
    parts.push(file); say(`${Math.round((to + 1) / total * 100)}%`);
  }
  writeFileSync(`${dir}/list.txt`, parts.map((p) => `file '${p.split("/").pop()}'`).join("\n"));
  const wav = `${dir}/sound.wav`;
  await retry("soundtrack", () => renderMedia({ ...base, codec: "wav", concurrency: 2, outputLocation: wav }));
  const out = `out/${NAMES[id] ?? id}${scale === 1 ? "" : "-draft"}.mp4`;
  ff("-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-i", wav, "-map", "0:v", "-map", "1:a", "-vf", `fps=24,${GRADE},format=yuv420p`, "-c:v", "libx264", "-preset", "medium", "-crf", "18",
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out);
  rmSync(dir, { recursive: true, force: true }); say(`done ${out}`);
}
