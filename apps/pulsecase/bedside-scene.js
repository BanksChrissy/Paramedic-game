/* Fixed bedside composition. Presentation reads encounter state; it never advances care. */
(function () {
  'use strict';
  const FRAME = Object.freeze({ width: 360, height: 224 });
  const TEAM = Object.freeze([
    Object.freeze({ role: 'assessment', x: 80, y: 192 }),
    Object.freeze({ role: 'airway', x: 234, y: 114 }),
    Object.freeze({ role: 'treatment', x: 282, y: 192 })
  ]);
  const HITS = Object.freeze([
    Object.freeze({ id: 'assessment', x: 54, y: 89, w: 52, h: 110 }),
    Object.freeze({ id: 'airway', x: 208, y: 11, w: 52, h: 108 }),
    Object.freeze({ id: 'treatment', x: 256, y: 89, w: 52, h: 110 }),
    Object.freeze({ id: 'patient', x: 116, y: 77, w: 128, h: 145 })
  ]);
  const WIDE = { frame: FRAME, team: TEAM, hits: HITS, patient: { x: 180, y: 222 }, compact: false };
  const TALL = { frame: { width: 240, height: 300 }, patient: { x: 120, y: 292 }, compact: true,
    team: [{ role: 'assessment', x: 34, y: 235 }, { role: 'airway', x: 174, y: 112 }, { role: 'treatment', x: 208, y: 235 }],
    hits: [{ id: 'assessment', x: 8, y: 132, w: 52, h: 110 }, { id: 'airway', x: 148, y: 9, w: 52, h: 108 }, { id: 'treatment', x: 182, y: 132, w: 52, h: 110 }, { id: 'patient', x: 56, y: 147, w: 128, h: 145 }] };
  let live = null;
  const C = { ink: '#303b3b', wall: '#b9c1a9', wallShade: '#9ba890', wallLight: '#d2d6be', trim: '#778d80', metal: '#adb8ac', metalDark: '#667d78', paper: '#eee9d8', linen: '#d6d6bc', teal: '#557d73', tealShade: '#385b55', floor: '#71857c', floorShade: '#5b7069', coral: '#b97d6b', gold: '#c3a56b' };
  function r(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function makeSurface() {
    let canvas;
    if (typeof OffscreenCanvas === 'function') canvas = new OffscreenCanvas(FRAME.width, FRAME.height);
    else if (typeof document?.createElement === 'function') { canvas = document.createElement('canvas'); canvas.width = FRAME.width; canvas.height = FRAME.height; }
    const ctx = canvas?.getContext?.('2d');
    return ctx ? { canvas, ctx } : null;
  }
  function background(ctx) {
    if (live.layout.compact) {
      r(ctx, 0, 0, 240, 300, C.wall); r(ctx, 0, 0, 240, 6, C.ink); r(ctx, 0, 6, 240, 3, C.trim);
      r(ctx, 66, 7, 102, 3, C.paper);
      r(ctx, 0, 116, 240, 4, C.trim); r(ctx, 0, 120, 240, 180, C.floor);
      for (let x = 0; x < 240; x += 40) r(ctx, x, 120, 1, 180, C.floorShade);
      for (let y = 165; y < 300; y += 45) r(ctx, 0, y, 240, 1, C.floorShade);
      for (const x of [8, 198]) { r(ctx, x, 22, 34, 69, C.ink); r(ctx, x + 2, 24, 30, 65, C.trim); r(ctx, x + 4, 26, 26, 61, C.wallLight); r(ctx, x + 23, 49, 2, 12, C.metalDark); }
      r(ctx, 57, 24, 66, 62, C.trim); r(ctx, 59, 26, 62, 58, C.wallShade);
      for (let x = 62; x < 121; x += 8) { r(ctx, x, 26, 2, 58, C.wall); r(ctx, x + 2, 26, 1, 58, C.trim); }
      r(ctx, 55, 22, 70, 3, C.metalDark);
      r(ctx, 16, 97, 17, 39, C.ink); r(ctx, 18, 99, 13, 35, C.teal); r(ctx, 20, 99, 3, 32, C.trim); r(ctx, 21, 92, 5, 7, C.metal); r(ctx, 18, 92, 11, 2, C.gold); r(ctx, 14, 110, 21, 4, C.metalDark);
      r(ctx, 59, 285, 125, 10, C.floorShade);
      return;
    }
    r(ctx, 0, 0, 360, 224, C.wall);
    r(ctx, 0, 0, 360, 7, C.ink); r(ctx, 0, 7, 360, 3, C.trim);
    // Roof lighting and fixed wall rails keep the scene recognizable as an ambulance.
    r(ctx, 70, 8, 96, 5, C.trim); r(ctx, 72, 8, 92, 3, C.paper);
    r(ctx, 275, 8, 63, 5, C.trim); r(ctx, 277, 8, 59, 3, C.paper);
    r(ctx, 0, 114, 360, 3, C.ink); r(ctx, 0, 117, 360, 5, C.trim);
    r(ctx, 0, 122, 360, 102, C.floor); r(ctx, 0, 165, 360, 1, C.floorShade); r(ctx, 0, 205, 360, 1, C.floorShade);
    for (let x = 0; x < 360; x += 40) { r(ctx, x, 122, 1, 102, C.floorShade); r(ctx, x + 1, 122, 1, 102, C.trim); }
    // Cabinet doors, oxygen cylinder and a compact equipment shelf.
    r(ctx, 8, 22, 49, 74, C.ink); r(ctx, 10, 24, 45, 70, C.trim);
    r(ctx, 12, 26, 19, 65, C.wallLight); r(ctx, 33, 26, 20, 65, C.wallLight);
    r(ctx, 27, 48, 2, 13, C.metalDark); r(ctx, 35, 48, 2, 13, C.metalDark);
    r(ctx, 18, 99, 24, 4, C.ink); r(ctx, 22, 103, 17, 45, C.ink); r(ctx, 24, 105, 13, 40, C.teal);
    r(ctx, 25, 105, 4, 36, C.trim); r(ctx, 21, 119, 19, 4, C.metalDark); r(ctx, 21, 138, 19, 4, C.metalDark);
    r(ctx, 28, 95, 5, 8, C.metal); r(ctx, 25, 95, 11, 2, C.gold);
    r(ctx, 302, 28, 50, 70, C.ink); r(ctx, 304, 30, 46, 66, C.trim);
    r(ctx, 306, 32, 42, 29, C.wallLight); r(ctx, 306, 64, 42, 29, C.wallLight);
    r(ctx, 321, 54, 12, 2, C.metalDark); r(ctx, 321, 86, 12, 2, C.metalDark);
    r(ctx, 313, 105, 38, 6, C.ink); r(ctx, 314, 106, 36, 3, C.paper);
    r(ctx, 316, 112, 31, 41, C.tealShade); r(ctx, 318, 114, 27, 14, C.teal); r(ctx, 318, 131, 27, 16, C.teal);
    r(ctx, 324, 121, 13, 2, C.metal); r(ctx, 324, 137, 13, 2, C.metal); r(ctx, 316, 152, 5, 5, C.ink); r(ctx, 343, 152, 5, 5, C.ink);
    // Rear privacy panel behind the patient's head.
    r(ctx, 112, 22, 84, 44, C.trim); r(ctx, 115, 25, 78, 38, C.wallShade);
    for (let x = 118; x < 193; x += 8) { r(ctx, x, 25, 2, 38, C.wall); r(ctx, x + 2, 25, 1, 38, C.trim); }
    r(ctx, 110, 20, 88, 3, C.metalDark); r(ctx, 109, 20, 90, 1, C.paper);
    // Bed shadow remains fixed while all patient variations use the same cot anchor.
    r(ctx, 121, 213, 121, 8, C.floorShade); r(ctx, 130, 220, 106, 3, C.floorShade);
  }
  function runningRoles() { return new Set(live?.options.teamTaskRoles || []); }
  function visualFrame() {
    const frame = Number(live?.options.patientVisual?.frame);
    return Number.isFinite(frame) ? Math.floor(frame) : Math.floor((live?.elapsed || 0) * 4);
  }
  function paintNative(ctx) {
    background(ctx); ctx.imageSmoothingEnabled = false;
    const roles = runningRoles(), frame = live.reducedMotion ? 0 : visualFrame();
    const art = window.PulsePatientArt;
    const team = live.layout.team;
    for (const member of [team[1], team[0], team[2]]) {
      r(ctx, member.x - 18, member.y - 2, 38, 5, C.floorShade);
      art?.drawClinician?.(ctx, member.x, member.y, { role: member.role, working: roles.has(member.role), frame, scale: 1 });
    }
    art?.drawPortrait?.(ctx, live.layout.patient.x, live.layout.patient.y, { ...live.options.patientAppearance, ...live.options.patientVisual, frame, scale: 1 });
  }
  function redraw() {
    if (!live) return;
    const { ctx, view, surface } = live, frame = live.layout.frame;
    ctx.clearRect(0, 0, live.canvas.width, live.canvas.height);
    // Extend the wall/floor colors through the margins, without reducing the bedside to a small room.
    r(ctx, 0, 0, live.canvas.width, live.canvas.height, C.wall);
    r(ctx, 0, view.oy + 122 * view.scale, live.canvas.width, live.canvas.height, C.floor);
    ctx.imageSmoothingEnabled = false;
    if (surface) { paintNative(surface.ctx); ctx.drawImage(surface.canvas, 0, 0, frame.width, frame.height, view.ox, view.oy, frame.width * view.scale, frame.height * view.scale); }
    else { ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.scale, view.scale); paintNative(ctx); ctx.restore(); }
  }
  function resize() {
    if (!live) return;
    const bounds = live.canvas.getBoundingClientRect(), width = Math.max(1, Math.round(bounds.width || FRAME.width)), height = Math.max(1, Math.round(bounds.height || FRAME.height));
    live.canvas.width = width; live.canvas.height = height;
    live.layout = width / height < 1.15 ? TALL : WIDE;
    const frame = live.layout.frame, reservedTop = live.layout.compact ? (width <= 600 ? 100 : 70) : 0;
    const scale = Math.min(width / frame.width, Math.max(1, height - reservedTop) / frame.height);
    if (live.surface && (live.surface.canvas.width !== frame.width || live.surface.canvas.height !== frame.height)) { live.surface.canvas.width = frame.width; live.surface.canvas.height = frame.height; }
    live.view = { scale, ox: Math.round((width - frame.width * scale) / 2), oy: Math.round(reservedTop + (height - reservedTop - frame.height * scale) / 2) };
    redraw();
    live.options.onLayout?.({ view: { ...live.view }, hits: live.layout.hits.map(hit => ({ ...hit })) });
  }
  function canRun() { return !!live && !live.options.paused && !live.reducedMotion && !live.hidden; }
  function cancel() { if (live?.raf != null) cancelAnimationFrame(live.raf); if (live) { live.raf = null; live.lastTime = null; } }
  function schedule() {
    if (!canRun()) { cancel(); return; }
    if (live.raf == null && typeof requestAnimationFrame === 'function') {
      const owner = live;
      live.raf = requestAnimationFrame(now => tick(owner, now));
    }
  }
  function tick(owner, now) {
    if (live !== owner) return;
    owner.raf = null;
    if (owner.canvas.isConnected === false) { unmount(); return; }
    if (!canRun()) { owner.lastTime = null; return; }
    const dt = owner.lastTime == null ? 0 : Math.max(0, Math.min(.1, (now - owner.lastTime) / 1000));
    owner.lastTime = now; owner.elapsed += dt;
    const frame = owner.reducedMotion ? 0 : visualFrame();
    if (frame !== owner.lastFrame) { owner.lastFrame = frame; redraw(); }
    schedule();
  }
  function interactAt(event) {
    if (!live || live.options.paused || event.button > 0) return;
    const rect = live.canvas.getBoundingClientRect(), { scale, ox, oy } = live.view;
    const x = (event.clientX - rect.left - ox) / scale, y = (event.clientY - rect.top - oy) / scale;
    const hit = live.layout.hits.find(hit => x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h);
    if (hit) { event.preventDefault?.(); live.options.onInteract?.(hit.id); }
  }
  function unmount() {
    if (!live) return;
    cancel(); live.observer?.disconnect();
    for (const [target, type, handler] of live.listeners) target.removeEventListener?.(type, handler);
    live = null;
  }
  function mount(canvas, options = {}) {
    unmount(); const ctx = canvas?.getContext?.('2d'); if (!ctx) return false;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    live = { canvas, ctx, options: { ...options }, layout: WIDE, surface: makeSurface(), view: { scale: 1, ox: 0, oy: 0 }, elapsed: 0, lastTime: null, lastFrame: null, raf: null, listeners: [], observer: null, reducedMotion: !!preference?.matches, hidden: !!document.hidden };
    const owner = live;
    function listen(target, type, handler) { if (target?.addEventListener) { target.addEventListener(type, handler); owner.listeners.push([target, type, handler]); } }
    listen(canvas, 'pointerdown', interactAt);
    listen(window, 'resize', () => { if (live === owner) resize(); });
    listen(document, 'visibilitychange', () => { if (live === owner) { owner.hidden = !!document.hidden; schedule(); } });
    listen(preference, 'change', event => { if (live === owner) { owner.reducedMotion = !!event.matches; owner.lastFrame = null; redraw(); schedule(); } });
    if (typeof ResizeObserver === 'function') { owner.observer = new ResizeObserver(() => { if (live === owner) resize(); }); owner.observer.observe(canvas); }
    canvas.setAttribute?.('aria-label', 'Bedside view in the ambulance. Patient in the center, assessment clinician on the left, airway clinician at the head, treatment clinician on the right.');
    resize(); schedule(); return true;
  }
  function updateOptions(options = {}) {
    if (!live) return false;
    const changed = ['patientAppearance', 'patientVisual', 'teamTaskRoles', 'paused'].some(key => key in options && JSON.stringify(options[key]) !== JSON.stringify(live.options[key]));
    Object.assign(live.options, options); if (changed) redraw(); schedule(); return true;
  }
  function inspect() {
    const roles = runningRoles(), layout = live?.layout || WIDE;
    return { mounted: !!live, running: live?.raf != null, paused: !!live?.options.paused, reducedMotion: !!live?.reducedMotion, hidden: !!live?.hidden, frame: live && !live.reducedMotion ? visualFrame() : 0, scene: 'bedside', view: live ? { ...live.view } : null, nativeWidth: layout.frame.width, nativeHeight: layout.frame.height, hits: layout.hits.map(hit => ({ ...hit })), team: layout.team.map(member => ({ ...member, working: roles.has(member.role) })) };
  }
  window.PulseBedside = Object.freeze({ mount, unmount, updateOptions, inspect });
})();
