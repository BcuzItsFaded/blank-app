// node tools/extras.mjs [pilot|ep2|ep3|ep4]      thumbnails, plus short clips cut from the finished vertical episode
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
mkdirSync("out/clips", { recursive: true });
const ep = process.argv[2] ?? "pilot", film = { pilot: "shear-luck", ep2: "the-new-guy", ep3: "bcuz-on-point", ep4: "the-newest-guy" }[ep], still = { pilot: "Thumb", ep2: "Thumb2", ep3: "Thumb3", ep4: "Thumb4" }[ep];
const tmp = `out/.beats-${ep}.mjs`;
await build({ entryPoints: [`src/episodes/${ep}/beats.ts`], bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "error" });
const { placed, clips } = await import(new URL(`../${tmp}`, import.meta.url)); rmSync(tmp);
for (const [name, a, z] of clips) {
  const s = placed.find((b) => b.id === a), e = placed.find((b) => b.id === z), from = s.from / 12, dur = (e.from + e.frames) / 12 - from;
  // start just after any paper wipe has cleared
  ff("-ss", String(from + 0.3), "-i", `out/${film}-tall.mp4`, "-t", String(dur - 0.3), "-c:v", "libx264", "-crf", "18", "-af", `afade=t=out:st=${dur - 0.7}:d=0.4`, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", `out/clips/${name}.mp4`);
  console.log(name, (dur - 0.3).toFixed(1) + "s");
}
for (const [id, name] of ["Wide", "Tall"].map((k) => [still + k, `${ep === "pilot" ? "" : film + "-"}thumbnail-${k.toLowerCase()}`])) {
  execFileSync("node", ["tools/render.mjs", "--stills", id, "0"], { stdio: "ignore" });
  execFileSync("cp", [`out/stills/${id}-00.jpg`, `out/${name}.jpg`]);
}
