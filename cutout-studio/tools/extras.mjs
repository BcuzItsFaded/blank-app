// node tools/extras.mjs      thumbnails, plus short clips cut from the finished vertical episode
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
mkdirSync("out/clips", { recursive: true });
const tmp = "out/.beats.mjs";
await build({ entryPoints: ["src/episodes/pilot/beats.ts"], bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "error" });
const { placed, clips } = await import(new URL(`../${tmp}`, import.meta.url)); rmSync(tmp);
for (const [name, a, z] of clips) {
  const s = placed.find((b) => b.id === a), e = placed.find((b) => b.id === z), from = s.from / 12, dur = (e.from + e.frames) / 12 - from;
  // start just after any paper wipe has cleared
  ff("-ss", String(from + 0.3), "-i", "out/shear-luck-tall.mp4", "-t", String(dur - 0.3), "-c:v", "libx264", "-crf", "18", "-af", `afade=t=out:st=${dur - 0.7}:d=0.4`, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", `out/clips/${name}.mp4`);
  console.log(name, (dur - 0.3).toFixed(1) + "s");
}
for (const [id, name] of [["ThumbWide", "thumbnail-wide"], ["ThumbTall", "thumbnail-tall"]]) {
  execFileSync("node", ["tools/render.mjs", "--stills", id, "0"], { stdio: "ignore" });
  execFileSync("cp", [`out/stills/${id}-00.jpg`, `out/${name}.jpg`]);
}
