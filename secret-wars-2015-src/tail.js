    /* ---------- global frame + wipes + ambient ---------- */
    [1, 2, 3, 4].forEach(k => wipe(T[k] - .5));
    html(top, `<g fill="#f6f1e4"><rect width="900" height="16"/><rect y="1584" width="900" height="16"/><rect width="16" height="1600"/><rect x="884" width="16" height="1600"/></g>`);
  }
