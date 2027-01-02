// node tools/render.mjs PilotWide [concurrency]      finished MP4 into out/
// SCALE=0.4 node tools/render.mjs PilotWide          fast draft
// node tools/render.mjs --stills PilotWide 1.5,4.2   single frames (seconds) into out/stills/
//
// The picture is rendered in short sections, so a crash only costs one of them. They are then joined,
// graded and given the soundtrack, which ffmpeg mixes straight from the cue list. Finished sections are
// kept until the film is complete, so running the same command again picks up where it stopped.
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";

/** The deep-colour grade: darker midtones, richer colour, whites left white. */
const GRADE = "eq=gamma=0.76:saturation=1.34:contrast=1.05";
const NAMES = { ...Object.fromEntries([["Pilot", 1], ["Ep2", 2], ["Ep3", 3], ["Ep4", 4], ["Ep5", 5], ["Ep6", 6], ["Ep7", 7], ["Ep8", 8], ["Ep9", 9], ["Ep10", 10], ["Ep11", 11], ["Ep12", 12], ["Ep13", 13], ["Ep14", 14], ["Ep15", 15], ["Ep16", 16], ["Ep17", 17], ["Ep18", 18], ["Ep19", 19], ["Ep20", 20], ["Ep21", 21], ["Ep22", 22], ["Ep23", 23], ["Ep24", 24], ["Ep25", 25], ["Ep26", 26], ["Ep27", 27], ["Ep28", 28], ["Ep29", 29], ["Ep30", 30], ["Ep31", 31], ["Ep32", 32], ["Ep33", 33], ["Ep34", 34]].flatMap(([k, n]) => ["Wide", "Tall"].map((f) => [k + f, `barely-barbers-ep${n}-${f.toLowerCase()}`]))), Wide: "little-off-the-top-wide", Tall: "little-off-the-top-tall" };
const local = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell";
const browserExecutable = existsSync(local) ? local : null;
if (!browserExecutable) await ensureBrowser();
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });

/** Place every cue with ffmpeg: no browser involved. */
const mix = async (id, out, seconds) => {
  const tmp = `out/.cues-${id}.mjs`;
  await build({ entryPoints: [`src/episodes/${id.startsWith("Ep") ? "ep" + id.match(/\d+/)[0] : id.startsWith("Snap") ? "snap" : id.startsWith("Pilot") ? "pilot" : "demo"}/beats.ts`], bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "error" });
  const { cues } = await import(new URL(`../${tmp}`, import.meta.url)); rmSync(tmp);
  const inputs = [], chains = cues.map((c, i) => {
    inputs.push(...(c.loop ? ["-stream_loop", "-1"] : []), "-i", `public/${c.file}`);
    const f = ["aresample=48000", "aformat=sample_fmts=fltp:channel_layouts=mono"];
    if (c.trim) f.push(`atrim=start=${c.trim}`, "asetpts=PTS-STARTPTS");
    if (c.dur) f.push(`atrim=end=${c.dur}`, `afade=t=out:st=${Math.max(0, c.dur - 0.5)}:d=0.5`);
    return `[${i}:a]${[...f, `volume=${c.vol}`, `adelay=${Math.round(c.at * 48000)}S:all=1`].join(",")}[c${i}]`;
  });
  ff(...inputs, "-filter_complex", `${chains.join(";")};${cues.map((_, i) => `[c${i}]`).join("")}amix=inputs=${cues.length}:normalize=0:duration=longest,apad,atrim=end=${seconds}[m]`, "-map", "[m]", "-c:a", "pcm_f32le", out);
};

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
} else if (process.env.PATCH) {
  // PATCH=46: redraw only the first 46 frames of a finished film and rebuild its sound. Everything after must be unchanged.
  const n = Number(process.env.PATCH), out = `out/${NAMES[id]}.mp4`, head = `out/.head-${id}.mp4`, wav = `out/.sound-${id}.wav`, tmp = `out/.patched-${id}.mp4`;
  await renderMedia({ ...base, codec: "h264", crf: 12, muted: true, imageFormat: "jpeg", jpegQuality: 95, frameRange: [0, n - 1], concurrency: 1, outputLocation: head });
  await mix(id, wav, composition.durationInFrames / composition.fps);
  ff("-i", head, "-i", out, "-i", wav, "-filter_complex", `[0:v]fps=24,${GRADE},format=yuv420p,trim=end_frame=${n * 2},setpts=PTS-STARTPTS[h];[1:v]trim=start_frame=${n * 2},setpts=PTS-STARTPTS,format=yuv420p[r];[h][r]concat=n=2:v=1[v]`, "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-preset", "medium", "-crf", "16",
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp);
  renameSync(tmp, out); rmSync(head); rmSync(wav); console.log(id, "patched");
} else {
  const total = composition.durationInFrames, size = 240, t0 = Date.now(), dir = `out/parts-${id}${scale === 1 ? "" : "-draft"}`;
  // sections are only reused if nothing they were drawn from has changed
  const hash = createHash("sha1"); for (const f of readdirSync("src", { recursive: true }).sort()) if (/\.(tsx?|json)$/.test(f)) hash.update(f + readFileSync(`src/${f}`));
  const stamp = hash.digest("hex"), mark = `${dir}/source.txt`;
  if (!existsSync(mark) || readFileSync(mark, "utf8") !== stamp) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true }); writeFileSync(mark, stamp);
  const say = (m) => console.log(id, m, Math.round((Date.now() - t0) / 1000) + "s");
  const retry = async (what, job) => { for (let n = 1; ; n++) { try { return await job(n); } catch (e) { say(`${what} failed (${String(e.message).slice(0, 80)})`); if (n === 4) throw e; } } };
  const parts = [];
  for (let from = 0; from < total; from += size) {
    const file = `${dir}/${String(from).padStart(6, "0")}.mp4`, to = Math.min(total, from + size) - 1;
    if (existsSync(file)) { parts.push(file); say(`section ${from} already done`); continue; }
    await retry(`section ${from}`, (n) => renderMedia({ ...base, codec: "h264", crf: 12, muted: true, imageFormat: "jpeg", jpegQuality: 95, scale, frameRange: [from, to], concurrency: n > 1 ? 1 : Number(a[1] ?? 2), outputLocation: `${file}.tmp.mp4` }));
    renameSync(`${file}.tmp.mp4`, file); parts.push(file); say(`${Math.round((to + 1) / total * 100)}%`);
  }
  writeFileSync(`${dir}/list.txt`, parts.map((p) => `file '${p.split("/").pop()}'`).join("\n"));
  const wav = `${dir}/sound.wav`;
  await mix(id, wav, total / composition.fps);
  const out = `out/${NAMES[id] ?? id}${scale === 1 ? "" : "-draft"}.mp4`;
  ff("-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-i", wav, "-map", "0:v", "-map", "1:a", "-vf", `fps=24,${GRADE},format=yuv420p`, "-c:v", "libx264", "-preset", "medium", "-crf", "18",
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out);
  rmSync(dir, { recursive: true, force: true }); say(`done ${out}`);
}
