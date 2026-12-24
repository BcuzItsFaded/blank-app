  function walk(c, t, d, rate = .17, amp = 34, arms = 'LR') {
    const n = Math.max(1, Math.round(d / rate)), o = { duration: rate, repeat: n - 1, yoyo: true, ease: 'sine.inOut' }, end = t + n * rate, A = amp * .8;
    tl.fromTo(c.legL, { rotation: -amp }, { rotation: amp, ...o }, t).fromTo(c.legR, { rotation: amp }, { rotation: -amp, ...o }, t)
      .fromTo(c.bob, { y: 0 }, { y: -9, duration: rate / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.out' }, t);
    if (arms) tl.fromTo(c.armL, { rotation: A }, { rotation: -A, ...o }, t).fromTo(c.armR, { rotation: -A }, { rotation: A, ...o }, t);
    if (end < window.__W[1] - .25) { tl.to([c.legL, c.legR], { rotation: 0, duration: .18 }, end); if (arms.includes('L')) tl.to(c.armL, { rotation: 0, duration: .18 }, end); if (arms.includes('R')) tl.to(c.armR, { rotation: 0, duration: .18 }, end); }
  }
