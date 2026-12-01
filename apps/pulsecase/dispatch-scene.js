/* The dispatch room is presentation only: no patient state or clinical clock. */
(function () {
  'use strict';
  const COLS = 10, ROWS = 8, HALF_W = 28, HALF_H = 14;
  const C = {
    ink: '#334551', line: '#829d92', cream: '#fff8e9', wall: '#c9dfd2',
    wallLight: '#e2e9da', teal: '#56897d', coral: '#d58e80', mint: '#95b69b',
    floor: '#e7e7d7', blue: '#bad0d2', paper: '#fff9e9', navy: '#45617d'
  };
  let live = null, atlas = null, atlasStatus = 'idle';

  function p(x, y, z = 0) { return { x: (x - y) * HALF_W, y: (x + y) * HALF_H - z }; }
  function poly(ctx, vertices, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    vertices.forEach((v, i) => i ? ctx.lineTo(Math.round(v.x), Math.round(v.y)) : ctx.moveTo(Math.round(v.x), Math.round(v.y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function line(ctx, a, b, color, width = 2) {
    ctx.beginPath(); ctx.moveTo(Math.round(a.x), Math.round(a.y)); ctx.lineTo(Math.round(b.x), Math.round(b.y));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function surface(ctx, x, y, w, d, z, fill, stroke) {
    poly(ctx, [p(x, y, z), p(x + w, y, z), p(x + w, y + d, z), p(x, y + d, z)], fill, stroke);
  }
  function box(ctx, x, y, w, d, h, top, left, right) {
    poly(ctx, [p(x, y + d, h), p(x + w, y + d, h), p(x + w, y + d), p(x, y + d)], left, C.ink, 1.4);
    poly(ctx, [p(x + w, y, h), p(x + w, y + d, h), p(x + w, y + d), p(x + w, y)], right, C.ink, 1.4);
    surface(ctx, x, y, w, d, h, top, C.ink);
  }
  function shadow(ctx, x, y, w, h = w * .25) {
    ctx.fillStyle = '#42625023'; ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  function cross(ctx, x, y, size, color = C.paper) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - size / 6), Math.round(y - size / 2), Math.round(size / 3), Math.round(size));
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 6), Math.round(size), Math.round(size / 3));
  }
  function sprite(ctx, slot, x, y, size) {
    const width = atlas?.naturalWidth || atlas?.width;
    const height = atlas?.naturalHeight || atlas?.height;
    if (atlasStatus !== 'ready' || !width || !height) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(atlas, (slot % 4) * width / 4, Math.floor(slot / 4) * height / 2, width / 4, height / 2,
      Math.round(x - size / 2), Math.round(y - size), Math.round(size), Math.round(size));
    return true;
  }
  function loadAtlas() {
    if (atlasStatus !== 'idle' || typeof Image === 'undefined') return;
    atlasStatus = 'loading';
    atlas = new Image();
    atlas.onload = () => { atlasStatus = 'ready'; redraw(); };
    atlas.onerror = () => { atlasStatus = 'unavailable'; redraw(); };
    atlas.src = 'assets/pixel-atlas.png?v=13';
  }

  function drawShell(ctx) {
    // Low cutaway walls leave the paramedic and dispatch equipment clearly visible.
    poly(ctx, [p(0, 0), p(COLS, 0), p(COLS, 0, 98), p(0, 0, 98)], C.wall, C.line, 2);
    poly(ctx, [p(0, 0), p(0, ROWS), p(0, ROWS, 98), p(0, 0, 98)], C.wallLight, C.line, 2);
    poly(ctx, [p(0, 0, 98), p(COLS, 0, 98), p(COLS, -.18, 104), p(-.18, -.18, 104), p(-.18, ROWS, 104), p(0, ROWS, 98)], C.paper, C.line);
    poly(ctx, [p(0, ROWS), p(COLS, ROWS), p(COLS, 0), p(COLS, 0, -13), p(COLS, ROWS, -13), p(0, ROWS, -13)], '#97afa1', '#6f8b7c', 2);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const garage = x >= 7;
      const fill = garage ? ((x + y) % 2 ? '#b8cccd' : '#c5d6d2') : ((x + y) % 2 ? '#ecebdc' : '#e1e7d8');
      surface(ctx, x, y, 1, 1, 0, fill, garage ? '#a6bdba' : '#bdcfba');
    }
    surface(ctx, 0, 0, COLS, .12, 6, '#97b8a5');
    surface(ctx, 0, 0, .12, ROWS, 6, '#a8c2ae');
    // A clear change of floor marks the adjoining vehicle bay.
    for (let y = 0; y < ROWS; y++) surface(ctx, 6.82, y + .12, .12, .62, 1, '#ead4a2');
    for (let x = 7.15; x < 9.8; x += .55) surface(ctx, x, 5.9, .32, .1, 1, '#f6f2df');
    surface(ctx, 2.7, 6.5, 2.7, 1, 1, '#a7c5b2', '#87a68e');
    for (let x = 2.95; x < 5.25; x += .28) surface(ctx, x, 6.65, .07, .7, 2, '#c5d9be');
  }

  function drawWallDetails(ctx) {
    // Quiet daylight window in the left wall.
    const y1 = 2.1, y2 = 5.8;
    poly(ctx, [p(0, y1, 84), p(0, y2, 84), p(0, y2, 40), p(0, y1, 40)], '#87aaa5', C.ink, 2);
    poly(ctx, [p(0, y1 + .12, 81), p(0, y2 - .12, 81), p(0, y2 - .12, 43), p(0, y1 + .12, 43)], '#b8ddda');
    poly(ctx, [p(0, y1 + .12, 81), p(0, y2 - .12, 81), p(0, y2 - .12, 67), p(0, y1 + .12, 67)], '#e4f0df');
    line(ctx, p(0, 3.94, 82), p(0, 3.94, 42), '#fff6e4', 3);
    line(ctx, p(0, y1 + .1, 61), p(0, y2 - .1, 61), '#fff6e4', 3);
    poly(ctx, [p(0, y1 - .1, 39), p(0, y2 + .1, 39), p(.18, y2 + .1, 37), p(.18, y1 - .1, 37)], '#f4ecd8', '#9bb6a3');

    // A stylized route map: decorative streets, without invented call locations.
    const x1 = 1.3, x2 = 4.8, top = 84, bottom = 27;
    poly(ctx, [p(x1, 0, top), p(x2, 0, top), p(x2, 0, bottom), p(x1, 0, bottom)], '#a58f76', C.ink, 2);
    poly(ctx, [p(x1 + .12, 0, top - 4), p(x2 - .12, 0, top - 4), p(x2 - .12, 0, bottom + 4), p(x1 + .12, 0, bottom + 4)], '#e7eed9');
    // All map lines remain in the wall plane.
    for (const x of [1.85, 2.8, 3.8, 4.3]) line(ctx, p(x, 0, 74), p(x, 0, 36), '#b4cbb3', 3);
    for (const z of [42, 55, 69]) line(ctx, p(1.6, 0, z), p(4.5, 0, z), '#fff9e8', 3);
    line(ctx, p(1.7, 0, 48), p(3.1, 0, 48), '#82ada4', 3);
    line(ctx, p(3.1, 0, 48), p(3.1, 0, 70), '#82ada4', 3);
    line(ctx, p(3.1, 0, 70), p(4.35, 0, 70), '#82ada4', 3);
    for (const [x, z] of [[1.7, 48], [4.35, 70]]) { const q = p(x, 0, z); ctx.fillStyle = C.coral; ctx.fillRect(q.x - 2, q.y - 2, 5, 5); }

    // A static station clock is decorative, not an encounter countdown.
    const clock = p(5.8, 0, 73);
    ctx.fillStyle = C.ink; ctx.fillRect(clock.x - 12, clock.y - 12, 24, 24);
    ctx.fillStyle = C.paper; ctx.fillRect(clock.x - 9, clock.y - 9, 18, 18);
    ctx.fillStyle = '#6e8b76'; ctx.fillRect(clock.x - 1, clock.y - 6, 2, 7); ctx.fillRect(clock.x - 1, clock.y - 1, 7, 2);

    // Closed garage shutter and a small station placard.
    poly(ctx, [p(7.25, 0), p(9.7, 0), p(9.7, 0, 85), p(7.25, 0, 85)], '#8eaeb6', C.ink, 2);
    for (let z = 12; z < 84; z += 12) line(ctx, p(7.3, 0, z), p(9.65, 0, z), '#bfd1cd', 2);
    const sign = p(6.55, 0, 58);
    ctx.fillStyle = '#f7efda'; ctx.fillRect(sign.x - 10, sign.y - 13, 20, 25);
    cross(ctx, sign.x, sign.y - 1, 13, C.coral);
  }

  function drawDesk(ctx, seconds) {
    // Drawer pedestal, a slim support, and a broad tabletop.
    box(ctx, 1.8, 2.7, 1, 1.4, 35, '#d4b598', '#b7977d', '#c9aa8b');
    box(ctx, 5.1, 2.75, .18, 1.2, 35, '#c9aa8b', '#917e6c', '#aa9580');
    box(ctx, 1.65, 2.35, 3.9, 1.85, 39, '#e6c9a7', '#bba083', '#cbb08d');
    // Drawer fronts and pulls on the visible side.
    for (const z of [11, 23]) {
      line(ctx, p(1.9, 4.11, z), p(2.7, 4.11, z), '#8e826e', 1);
      line(ctx, p(2.15, 4.12, z + 5), p(2.42, 4.12, z + 5), '#536b62', 2);
    }
    // Dispatch screen contains abstract message lines, never patient telemetry.
    const screen = p(3.25, 2.8, 65);
    ctx.fillStyle = '#5c776e'; ctx.fillRect(screen.x - 3, screen.y + 24, 7, 11);
    ctx.fillStyle = '#84998a'; ctx.fillRect(screen.x - 15, screen.y + 33, 31, 4);
    ctx.fillStyle = C.ink; ctx.fillRect(screen.x - 31, screen.y - 7, 62, 35);
    ctx.fillStyle = '#a8cec0'; ctx.fillRect(screen.x - 27, screen.y - 3, 54, 27);
    ctx.fillStyle = '#d9ebd7'; ctx.fillRect(screen.x - 23, screen.y + 1, 20, 4);
    ctx.fillStyle = '#557e75';
    for (let row = 0; row < 3; row++) ctx.fillRect(screen.x - 23, screen.y + 9 + row * 5, 40 - row * 5, 2);
    surface(ctx, 2.9, 3.65, 1.3, .38, 40, '#8d9d8d', '#61786a');
    for (let x = 3.02; x < 4.1; x += .22) surface(ctx, x, 3.73, .12, .19, 41, '#d4dbbf');
    // Paper and pencil on the desk.
    surface(ctx, 1.98, 3.12, .65, .68, 40, '#fff8e7', '#b8a68a');
    for (const y of [3.28, 3.43, 3.58]) line(ctx, p(2.08, y, 41), p(2.48, y, 41), '#b4b497', 1);
    line(ctx, p(2.71, 3.19, 42), p(2.71, 3.73, 42), '#d59069', 3);
    // Two-way radio with a restrained signal indicator.
    const radio = p(4.9, 3.2, 47);
    ctx.fillStyle = C.ink; ctx.fillRect(radio.x - 12, radio.y - 14, 25, 21); ctx.fillRect(radio.x + 7, radio.y - 33, 3, 20);
    ctx.fillStyle = '#8ea39a'; ctx.fillRect(radio.x - 8, radio.y - 11, 12, 5);
    const bright = live?.reducedMotion || Math.floor(seconds * 1.3) % 2 === 0;
    ctx.fillStyle = bright ? '#f2cb79' : '#9d925d'; ctx.fillRect(radio.x + 6, radio.y - 11, 3, 3);
    ctx.fillStyle = '#5c776f';
    for (let y = -2; y <= 3; y += 3) ctx.fillRect(radio.x - 8, radio.y + y, 16, 1);
    if (bright) {
      ctx.strokeStyle = '#e0bc73'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(radio.x + 9, radio.y - 33, 7, -.9, .9); ctx.stroke();
      ctx.beginPath(); ctx.arc(radio.x + 9, radio.y - 33, 12, -.8, .8); ctx.stroke();
    }
  }

  function fallbackParamedic(ctx, x, y) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = C.ink; ctx.fillRect(-15, -54, 30, 30); ctx.fillRect(-18, -46, 36, 15); ctx.fillRect(-12, -27, 24, 26); ctx.fillRect(-17, -23, 34, 12);
    ctx.fillStyle = '#eeb69a'; ctx.fillRect(-11, -48, 22, 21); ctx.fillRect(-14, -41, 28, 11);
    ctx.fillStyle = '#945a4b'; ctx.fillRect(-11, -52, 22, 9); ctx.fillRect(-14, -46, 6, 13);
    ctx.fillStyle = C.ink; ctx.fillRect(-7, -39, 3, 4); ctx.fillRect(5, -39, 3, 4);
    ctx.fillStyle = C.navy; ctx.fillRect(-9, -26, 18, 20); ctx.fillRect(-14, -21, 6, 12); ctx.fillRect(9, -21, 6, 12);
    ctx.fillStyle = '#e7e4c9'; ctx.fillRect(-9, -17, 18, 4);
    ctx.fillStyle = C.ink; ctx.fillRect(-11, -7, 9, 8); ctx.fillRect(3, -7, 9, 8);
    ctx.fillStyle = C.coral; ctx.fillRect(-24, -17, 19, 16); cross(ctx, -14, -9, 10);
    ctx.restore();
  }
  function fallbackPlant(ctx, x, y) {
    ctx.fillStyle = C.ink; ctx.fillRect(x - 11, y - 20, 22, 20);
    ctx.fillStyle = C.coral; ctx.fillRect(x - 8, y - 17, 16, 14);
    ctx.fillStyle = '#5c8769'; ctx.fillRect(x - 3, y - 44, 6, 25); ctx.fillRect(x - 16, y - 42, 15, 14); ctx.fillRect(x + 1, y - 52, 13, 19);
    ctx.fillStyle = '#9ab377'; ctx.fillRect(x - 13, y - 39, 8, 6); ctx.fillRect(x + 3, y - 49, 7, 11);
  }
  function fallbackAmbulance(ctx, x, y) {
    ctx.save(); ctx.translate(x, y);
    poly(ctx, [{ x: -64, y: -78 }, { x: 16, y: -108 }, { x: 75, y: -77 }, { x: -5, y: -47 }], '#f8f3e6', C.ink, 2);
    poly(ctx, [{ x: -64, y: -78 }, { x: -5, y: -47 }, { x: -5, y: 1 }, { x: -64, y: -29 }], '#e0e5d8', C.ink, 2);
    poly(ctx, [{ x: -5, y: -47 }, { x: 75, y: -77 }, { x: 75, y: -27 }, { x: -5, y: 1 }], '#fff8e9', C.ink, 2);
    poly(ctx, [{ x: -58, y: -69 }, { x: -12, y: -45 }, { x: -12, y: -26 }, { x: -58, y: -48 }], '#abd6db', C.ink, 2);
    poly(ctx, [{ x: 7, y: -48 }, { x: 34, y: -58 }, { x: 34, y: -38 }, { x: 7, y: -28 }], '#abd6db', C.ink);
    poly(ctx, [{ x: -5, y: -22 }, { x: 75, y: -51 }, { x: 75, y: -42 }, { x: -5, y: -13 }], C.coral);
    ctx.fillStyle = C.ink; ctx.fillRect(-51, -23, 16, 20); ctx.fillRect(44, -18, 16, 20);
    ctx.fillStyle = '#8f9eab'; ctx.fillRect(-47, -19, 8, 12); ctx.fillRect(48, -14, 8, 12);
    ctx.fillStyle = C.coral; ctx.fillRect(-14, -105, 23, 11); ctx.fillStyle = '#8ebcc9'; ctx.fillRect(9, -105, 20, 11);
    ctx.restore();
  }

  function draw(ctx, width, height, seconds = 0) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#eaf0e2'; ctx.fillRect(0, 0, width, height);
    const scale = Math.max(.2, Math.min((width - 28) / 548, (height - 28) / 386));
    const originX = width / 2 - 28 * scale, originY = (height - 373 * scale) / 2 + 110 * scale;
    ctx.save(); ctx.translate(Math.round(originX), Math.round(originY)); ctx.scale(scale, scale); ctx.imageSmoothingEnabled = false;
    poly(ctx, [p(-.12, ROWS + .2, -16), p(COLS + .25, ROWS + .2, -16), p(COLS + .25, -.1, -16), p(-.12, -.1, -16)], '#5c7b6620');
    drawShell(ctx); drawWallDetails(ctx);
    // Small station locker with spare bags; the same furniture language as Bay 04.
    box(ctx, .35, .4, .9, 1.35, 63, '#f0eedb', '#c4d0bb', '#d9e0c9');
    const handle = p(.8, 1.76, 33); ctx.fillStyle = '#6f8975'; ctx.fillRect(handle.x, handle.y, 3, 9);
    const ambulance = p(8.2, 3.4);
    shadow(ctx, ambulance.x, ambulance.y - 3, 135, 39);
    if (!sprite(ctx, 4, ambulance.x, ambulance.y + 13, 193)) fallbackAmbulance(ctx, ambulance.x, ambulance.y);
    drawDesk(ctx, seconds);
    const player = p(3.85, 5.75);
    shadow(ctx, player.x, player.y, 39, 12);
    if (!sprite(ctx, 0, player.x, player.y + 9, 104)) fallbackParamedic(ctx, player.x, player.y);
    const plant = p(.65, 7.1);
    shadow(ctx, plant.x, plant.y, 34, 9);
    if (!sprite(ctx, 7, plant.x, plant.y + 7, 76)) fallbackPlant(ctx, plant.x, plant.y);
    // Clipboard table beside the bay exit gives the room a second foreground anchor.
    box(ctx, 7.7, 6.5, 1.25, .8, 29, '#d9bd9e', '#b49b7e', '#c6ac8a');
    surface(ctx, 7.93, 6.62, .65, .42, 30, '#fff8e7', '#a7987f');
    surface(ctx, 8.1, 6.63, .3, .07, 31, '#91a18b');
    ctx.restore();
  }

  function redraw() {
    if (!live) return;
    draw(live.ctx, live.width, live.height, live.seconds);
  }
  function resize() {
    if (!live) return;
    const rect = live.canvas.getBoundingClientRect();
    live.width = Math.max(220, Math.round(rect.width || 600));
    live.height = Math.max(180, Math.round(rect.height || 440));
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
    unmount();
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    const reducedMotion = typeof options.reducedMotion === 'boolean' ? options.reducedMotion : !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const state = { canvas, ctx, reducedMotion, width: 0, height: 0, raf: null, start: null, lastDraw: null, seconds: 0, resizeObserver: null };
    live = state;
    canvas.style.imageRendering = 'pixelated';
    if (!canvas.getAttribute?.('aria-label')) canvas.setAttribute?.('aria-label', 'Pixel-art ambulance station. Your paramedic is beside the dispatch desk, ready to receive the call.');
    if (typeof window.addEventListener === 'function') window.addEventListener('resize', resize);
    if (typeof ResizeObserver !== 'undefined') { state.resizeObserver = new ResizeObserver(resize); state.resizeObserver.observe(canvas); }
    resize(); loadAtlas();
    function frame(now) {
      if (live !== state) return;
      if (canvas.isConnected === false) { unmount(); return; }
      if (state.start === null) state.start = now;
      state.seconds = (now - state.start) / 1000;
      if (state.lastDraw === null || now - state.lastDraw >= 90) { state.lastDraw = now; redraw(); }
      state.raf = requestAnimationFrame(frame);
    }
    if (!reducedMotion && typeof requestAnimationFrame === 'function') state.raf = requestAnimationFrame(frame);
    return true;
  }

  window.DispatchScene = { mount, unmount };
})();
