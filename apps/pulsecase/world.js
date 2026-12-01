/* Pulse//Case — a small, navigable 2.5D treatment bay.
 * The scene owns presentation and movement only. Clinical state stays in app.js. */
(function () {
  'use strict';
  const COLS = 14, ROWS = 10, HALF_W = 32, HALF_H = 16;
  const PALETTE = {
    ink: '#293d4c', inkSoft: '#607780', paper: '#fff7ef', cream: '#efeade',
    mint: '#cae0d4', mintLight: '#e0eee2', mintDark: '#8eafa4', teal: '#447f7a',
    pink: '#efc5bd', blue: '#9dbbc8', navy: '#385875', gold: '#e9be6b'
  };
  const STATIONS = [
    { id: 'patient', title: 'Patient', hint: 'Assess your patient', x: 8, y: 5.15, approach: { x: 7, y: 6 }, slot: 3, size: 144 },
    { id: 'monitor', title: 'Monitor', hint: 'Open the bedside monitor', x: 5.45, y: 5.6, approach: { x: 5, y: 6 }, slot: 5, size: 96 },
    { id: 'equipment', title: 'Equipment', hint: 'Open tests and care', x: 11.35, y: 2.9, approach: { x: 11, y: 3 }, slot: 6, size: 110 },
    { id: 'mara', title: 'Mara', hint: 'Talk to your bedside partner', x: 10.5, y: 5.5, approach: { x: 10, y: 6 }, slot: 2, size: 92 },
    { id: 'handoff', title: 'Handoff', hint: 'Prepare your patient handoff', x: 2.5, y: 6.4, approach: { x: 2, y: 6 }, slot: -1, size: 64 }
  ];
  const BLOCKS = new Set();
  function blockRect(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) BLOCKS.add(i + ',' + j); }
  blockRect(1, 1, 4, 4); // Parked ambulance.
  blockRect(7, 4, 2, 2); // Stretcher.
  blockRect(5, 5, 1, 1); // Monitor.
  blockRect(11, 2, 1, 1); // Supply cart.
  blockRect(10, 5, 1, 1); // Partner.
  blockRect(12, 0, 1, 2); // Corner plant.
  blockRect(0, 8, 1, 1); // Entry plant.
  blockRect(8, 0, 4, 1); // Built-in cabinets.

  let live = null, saved = null, asset = null, assetStatus = 'idle';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const key = (x, y) => x + ',' + y;
  const point = (x, y, z = 0) => ({ x: (x - y) * HALF_W, y: (x + y) * HALF_H - z });
  const unproject = (x, y) => ({ x: x / (2 * HALF_W) + y / (2 * HALF_H), y: y / (2 * HALF_H) - x / (2 * HALF_W) });
  const cell = p => ({ x: Math.floor(p.x), y: Math.floor(p.y) });
  function walkable(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS && !BLOCKS.has(key(x, y)); }
  function clearPoint(x, y) {
    const radius = .13;
    return [[-radius, -radius], [radius, -radius], [-radius, radius], [radius, radius]].every(([a, b]) => walkable(Math.floor(x + a), Math.floor(y + b)));
  }
  function closestWalkable(target) {
    const x = clamp(Math.floor(target.x), 0, COLS - 1), y = clamp(Math.floor(target.y), 0, ROWS - 1);
    if (walkable(x, y)) return { x, y };
    const candidates = [];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (walkable(i, j)) candidates.push({ x: i, y: j, d: Math.hypot(i - x, j - y) });
    candidates.sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);
    return candidates[0] || null;
  }
  function pathfind(from, to) {
    const start = closestWalkable(from), goal = closestWalkable(to);
    if (!start || !goal) return [];
    const startKey = key(start.x, start.y), frontier = [start], came = new Map([[startKey, null]]), costs = new Map([[startKey, 0]]);
    let current;
    while (frontier.length) {
      frontier.sort((a, b) => (costs.get(key(a.x, a.y)) + Math.abs(a.x - goal.x) + Math.abs(a.y - goal.y)) - (costs.get(key(b.x, b.y)) + Math.abs(b.x - goal.x) + Math.abs(b.y - goal.y)));
      current = frontier.shift();
      if (current.x === goal.x && current.y === goal.y) break;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const next = { x: current.x + dx, y: current.y + dy }, id = key(next.x, next.y);
        const nextCost = costs.get(key(current.x, current.y)) + 1;
        if (walkable(next.x, next.y) && (!costs.has(id) || nextCost < costs.get(id))) { costs.set(id, nextCost); came.set(id, current); frontier.push(next); }
      }
    }
    if (!came.has(key(goal.x, goal.y))) return [];
    const route = [];
    current = goal;
    while (current && (current.x !== start.x || current.y !== start.y)) {
      route.unshift({ x: current.x + .5, y: current.y + .5 });
      current = came.get(key(current.x, current.y));
    }
    return route;
  }
  function loadAsset() {
    if (assetStatus !== 'idle' || typeof Image === 'undefined') return;
    assetStatus = 'loading'; asset = new Image();
    asset.onload = () => { assetStatus = 'ready'; };
    asset.onerror = () => { assetStatus = 'fallback'; };
    asset.src = 'assets/pixel-atlas.png?v=13';
  }
  function focusedField() {
    const e = typeof document !== 'undefined' ? document.activeElement : null;
    return !!e && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName) || e.isContentEditable);
  }
  function blockedInput() {
    return !live || !!live.options.paused || !!document.querySelector('#overlay-root .overlay, #overlay-root .modal, .game-drawer');
  }
  function nearestStation(p = live?.state.player) {
    if (!p) return null;
    let nearest = null, distance = Infinity;
    for (const s of STATIONS) {
      const d = Math.hypot(p.x - s.approach.x - .5, p.y - s.approach.y - .5);
      if (d < distance) { distance = d; nearest = s; }
    }
    return distance <= 1.3 ? nearest : null;
  }
  function inform(force) {
    if (!live) return;
    const nearby = nearestStation(), destination = STATIONS.find(s => s.id === live.state.pending);
    const text = live.options.paused ? (document.querySelector('.game-drawer') ? 'Close the panel to move' : 'Case paused') : destination ? 'Walking to ' + destination.title.toLowerCase() + '…' : nearby ? nearby.hint : 'Tap the floor to walk. Tap a station to interact.';
    const id = nearby?.id || null;
    if (force || text !== live.lastHint || id !== live.lastNear) {
      live.lastHint = text; live.lastNear = id;
      if (typeof live.options.onHint === 'function') live.options.onHint(text, id);
    }
  }
  function travel(target, stationId) {
    if (blockedInput()) return false;
    const state = live.state, goal = closestWalkable(target);
    if (!goal) return false;
    state.path = pathfind(state.player, goal);
    state.destination = { x: goal.x + .5, y: goal.y + .5 };
    state.pending = stationId || null;
    state.manual = { x: 0, y: 0 };
    // A destination in the current tile still walks to its centre before interacting.
    if (!state.path.length && Math.hypot(state.player.x - state.destination.x, state.player.y - state.destination.y) > .05) state.path.push({ ...state.destination });
    if (!state.path.length && state.pending) activatePending();
    inform(true); return true;
  }
  function activatePending() {
    if (!live || !live.state.pending) return;
    const id = live.state.pending;
    live.state.pending = null; live.state.destination = null;
    if (typeof live.options.onInteract === 'function') live.options.onInteract(id);
  }
  function interact(id) {
    if (blockedInput()) return false;
    const station = id ? STATIONS.find(s => s.id === id) : nearestStation();
    if (!station) { inform(true); return false; }
    if (!id || Math.hypot(live.state.player.x - station.approach.x - .5, live.state.player.y - station.approach.y - .5) <= .72) {
      live.state.path = []; live.state.pending = null; live.state.destination = null;
      if (typeof live.options.onInteract === 'function') live.options.onInteract(station.id);
      return true;
    }
    return travel(station.approach, station.id);
  }
  function moveDirection(dx, dy) {
    if (blockedInput()) return;
    live.state.path = []; live.state.pending = null; live.state.destination = null;
    // Public directions are screen directions, not isometric tile axes.
    const length = Math.hypot(dx, dy) || 1;
    live.state.manual = { x: dx / length, y: dy / length };
  }
  function stopMovement() {
    if (live) { live.state.manual = { x: 0, y: 0 }; live.keys.clear(); }
  }
  function update(dt) {
    if (!live) return;
    const state = live.state, p = state.player;
    state.walking = false;
    if (blockedInput()) { state.manual = { x: 0, y: 0 }; return; }
    let sx = state.manual.x, sy = state.manual.y;
    if (live.keys.size) {
      sx = (live.keys.has('ArrowRight') || live.keys.has('d') ? 1 : 0) - (live.keys.has('ArrowLeft') || live.keys.has('a') ? 1 : 0);
      sy = (live.keys.has('ArrowDown') || live.keys.has('s') ? 1 : 0) - (live.keys.has('ArrowUp') || live.keys.has('w') ? 1 : 0);
    }
    if (sx || sy) {
      state.path = []; state.pending = null; state.destination = null;
      let dx = sx + sy * 2, dy = sy * 2 - sx;
      const mag = Math.hypot(dx, dy) || 1, speed = 3.5 * dt;
      dx = dx / mag * speed; dy = dy / mag * speed;
      const before = { ...p };
      if (clearPoint(p.x + dx, p.y)) p.x += dx;
      if (clearPoint(p.x, p.y + dy)) p.y += dy;
      state.walking = Math.hypot(p.x - before.x, p.y - before.y) > .001;
      state.facingBack = sy < 0 || (!sy && sx < 0);
    } else if (state.path.length) {
      const next = state.path[0], dx = next.x - p.x, dy = next.y - p.y, distance = Math.hypot(dx, dy), step = 3.5 * dt;
      state.walking = true;
      state.facingBack = dx + dy < 0;
      if (distance <= step) {
        p.x = next.x; p.y = next.y; state.path.shift();
        if (!state.path.length) { state.destination = null; activatePending(); }
      } else {
        p.x += dx / distance * step; p.y += dy / distance * step;
      }
    }
    state.animation += dt;
    inform(false);
  }

  function poly(ctx, vertices, fill, stroke, width = 1) {
    ctx.beginPath(); vertices.forEach((p, i) => i ? ctx.lineTo(Math.round(p.x), Math.round(p.y)) : ctx.moveTo(Math.round(p.x), Math.round(p.y))); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function tile(ctx, x, y, fill, line = '#b6c9bf', inset = 0) {
    poly(ctx, [point(x + inset, y + inset), point(x + 1 - inset, y + inset), point(x + 1 - inset, y + 1 - inset), point(x + inset, y + 1 - inset)], fill, line);
  }
  function box(ctx, x, y, width, depth, height, top, left, right) {
    const a = point(x, y, height), b = point(x + width, y, height), c = point(x + width, y + depth, height), d = point(x, y + depth, height);
    poly(ctx, [d, c, point(x + width, y + depth), point(x, y + depth)], left, PALETTE.ink, 1.5);
    poly(ctx, [b, c, point(x + width, y + depth), point(x + width, y)], right, PALETTE.ink, 1.5);
    poly(ctx, [a, b, c, d], top, PALETTE.ink, 1.5);
  }
  function shadow(ctx, x, y, width, height = width * .29) {
    ctx.fillStyle = '#35575b25'; ctx.beginPath(); ctx.ellipse(x, y, width / 2, height / 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  function art(ctx, slot, x, y, size, offset = 0) {
    if (assetStatus !== 'ready' || !asset?.naturalWidth) return false;
    const w = asset.naturalWidth / 4, h = asset.naturalHeight / 2;
    ctx.drawImage(asset, (slot % 4) * w, Math.floor(slot / 4) * h, w, h, Math.round(x - size / 2), Math.round(y - size + offset), Math.round(size), Math.round(size));
    return true;
  }
  function cross(ctx, x, y, size, color = '#fff8ef') {
    ctx.fillStyle = color; ctx.fillRect(Math.round(x - size / 6), Math.round(y - size / 2), Math.round(size / 3), Math.round(size)); ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 6), Math.round(size), Math.round(size / 3));
  }
  function fallbackPerson(ctx, x, y, color, back, walk, scale = 1) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(scale, scale);
    const bob = walk ? Math.round(Math.sin((live?.state.animation || 0) * 15)) : 0;
    ctx.translate(0, bob); ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(-14, -49, 28, 27); ctx.fillRect(-17, -42, 34, 14); ctx.fillRect(-11, -24, 22, 21); ctx.fillRect(-17, -21, 34, 13);
    ctx.fillStyle = '#e5a58c'; ctx.fillRect(-10, -44, 20, 19); ctx.fillRect(-14, -38, 28, 10);
    ctx.fillStyle = '#935849'; ctx.fillRect(-10, -47, 20, 8); ctx.fillRect(-13, -42, 6, 9); if (back) ctx.fillRect(-11, -40, 22, 13);
    if (!back) { ctx.fillStyle = PALETTE.ink; ctx.fillRect(-7, -36, 3, 4); ctx.fillRect(5, -36, 3, 4); ctx.fillStyle = '#c67970'; ctx.fillRect(-2, -29, 5, 2); }
    ctx.fillStyle = color; ctx.fillRect(-8, -23, 16, 16); ctx.fillRect(-14, -20, 6, 9); ctx.fillRect(8, -20, 6, 9);
    ctx.fillStyle = '#c3d6dc'; ctx.fillRect(-8, -17, 16, 3); ctx.fillRect(-3, -23, 6, 4);
    ctx.fillStyle = PALETTE.ink; ctx.fillRect(-10, -8, 8, 8 + (walk ? bob : 0)); ctx.fillRect(3, -8, 8, 8 - (walk ? bob : 0)); ctx.restore();
  }
  function drawWalls(ctx) {
    const h = 87;
    poly(ctx, [point(0, 0), point(COLS, 0), point(COLS, 0, h), point(0, 0, h)], '#b7d4c8', '#6d8b83', 2);
    poly(ctx, [point(0, 0), point(0, ROWS), point(0, ROWS, h), point(0, 0, h)], '#dce5d8', '#6d8b83', 2);
    poly(ctx, [point(0, 0, h), point(COLS, 0, h), point(COLS, -.18, h + 6), point(-.18, -.18, h + 6), point(-.18, ROWS, h + 6), point(0, ROWS, h)], '#f9f0e2', '#6d8b83', 1);
    poly(ctx, [point(0, 0, 9), point(COLS, 0, 9), point(COLS, 0), point(0, 0)], '#7eaaa0');
    poly(ctx, [point(0, 0, 9), point(0, ROWS, 9), point(0, ROWS), point(0, 0)], '#9cb9ad');
    // Skylight-style windows use the same wall plane as the room.
    for (const [x1, x2] of [[1.4, 4.7], [5.4, 7.6], [9.1, 12.5]]) {
      poly(ctx, [point(x1, 0, 74), point(x2, 0, 74), point(x2, 0, 28), point(x1, 0, 28)], '#6d929a', PALETTE.ink, 2);
      poly(ctx, [point(x1 + .1, 0, 71), point(x2 - .1, 0, 71), point(x2 - .1, 0, 31), point(x1 + .1, 0, 31)], '#c3e0dd');
      poly(ctx, [point(x1 + .1, 0, 71), point(x2 - .1, 0, 71), point(x2 - .1, 0, 55), point(x1 + .1, 0, 55)], '#e7f2df');
      const mid = (x1 + x2) / 2; poly(ctx, [point(mid - .04, 0, 72), point(mid + .04, 0, 72), point(mid + .04, 0, 30), point(mid - .04, 0, 30)], '#faf6e8');
      poly(ctx, [point(x1 - .08, 0, 27), point(x2 + .08, 0, 27), point(x2 + .08, .15, 25), point(x1 - .08, .15, 25)], '#fbf4df', '#819f95');
    }
    // Garage door on the left wall.
    const y1 = 1.25, y2 = 5.45;
    poly(ctx, [point(0, y1), point(0, y2), point(0, y2, 70), point(0, y1, 70)], '#8babb8', PALETTE.ink, 2);
    for (let z = 10; z <= 60; z += 10) {
      const a = point(0, y1, z), b = point(0, y2, z); ctx.strokeStyle = '#abc6ce'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    // A wall clock and bulletin board add scale without visual clutter.
    const clock = point(0, 7.3, 57); ctx.fillStyle = PALETTE.ink; ctx.fillRect(clock.x - 12, clock.y - 12, 24, 24); ctx.fillStyle = PALETTE.paper; ctx.fillRect(clock.x - 9, clock.y - 9, 18, 18); ctx.fillStyle = '#72928b'; ctx.fillRect(clock.x - 1, clock.y - 7, 2, 8); ctx.fillRect(clock.x - 1, clock.y - 1, 7, 2);
    const sign = point(13.4, 0, 55); ctx.fillStyle = '#f1efe1'; ctx.fillRect(sign.x - 13, sign.y - 14, 26, 26); cross(ctx, sign.x, sign.y - 1, 16, '#d78e83');
  }
  function drawFloor(ctx) {
    // Floating cutaway foundation, then tiles and taped-off parking bay.
    poly(ctx, [point(0, ROWS), point(COLS, ROWS), point(COLS, 0), point(COLS, 0, -14), point(COLS, ROWS, -14), point(0, ROWS, -14)], '#87a198', '#5f7d75', 2);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const garage = x < 5, clinical = x >= 6 && y >= 2 && y <= 7;
      tile(ctx, x, y, garage ? ((x + y) % 2 ? '#b8c9ca' : '#c3d2d1') : clinical ? ((x + y) % 2 ? '#d9e6d9' : '#d2e0d3') : ((x + y) % 2 ? '#eee9dc' : '#e5e5d8'), garage ? '#a4b9bc' : '#bed0c1');
    }
    for (let y = 0; y < ROWS; y++) {
      poly(ctx, [point(4.85, y + .12), point(5, y + .12), point(5, y + .7), point(4.85, y + .7)], '#f1d49a');
    }
    for (let x = 1; x < 5; x++) poly(ctx, [point(x + .1, 5.2), point(x + .7, 5.2), point(x + .7, 5.32), point(x + .1, 5.32)], '#f4edda');
    // Quiet runner at the entry and a handoff marker near the ambulance.
    poly(ctx, [point(4.9, 8.6), point(8, 8.6), point(8, 9.55), point(4.9, 9.55)], '#97b8af', '#73998f', 1);
    for (let x = 5.15; x < 7.8; x += .3) poly(ctx, [point(x, 8.75), point(x + .08, 8.75), point(x + .08, 9.4), point(x, 9.4)], '#b7cec2');
    const handoff = point(2.5, 6.5); ctx.save(); ctx.translate(handoff.x, handoff.y); ctx.scale(1, .5); ctx.strokeStyle = '#73919a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  function fallbackAmbulance(ctx, x, y) {
    box(ctx, 1.35, 1.6, 3.1, 2.05, 51, '#f8f3e7', '#e1e8dd', '#afc1c7');
    const p = point(3.9, 3.65, 30); ctx.fillStyle = '#b76161'; ctx.fillRect(p.x - 9, p.y - 7, 23, 16); cross(ctx, p.x + 2, p.y + 1, 12);
    const top = point(2.7, 2.4, 60); ctx.fillStyle = '#4f8c9a'; ctx.fillRect(top.x - 19, top.y - 3, 17, 7); ctx.fillStyle = '#c87471'; ctx.fillRect(top.x + 2, top.y - 3, 17, 7);
    for (const p of [point(1.85, 3.8), point(3.85, 3.8)]) { ctx.fillStyle = PALETTE.ink; ctx.fillRect(p.x - 7, p.y - 7, 14, 14); ctx.fillStyle = '#96aaab'; ctx.fillRect(p.x - 3, p.y - 3, 6, 6); }
  }
  function fallbackPatient(ctx) {
    box(ctx, 7.05, 4.05, 1.85, 1.6, 19, '#f4eddf', '#aec4c3', '#d2ddd0');
    const p = point(7.75, 4.9, 35); ctx.fillStyle = '#6b91ad'; ctx.fillRect(p.x - 28, p.y - 2, 53, 18); ctx.fillStyle = '#e9b39a'; ctx.fillRect(p.x - 35, p.y - 7, 19, 18); ctx.fillStyle = '#835445'; ctx.fillRect(p.x - 38, p.y - 9, 9, 21);
  }
  function fallbackPlant(ctx, x, y) {
    ctx.fillStyle = PALETTE.ink; ctx.fillRect(x - 12, y - 22, 24, 22); ctx.fillStyle = '#d6997f'; ctx.fillRect(x - 9, y - 19, 18, 16);
    ctx.fillStyle = '#4d7863'; ctx.fillRect(x - 3, y - 50, 6, 29); ctx.fillRect(x - 17, y - 46, 17, 16); ctx.fillRect(x + 1, y - 59, 14, 22); ctx.fillRect(x - 15, y - 65, 18, 18);
    ctx.fillStyle = '#91b986'; ctx.fillRect(x - 14, y - 43, 9, 7); ctx.fillRect(x + 3, y - 56, 8, 10);
  }
  function stationSprite(ctx, station) {
    const p = point(station.x, station.y);
    if (station.id === 'handoff') return;
    const near = nearestStation()?.id === station.id;
    if (near) {
      ctx.save(); ctx.translate(p.x, p.y + 2); ctx.scale(1, .5); ctx.strokeStyle = '#f9edb6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, station.id === 'patient' ? 38 : 23, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    shadow(ctx, p.x, p.y - 2, station.id === 'patient' ? 100 : 48);
    const bob = station.id === 'mara' ? Math.round(Math.sin(live.state.animation * 1.6) * .7) : 0;
    if (art(ctx, station.slot, p.x, p.y + 5, station.size, bob)) return;
    if (station.id === 'patient') fallbackPatient(ctx);
    else if (station.id === 'mara') fallbackPerson(ctx, p.x, p.y, '#6eaa88', false, false, 1.2);
    else {
      box(ctx, station.x - .45, station.y - .45, .9, .9, station.id === 'monitor' ? 30 : 39, '#edf2e5', '#b0c3be', '#91aaa9');
      if (station.id === 'monitor') {
        ctx.fillStyle = PALETTE.ink; ctx.fillRect(p.x - 19, p.y - 64, 38, 27); ctx.fillStyle = '#c9e3d4'; ctx.fillRect(p.x - 15, p.y - 60, 30, 19); ctx.strokeStyle = '#4d8e74'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x - 13, p.y - 51); ctx.lineTo(p.x - 5, p.y - 51); ctx.lineTo(p.x - 2, p.y - 57); ctx.lineTo(p.x + 2, p.y - 45); ctx.lineTo(p.x + 6, p.y - 51); ctx.lineTo(p.x + 13, p.y - 51); ctx.stroke();
      } else { ctx.fillStyle = '#c77672'; ctx.fillRect(p.x - 12, p.y - 57, 24, 18); cross(ctx, p.x, p.y - 48, 12); }
    }
  }
  function label(ctx, x, y, name, active, keyHint) {
    const scale = live.view.scale;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / scale, 1 / scale);
    ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    const width = Math.ceil(ctx.measureText(name).width) + (active ? 34 : 18), height = 28;
    ctx.fillStyle = '#304b4933'; ctx.fillRect(Math.round(-width / 2 + 2), 3, width, height);
    ctx.fillStyle = active ? '#fff1c4' : '#fff9eb'; ctx.fillRect(Math.round(-width / 2), 0, width, height);
    ctx.strokeStyle = active ? '#a0834d' : '#758e83'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(-width / 2) + .5, .5, width - 1, height - 1);
    ctx.fillStyle = PALETTE.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(name, active ? -8 : 0, 14);
    if (active) { ctx.fillStyle = '#b38b48'; ctx.fillRect(Math.round(width / 2 - 22), 6, 16, 16); ctx.fillStyle = '#fff9eb'; ctx.font = 'bold 11px ui-monospace, monospace'; ctx.fillText(keyHint || 'E', Math.round(width / 2 - 14), 14); }
    ctx.restore();
    return { x: x - width / (2 * scale), y, w: width / scale, h: height / scale };
  }
  function draw(ctx, width, height) {
    if (!live) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#e9eee2'; ctx.fillRect(0, 0, width, height);
    // Reserve HUD space around the active room. Only decorative foreground tiles
    // extend beneath bottom controls; every person and station remains above them.
    const topSafe = 56, bottomSafe = 70, roomHeight = 425;
    const availableHeight = Math.max(175, height - topSafe - bottomSafe);
    const scale = Math.min((width - 44) / 800, availableHeight / roomHeight);
    const ox = width / 2 - 64 * scale, oy = topSafe + (availableHeight - roomHeight * scale) / 2 + 96 * scale;
    live.view = { scale, ox, oy, width, height };
    ctx.save(); ctx.translate(Math.round(ox), Math.round(oy)); ctx.scale(scale, scale); ctx.imageSmoothingEnabled = false;
    poly(ctx, [point(-.2, ROWS + .28, -18), point(COLS + .25, ROWS + .28, -18), point(COLS + .25, -.2, -18), point(-.2, -.2, -18)], '#6c897a22');
    drawWalls(ctx); drawFloor(ctx);
    // Fixed furnishing, ordered together with moving people by floor depth.
    const objects = [
      { depth: 9.2, draw: () => { for (let x = 8; x < 12; x++) box(ctx, x, .05, .94, .78, 34, '#f8f4e7', '#b0c5b6', '#d6dfcf'); } },
      { depth: 6.7, draw: () => { const p = point(2.8, 3.9); shadow(ctx, p.x, p.y - 2, 175, 55); if (!art(ctx, 4, p.x, p.y + 18, 233)) fallbackAmbulance(ctx, p.x, p.y); } },
      { depth: 13.3, draw: () => { const p = point(12.5, .8); shadow(ctx, p.x, p.y, 41); if (!art(ctx, 7, p.x, p.y + 7, 87)) fallbackPlant(ctx, p.x, p.y); } },
      { depth: 8.9, draw: () => { const p = point(.5, 8.5); shadow(ctx, p.x, p.y, 40); if (!art(ctx, 7, p.x, p.y + 7, 78)) fallbackPlant(ctx, p.x, p.y); } },
      ...STATIONS.filter(s => s.id !== 'handoff').map(s => ({ depth: s.x + s.y, draw: () => stationSprite(ctx, s) })),
      { depth: live.state.player.x + live.state.player.y, draw: () => {
        const p = point(live.state.player.x, live.state.player.y), walking = live.state.walking, bob = walking ? Math.round(Math.sin(live.state.animation * 15) * 2) : 0;
        shadow(ctx, p.x, p.y, 40, 13);
        if (!art(ctx, live.state.facingBack ? 1 : 0, p.x, p.y + 8, 95, bob)) fallbackPerson(ctx, p.x, p.y, PALETTE.navy, live.state.facingBack, walking, 1.25);
        // Small ivory chevron distinguishes the playable paramedic.
        poly(ctx, [{ x: p.x - 4, y: p.y - 83 + bob }, { x: p.x + 4, y: p.y - 83 + bob }, { x: p.x, y: p.y - 79 + bob }], '#fff6cd', '#7a8d76', 1);
      } }
    ];
    if (live.state.destination) {
      const target = point(live.state.destination.x, live.state.destination.y);
      const a = 11 + Math.sin(live.state.animation * 5) * 2;
      poly(ctx, [{ x: target.x, y: target.y - a / 2 }, { x: target.x + a, y: target.y }, { x: target.x, y: target.y + a / 2 }, { x: target.x - a, y: target.y }], '#fff3c85e', '#d5a75a', 2);
      live.state.path.filter((_, i) => i % 2 === 0).forEach(p => { const q = point(p.x, p.y); ctx.fillStyle = '#477d7560'; ctx.fillRect(q.x - 2, q.y - 1, 4, 2); });
    }
    objects.sort((a, b) => a.depth - b.depth).forEach(object => object.draw());
    // Labels sit below each object, keeping faces and medical equipment visible.
    live.hits = [];
    const nearby = nearestStation();
    for (const station of STATIONS) {
      const p = point(station.x, station.y), active = nearby?.id === station.id;
      const labelY = station.id === 'handoff' ? p.y + 19 : p.y + 12;
      const hit = label(ctx, p.x, labelY, station.title, active);
      live.hits.push({ ...hit, id: station.id });
      if (station.id !== 'handoff') live.hits.push({ x: p.x - station.size * .32, y: p.y - station.size * .72, w: station.size * .64, h: station.size * .74, id: station.id });
      else live.hits.push({ x: p.x - 23, y: p.y - 14, w: 46, h: 28, id: station.id });
    }
    ctx.restore();
    // Corner location plaque stays readable at every aspect ratio.
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace'; ctx.fillStyle = '#55786d'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('AMBULANCE BAY / 04', 16, 15);
  }
  function sizeCanvas() {
    if (!live) return;
    const rect = live.canvas.getBoundingClientRect();
    const width = Math.max(260, Math.round(rect.width || 900)), height = Math.max(260, Math.round(rect.height || 570));
    // Pixel-art rendering deliberately uses CSS pixels, never a smoothed retina raster.
    if (live.canvas.width !== width || live.canvas.height !== height) { live.canvas.width = width; live.canvas.height = height; }
    live.width = width; live.height = height;
  }
  function unmount() {
    if (!live) return;
    saved = live.state;
    if (live.raf != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(live.raf);
    for (const [target, name, fn, settings] of live.listeners) target.removeEventListener(name, fn, settings);
    if (live.resizeObserver) live.resizeObserver.disconnect();
    live.state.manual = { x: 0, y: 0 };
    live = null;
  }
  function mount(canvas, options = {}) {
    unmount();
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const ctx = canvas.getContext('2d'); if (!ctx) return false;
    const caseKey = String(options.caseKey || 'preview');
    const state = saved && saved.caseKey === caseKey ? saved : { caseKey, player: { x: 6.5, y: 8.5 }, path: [], pending: null, destination: null, manual: { x: 0, y: 0 }, facingBack: true, walking: false, animation: 0 };
    live = { canvas, ctx, options, state, listeners: [], keys: new Set(), width: 0, height: 0, view: null, hits: [], lastHint: null, lastNear: null, lastFrame: null, raf: null };
    const mounted = live;
    const listen = (target, name, fn, settings) => { target.addEventListener(name, fn, settings); mounted.listeners.push([target, name, fn, settings]); };
    canvas.style.touchAction = 'none'; canvas.style.imageRendering = 'pixelated';
    if (!canvas.getAttribute('aria-label')) canvas.setAttribute('aria-label', 'Interactive treatment bay. Tap a station to walk there, or use arrow keys and E to interact.');
    if (!canvas.hasAttribute('tabindex')) canvas.setAttribute('tabindex', '0');
    listen(canvas, 'pointerdown', e => {
      if (blockedInput() || !live.view) return;
      if (e.button != null && e.button !== 0) return;
      e.preventDefault(); canvas.focus({ preventScroll: true });
      const rect = canvas.getBoundingClientRect(), view = live.view;
      const x = ((e.clientX - rect.left) * live.width / (rect.width || live.width) - view.ox) / view.scale;
      const y = ((e.clientY - rect.top) * live.height / (rect.height || live.height) - view.oy) / view.scale;
      const hit = live.hits.slice().reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hit) interact(hit.id);
      else { const p = unproject(x, y); if (p.x >= 0 && p.x < COLS && p.y >= 0 && p.y < ROWS) travel(p); }
    });
    listen(canvas, 'pointermove', e => {
      if (!live?.view || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect(), view = live.view;
      const x = ((e.clientX - rect.left) * live.width / (rect.width || live.width) - view.ox) / view.scale, y = ((e.clientY - rect.top) * live.height / (rect.height || live.height) - view.oy) / view.scale;
      canvas.style.cursor = live.hits.some(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) ? 'pointer' : 'crosshair';
    });
    listen(window, 'keydown', e => {
      if (blockedInput() || focusedField() || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) { e.preventDefault(); live.keys.add(k); }
      else if ((k === 'e' || k === ' ') && !e.repeat) { e.preventDefault(); interact(); }
    });
    listen(window, 'keyup', e => { if (live) live.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); });
    listen(window, 'blur', stopMovement);
    listen(window, 'resize', sizeCanvas);
    if (typeof ResizeObserver !== 'undefined') { mounted.resizeObserver = new ResizeObserver(sizeCanvas); mounted.resizeObserver.observe(canvas); }
    sizeCanvas(); loadAsset(); inform(true); draw(ctx, mounted.width, mounted.height);
    function frame(now) {
      if (live !== mounted) return;
      if (canvas.isConnected === false) { unmount(); return; }
      const dt = mounted.lastFrame === null ? 0 : clamp((now - mounted.lastFrame) / 1000, 0, .06);
      mounted.lastFrame = now; update(dt);
      if (live !== mounted) return;
      draw(ctx, mounted.width, mounted.height);
      mounted.raf = requestAnimationFrame(frame);
    }
    if (typeof requestAnimationFrame === 'function') mounted.raf = requestAnimationFrame(frame);
    if (typeof options.onReady === 'function') options.onReady();
    return true;
  }
  function inspect() {
    const state = live?.state || saved;
    return { mounted: !!live, caseKey: state?.caseKey || null, player: state ? { ...state.player } : null, walking: !!state?.walking, path: state ? state.path.map(p => ({ ...p })) : [], destination: state?.destination ? { ...state.destination } : null, pending: state?.pending || null, nearest: nearestStation()?.id || null, art: assetStatus, stations: STATIONS.map(s => ({ id: s.id, title: s.title, approach: { ...s.approach } })) };
  }
  window.PulseWorld = {
    mount, unmount, interact, moveDirection, stopMovement,
    nearest: () => { const station = nearestStation(); return station ? { id: station.id, title: station.title, hint: station.hint } : null; },
    inspect,
    __test: { COLS, ROWS, point, unproject, walkable, clearPoint, closestWalkable, pathfind, stations: STATIONS.map(s => ({ id: s.id, approach: { ...s.approach } })) }
  };
})();
