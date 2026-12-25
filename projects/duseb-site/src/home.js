(() => {
  const canvas = document.querySelector(".opening canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx || !window.ResizeObserver || !window.IntersectionObserver) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let w,
    h,
    step,
    grid = [],
    raf = 0,
    start = 0,
    last = 0,
    visible = false,
    finished = reduce.matches;
  const duration = 4500;
  const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function size() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    step = w < 700 ? 3 : 4;
    grid = [];
    for (let x = 0, i = 0; x < w; x += step, i++) {
      const u = x / w,
        right = u > 0.5,
        edge = Math.min(u, 1 - u);
      const fade = clamp(1 - edge / (w < 700 ? 0.48 : 0.36));
      if (!fade) continue;
      const rows = [];
      for (let y = 0, k = 0; y < h; y += step, k++) {
        const v = y / h;
        const clear =
          w < 700
            ? clamp((v - 0.77) * 6)
            : clamp((v - 0.5) * 3.5 + (0.23 - edge) * 4);
        const mask = fade * clear * clamp(v * 6);
        if (mask > 0)
          rows.push([y, v, mask, (matrix[(k % 4) * 4 + (i % 4)] + 0.5) / 16]);
      }
      grid.push([x, edge, right, rows]);
    }
    // A viewport change should not rewind the pattern.
    paint(
      finished ? 1 : start ? clamp((performance.now() - start) / duration) : 0,
    );
  }
  function paint(t) {
    ctx.clearRect(0, 0, w, h);
    const shift = (1 - t) * (1 - t),
      small = w < 700;
    for (const [x, u, right, rows] of grid) {
      const a = u * (small ? 5 : 7);
      const wave =
        (small ? 0.96 : 0.77) +
        (small ? 0.075 : 0.24) *
          Math.sin(a + (right ? -1.3 : -0.85) + shift * (right ? 1.8 : -1.7));
      const rise =
        (small ? 1.02 : 0.9) +
        (small ? 0.1 : 0.26) *
          Math.sin(a + (right ? -0.15 : -1.75) - shift * 1.4);
      for (const [y, v, m, b] of rows) {
        const d = (v - wave) / (small ? 0.085 : 0.16),
          e = (v - rise) / (small ? 0.08 : 0.17);
        const orange = Math.exp(-d * d) * m,
          ink = Math.exp(-e * e) * m;
        const density = Math.max(orange, ink * 0.83);
        const coverage = clamp((density * 0.92 - b) * 7 + 0.5);
        if (!coverage) continue;
        ctx.fillStyle = orange > ink * 0.65 ? "#ff5200" : "#544539";
        ctx.globalAlpha = coverage * (0.28 + 0.48 * density);
        const r = step * (0.33 + 0.34 * density);
        ctx.fillRect(x, y, r, r);
      }
    }
  }
  function tick(now) {
    raf = 0;
    if (!visible || finished || document.hidden) return;
    if (!start) start = now;
    const t = clamp((now - start) / duration);
    if (now - last > 32 || t === 1) {
      paint(t);
      last = now;
    }
    if (t === 1) finished = true;
    else raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (finished) return;
    if (reduce.matches) {
      finished = true;
      paint(1);
    } else if (visible && !finished && !document.hidden)
      raf = requestAnimationFrame(tick);
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
})();
