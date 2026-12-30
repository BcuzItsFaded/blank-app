import type {Ctx, Layer} from '../lib/stage';
export {LAMP} from './street';
export const doorAndSky = (c: Ctx, d: {x: number; y: number; w: number; h: number}, sky: Layer) => { c.save(); c.beginPath(); c.rect(d.x, d.y, d.w, d.h); c.clip(); c.drawImage(sky.c, d.x - 200, d.y - 200, 900, 600); c.fillStyle = 'rgba(120,136,154,.5)'; c.fillRect(d.x, d.y, d.w, d.h); c.restore(); };
