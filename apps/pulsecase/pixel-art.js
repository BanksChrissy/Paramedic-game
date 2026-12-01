/* Pulse//Case pixel vocabulary.
 * Canvas scenes and SVG controls use these same integer-pixel shapes, palette,
 * outlines and proportions. No network assets or clinical state are required. */
(function () {
  'use strict';

  const palette = Object.freeze({
    ink: '#303b3b', inkSoft: '#647267', paper: '#eee9d8', cream: '#d9d8c0',
    mint: '#a4bba7', mintLight: '#cdd5bc', mintDark: '#748a76', teal: '#557d73',
    pink: '#d8b99a', coral: '#bc8874', blue: '#809ba2', navy: '#526b73',
    gold: '#c9ae70', floor: '#bdcbb4', floorLight: '#d9dfc6', shadow: '#92a38e',
    skinLight: '#d6a482', skinMid: '#ad7958', skinDark: '#79543f',
    skinShade: '#b77e63', hair: '#736251', hairDark: '#50443b',
    navyShade: '#294454', blueShade: '#4c7896', coralShade: '#a76063',
    green: '#79a995', greenShade: '#4e806d', metal: '#acb9ac', metalShade: '#778e84',
    vehicleWhite: '#e5e8e6', vehicleGray: '#bcc4c4', vehicleRed: '#b94e52'
  });

  const uniforms = Object.freeze({
    lead: { main: palette.navy, shade: palette.navyShade, light: palette.blue, skin: palette.skinLight, hair: palette.hair },
    assessment: { main: palette.green, shade: palette.greenShade, light: palette.mintLight, skin: palette.skinMid, hair: palette.hairDark },
    airway: { main: palette.blue, shade: palette.blueShade, light: palette.mintLight, skin: palette.skinDark, hair: palette.ink },
    treatment: { main: palette.coral, shade: palette.coralShade, light: palette.pink, skin: palette.skinLight, hair: palette.hairDark }
  });

  // All drawing commands are integer rectangles. Polygons become 1px scanlines
  // here, so isometric props have the same stair-step edges as people.
  function shape() {
    const pixels = [];
    function rect(x, y, w, h, color) {
      if (w > 0 && h > 0) pixels.push({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), color });
    }
    function poly(points, color) {
      const low = Math.floor(Math.min(...points.map(p => p[1])));
      const high = Math.ceil(Math.max(...points.map(p => p[1])));
      for (let y = low; y < high; y++) {
        const line = y + .5, hits = [];
        for (let i = 0; i < points.length; i++) {
          const a = points[i], b = points[(i + 1) % points.length];
          if ((a[1] <= line && b[1] > line) || (b[1] <= line && a[1] > line)) hits.push(a[0] + (line - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
        hits.sort((a, b) => a - b);
        for (let i = 0; i + 1 < hits.length; i += 2) {
          const x = Math.ceil(hits[i] - .5), right = Math.ceil(hits[i + 1] - .5);
          rect(x, y, right - x, 1, color);
        }
      }
    }
    function cross(x, y, color, size = 5) {
      const arm = Math.max(1, Math.floor(size / 3)), edge = Math.floor((size - arm) / 2);
      rect(x + edge, y, arm, size, color); rect(x, y + edge, size, arm, color);
    }
    return { pixels, rect, poly, cross };
  }

  function person(options = {}) {
    const s = shape(), r = s.rect, p = s.poly, c = palette;
    const role = uniforms[options.role] ? options.role : 'lead', u = uniforms[role];
    const skin = c[options.skin] || u.skin, hair = c[options.hair] || u.hair;
    const shade = skin === c.skinDark ? '#5b4034' : skin === c.skinMid ? '#89583f' : '#b77e63';
    const step = options.walking ? Math.abs(Math.floor(Number(options.frame) || 0)) % 2 : 0;
    const back = !!options.back, working = !!options.working, reach = working ? Math.abs(Math.floor(Number(options.frame) || 0)) % 2 : 0;
    // A smaller head and longer torso/legs keep the team in the patient art's
    // human-proportioned vocabulary while preserving the existing 20 x 31 rig.
    r(7, 0, 6, 1, c.ink); r(5, 1, 10, 9, c.ink); r(6, 10, 8, 2, c.ink);
    r(6, 2, 8, 7, skin); r(7, 9, 6, 2, skin); r(5, 5, 1, 3, skin); r(14, 5, 1, 3, skin);
    r(6, 1, 8, 2, hair); r(5, 3, 2, 3, hair); r(13, 3, 2, 3, hair); r(7, 0, 6, 2, hair);
    r(6, 8, 1, 2, shade); r(12, 9, 1, 1, shade);
    if (back) { r(6, 3, 8, 7, hair); r(7, 10, 6, 1, hair); r(7, 2, 4, 1, c.hair); }
    else { r(7, 5, 2, 1, shade); r(11, 5, 2, 1, shade); r(8, 6, 1, 1, c.ink); r(12, 6, 1, 1, c.ink); r(10, 7, 1, 2, shade); r(9, 10, 2, 1, shade); }
    r(8, 11, 4, 3, shade); r(9, 11, 2, 2, skin);
    p([[5, 12], [8, 11], [10, 14], [12, 11], [15, 12], [17, 15], [15, 22], [5, 22], [3, 15]], c.ink);
    p([[5, 13], [8, 12], [10, 15], [12, 12], [15, 13], [16, 15], [14, 21], [6, 21], [4, 15]], u.main);
    r(5, 15, 1, 6, u.light); r(13, 15, 2, 6, u.shade); r(6, 21, 8, 2, u.shade);
    r(2, 15 + step, 3, 8, c.ink); r(3, 15 + step, 2, 5, u.main); r(3, 20 + step, 2, 2, skin);
    r(15, 15 - step, 3, 8, c.ink); r(15, 15 - step, 2, 5, u.main); r(15, 20 - step, 2, 2, skin);
    if (working) { r(0, 17 - reach, 5, 4, c.ink); r(1, 18 - reach, 3, 2, skin); r(15, 15 + reach, 5, 4, c.ink); r(16, 16 + reach, 2, 2, u.main); r(18, 16 + reach, 1, 2, skin); }
    if (back) { r(6, 15, 8, 2, u.light); r(8, 18, 4, 1, u.shade); }
    else { r(12, 16, 2, 3, c.paper); r(12, 16, 2, 1, u.shade); if (role === 'assessment') { r(6, 13, 1, 4, c.ink); r(7, 17, 2, 1, c.ink); } if (role === 'airway') { r(7, 8, 7, 2, c.paper); r(9, 10, 3, 1, c.metal); } }
    r(5, 22, 4, 7 - step, c.ink); r(11, 22, 4, 6 + step, c.ink);
    r(6, 23, 2, 5 - step, u.shade); r(12, 23, 2, 4 + step, u.shade);
    r(4, 29 - step, 5, 2, c.ink); r(11, 28 + step, 5, 2, c.ink);
    r(5, 29 - step, 3, 1, c.inkSoft); r(12, 28 + step, 3, 1, c.inkSoft);
    return { pixels: s.pixels, width: 20, height: 31, anchorX: 10, anchorY: 31 };
  }

  function patient(options = {}) {
    const s = shape(), r = s.rect, p = s.poly, c = palette;
    // Shared cot proportions; the ambulance version adds its folding underframe.
    r(10, 25, 3, 12, c.ink); r(44, 35, 3, 9, c.ink);
    r(10, 26, 2, 10, c.metal); r(44, 36, 2, 7, c.metal);
    r(8, 35, 7, 5, c.ink); r(42, 42, 7, 5, c.ink);
    r(10, 36, 3, 3, c.inkSoft); r(44, 43, 3, 3, c.inkSoft);
    if (options.stretcher) { p([[12, 28], [14, 28], [45, 41], [43, 41]], c.gold); p([[12, 36], [14, 36], [44, 30], [44, 33]], c.gold); }
    p([[1, 19], [20, 9], [57, 28], [38, 38], [1, 20]], c.ink);
    p([[2, 20], [38, 38], [38, 42], [2, 24]], c.ink);
    p([[3, 21], [37, 38], [37, 40], [3, 23]], c.metal);
    p([[38, 38], [57, 28], [57, 32], [38, 42]], c.ink);
    p([[39, 38], [56, 29], [56, 31], [39, 40]], c.metalShade);
    p([[3, 18], [20, 10], [55, 28], [38, 36]], c.cream);
    p([[5, 18], [20, 11], [52, 28], [38, 34]], c.paper);
    p([[5, 18], [18, 11], [30, 17], [17, 24]], c.metal);
    p([[7, 17], [18, 12], [28, 17], [17, 22]], c.paper);
    const variant = options.variant === 'infant' ? 'infant' : options.variant === 'child' ? 'child' : 'adult';
    if (variant === 'infant') {
      p([[24, 18], [28, 16], [41, 23], [35, 27], [23, 21]], c.ink);
      p([[25, 18], [28, 17], [39, 23], [35, 26], [24, 20]], c.mintLight);
      r(19, 14, 8, 7, c.ink); r(20, 14, 6, 7, c.skinLight);
      r(20, 13, 6, 3, c.paper); r(21, 13, 4, 1, c.metal);
      r(21, 17, 1, 1, c.ink); r(24, 18, 1, 1, c.ink);
      p([[27, 18], [35, 22], [32, 24], [25, 20]], c.mint);
      p([[32, 19], [38, 23], [36, 24], [30, 21]], c.paper);
    } else {
      const small = variant === 'child', hx = small ? 15 : 11, hy = small ? 12 : 8, size = small ? 9 : 12;
      r(hx + 1, hy, size - 2, 1, c.ink); r(hx, hy + 1, size, size - 2, c.ink); r(hx + 1, hy + size - 1, size - 2, 1, c.ink);
      r(hx + 1, hy + 1, size - 2, size - 2, c.skinLight);
      r(hx + 1, hy, size - 2, 3, c.hair); r(hx, hy + 2, 3, size - 4, c.hair);
      r(hx + 4, hy + 5, 1, 2, c.ink); r(hx + size - 3, hy + 5, 1, 2, c.ink);
      r(hx + 5, hy + size - 3, 2, 1, c.skinShade);
      const start = small ? 23 : 21, end = small ? 41 : 48;
      p([[start, 18], [start + 6, 15], [end, small ? 23 : 26], [end - 7, small ? 28 : 31], [start - 2, 21]], c.ink);
      p([[start + 1, 18], [start + 6, 16], [end - 2, small ? 23 : 26], [end - 7, small ? 27 : 30], [start - 1, 21]], c.blue);
      p([[start + 1, 19], [start + 6, 17], [end - 3, small ? 23 : 26], [end - 7, small ? 26 : 29]], c.mintLight);
      p([[start - 1, 20], [start + 2, 19], [end - 8, small ? 26 : 29], [end - 7, small ? 27 : 30]], c.mint);
      r(start - 2, 20, 3, 3, c.skinLight);
    }
    // Bed rail at the foot, visibly separate from the figure.
    r(47, 29, 1, 7, c.ink); r(53, 26, 1, 7, c.ink);
    p([[47, 29], [54, 25], [54, 27], [47, 31]], c.ink);
    p([[48, 29], [53, 26], [53, 27], [48, 30]], c.paper);
    return { pixels: s.pixels, width: 58, height: 48, anchorX: 29, anchorY: 48 };
  }

  function prop(name, options = {}) {
    const s = shape(), r = s.rect, p = s.poly, c = palette;
    let width = 24, height = 32;
    if (name === 'ambulance-side') {
      width = 120; height = 64;
      // Side profile, facing right. The vehicle uses the same integer-pixel
      // vocabulary as the rooms; the travel scene owns position and suspension.
      p([[8, 10], [100, 10], [100, 15], [104, 15], [104, 20], [108, 20], [108, 25], [112, 25], [112, 29], [116, 29], [116, 34], [118, 34], [118, 52], [3, 52], [3, 18], [5, 18], [5, 13], [8, 13]], c.metalShade);
      p([[8, 13], [98, 13], [98, 16], [102, 16], [102, 21], [106, 21], [106, 26], [110, 26], [110, 30], [115, 30], [115, 35], [117, 35], [117, 50], [5, 50], [5, 19], [7, 19], [7, 14]], c.vehicleWhite);
      r(11, 8, 87, 2, c.vehicleWhite); r(8, 10, 93, 2, c.vehicleGray);
      r(7, 13, 71, 2, c.paper); r(5, 19, 2, 15, c.paper);
      r(7, 46, 108, 4, c.vehicleGray); r(7, 46, 105, 1, c.vehicleWhite);
      r(7, 50, 107, 3, c.metalShade); r(10, 50, 100, 1, c.vehicleGray);

      // The square patient compartment and sloped cab have a continuous stripe.
      r(77, 13, 2, 22, c.vehicleGray); r(78, 43, 1, 7, c.metalShade);
      p([[82, 15], [96, 15], [111, 31], [111, 34], [82, 34]], c.metalShade);
      p([[84, 16], [96, 16], [109, 31], [109, 32], [84, 32]], c.vehicleGray);
      r(87, 18, 3, 3, c.paper); r(89, 21, 3, 3, c.paper); r(91, 24, 3, 4, c.paper); r(94, 28, 5, 2, c.paper);
      r(81, 15, 1, 19, c.paper); r(111, 29, 4, 2, c.vehicleGray);
      r(4, 35, 112, 8, c.vehicleRed); r(6, 35, 108, 1, c.coral);
      r(5, 42, 111, 1, c.coralShade); r(78, 35, 1, 8, c.coralShade);
      r(81, 36, 5, 2, c.ink); r(87, 37, 10, 1, c.coralShade);
      r(99, 38, 2, 3, c.coralShade);

      // Equipment lockers, rear door latch, lights and bumpers.
      r(66, 24, 7, 8, c.vehicleGray); r(68, 26, 3, 6, c.vehicleWhite);
      r(70, 25, 1, 3, c.metalShade); r(44, 44, 23, 7, c.vehicleGray);
      r(46, 45, 8, 5, c.vehicleWhite); r(56, 45, 9, 5, c.vehicleWhite);
      r(12, 15, 2, 3, c.gold); r(73, 15, 2, 3, c.gold);
      r(111, 35, 4, 3, c.gold); r(3, 39, 3, 7, c.vehicleRed);
      r(2, 42, 3, 3, c.gold); r(116, 42, 3, 5, c.gold);
      r(3, 49, 9, 3, c.vehicleGray); r(1, 51, 11, 2, c.metalShade);
      r(107, 49, 11, 3, c.vehicleGray); r(108, 52, 11, 1, c.metalShade);

      // The beacon has two explicit states; no invisible clock or random phase.
      r(79, 6, 8, 3, c.metalShade); r(80, 3, 6, 3, options.live ? c.blue : c.metal);
      r(81, 3, 2, 2, options.live ? c.paper : c.blue);
      r(84, 4, 2, 2, options.live ? c.blueShade : c.metalShade);

      // Wheel discs are scanline masks, not antialiased canvas arcs. Four
      // phase-specific spoke sets keep the outline and ground contact stable.
      const phase = ((Math.floor(Number(options.frame) || 0) % 4) + 4) % 4;
      const disc = (cx, cy, radius, color) => {
        for (let dy = -radius; dy < radius; dy++) {
          const half = Math.floor(Math.sqrt(radius * radius - (dy + .5) * (dy + .5)));
          r(cx - half, cy + dy, half * 2, 1, color);
        }
      };
      for (const cx of [29, 94]) {
        disc(cx, 52, 12, c.vehicleGray);
        disc(cx, 53, 11, c.ink);
        disc(cx, 53, 6, c.metalShade);
        disc(cx, 53, 5, c.vehicleWhite);
        if (phase === 0) { r(cx - 1, 48, 2, 3, c.paper); r(cx + 2, 52, 3, 2, c.paper); r(cx - 1, 55, 2, 3, c.vehicleGray); r(cx - 5, 52, 3, 2, c.vehicleGray); }
        else if (phase === 1) { r(cx + 1, 49, 2, 2, c.paper); r(cx + 2, 54, 2, 2, c.paper); r(cx - 3, 55, 2, 2, c.vehicleGray); r(cx - 4, 50, 2, 2, c.vehicleGray); }
        else if (phase === 2) { r(cx - 1, 48, 2, 3, c.vehicleGray); r(cx + 2, 52, 3, 2, c.vehicleGray); r(cx - 1, 55, 2, 3, c.paper); r(cx - 5, 52, 3, 2, c.paper); }
        else { r(cx + 1, 49, 2, 2, c.vehicleGray); r(cx + 2, 54, 2, 2, c.vehicleGray); r(cx - 3, 55, 2, 2, c.paper); r(cx - 4, 50, 2, 2, c.paper); }
        r(cx - 1, 52, 2, 2, c.paper);
      }
    } else if (name === 'mounted-monitor') {
      width = 24; height = 24;
      r(10, 17, 4, 7, c.ink); r(11, 18, 2, 6, c.metalShade);
      r(1, 1, 22, 19, c.ink); r(2, 2, 20, 17, c.paper);
      r(3, 3, 16, 13, c.ink); r(4, 4, 14, 11, c.navyShade);
      r(4, 4, 14, 2, c.navy); r(20, 5, 1, 2, options.live ? c.green : c.metalShade);
      r(20, 9, 1, 2, c.metalShade); r(5, 17, 10, 1, c.metal);
      if (options.live) r(6, 11, 10, 1, c.mint);
    } else if (name === 'tablet') {
      width = 24; height = 18;
      r(1, 1, 22, 16, c.ink); r(2, 2, 20, 14, c.navy); r(3, 3, 17, 12, c.paper);
      r(5, 5, 11, 1, c.mintDark); r(5, 8, 13, 1, c.metalShade); r(5, 11, 8, 1, c.metalShade); r(21, 8, 1, 3, c.metal);
    } else if (name === 'monitor') {
      height = 38;
      r(10, 21, 4, 13, c.ink); r(11, 22, 2, 10, c.metal);
      r(4, 33, 16, 2, c.ink); r(3, 35, 4, 3, c.ink); r(17, 35, 4, 3, c.ink);
      r(1, 3, 22, 19, c.ink); r(2, 4, 20, 17, c.paper);
      r(3, 5, 16, 13, c.ink); r(4, 6, 14, 11, c.navyShade);
      r(4, 6, 14, 2, c.navy); r(20, 7, 1, 2, options.live ? c.green : c.metalShade);
      r(20, 11, 1, 2, c.metalShade); r(5, 19, 10, 1, c.metal);
      if (options.live) r(6, 13, 10, 1, c.mint);
    } else if (name === 'cart' || name === 'equipment' || name === 'care') {
      width = 28; height = 33;
      r(3, 11, 22, 19, c.ink); r(4, 12, 20, 16, c.paper);
      r(20, 12, 4, 16, c.metal); r(4, 19, 16, 1, c.metalShade); r(4, 25, 16, 1, c.metalShade);
      r(9, 15, 5, 1, c.inkSoft); r(9, 22, 5, 1, c.inkSoft);
      r(1, 10, 26, 3, c.ink); r(2, 10, 24, 2, c.cream);
      r(5, 29, 4, 4, c.ink); r(20, 29, 4, 4, c.ink);
      r(6, 3, 14, 8, c.ink); r(7, 4, 12, 6, c.coral); r(10, 1, 6, 3, c.ink); r(11, 2, 4, 1, c.cream);
      s.cross(11, 5, c.paper, 5);
      r(22, 5, 3, 5, c.ink); r(23, 6, 1, 4, c.mint);
    } else if (name === 'plant') {
      width = 20; height = 29;
      r(5, 20, 12, 7, c.ink); r(6, 27, 10, 2, c.ink); r(6, 21, 10, 6, c.coral); r(7, 27, 8, 1, c.coralShade);
      r(4, 19, 14, 3, c.ink); r(5, 20, 12, 1, c.pink);
      r(10, 7, 2, 13, c.greenShade);
      p([[10, 12], [4, 11], [1, 6], [7, 6], [11, 10]], c.ink);
      p([[9, 11], [4, 10], [3, 7], [7, 7], [10, 10]], c.green);
      p([[11, 9], [10, 3], [14, 0], [18, 2], [17, 7]], c.ink);
      p([[12, 8], [11, 4], [14, 1], [17, 3], [16, 6]], c.green);
      p([[11, 17], [13, 11], [18, 9], [20, 13], [17, 17]], c.ink);
      p([[12, 16], [14, 12], [17, 11], [19, 13], [16, 16]], c.mint);
      p([[10, 18], [5, 17], [2, 13], [7, 13], [11, 16]], c.ink);
      p([[9, 17], [5, 16], [4, 14], [7, 14], [10, 16]], c.green);
    } else if (name === 'radio') {
      width = 14; height = 23;
      r(3, 0, 2, 7, c.ink); r(2, 7, 11, 16, c.ink); r(3, 8, 9, 14, c.navy);
      r(5, 5, 3, 2, c.ink); r(6, 6, 1, 1, c.gold);
      r(4, 10, 7, 5, c.ink); r(5, 11, 5, 3, c.mintLight);
      r(4, 17, 7, 1, c.metal); r(4, 19, 7, 1, c.metal); r(10, 8, 1, 1, c.coral);
    } else if (name === 'chart' || name === 'handoff' || name === 'results') {
      width = 20; height = 28;
      r(2, 2, 17, 26, c.ink); r(3, 3, 15, 24, c.gold); r(4, 5, 13, 20, c.paper);
      r(7, 0, 8, 5, c.ink); r(8, 1, 6, 3, c.metal); r(9, 2, 4, 1, c.paper);
      s.cross(6, 8, c.coral, 5); r(6, 15, 9, 1, c.inkSoft); r(6, 18, 9, 1, c.inkSoft); r(6, 21, 6, 1, c.inkSoft);
    } else if (name === 'tests') {
      width = 24; height = 27;
      r(3, 4, 7, 17, c.ink); r(4, 5, 5, 15, c.paper); r(4, 13, 5, 7, c.coral);
      r(2, 2, 9, 4, c.ink); r(3, 3, 7, 2, c.coralShade);
      r(14, 4, 7, 17, c.ink); r(15, 5, 5, 15, c.paper); r(15, 14, 5, 6, c.gold);
      r(13, 2, 9, 4, c.ink); r(14, 3, 7, 2, c.blue);
      r(1, 19, 22, 2, c.ink); r(2, 21, 2, 5, c.ink); r(20, 21, 2, 5, c.ink);
      r(1, 25, 22, 2, c.ink); r(2, 25, 20, 1, c.metal);
    } else if (name === 'cabinet') {
      width = 28; height = 38;
      r(1, 2, 26, 36, c.ink); r(2, 3, 24, 34, c.metalShade); r(3, 4, 21, 31, c.mintLight);
      r(13, 4, 1, 31, c.inkSoft); r(10, 16, 1, 5, c.ink); r(16, 16, 1, 5, c.ink);
      r(3, 5, 9, 1, c.paper); r(15, 5, 8, 1, c.paper); r(5, 30, 5, 1, c.mintDark); r(17, 30, 5, 1, c.mintDark);
    } else if (name === 'desk' || name === 'dispatch') {
      width = 50; height = 37;
      p([[1, 16], [20, 6], [49, 21], [30, 31]], c.ink);
      p([[1, 17], [30, 31], [30, 37], [1, 23]], c.ink);
      p([[30, 31], [49, 21], [49, 27], [30, 37]], c.ink);
      p([[2, 17], [30, 30], [47, 21], [20, 7]], c.cream);
      p([[2, 19], [29, 32], [29, 35], [2, 22]], c.gold);
      p([[31, 31], [48, 23], [48, 26], [31, 35]], c.mintDark);
      r(18, 1, 19, 14, c.ink); r(19, 2, 17, 12, c.metal); r(20, 3, 15, 9, c.navy);
      r(22, 5, 10, 1, c.mintLight); r(22, 7, 8, 1, c.mint); r(22, 9, 11, 1, c.mint);
      r(26, 14, 2, 3, c.ink); r(22, 17, 10, 1, c.ink);
      p([[20, 19], [27, 22], [24, 24], [17, 20]], c.metalShade);
      p([[8, 14], [14, 11], [19, 14], [13, 17]], c.paper);
      r(40, 14, 6, 10, c.ink); r(41, 16, 4, 7, c.navy); r(41, 17, 3, 2, c.mintLight); r(41, 10, 1, 5, c.ink);
    } else return null;
    return { pixels: s.pixels, width, height, anchorX: Math.floor(width / 2), anchorY: height };
  }

  function paint(ctx, image, x, y, options = {}) {
    if (!ctx || !image || typeof ctx.fillRect !== 'function') return false;
    const scale = Math.max(1, Math.floor(Number(options.scale) || 1));
    const left = Math.round(x) - image.anchorX * scale, top = Math.round(y) - image.anchorY * scale;
    let color = null;
    for (const pixel of image.pixels) {
      if (pixel.color !== color) { color = pixel.color; ctx.fillStyle = color; }
      ctx.fillRect(left + pixel.x * scale, top + pixel.y * scale, pixel.w * scale, pixel.h * scale);
    }
    return true;
  }
  function drawPerson(ctx, x, y, options = {}) { return paint(ctx, person(options), x, y, options); }
  function drawPatient(ctx, x, y, options = {}) {
    if (window.PulsePatientArt) return window.PulsePatientArt.drawWorld(ctx, x, y, { ageBand: options.variant === 'infant' ? 'infant' : options.variant === 'child' ? 'child' : 'adult', ...options });
    return paint(ctx, patient(options), x, y, options);
  }
  function drawProp(ctx, name, x, y, options = {}) {
    if (name === 'patient' || name === 'bed') return drawPatient(ctx, x, y, options);
    return paint(ctx, prop(name, options), x, y, options);
  }

  const iconCache = new Map();
  function icon(name) {
    const names = ['person', 'lead', 'assessment', 'airway', 'treatment', 'team', 'patient', 'monitor', 'equipment', 'care', 'tests', 'results', 'handoff', 'chart', 'radio', 'dispatch', 'plant', 'cabinet'];
    const key = names.includes(name) ? name : 'chart';
    if (iconCache.has(key)) return iconCache.get(key);
    const pixels = [];
    const ctx = { fillStyle: '', fillRect(x, y, w, h) { pixels.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${this.fillStyle}"/>`); } };
    if (window.PulsePatientArt?.drawClinician && ['assessment', 'airway', 'treatment', 'team'].includes(key)) {
      const roles = key === 'team' ? ['assessment', 'airway', 'treatment'] : [key];
      roles.forEach((role, i) => window.PulsePatientArt.drawClinician(ctx, 24 + i * 42, 100, { role, frame: 0 }));
      const svg = `<svg class="pixel-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${roles.length === 3 ? 132 : 48} 100" aria-hidden="true" role="presentation" focusable="false" shape-rendering="crispEdges">${pixels.join('')}</svg>`;
      iconCache.set(key, svg); return svg;
    }
    if (key === 'team') {
      drawPerson(ctx, 16, 46, { role: 'assessment' });
      drawPerson(ctx, 48, 46, { role: 'airway' });
      drawPerson(ctx, 32, 60, { role: 'treatment' });
    } else if (key === 'person' || uniforms[key]) drawPerson(ctx, 32, 63, { role: key === 'person' ? 'lead' : key, scale: 2 });
    else if (key === 'patient') drawPatient(ctx, 32, 57);
    else {
      const image = prop(key), scale = image && image.width <= 28 && image.height <= 29 ? 2 : 1;
      if (image) paint(ctx, image, 32, Math.floor((64 + image.height * scale) / 2), { scale });
    }
    const svg = `<svg class="pixel-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" role="presentation" focusable="false" shape-rendering="crispEdges">${pixels.join('')}</svg>`;
    iconCache.set(key, svg); return svg;
  }

  window.PulsePixel = Object.freeze({ palette, uniforms, drawPerson, drawPatient, drawProp, icon,
    bounds: Object.freeze({ person: { width: 20, height: 31 }, patient: { width: 58, height: 48 }, 'ambulance-side': { width: 120, height: 64 } }) });
})();
