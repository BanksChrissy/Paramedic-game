/* Team briefing room: visual presentation only, with no clinical clock. */
(function () {
  'use strict';
  const COLS = 10, ROWS = 8, HALF_W = 12, HALF_H = 6;
  const C = window.PulsePixel?.palette || { ink: '#293d4c', paper: '#fff7e9', cream: '#ece9d7', mint: '#a8cbbb', mintLight: '#d7e7d0', mintDark: '#739787', teal: '#447f79', coral: '#d99488', blue: '#7da8c2', navy: '#3e627d', gold: '#dfbc70', floor: '#d6e2ce', floorLight: '#e4ead7', shadow: '#a7bdae', metal: '#b2c9c7', metalShade: '#7e9b9f' };
  const FRAME = { width: 264, height: 196, ox: 120, oy: 54 };
  const CREW = [
    { role: 'lead', x: 3.2, y: 6.4 },
    { role: 'assessment', x: 5.3, y: 5.9 },
    { role: 'airway', x: 7.5, y: 5.7 },
    { role: 'treatment', x: 7.2, y: 3.3 }
  ];
  let live = null;
  function p(x, y, z = 0) { return { x: (x - y) * HALF_W, y: (x + y) * HALF_H - z }; }
  function line(ctx, a, b, color) {
    let x = Math.round(a.x), y = Math.round(a.y);
    const tx = Math.round(b.x), ty = Math.round(b.y), dx = Math.abs(tx - x), dy = -Math.abs(ty - y);
    const sx = x < tx ? 1 : -1, sy = y < ty ? 1 : -1;
    let err = dx + dy; ctx.fillStyle = color;
    for (;;) { ctx.fillRect(x, y, 1, 1); if (x === tx && y === ty) break; const e = 2 * err; if (e >= dy) { err += dy; x += sx; } if (e <= dx) { err += dx; y += sy; } }
  }
  function poly(ctx, vertices, fill, stroke) {
    const v = vertices.map(q => ({ x: Math.round(q.x), y: Math.round(q.y) }));
    if (fill) {
      ctx.fillStyle = fill;
      const lo = Math.min(...v.map(q => q.y)), hi = Math.max(...v.map(q => q.y));
      for (let y = lo; y < hi; y++) {
        const edges = [], scan = y + .5;
        for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; if ((a.y <= scan && b.y > scan) || (b.y <= scan && a.y > scan)) edges.push(a.x + (scan - a.y) * (b.x - a.x) / (b.y - a.y)); }
        edges.sort((a, b) => a - b);
        for (let i = 0; i + 1 < edges.length; i += 2) { const x = Math.ceil(edges[i] - .5); ctx.fillRect(x, y, Math.ceil(edges[i + 1] - .5) - x, 1); }
      }
    }
    if (stroke) v.forEach((a, i) => line(ctx, a, v[(i + 1) % v.length], stroke));
  }
  function surface(ctx, x, y, w, d, z, fill, stroke) { poly(ctx, [p(x, y, z), p(x + w, y, z), p(x + w, y + d, z), p(x, y + d, z)], fill, stroke); }
  function box(ctx, x, y, w, d, h, top, left, right) {
    poly(ctx, [p(x, y + d, h), p(x + w, y + d, h), p(x + w, y + d), p(x, y + d)], left, C.ink);
    poly(ctx, [p(x + w, y, h), p(x + w, y + d, h), p(x + w, y + d), p(x + w, y)], right, C.ink);
    surface(ctx, x, y, w, d, h, top, C.ink);
  }
  function shadow(ctx, x, y, w) { poly(ctx, [{ x: x - w / 2, y }, { x, y: y - w / 7 }, { x: x + w / 2, y }, { x, y: y + w / 7 }], C.shadow); }
  function prop(ctx, name, x, y, options = {}) { window.PulsePixel?.drawProp(ctx, name, Math.round(x), Math.round(y), options); }
  function makeSurface() {
    let canvas;
    if (typeof OffscreenCanvas === 'function') canvas = new OffscreenCanvas(FRAME.width, FRAME.height);
    else if (typeof document !== 'undefined' && typeof document.createElement === 'function') { canvas = document.createElement('canvas'); canvas.width = FRAME.width; canvas.height = FRAME.height; }
    const ctx = canvas?.getContext?.('2d'); return ctx ? { canvas, ctx } : null;
  }
  function shell(ctx) {
    const h = 43;
    poly(ctx, [p(0, 0), p(COLS, 0), p(COLS, 0, h), p(0, 0, h)], C.mint, C.ink);
    poly(ctx, [p(0, 0), p(0, ROWS), p(0, ROWS, h), p(0, 0, h)], C.mintLight, C.ink);
    poly(ctx, [p(0, 0, h), p(COLS, 0, h), p(COLS, -.17, h + 3), p(-.17, -.17, h + 3), p(-.17, ROWS, h + 3), p(0, ROWS, h)], C.paper, C.ink);
    poly(ctx, [p(0, ROWS), p(COLS, ROWS), p(COLS, 0), p(COLS, 0, -6), p(COLS, ROWS, -6), p(0, ROWS, -6)], C.mintDark, C.ink);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) surface(ctx, x, y, 1, 1, 0, (x + y) % 2 ? C.floor : C.floorLight, C.mint);
    surface(ctx, 0, 0, COLS, .12, 3, C.mintDark); surface(ctx, 0, 0, .12, ROWS, 3, C.mint);
    surface(ctx, 3, 4.8, 5.6, 2.1, .3, C.mintLight, C.mintDark);
    for (let x = 3.3; x < 8.4; x += .5) surface(ctx, x, 6.4, .12, .24, 1, C.mint);
    // Window and room doorway use the same proportions as the patient room.
    poly(ctx, [p(0, 2.1, 36), p(0, 5.5, 36), p(0, 5.5, 16), p(0, 2.1, 16)], C.metalShade, C.ink);
    poly(ctx, [p(0, 2.25, 34), p(0, 5.35, 34), p(0, 5.35, 18), p(0, 2.25, 18)], C.metal);
    line(ctx, p(0, 3.8, 35), p(0, 3.8, 17), C.paper); line(ctx, p(0, 2.2, 26), p(0, 5.4, 26), C.paper);
    poly(ctx, [p(7.4, 0), p(9.4, 0), p(9.4, 0, 36), p(7.4, 0, 36)], C.metal, C.ink);
    poly(ctx, [p(7.7, 0, 31), p(8.9, 0, 31), p(8.9, 0, 21), p(7.7, 0, 21)], C.mintLight, C.metalShade);
    const handle = p(9, 0, 16); ctx.fillStyle = C.ink; ctx.fillRect(Math.round(handle.x) - 2, Math.round(handle.y), 3, 1);
    // Decorative route map: no invented address or clinical data.
    poly(ctx, [p(1.6, 0, 37), p(5.5, 0, 37), p(5.5, 0, 15), p(1.6, 0, 15)], C.cream, C.ink);
    for (const x of [2.1, 3.2, 4.3, 5]) line(ctx, p(x, 0, 34), p(x, 0, 18), C.mint);
    for (const z of [21, 26, 31]) line(ctx, p(1.9, 0, z), p(5.2, 0, z), C.paper);
    line(ctx, p(2.2, 0, 22), p(3.7, 0, 22), C.teal); line(ctx, p(3.7, 0, 22), p(3.7, 0, 31), C.teal); line(ctx, p(3.7, 0, 31), p(4.8, 0, 31), C.teal);
    for (const [x, z] of [[2.2, 22], [4.8, 31]]) { const q = p(x, 0, z); ctx.fillStyle = C.coral; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 3, 3); }
    const clock = p(6.3, 0, 33); ctx.fillStyle = C.ink; ctx.fillRect(Math.round(clock.x) - 5, Math.round(clock.y) - 5, 11, 11); ctx.fillStyle = C.paper; ctx.fillRect(Math.round(clock.x) - 4, Math.round(clock.y) - 4, 9, 9); ctx.fillStyle = C.mintDark; ctx.fillRect(Math.round(clock.x), Math.round(clock.y) - 2, 1, 3); ctx.fillRect(Math.round(clock.x), Math.round(clock.y), 3, 1);
  }
  function paintRoom(ctx, seconds) {
    ctx.clearRect(0, 0, FRAME.width, FRAME.height); ctx.fillStyle = C.floorLight; ctx.fillRect(0, 0, FRAME.width, FRAME.height);
    ctx.save(); ctx.translate(FRAME.ox, FRAME.oy); ctx.imageSmoothingEnabled = false;
    poly(ctx, [p(-.15, ROWS + .2, -9), p(COLS + .2, ROWS + .2, -9), p(COLS + .2, -.15, -9), p(-.15, -.15, -9)], C.shadow);
    shell(ctx);
    const objects = [
      { depth: 2.3, draw: () => { const q = p(.8, 1.5); prop(ctx, 'cabinet', q.x, q.y); } },
      { depth: 6.8, draw: () => { const q = p(3.3, 3.5); shadow(ctx, q.x, q.y, 43); prop(ctx, 'desk', q.x, q.y); prop(ctx, 'radio', q.x + 12, q.y - 13); const bright = live.reducedMotion || Math.floor(seconds * 1.3) % 2 === 0; if (bright) { ctx.fillStyle = C.gold; ctx.fillRect(Math.round(q.x) + 16, Math.round(q.y) - 31, 1, 3); ctx.fillRect(Math.round(q.x) + 19, Math.round(q.y) - 32, 1, 5); } } },
      { depth: 8.1, draw: () => { const q = p(.65, 7.45); shadow(ctx, q.x, q.y, 15); prop(ctx, 'plant', q.x, q.y); } },
      { depth: 12.4, draw: () => { box(ctx, 8.8, 2.6, .85, 1.1, 17, C.paper, C.metalShade, C.metal); const q = p(9.2, 3.1, 18); ctx.fillStyle = C.ink; ctx.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 5, 7, 7); ctx.fillStyle = C.paper; ctx.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 4, 5, 5); ctx.fillStyle = C.mintDark; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 3, 3, 1); } },
      ...CREW.map(member => ({ depth: member.x + member.y, draw: () => { const q = p(member.x, member.y); shadow(ctx, q.x, q.y, 16); window.PulsePixel?.drawPerson(ctx, Math.round(q.x), Math.round(q.y), { role: member.role }); } }))
    ];
    objects.sort((a, b) => a.depth - b.depth).forEach(object => object.draw());
    ctx.restore();
  }
  function draw(ctx, width, height, seconds = 0) {
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = C.floorLight; ctx.fillRect(0, 0, width, height);
    const scale = Math.max(.2, Math.min((width - 16) / FRAME.width, (height - 16) / FRAME.height));
    const x = Math.round((width - FRAME.width * scale) / 2), y = Math.round((height - FRAME.height * scale) / 2);
    if (live.surface) { paintRoom(live.surface.ctx, seconds); ctx.imageSmoothingEnabled = false; ctx.drawImage(live.surface.canvas, 0, 0, FRAME.width, FRAME.height, x, y, FRAME.width * scale, FRAME.height * scale); }
    else { ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); paintRoom(ctx, seconds); ctx.restore(); }
  }
  function redraw() { if (live) draw(live.ctx, live.width, live.height, live.seconds); }
  function resize() {
    if (!live) return; const rect = live.canvas.getBoundingClientRect();
    live.width = Math.max(220, Math.round(rect.width || 600)); live.height = Math.max(180, Math.round(rect.height || 440));
    if (live.canvas.width !== live.width) live.canvas.width = live.width;
    if (live.canvas.height !== live.height) live.canvas.height = live.height;
    redraw();
  }
  function unmount() {
    if (!live) return;
    if (live.raf != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(live.raf);
    if (live.resizeObserver) live.resizeObserver.disconnect();
    if (typeof window.removeEventListener === 'function') window.removeEventListener('resize', resize);
    live = null;
  }
  function mount(canvas, options = {}) {
    unmount(); if (!canvas || typeof canvas.getContext !== 'function') return false;
    const ctx = canvas.getContext('2d'); if (!ctx) return false;
    const reducedMotion = typeof options.reducedMotion === 'boolean' ? options.reducedMotion : !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const state = { canvas, ctx, reducedMotion, width: 0, height: 0, surface: makeSurface(), raf: null, start: null, lastDraw: null, seconds: 0, resizeObserver: null }; live = state;
    canvas.style.imageRendering = 'pixelated';
    if (!canvas.getAttribute?.('aria-label')) canvas.setAttribute?.('aria-label', 'Pixel-art team briefing room with the lead clinician, three team members, dispatch desk and radio.');
    if (typeof window.addEventListener === 'function') window.addEventListener('resize', resize);
    if (typeof ResizeObserver !== 'undefined') { state.resizeObserver = new ResizeObserver(resize); state.resizeObserver.observe(canvas); }
    resize();
    function frame(now) {
      if (live !== state) return;
      if (canvas.isConnected === false) { unmount(); return; }
      if (state.start === null) state.start = now; state.seconds = (now - state.start) / 1000;
      if (state.lastDraw === null || now - state.lastDraw >= 90) { state.lastDraw = now; redraw(); }
      state.raf = requestAnimationFrame(frame);
    }
    if (!reducedMotion && typeof requestAnimationFrame === 'function') state.raf = requestAnimationFrame(frame);
    return true;
  }
  window.DispatchScene = { mount, unmount };
})();
