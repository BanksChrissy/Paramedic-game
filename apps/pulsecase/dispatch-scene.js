/* Dispatch owns one visual travel instance. It never starts the clinical clock. */
(function () {
  'use strict';
  let instance = null, manualPaused = false;
  function mount(canvas, options = {}) {
    // Replacing a canvas is a presentation remount, so retain its manual pause.
    if (instance) { manualPaused = instance.inspect().paused; instance.destroy(); instance = null; }
    if (typeof window.PulseTravelScene?.create !== 'function') return false;
    if (typeof options.paused === 'boolean') manualPaused = options.paused;
    instance = window.PulseTravelScene.create(canvas, {
      theme: 'suburban', speed: 96, direction: 'right', vehicle: 'ambulance-side',
      label: 'Side-view pixel ambulance travelling along a looping road while you review the dispatch notes.',
      ...options, paused: manualPaused
    });
    return !!instance;
  }
  function unmount(options = {}) {
    if (instance) { manualPaused = instance.inspect().paused; instance.destroy(); instance = null; }
    if (!options.preservePaused) manualPaused = false;
  }
  function setPaused(value) {
    manualPaused = !!value;
    return instance ? instance.setPaused(manualPaused) : false;
  }
  function inspect() { return instance ? instance.inspect() : { mounted: false, paused: manualPaused, reducedMotion: false, hidden: false, running: false }; }
  const api = { mount, unmount, setPaused, inspect };
  window.DispatchScene = api;
  window.PulseDispatchScene = api;
})();
