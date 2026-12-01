/* Reusable side-view pixel travel scene. Its visual clock is self-contained. */
(function () {
  'use strict';
  const WIDTH = 320, HEIGHT = 180, LOOP = 1920;
  const OWNERS = new WeakMap();
  const BASE = { ink: '#293d4c', inkSoft: '#617b7d', paper: '#fff7e9', cream: '#ece9d7', mint: '#a8cbbb', mintLight: '#d7e7d0', mintDark: '#739787', teal: '#447f79', coral: '#d99488', blue: '#7da8c2', navy: '#3e627d', gold: '#dfbc70', floor: '#d6e2ce', floorLight: '#e4ead7', shadow: '#a7bdae', metal: '#b2c9c7', metalShade: '#7e9b9f' };
  const mod = (value, period) => ((value % period) + period) % period;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function create(canvas, initial = {}) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const output = canvas.getContext('2d');
    if (!output) return null;
    OWNERS.get(canvas)?.destroy();
    let options = { speed: 32, direction: 'right', theme: 'suburban', vehicle: 'ambulance-side', ...initial };
    const doc = typeof document !== 'undefined' ? document : null;
    const preference = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const state = { mounted: true, paused: !!options.paused, reducedMotion: false, hidden: !!doc && (doc.hidden === true || doc.visibilityState === 'hidden'), elapsed: 0, distance: 0, width: 0, height: 0, raf: null, lastTime: null, lastPaint: null, listeners: [], observer: null };
    let surface = null;
    if (typeof OffscreenCanvas === 'function') surface = new OffscreenCanvas(WIDTH, HEIGHT);
    else if (typeof doc?.createElement === 'function') { surface = doc.createElement('canvas'); surface.width = WIDTH; surface.height = HEIGHT; }
    const native = surface?.getContext?.('2d') || null;
    const listen = (target, event, handler) => { if (typeof target?.addEventListener === 'function') { target.addEventListener(event, handler); state.listeners.push([target, event, handler]); } };
    const speed = () => Number.isFinite(Number(options.speed)) ? clamp(Number(options.speed), 0, 240) : 32;
    const direction = () => options.direction === 'left' ? 'left' : 'right';
    const theme = () => options.theme === 'open-road' ? 'open-road' : 'suburban';
    const animationFrame = () => Math.floor(state.distance / 3) % 4;
    const canRun = () => state.mounted && !state.paused && !state.reducedMotion && !state.hidden && speed() > 0 && typeof requestAnimationFrame === 'function';
    function layerOffsets() {
      const d = state.distance * (direction() === 'right' ? 1 : -1);
      return { clouds: mod(d / 8, 240), hills: mod(d / 4, 480), buildings: mod(d / 2, 480), road: mod(d, 64), foreground: mod(d * 1.5, 192) };
    }
    function inspect() {
      return { mounted: state.mounted, paused: state.paused, reducedMotion: state.reducedMotion, hidden: state.hidden, running: state.mounted && state.raf !== null, elapsed: state.elapsed, distance: state.distance, frame: animationFrame(), speed: speed(), direction: direction(), theme: theme(), width: state.width, height: state.height, nativeWidth: WIDTH, nativeHeight: HEIGHT, loop: LOOP, offsets: layerOffsets() };
    }
    function notify() { if (typeof options.onStateChange === 'function') { try { options.onStateChange(inspect()); } catch (_) {} } }
    function colors() {
      const p = { ...BASE, ...(window.PulsePixel?.palette || {}) };
      const c = { ...p, sky: p.paper, cloud: p.cream, farHill: p.floorLight, hill: p.mintLight, building: p.metal, buildingShade: p.shadow, window: p.mintDark, verge: p.mint, road: p.metalShade, roadShade: p.inkSoft, lane: p.cream };
      if (options.palette && typeof options.palette === 'object') for (const [key, value] of Object.entries(options.palette)) if (typeof value === 'string') c[key] = value;
      return c;
    }
    function rect(ctx, x, y, width, height, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height)); }
    function repeated(period, offset, draw) { for (let x = -Math.round(offset) - period; x < WIDTH + period; x += period) draw(x); }
    function cloud(ctx, x, y, width, c) {
      rect(ctx, x + 8, y, width - 20, 3, c.cloud); rect(ctx, x + 4, y + 3, width - 8, 5, c.cloud); rect(ctx, x, y + 8, width, 4, c.cloud);
    }
    function tree(ctx, x, y, c, small = false) {
      const h = small ? 12 : 20;
      rect(ctx, x - 1, y - h + 5, 3, h - 5, c.mintDark);
      rect(ctx, x - 5, y - h + 2, 11, 9, c.teal); rect(ctx, x - 8, y - h + 5, 17, 7, c.teal);
      rect(ctx, x - 3, y - h, 7, 3, c.mintDark); rect(ctx, x - 6, y - h + 3, 7, 3, c.mint);
    }
    function skyAndLandscape(ctx, offset, c) {
      rect(ctx, 0, 0, WIDTH, HEIGHT, c.sky);
      // Small stepped sun and cloud clusters stay gentle behind the vehicle.
      rect(ctx, 271, 20, 8, 16, c.gold); rect(ctx, 267, 24, 16, 8, c.gold); rect(ctx, 269, 22, 12, 12, c.gold);
      repeated(240, offset.clouds, x => { cloud(ctx, x + 14, 28, 43, c); cloud(ctx, x + 144, 45, 59, c); });
      repeated(480, offset.hills, x => {
        const far = [[0, 89, 42], [42, 84, 35], [77, 79, 38], [115, 74, 34], [149, 79, 46], [195, 85, 55], [250, 81, 35], [285, 75, 39], [324, 72, 41], [365, 78, 48], [413, 85, 67]];
        for (const [dx, top, width] of far) rect(ctx, x + dx, top, width, 119 - top, c.farHill);
        const near = [[0, 105, 45], [45, 100, 54], [99, 94, 45], [144, 98, 42], [186, 106, 64], [250, 101, 55], [305, 96, 44], [349, 101, 48], [397, 106, 83]];
        for (const [dx, top, width] of near) rect(ctx, x + dx, top, width, 120 - top, c.hill);
      });
    }
    function neighborhood(ctx, offset, c) {
      repeated(480, offset.buildings, x => {
        if (theme() === 'open-road') {
          for (const [dx, small] of [[27, false], [72, true], [210, false], [328, true], [418, false]]) tree(ctx, x + dx, 122, c, small);
          rect(ctx, x + 130, 113, 53, 2, c.mintDark); rect(ctx, x + 135, 113, 2, 10, c.mintDark); rect(ctx, x + 175, 113, 2, 10, c.mintDark);
          return;
        }
        const blocks = [[14, 45, 36], [77, 34, 24], [132, 55, 47], [219, 39, 31], [278, 49, 40], [354, 34, 25], [413, 51, 37]];
        for (const [dx, w, h] of blocks) {
          const top = 119 - h;
          rect(ctx, x + dx, top, w, h, c.buildingShade); rect(ctx, x + dx + 1, top + 2, w - 4, h - 2, c.building);
          rect(ctx, x + dx - 1, top, w + 2, 2, c.metalShade); rect(ctx, x + dx + 6, top - 3, 8, 3, c.metalShade);
          for (let yy = top + 7; yy < 111; yy += 10) for (let xx = 6; xx < w - 7; xx += 10) { rect(ctx, x + dx + xx, yy, 4, 5, c.window); rect(ctx, x + dx + xx, yy, 4, 1, c.paper); }
          rect(ctx, x + dx + Math.floor(w / 2) - 3, 111, 6, 8, c.metalShade);
        }
        for (const dx of [5, 202, 342, 475]) tree(ctx, x + dx, 124, c, true);
      });
      rect(ctx, 0, 120, WIDTH, 7, c.verge); rect(ctx, 0, 127, WIDTH, 3, c.paper); rect(ctx, 0, 130, WIDTH, 1, c.metalShade);
    }
    function road(ctx, offset, c) {
      rect(ctx, 0, 131, WIDTH, 44, c.road); rect(ctx, 0, 132, WIDTH, 1, c.lane); rect(ctx, 0, 174, WIDTH, 2, c.roadShade);
      repeated(64, offset.road, x => { rect(ctx, x + 7, 165, 22, 2, c.lane); rect(ctx, x + 42, 145, 3, 1, c.roadShade); });
      rect(ctx, 0, 176, WIDTH, 4, c.mintDark);
    }
    function vehicle(ctx, c) {
      const x = 160, bob = state.distance > 0 && [0, 0, -1, 0][Math.floor(state.distance / 16) % 4], y = 155 + (bob || 0);
      rect(ctx, x - 53, 153, 106, 3, c.roadShade); rect(ctx, x - 47, 156, 95, 1, c.roadShade);
      ctx.save();
      if (direction() === 'left') { ctx.translate(x * 2, 0); ctx.scale(-1, 1); }
      const config = { frame: animationFrame(), scale: 1, live: options.live !== false, direction: direction(), palette: c, paused: state.paused || state.reducedMotion };
      if (typeof options.drawVehicle === 'function') options.drawVehicle(ctx, x, y, config);
      else window.PulsePixel?.drawProp(ctx, typeof options.vehicle === 'string' ? options.vehicle : 'ambulance-side', x, y, config);
      ctx.restore();
    }
    function foreground(ctx, offset, c) {
      repeated(192, offset.foreground, x => {
        // These low roadside objects remain below the tires and never mask notes.
        for (const dx of [18, 128]) { rect(ctx, x + dx, 161, 3, 16, c.inkSoft); rect(ctx, x + dx, 161, 3, 4, c.paper); rect(ctx, x + dx, 164, 3, 2, c.gold); }
        rect(ctx, x + 62, 174, 16, 6, c.teal); rect(ctx, x + 66, 170, 8, 4, c.teal); rect(ctx, x + 80, 176, 9, 4, c.teal);
        rect(ctx, x + 160, 176, 13, 4, c.mint); rect(ctx, x + 166, 172, 3, 4, c.mint);
      });
    }
    function paintNative(ctx) {
      const c = colors(), offset = layerOffsets();
      ctx.imageSmoothingEnabled = false;
      skyAndLandscape(ctx, offset, c); neighborhood(ctx, offset, c); road(ctx, offset, c); vehicle(ctx, c); foreground(ctx, offset, c);
    }
    function redraw() {
      if (!state.mounted) return;
      output.clearRect(0, 0, state.width, state.height); output.imageSmoothingEnabled = false;
      const scale = Math.max(state.width / WIDTH, state.height / HEIGHT), width = WIDTH * scale, height = HEIGHT * scale;
      const x = Math.round((state.width - width) / 2), y = Math.round((state.height - height) / 2);
      if (native) { paintNative(native); output.drawImage(surface, 0, 0, WIDTH, HEIGHT, x, y, width, height); }
      else { output.save(); output.translate(x, y); output.scale(scale, scale); paintNative(output); output.restore(); }
    }
    function resize() {
      if (!state.mounted) return;
      const r = canvas.getBoundingClientRect();
      state.width = Math.max(1, Math.round(r.width || WIDTH)); state.height = Math.max(1, Math.round(r.height || HEIGHT));
      if (canvas.width !== state.width) canvas.width = state.width;
      if (canvas.height !== state.height) canvas.height = state.height;
      redraw();
    }
    function cancelFrame() {
      if (state.raf !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(state.raf);
      state.raf = null; state.lastTime = null; state.lastPaint = null;
    }
    function frame(now) {
      state.raf = null;
      if (!state.mounted) return;
      if (canvas.isConnected === false) { destroy(); return; }
      if (!canRun()) { state.lastTime = null; return; }
      const dt = state.lastTime === null ? 0 : clamp((now - state.lastTime) / 1000, 0, .1);
      state.lastTime = now;
      state.elapsed += dt; state.distance = mod(state.distance + dt * speed(), LOOP);
      if (state.lastPaint === null || now - state.lastPaint >= 32) { state.lastPaint = now; redraw(); }
      state.raf = requestAnimationFrame(frame);
    }
    function syncAnimation() {
      if (!canRun()) cancelFrame();
      else if (state.raf === null) { state.lastTime = null; state.lastPaint = null; state.raf = requestAnimationFrame(frame); }
    }
    function applyPreference() { state.reducedMotion = typeof options.reducedMotion === 'boolean' ? options.reducedMotion : !!preference?.matches; }
    function setPaused(value) {
      if (!state.mounted) return false;
      state.paused = !!value; options.paused = state.paused; syncAnimation(); redraw(); notify(); return true;
    }
    function updateOptions(next = {}) {
      if (!state.mounted) return false;
      options = { ...options, ...next };
      if (Object.prototype.hasOwnProperty.call(next, 'paused')) state.paused = !!next.paused;
      applyPreference();
      if (typeof next.label === 'string') canvas.setAttribute?.('aria-label', next.label);
      syncAnimation(); redraw(); notify(); return true;
    }
    function destroy() {
      if (!state.mounted) return;
      state.mounted = false; cancelFrame();
      for (const [target, event, handler] of state.listeners) target.removeEventListener?.(event, handler);
      state.listeners.length = 0; state.observer?.disconnect();
      if (typeof preference?.removeListener === 'function' && legacyPreference) preference.removeListener(legacyPreference);
      if (OWNERS.get(canvas) === api) OWNERS.delete(canvas);
      notify();
    }
    const api = { setPaused, updateOptions, inspect, destroy };
    let legacyPreference = null;
    OWNERS.set(canvas, api);
    canvas.style.imageRendering = 'pixelated';
    if (typeof options.label === 'string') canvas.setAttribute?.('aria-label', options.label);
    else if (!canvas.getAttribute?.('aria-label')) canvas.setAttribute?.('aria-label', 'Side-view pixel travel scene with a scrolling road and landscape.');
    listen(window, 'resize', resize);
    listen(doc, 'visibilitychange', () => { state.hidden = doc.hidden === true || doc.visibilityState === 'hidden'; syncAnimation(); redraw(); notify(); });
    const changedPreference = () => { applyPreference(); syncAnimation(); redraw(); notify(); };
    if (typeof preference?.addEventListener === 'function') listen(preference, 'change', changedPreference);
    else if (typeof preference?.addListener === 'function') { legacyPreference = changedPreference; preference.addListener(changedPreference); }
    if (typeof ResizeObserver !== 'undefined') { state.observer = new ResizeObserver(resize); state.observer.observe(canvas); }
    applyPreference(); resize(); syncAnimation(); notify();
    return api;
  }
  window.PulseTravelScene = Object.freeze({ create, nativeWidth: WIDTH, nativeHeight: HEIGHT, loop: LOOP });
})();
