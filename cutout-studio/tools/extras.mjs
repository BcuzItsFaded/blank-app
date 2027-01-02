// node tools/extras.mjs [pilot|ep2|ep3|ep4|ep5|ep6|ep7|ep8|ep9|ep10|ep11|ep12|ep13|ep14|ep15|ep16|ep17|ep19|ep21|ep22|ep23|ep24|ep25|ep26|ep27|ep29|ep30|ep31|ep32|ep33]      thumbnails, plus short clips cut from the finished vertical episode
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
mkdirSync("out/clips", { recursive: true });
const ep = process.argv[2] ?? "pilot", film = `barely-barbers-ep${ep === "pilot" ? 1 : ep.slice(2)}`, still = { pilot: "Thumb", ep2: "Thumb2", ep3: "Thumb3", ep4: "Thumb4", ep5: "Thumb5", ep6: "Thumb6", ep7: "Thumb7", ep8: "Thumb8", ep9: "Thumb9", ep10: "Thumb10", ep11: "Thumb11", ep12: "Thumb12", ep13: "Thumb13", ep14: "Thumb14", ep15: "Thumb15", ep16: "Thumb16", ep17: "Thumb17", ep19: "Thumb19", ep20: "Thumb20", ep21: "Thumb21", ep22: "Thumb22", ep23: "Thumb23", ep24: "Thumb24", ep25: "Thumb25", ep26: "Thumb26", ep27: "Thumb27", ep29: "Thumb29", ep30: "Thumb30", ep31: "Thumb31", ep32: "Thumb32", ep34: "Thumb34" }[ep];
const tmp = `out/.beats-${ep}.mjs`;
await build({ entryPoints: [`src/episodes/${ep}/beats.ts`], bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "error" });
const { placed, clips } = await import(new URL(`../${tmp}`, import.meta.url)); rmSync(tmp);
for (const [name, a, z] of clips) {
  const s = placed.find((b) => b.id === a), e = placed.find((b) => b.id === z), from = s.from / 12, dur = (e.from + e.frames) / 12 - from;
  // start just after any paper wipe has cleared
  ff("-ss", String(from + 0.3), "-i", `out/${film}-tall.mp4`, "-t", String(dur - 0.3), "-c:v", "libx264", "-crf", "18", "-af", `afade=t=out:st=${dur - 0.7}:d=0.4`, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", `out/clips/${film}-${name}.mp4`);
  console.log(name, (dur - 0.3).toFixed(1) + "s");
}
for (const [id, name] of (still ? ["Wide", "Tall"] : []).map((k) => [still + k, `${film}-thumbnail-${k.toLowerCase()}`])) {
  execFileSync("node", ["tools/render.mjs", "--stills", id, "0"], { stdio: "ignore" });
  execFileSync("cp", [`out/stills/${id}-00.jpg`, `out/${name}.jpg`]);
}
