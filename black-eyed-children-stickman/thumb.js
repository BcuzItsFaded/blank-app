// vertical cover: node thumb.js -> poster.jpg (1080x1920)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto('file://' + path.join(__dirname, 'scene.html')); await p.evaluate(() => { window.NOCAP = true; window.THUMB = true; window.render(3) }); await p.locator('#c').screenshot({ path: path.join(__dirname, 'poster.jpg'), type: 'jpeg', quality: 92 }); await b.close() })();
