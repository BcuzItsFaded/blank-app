import { bundle } from '@remotion/bundler'; import { openBrowser, selectComposition } from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const local = '/opt/pw-browsers'; const sh = fs.existsSync(local) ? fs.readdirSync(local).find((d) => d.startsWith('chromium_headless_shell-')) : null;
export const browserExecutable = process.env.CHROME ?? (sh ? `${local}/${sh}/chrome-headless-shell-linux64/chrome-headless-shell` : undefined);
export const chromiumOptions = { gl: process.env.GL ?? 'swangle' };
export const setup = async (id, serveUrl) => { serveUrl ??= process.env.SERVE ?? await bundle({ entryPoint: path.resolve('src/index.ts') }); const puppeteerInstance = await openBrowser('chrome', { browserExecutable, chromiumOptions, logLevel: 'error' }); const composition = await selectComposition({ serveUrl, id, puppeteerInstance, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000 }); return { serveUrl, puppeteerInstance, composition }; };
export const timeoutInMilliseconds = 240000;
