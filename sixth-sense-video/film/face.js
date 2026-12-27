// expressive custom face, drawn over the lib face via person({faceExtra: face({...})}); hair front draws after.
// opts: skin hairC iris eyeW eyeH lid(0..1) lidTilt lower closed brow(+worried/-angry) browUp lookX lookY
//       mouth(flat|shout|gasp|worry|soft|grin|smirk|snarl) tear sweat blush soot glow:[dx,dy,color] reflect:[c1,c2] eyeGlow
function face(e) {
  return (hx, hy, hr, view, f) => {
    const sk = e.skin || '#e8c4a4';
    if (e.shape) { push(hx, hy); headP(hr, e.shape); ctx.fillStyle = sk; ctx.fill(); pop(); } else circ(hx, hy, hr, sk); ctx.save(); if (e.shape) { headP(hr, e.shape); } else { ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); } ctx.clip();
    circ(hx + hr * 0.55 * (view === 'side' ? -f : 1), hy + hr * 0.3, hr * 0.75, shade(sk, -0.07));
    if (e.glow) { ctx.globalAlpha = 0.28; circ(hx + e.glow[0] * hr, hy + e.glow[1] * hr, hr * 0.9, e.glow[2]); ctx.globalAlpha = 1; }
    if (e.soot) for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.35; ell(hx + (hash(i + e.soot) - 0.5) * hr * 1.4, hy + (hash(i + 7 + e.soot) - 0.2) * hr * 0.9, hr * 0.14, hr * 0.08, i, '#5a4a48'); }
    ctx.globalAlpha = 1; if (e.shape) { ctx.globalAlpha = e.pale ? 0 : 0.13; for (const k of [-1, 1]) ell(k * hr * 0.52, hr * 0.36, hr * 0.2, hr * 0.12, 0, '#e0604a'); ctx.globalAlpha = 0.16; for (const k of [-1, 1]) ell(k * hr * 0.36, -hr * 0.02, hr * 0.27, hr * 0.26, 0, shade(sk, -0.5)); ctx.globalAlpha = 1; } ctx.restore(); if (e.under) e.under(hr);
    if (e.shape) { hx += (e.lookX || 0) * hr * 0.11; hy += (e.lookY || 0) * hr * 0.05; }
    const side = view === 'side', eyes = side ? [hx + f * hr * 0.5] : [hx - hr * 0.36, hx + hr * 0.36];
    const ey = hy + hr * 0.02 + (e.lookY || 0) * hr * 0.05, lx = (e.lookX || 0) * hr * 0.05;
    const ew = hr * (e.eyeW || 0.15), eh = hr * (e.eyeH || 0.17), lid = e.lid || 0;
    if (e.blush) for (const x of eyes) { ctx.globalAlpha = 0.35; ell(x + (side ? 0 : (x < hx ? -1 : 1) * hr * 0.08), ey + hr * 0.3, hr * 0.14, hr * 0.07, 0, '#e8786a'); ctx.globalAlpha = 1; }
    for (const x of eyes) {
      const inner = side ? -f : (x < hx ? 1 : -1), br = e.brow || 0;
      push(x, ey - eh - hr * (0.12 + (e.browUp || 0)), -br * 0.45 * inner); { const q = inner, t = e.fem ? 0.045 : 0.075; ctx.fillStyle = shade(e.hairC || '#4a3022', -0.35); ctx.beginPath(); ctx.moveTo(q * ew * 1.15, -hr * t * 0.6); ctx.quadraticCurveTo(0, -hr * (t + 0.05), -q * ew * 1.4, hr * 0.03); ctx.quadraticCurveTo(0, -hr * 0.01, q * ew * 1.1, hr * t * 0.7); ctx.closePath(); ctx.fill(); } pop();
      if (e.closed) { ctx.strokeStyle = '#2a1e1a'; ctx.lineWidth = hr * 0.05; ctx.beginPath(); ctx.arc(x, ey - hr * 0.04, ew, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); continue; }
      ell(x, ey, ew, eh, 0, e.eyeGlow ? e.eyeGlow : '#fbf7f0');
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, ew, eh, 0, 0, 7); ctx.clip();
      if (!e.eyeGlow) { circ(x + lx, ey + hr * 0.02, ew * 0.78, e.iris || '#5a3a22'); circ(x + lx, ey + hr * 0.02, ew * 0.42, '#141010');
        circ(x + lx - ew * 0.3, ey - eh * 0.3, ew * 0.26, '#ffffff'); circ(x + lx + ew * 0.28, ey + eh * 0.25, ew * 0.12, '#ffffff'); }
      if (e.reflect) { circ(x + lx + ew * 0.25, ey - eh * 0.25, ew * 0.18, e.reflect[0]); circ(x + lx - ew * 0.1, ey + eh * 0.35, ew * 0.12, e.reflect[1]); }
      const tl = (e.lidTilt || 0) * eh * 0.8;
      if (lid > 0) { const yl = ey - eh + eh * 2 * lid, xi = x + inner * ew * 1.2, xo = x - inner * ew * 1.2; poly([xo, ey - eh * 1.3, xi, ey - eh * 1.3, xi, yl - tl, xo, yl + tl], sk); line(xo, yl + tl, xi, yl - tl, hr * 0.035, '#2a1e1a'); }
      if (e.lower) poly([x - ew * 1.2, ey + eh * 1.2, x + ew * 1.2, ey + eh * 1.2, x + ew * 1.2, ey + eh * (1 - e.lower), x - ew * 1.2, ey + eh * (1 - e.lower)], sk);
      ctx.restore();
      if (!lid) { ctx.strokeStyle = '#2a1e1a'; ctx.lineWidth = hr * 0.035; ctx.beginPath(); ctx.ellipse(x, ey, ew * 1.02, eh * 1.02, 0, 1.12 * Math.PI, 1.88 * Math.PI); ctx.stroke(); }
      if (e.tear && x === eyes[eyes.length - 1]) { ell(x + ew * 0.4, ey + eh * 1.15, hr * 0.05, hr * 0.07, 0, '#9fd3f0'); const k = (T * 0.6) % 1; ell(x + ew * 0.45, ey + eh * 1.4 + k * hr * 0.4, hr * 0.045, hr * 0.065, 0, '#9fd3f0'); }
    }
    const mx = side ? hx + f * hr * 0.55 : hx, my = hy + hr * 0.46, m = e.mouth || 'flat', dk = '#5a2a26';
    ctx.lineCap = 'round';
    if (m === 'shout') { ell(mx, my + hr * 0.04, hr * 0.2, hr * 0.17, 0, dk); rect(mx - hr * 0.14, my - hr * 0.11, hr * 0.28, hr * 0.05, '#fbf7f0'); ell(mx, my + hr * 0.14, hr * 0.12, hr * 0.06, 0, '#d8605a'); }
    else if (m === 'gasp' || m === 'say') { const v = m === 'gasp' ? 0.62 + Math.sin(T * 5) * 0.06 : 0.12 + 0.88 * Math.abs(Math.sin(T * 8.3) * Math.sin(T * 5.1 + 0.7)), w = hr * (0.17 - v * 0.035), h = hr * (0.03 + v * 0.13), y = my + hr * 0.05; ctx.fillStyle = shade(sk, -0.42); ctx.beginPath(); ctx.ellipse(mx, y, w + hr * 0.022, h + hr * 0.022, 0, 0, 7); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.ellipse(mx, y, w, h, 0, 0, 7); ctx.clip(); rect(mx - w, y - h, w * 2, h * 2, '#6a2226'); ell(mx, y + h * 0.75, w * 0.75, h * 0.55, 0, '#d8706a'); rect(mx - w, y - h, w * 2, h * 0.48, '#fbf7f0'); ctx.restore(); }
    else if (m === 'worry') { ctx.strokeStyle = dk; ctx.lineWidth = hr * 0.045; ctx.beginPath(); ctx.moveTo(mx - hr * 0.14, my + hr * 0.02); ctx.quadraticCurveTo(mx - hr * 0.07, my - hr * 0.05, mx, my + hr * 0.01); ctx.quadraticCurveTo(mx + hr * 0.07, my + hr * 0.06, mx + hr * 0.14, my - hr * 0.01); ctx.stroke(); }
    else if (m === 'soft') { ctx.strokeStyle = dk; ctx.lineWidth = hr * 0.045; ctx.beginPath(); ctx.arc(mx, my - hr * 0.1, hr * 0.13, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
    else if (m === 'smirk') { ctx.strokeStyle = dk; ctx.lineWidth = hr * 0.045; ctx.beginPath(); ctx.moveTo(mx - hr * 0.13, my + hr * 0.02); ctx.quadraticCurveTo(mx + hr * 0.02, my + hr * 0.04, mx + hr * 0.15, my - hr * 0.06); ctx.stroke(); }
    else if (m === 'snarl') { rrect(mx - hr * 0.17, my - hr * 0.04, hr * 0.34, hr * 0.12, hr * 0.05, dk); rect(mx - hr * 0.14, my - hr * 0.03, hr * 0.28, hr * 0.04, '#fbf7f0'); }
    else if (m === 'grin') { ctx.beginPath(); ctx.arc(mx, my - hr * 0.06, hr * 0.17, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fillStyle = dk; ctx.fill(); ctx.save(); ctx.clip(); rect(mx - hr * 0.2, my - hr * 0.06, hr * 0.4, hr * 0.06, '#fbf7f0'); ctx.restore(); }
    else { ctx.strokeStyle = dk; ctx.lineWidth = hr * 0.045; ctx.beginPath(); ctx.moveTo(mx - hr * 0.15, my + hr * 0.03); ctx.quadraticCurveTo(mx, my, mx + hr * 0.15, my + hr * 0.03); ctx.stroke(); }
    if (e.shape && m !== 'shout' && m !== 'gasp' && m !== 'say' && m !== 'grin' && m !== 'snarl') { ctx.globalAlpha = e.fem ? 0.8 : 0.4; ctx.fillStyle = e.fem ? '#b8485a' : shade(sk, -0.35); ctx.beginPath(); ctx.moveTo(mx - hr * 0.11, my + hr * 0.05); ctx.quadraticCurveTo(mx, my + hr * (e.fem ? 0.17 : 0.13), mx + hr * 0.11, my + hr * 0.05); ctx.quadraticCurveTo(mx, my + hr * 0.035, mx - hr * 0.11, my + hr * 0.05); ctx.fill(); ctx.globalAlpha = 1; }
    if (e.sweat) { const sx = side ? hx - f * hr * 0.2 : hx + hr * 0.72, sy = hy - hr * 0.4; poly([sx, sy - hr * 0.17, sx - hr * 0.08, sy, sx + hr * 0.08, sy], '#bfe4f6'); circ(sx, sy, hr * 0.08, '#bfe4f6'); circ(sx - hr * 0.02, sy - hr * 0.02, hr * 0.025, '#ffffff'); }
  };
}
