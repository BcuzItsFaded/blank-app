// Review tool: node scripts/stills.mjs <composition> <outDir> <sec> [sec...]  (one bundle, many frames)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
const [id, out, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER || null;
const browser = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
const queue = [...secs];
await Promise.all([0, 1, 2].map(async () => { for (let s; (s = queue.shift()); ) {
  await renderStill({ serveUrl, composition, frame: Math.round(s * 30), output: `${out}/${id}-${s}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(process.env.SCALE || 0.5), puppeteerInstance: browser });
} }));
await browser.close({ silent: true });
