(function () {
  'use strict';
  const model = window.PulsePatientModel, art = window.PulsePatientArt;
  if (!model || !art) return;
  const $ = id => document.getElementById(id), form = $('patient-controls'), hero = $('patient-preview'), grid = $('template-grid'), button = $('pause-preview');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const templates = model.sexes.flatMap(sex => model.ageBands.map(band => model.resolve({ ageBand: band.id, sex, ageYears: band.exampleAge, skinTone: 'medium' })));
  let paused = false, raf = null, elapsed = 0, last = null, lastPaint = -1, statusTimer = null;
  const label = id => model.ageBands.find(band => band.id === id)?.label || id;
  grid.innerHTML = templates.map(p => `<figure class="template-card" data-template="${p.templateId}"><button type="button" data-template="${p.templateId}" aria-label="Preview ${label(p.ageBand).toLowerCase()} ${p.sex} template"><canvas width="256" height="288" aria-hidden="true"></canvas><span class="template-caption"><strong>${label(p.ageBand)}</strong><span>${p.sex === 'unspecified' ? 'Unspecified sex' : p.sex === 'female' ? 'Female' : 'Male'}</span></span></button></figure>`).join('');
  const cards = [...grid.querySelectorAll('.template-card')];
  function values() {
    const data = new FormData(form), options = Object.fromEntries(data.entries());
    const profile = model.resolve({ ageBand: options.ageBand, sex: options.sex, skinTone: options.skinTone, hair: options.hair === 'template' ? undefined : options.hair });
    return { ...profile, pose: options.pose, breathing: options.breathing, expression: options.expression, skinState: options.skinState,
      devices: { nasalCannula: data.has('nasalCannula'), oxygenMask: data.has('oxygenMask'), iv: data.has('iv'), ecg: data.has('ecg') } };
  }
  function templateOptions(profile, options, frame = 0) {
    return { ...profile, skinTone: options.skinTone, pose: options.pose, breathing: options.breathing, expression: options.expression, skinState: options.skinState, devices: options.devices, frame };
  }
  function draw() {
    const options = values(), frame = reduced.matches ? 0 : Math.floor(elapsed * 4), ctx = hero.getContext('2d');
    ctx.clearRect(0, 0, hero.width, hero.height); ctx.imageSmoothingEnabled = false;
    art.drawPortrait(ctx, hero.width / 2, hero.height, { ...options, frame, scale: 3 });
    hero.setAttribute('aria-label', `${label(options.ageBand)} ${options.sex} patient, ${options.pose} pose`);
    $('template-id').textContent = options.templateId;
    $('preview-description').textContent = `${label(options.ageBand)} · ${options.sex}`;
    cards.forEach((card, i) => { const canvas = card.querySelector('canvas'), c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); c.imageSmoothingEnabled = false; art.drawPortrait(c, 128, 288, { ...templateOptions(templates[i], options, frame), scale: 2 }); card.classList.toggle('is-selected', templates[i].templateId === options.templateId); });
  }
  function sync() {
    button.disabled = reduced.matches;
    button.textContent = reduced.matches ? 'Motion reduced' : paused ? 'Resume preview' : 'Pause preview';
    button.setAttribute('aria-pressed', String(paused || reduced.matches));
    if (paused || reduced.matches || document.hidden) { if (raf !== null) cancelAnimationFrame(raf); raf = null; last = null; }
    else if (raf === null) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = null;
    if (paused || reduced.matches || document.hidden) { last = null; return; }
    if (last !== null) elapsed += Math.min(.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (now - lastPaint > 120) { lastPaint = now; draw(); }
    raf = requestAnimationFrame(tick);
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', event => { if (event.target.name === 'oxygenMask' && event.target.checked) form.elements.nasalCannula.checked = false; if (event.target.name === 'nasalCannula' && event.target.checked) form.elements.oxygenMask.checked = false; draw(); });
  grid.addEventListener('click', event => { const target = event.target.closest('button[data-template]'); if (!target) return; const profile = templates.find(p => p.templateId === target.dataset.template); if (!profile) return; form.elements.ageBand.value = profile.ageBand; form.elements.sex.value = profile.sex; form.elements.hair.value = 'template'; draw(); hero.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' }); });
  button.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener?.('change', () => { sync(); draw(); });
  document.addEventListener('visibilitychange', sync);
  function notify(message) { $('studio-status').textContent = message; clearTimeout(statusTimer); statusTimer = setTimeout(() => { $('studio-status').textContent = ''; }, 3500); }
  function download(blob, name) { const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); }
  $('export-sheet').addEventListener('click', () => {
    const options = values(), canvas = document.createElement('canvas'); canvas.width = 128 * 7; canvas.height = 144 * 3;
    const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
    templates.forEach((profile, index) => art.drawPortrait(ctx, (index % 7) * 128 + 64, (Math.floor(index / 7) + 1) * 144, templateOptions(profile, options)));
    canvas.toBlob(blob => { if (!blob) return notify('The sprite sheet could not be exported.'); download(blob, `pulsecase-patients-${options.pose}.png`); notify('Patient sprite sheet downloaded.'); }, 'image/png');
  });
  $('export-manifest').addEventListener('click', () => {
    const options = values();
    const manifest = { schema: 'pulsecase.patient-sheet.v1', image: `pulsecase-patients-${options.pose}.png`, width: 896, height: 432, cell: art.bounds.portrait, pose: options.pose, frame: 0,
      templates: templates.map((profile, index) => ({ ...profile, ...templateOptions(profile, options), x: index % 7 * 128, y: Math.floor(index / 7) * 144, ...art.describe(templateOptions(profile, options)) })) };
    download(new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' }), `pulsecase-patients-${options.pose}.json`); notify('Sprite layout and attachment anchors downloaded.');
  });
  window.addEventListener('pagehide', () => { if (raf !== null) cancelAnimationFrame(raf); raf = null; last = null; });
  window.addEventListener('pageshow', sync);
  draw(); sync();
})();
