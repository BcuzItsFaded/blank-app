cd "$(dirname "$0")"; cat s_0.js s_a.js lib.js s_x.js s_b.js s_c.js s_d.js s_z.js > s.js; python3 build.py && timeout 100 node e.js
