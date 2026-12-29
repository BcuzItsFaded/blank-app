import { render } from './audio.js';
const [l, r] = render(); postMessage([l, r], [l.buffer, r.buffer]);
