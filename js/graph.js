/* Graficador sobre canvas: arrastrar para mover, botones para acercar. */
(function () {
  'use strict';

  function niceStep(span) {
    const raw = span / 8, p = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 5, 10].map(m => m * p).find(s => s >= raw);
  }

  function create(canvas, opts) {
    const st = { view: (opts.view || [-8, 8, -6, 6]).slice(), curves: [] };
    const home = st.view.slice();

    function draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight, r = window.devicePixelRatio || 1;
      if (!w) return;
      canvas.width = w * r; canvas.height = h * r;
      const g = canvas.getContext('2d');
      g.scale(r, r);
      const css = getComputedStyle(document.documentElement);
      const col = n => css.getPropertyValue(n).trim();
      const [x0, x1, y0, y1] = st.view;
      const X = x => (x - x0) / (x1 - x0) * w, Y = y => h - (y - y0) / (y1 - y0) * h;
      const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
      g.font = '11px system-ui, sans-serif';
      const sx = niceStep(x1 - x0), sy = niceStep(y1 - y0);
      const label = v => String(+v.toFixed(4)).replace('.', ',');
      g.lineWidth = 1; g.strokeStyle = col('--line'); g.fillStyle = col('--muted');
      for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) {
        line(X(x), 0, X(x), h);
        if (Math.abs(x) > sx / 2) g.fillText(label(x), X(x) + 2, Math.min(h - 4, Math.max(11, Y(0) + 12)));
      }
      for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) {
        line(0, Y(y), w, Y(y));
        if (Math.abs(y) > sy / 2) g.fillText(label(y), Math.min(w - 28, Math.max(2, X(0) + 4)), Y(y) - 2);
      }
      g.strokeStyle = col('--muted'); g.lineWidth = 1.5;
      line(0, Y(0), w, Y(0)); line(X(0), 0, X(0), h);

      st.curves.forEach(c => {
        g.strokeStyle = col(c.color || '--accent'); g.lineWidth = 2.5; g.setLineDash(c.dash ? [6, 5] : []);
        g.beginPath();
        let prev = null;
        for (let px = 0; px <= w; px += 0.5) {
          const x = x0 + px / w * (x1 - x0), y = c.f(x);
          if (!isFinite(y)) { prev = null; continue; }
          const py = Y(y);
          const jump = prev !== null && Math.abs(py - prev) > h * 0.8;
          if (prev === null || jump) g.moveTo(px, py); else g.lineTo(px, py);
          prev = py;
        }
        g.stroke(); g.setLineDash([]);
      });
    }

    function zoom(k) {
      const [x0, x1, y0, y1] = st.view, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const hx = (x1 - x0) / 2 * k, hy = (y1 - y0) / 2 * k;
      if (hx < 0.2 || hx > 500) return;
      st.view = [cx - hx, cx + hx, cy - hy, cy + hy]; draw();
    }

    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, st.view.slice()]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', () => { drag = null; });
    canvas.addEventListener('pointercancel', () => { drag = null; });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const [px, py, v] = drag;
      const dx = (e.clientX - px) / canvas.clientWidth * (v[1] - v[0]);
      const dy = (e.clientY - py) / canvas.clientHeight * (v[3] - v[2]);
      st.view = [v[0] - dx, v[1] - dx, v[2] + dy, v[3] + dy]; draw();
    });

    if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(canvas);

    return {
      set(curves) { st.curves = curves; draw(); },
      zoom, draw,
      reset() { st.view = home.slice(); draw(); }
    };
  }

  window.G = { create };
})();
