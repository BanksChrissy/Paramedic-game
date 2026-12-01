/* Pulse//Case study library. Case content stays separate from selection and progress. */
(function () {
  'use strict';

  const STORAGE_KEY = 'pulsecase.study.progress.v1';
  const PAGE_SIZE = 12;
  const state = { selection: 'unknown', category: 'all', status: 'all', query: '', page: 0, lastCaseId: null, sessionOnly: false };
  const recorded = new WeakSet();
  const arrowIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 18 18 6M6 6h12v12"/></svg>';
  const html = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const text = value => typeof value === 'string' ? value : '';
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const time = seconds => {
    const value = Math.max(0, Math.floor(finite(seconds)));
    return String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');
  };
  const legacyCategories = { c1: ['respiratory', 'Respiratory'], c2: ['metabolic', 'Metabolic'], c3: ['trauma', 'Trauma'], c4: ['cardiac', 'Cardiac'], c5: ['metabolic', 'Metabolic'], c6: ['infection', 'Infection'] };
  const titleCase = value => String(value).replace(/[_-]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());

  function allCases() {
    const list = typeof CASES !== 'undefined' ? CASES : window.PULSE_CASES;
    return Array.isArray(list) ? list.filter(c => c && typeof c.id === 'string' && c.playable !== false) : [];
  }
  function categoryFor(c) {
    const fallback = legacyCategories[c.id] || ['general', 'General'];
    return { id: text(c.category) || fallback[0], label: text(c.categoryLabel) || (c.category ? titleCase(c.category) : fallback[1]) };
  }
  function currentMode() { return typeof mode !== 'undefined' && mode === 'rush' ? 'rush' : 'study'; }
  function safeURL(value) {
    try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch (_) { return ''; }
  }
  function loadProgress() {
    const clean = { version: 1, cases: {} };
    let serialized;
    try { serialized = window.localStorage.getItem(STORAGE_KEY); }
    catch (_) { state.sessionOnly = true; return clean; }
    try {
      const saved = JSON.parse(serialized || 'null');
      if (!saved || saved.version !== 1 || !saved.cases || typeof saved.cases !== 'object' || Array.isArray(saved.cases)) return clean;
      Object.entries(saved.cases).slice(0, 500).forEach(([id, item]) => {
        if (!/^[A-Za-z0-9_-]+$/.test(id) || ['__proto__', 'constructor', 'prototype'].includes(id)) return;
        if (!item || typeof item !== 'object' || !Number.isFinite(item.attempts) || item.attempts < 1) return;
        clean.cases[id] = {
          attempts: Math.min(100000, Math.floor(item.attempts)),
          bestScore: Math.max(0, finite(item.bestScore)),
          last: item.last && typeof item.last === 'object' ? {
            at: text(item.last.at), status: item.last.status === 'completed' ? 'completed' : 'review',
            score: Math.max(0, finite(item.last.score)), elapsed: Math.max(0, finite(item.last.elapsed)),
            mode: item.last.mode === 'rush' ? 'rush' : 'study',
            revealed: !!item.last.revealed, goalsMet: Math.max(0, finite(item.last.goalsMet)),
            goalCount: Math.max(0, finite(item.last.goalCount)), errorCount: Math.max(0, finite(item.last.errorCount))
          } : { status: 'review' }
        };
      });
    } catch (_) { /* A corrupt record starts fresh; storage may still be usable. */ }
    return clean;
  }
  const progress = loadProgress();
  function saveProgress() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); state.sessionOnly = false; }
    catch (_) { state.sessionOnly = true; }
  }
  function progressFor(id) { return progress.cases[id] || null; }
  function statusFor(id) {
    const item = progressFor(id);
    return !item ? 'new' : item.last?.status === 'completed' ? 'completed' : 'review';
  }
  function visibleCases(list = allCases()) {
    const query = state.query.trim().toLowerCase();
    return list.filter(c => {
      if (!c || c.playable === false) return false;
      const category = categoryFor(c);
      if (state.category !== 'all' && category.id !== state.category) return false;
      if (state.status !== 'all' && statusFor(c.id) !== state.status) return false;
      // Never search hidden diagnosis, teaching text, or internal case titles in unknown mode.
      const fields = [c.chief, c.patient, c.dispatch, c.report, category.label, c.ageGroup];
      if (state.selection === 'focused') fields.push(c.dx);
      return !query || fields.map(text).join(' ').toLowerCase().includes(query);
    });
  }
  function displayTitle(c) { return state.selection === 'focused' ? (text(c.dx) || text(c.chief)) : (text(c.chief) || 'Patient assessment'); }
  function caseCard(c, index) {
    const category = categoryFor(c), item = progressFor(c.id), status = statusFor(c.id);
    const statusLabel = { new: 'New', completed: 'Practice targets met', review: 'Review needed' }[status];
    const report = text(c.dispatch) || text(c.report) || text(c.arrival);
    const group = /resp|airway/i.test(category.id) ? 'respiratory' : /card|vasc/i.test(category.id) ? 'cardiac' : /neuro/i.test(category.id) ? 'neurologic' : /metab|endo/i.test(category.id) ? 'metabolic' : /trauma/i.test(category.id) ? 'trauma' : 'general';
    return `<article class="study-card" data-group="${group}">
      <div class="study-card-top"><span class="study-case-number">CASE ${String(index + 1).padStart(2, '0')}</span><span class="study-case-status study-case-status-${status}">${statusLabel}</span></div>
      <div class="study-card-category">${html(category.label)}${c.ageGroup ? ' <span>· ' + html(titleCase(c.ageGroup)) + '</span>' : ''}</div>
      <h3>${html(displayTitle(c))}</h3>
      <p class="study-patient">${html(c.patient)}</p>
      <p class="study-dispatch">${html(report)}</p>
      <div class="study-card-bottom"><span>${item ? item.attempts + (item.attempts === 1 ? ' attempt' : ' attempts') : 'Not attempted'}</span><button type="button" data-case="${html(c.id)}" onclick="StudyLibrary.launch(this.dataset.case)" aria-label="Start case ${index + 1}: ${html(displayTitle(c))}">View call <span class="study-enter-icon" aria-hidden="true">+</span></button></div>
    </article>`;
  }
  function resultsHTML(list) {
    const cases = allCases();
    if (!list.length) return `<div class="study-empty"><h3>No matching cases</h3><p>Try a different complaint, category, or progress filter.</p><button type="button" class="study-secondary" onclick="StudyLibrary.resetFilters()">Reset filters</button></div>`;
    state.page = Math.max(0, Math.min(state.page, Math.ceil(list.length / PAGE_SIZE) - 1));
    return list.slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE).map(c => caseCard(c, Math.max(0, cases.findIndex(item => item.id === c.id)))).join('');
  }
  function paginationHTML(list) {
    const pages = Math.ceil(list.length / PAGE_SIZE);
    if (pages < 2) return '';
    state.page = Math.max(0, Math.min(state.page, pages - 1));
    return `<nav class="study-pagination" aria-label="Case library pages"><span>Showing ${state.page * PAGE_SIZE + 1}–${Math.min((state.page + 1) * PAGE_SIZE, list.length)} of ${list.length}</span><div><button type="button" class="study-secondary" ${state.page === 0 ? 'disabled' : ''} onclick="StudyLibrary.setPage(${state.page - 1})">Previous</button><span aria-live="polite">Page ${state.page + 1} / ${pages}</span><button type="button" class="study-secondary" ${state.page >= pages - 1 ? 'disabled' : ''} onclick="StudyLibrary.setPage(${state.page + 1})">Next</button></div></nav>`;
  }
  function renderHome() {
    const cases = allCases();
    const categories = Array.from(new Map(cases.map(c => { const category = categoryFor(c); return [category.id, category]; })).values()).sort((a, b) => a.label.localeCompare(b.label));
    if (state.category !== 'all' && !categories.some(c => c.id === state.category)) state.category = 'all';
    const visible = visibleCases(cases), attempted = cases.filter(c => progressFor(c.id)).length, reviews = cases.filter(c => statusFor(c.id) === 'review').length;
    const focused = state.selection === 'focused', study = currentMode() === 'study';
    return `<div class="study-shell">
      <header class="appbar study-appbar"><div class="inner"><div class="brand">PULSE<span class="slash">//</span>CASE<small>PARAMEDIC FIELD SIM</small></div><span class="study-build"><span class="study-build-cross" aria-hidden="true">+</span> ${cases.length} PLAYABLE CASES</span></div></header>
      <main class="study-home">
        <section class="study-intro" aria-labelledby="study-title">
          <div class="dispatch-intro-copy"><span class="study-kicker">BAY 04 · READY FOR DISPATCH</span><h1 id="study-title">Your next call.</h1><p>Read your dispatch. Assess your patient, make your decisions, and see what changes.</p><div class="dispatch-how"><span>2.5D world</span><span>Touch + keyboard</span><span>${cases.length} encounters</span></div></div>
          <div class="dispatch-art" aria-hidden="true"><div class="dispatch-art-window"><i></i><i></i></div><div class="dispatch-art-floor"></div><span class="dispatch-pixel-sprite dispatch-paramedic"></span><span class="dispatch-pixel-sprite dispatch-partner"></span><span class="dispatch-pixel-sprite dispatch-monitor"></span><span class="dispatch-art-label">ON SHIFT</span><div class="dispatch-art-cross">+</div></div>
          <div class="study-progress"><span class="study-progress-label">YOUR PRACTICE RECORD</span><b>${attempted}<span> / ${cases.length}</span></b><span>cases attempted${reviews ? ' · ' + reviews + ' to review' : ''}</span></div>
        </section>
        <section class="study-setup" aria-label="Session settings">
          <div class="study-selection"><div class="study-setting-label">CASE SELECTION</div><div class="study-segment" role="group" aria-label="Case selection mode"><button type="button" class="${!focused ? 'is-selected' : ''}" aria-pressed="${!focused}" onclick="StudyLibrary.setSelectionMode('unknown')">Unknown patient</button><button type="button" class="${focused ? 'is-selected' : ''}" aria-pressed="${focused}" onclick="StudyLibrary.setSelectionMode('focused')">Focused study</button></div><p>${focused ? 'Pathologies are visible before you start.' : 'The diagnosis stays hidden until the debrief.'}</p></div>
          <div class="study-pace"><div class="study-setting-label">SESSION MODE</div><div class="study-segment" role="group" aria-label="Session mode"><button type="button" class="${study ? 'is-selected' : ''}" aria-pressed="${study}" onclick="chooseMode('study')">Study <span>0.85×</span></button><button type="button" class="${!study ? 'is-selected' : ''}" aria-pressed="${!study}" onclick="chooseMode('rush')">Challenge <span>2.2×</span></button></div><p>${study ? 'Measured pace. Clinical consequences, no trap events.' : 'Faster pace. Mara’s trap consequences are active.'}</p></div>
          <button type="button" class="study-random" id="study-random" onclick="StudyLibrary.startRandom()" ${!visible.length ? 'disabled' : ''}><span>Start a shift</span><b class="study-shift-icon" aria-hidden="true">+</b><small id="study-random-count">From ${visible.length} matching ${visible.length === 1 ? 'case' : 'cases'}</small></button>
        </section>
        <section class="study-bank" aria-labelledby="study-bank-heading"><div class="study-bank-heading"><div><span class="study-kicker">CHOOSE YOUR CALL</span><h2 id="study-bank-heading">${focused ? 'Pathology bank' : 'Available encounters'}</h2></div><span id="study-visible-count" aria-live="polite">${visible.length} of ${cases.length} cases</span></div>
          <div class="study-filters"><label class="study-search"><span>SEARCH</span><input id="study-search" type="search" value="${html(state.query)}" placeholder="${focused ? 'Pathology or presenting complaint' : 'Presenting complaint'}" aria-label="${focused ? 'Search pathologies and complaints' : 'Search presenting complaints'}" autocomplete="off" oninput="StudyLibrary.setSearch(this.value)"></label>
            <label><span>CATEGORY</span><select aria-label="Filter by category" onchange="StudyLibrary.setCategory(this.value)"><option value="all">All categories</option>${categories.map(c => `<option value="${html(c.id)}" ${state.category === c.id ? 'selected' : ''}>${html(c.label)}</option>`).join('')}</select></label>
            <label><span>PROGRESS</span><select aria-label="Filter by progress" onchange="StudyLibrary.setStatus(this.value)">${[['all', 'All cases'], ['new', 'Not attempted'], ['review', 'Review needed'], ['completed', 'Practice targets met']].map(([id, label]) => `<option value="${id}" ${state.status === id ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
          </div>
          <div id="study-pagination">${paginationHTML(visible)}</div>
          <div class="study-case-grid" id="study-case-grid">${resultsHTML(visible)}</div>
        </section>
        <footer class="study-footer"><span>Fictional patients · authored clinical responses · practice and review</span><span>${state.sessionOnly ? 'Progress is kept for this session only.' : 'Progress is saved on this device.'}</span></footer>
      </main>
    </div>`;
  }
  function refresh() { if (typeof render === 'function') render(); }
  function refreshResults() {
    const list = visibleCases(), grid = document.getElementById('study-case-grid');
    if (!grid) return;
    grid.innerHTML = resultsHTML(list);
    const pagination = document.getElementById('study-pagination');
    if (pagination) pagination.innerHTML = paginationHTML(list);
    const count = document.getElementById('study-visible-count'), random = document.getElementById('study-random'), randomCount = document.getElementById('study-random-count');
    if (count) count.textContent = list.length + ' of ' + allCases().length + ' cases';
    if (random) random.disabled = list.length === 0;
    if (randomCount) randomCount.textContent = 'From ' + list.length + ' matching ' + (list.length === 1 ? 'case' : 'cases');
  }
  function setSelectionMode(value) {
    if (!['unknown', 'focused'].includes(value)) return;
    if (state.selection !== value) state.query = '';
    state.selection = value;
    state.page = 0;
    refresh();
  }
  function setCategory(value) { state.category = String(value); state.page = 0; refreshResults(); }
  function setStatus(value) { state.status = ['all', 'new', 'review', 'completed'].includes(value) ? value : 'all'; state.page = 0; refreshResults(); }
  function setSearch(value) { state.query = String(value).slice(0, 180); state.page = 0; refreshResults(); }
  function setPage(value) { state.page = Math.max(0, Math.min(Math.floor(Number(value) || 0), Math.max(0, Math.ceil(visibleCases().length / PAGE_SIZE) - 1))); refreshResults(); }
  function resetFilters() { state.category = 'all'; state.status = 'all'; state.query = ''; state.page = 0; refresh(); }
  function pickCase(cases) {
    const candidates = visibleCases(Array.isArray(cases) ? cases : allCases());
    if (!candidates.length) return null;
    const withoutPrevious = candidates.filter(c => c.id !== state.lastCaseId);
    const pool = withoutPrevious.length ? withoutPrevious : candidates;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    state.lastCaseId = selected.id;
    return selected;
  }
  function startRandom() {
    if (!visibleCases().length) return;
    if (typeof startCase === 'function') startCase();
  }
  function launch(id) {
    const selected = allCases().find(c => c.id === id);
    if (!selected) return;
    state.lastCaseId = id;
    if (typeof startCase === 'function') startCase(id);
  }
  function goalAccepted(game, c, goal) {
    if (typeof g !== 'undefined' && g === game && typeof goalDone === 'function') return !!goalDone(goal);
    const performed = Array.isArray(game.effectiveActions) ? game.effectiveActions : (game.performed || []);
    const options = Array.isArray(c.goalOptions?.[goal]) ? c.goalOptions[goal] : [goal];
    return performed.some(id => id === goal || options.includes(id));
  }
  function evidence(game, c) {
    const summary = typeof g !== 'undefined' && g === game && typeof studyObjectiveSummary === 'function' ? studyObjectiveSummary(c) : null;
    const goals = Array.isArray(c.goals) ? c.goals : [];
    const checks = Array.isArray(c.assessmentTargets) ? c.assessmentTargets : [];
    const tests = Array.isArray(c.testTargets) ? c.testTargets : [];
    const observations = Array.isArray(game.observations) ? game.observations : [];
    const seen = new Set(observations.map(o => o.id));
    const ready = id => {
      const samples = Array.isArray(game.testHistory?.[id]) ? game.testHistory[id] : game.ordered?.[id] ? [game.ordered[id]] : [];
      return samples.some(sample => finite(sample.ready, Infinity) <= finite(game.time));
    };
    const reassessments = Array.isArray(game.reassessments) ? game.reassessments.filter(item => item.afterTreatment) : [];
    return {
      goals,
      goalHits: summary?.care?.items ? summary.care.items.filter(item => item.met).map(item => item.id) : goals.filter(goal => goalAccepted(game, c, goal)),
      checks, checkHits: summary?.assessments?.items ? summary.assessments.items.filter(item => item.met).map(item => item.id) : checks.filter(id => seen.has(id)),
      tests, testHits: summary?.tests?.items ? summary.tests.items.filter(item => item.met).map(item => item.id) : tests.filter(ready),
      reassessments: summary?.reassessment?.events || reassessments,
      reassessmentMet: summary?.reassessment ? !!summary.reassessment.met : reassessments.length > 0,
      handoffMet: summary?.handoff ? !!summary.handoff.met : game.finishReason === 'handoff' && !!text(game.workingDx).trim()
    };
  }
  function recordCompletion(game, c) {
    if (!game || !c || !game.finished || recorded.has(game)) return progressFor(c?.id);
    const review = evidence(game, c);
    const errors = Array.isArray(game.errors) ? game.errors.length : 0;
    const completed = !['collapse', 'operator_fatal'].includes(game.finishReason) && errors === 0 && review.goalHits.length === review.goals.length && review.checkHits.length === review.checks.length && review.testHits.length === review.tests.length && review.reassessmentMet && review.handoffMet;
    const previous = progressFor(c.id);
    const entry = {
      attempts: Math.min(100000, (previous?.attempts || 0) + 1),
      bestScore: Math.max(previous?.bestScore || 0, finite(game.score)),
      last: { at: new Date().toISOString(), status: completed ? 'completed' : 'review', score: Math.max(0, finite(game.score)), elapsed: Math.max(0, finite(game.time)), mode: game.mode === 'rush' ? 'rush' : 'study', revealed: !!game.studyTopicRevealed, goalsMet: review.goalHits.length, goalCount: review.goals.length, errorCount: errors }
    };
    progress.cases[c.id] = entry;
    recorded.add(game);
    saveProgress();
    return entry;
  }
  function findingLabel(id, kind) {
    const items = kind === 'test' ? (typeof TESTS !== 'undefined' ? TESTS : []) : (typeof ASSESS !== 'undefined' ? ASSESS : []);
    return items.find(item => item.id === id)?.label || titleCase(id);
  }
  function evidenceList(targets, hits, kind) {
    if (!targets.length) return '<p class="study-review-note">No specific targets assigned for this case.</p>';
    return '<ul class="study-evidence-list">' + targets.map(id => `<li class="${hits.includes(id) ? 'is-met' : 'is-missing'}"><span aria-hidden="true">${hits.includes(id) ? '✓' : '—'}</span><span>${html(findingLabel(id, kind))}<small>${hits.includes(id) ? kind === 'test' ? 'Result returned' : 'Finding recorded' : 'Not demonstrated'}</small></span></li>`).join('') + '</ul>';
  }
  function debriefPanel(game, c) {
    if (!game || !c) return '';
    const review = evidence(game, c), item = progressFor(c.id);
    const accepted = Array.isArray(game.actionHistory) ? game.actionHistory.filter(action => action.accepted && !action.harm) : [];
    const sources = [];
    (Array.isArray(c.sources) ? c.sources : []).forEach(source => {
      const url = safeURL(typeof source === 'string' ? source : source?.url || source?.href);
      if (url && !sources.some(item => item.url === url)) sources.push({ url, label: typeof source === 'string' ? new URL(url).hostname : (text(source.title) || text(source.label) || new URL(url).hostname) });
    });
    const objectives = Array.isArray(c.studyObjectives) ? c.studyObjectives.filter(value => typeof value === 'string') : [];
    const followUpTargets = Array.isArray(c.reassessmentTargets) ? c.reassessmentTargets : [];
    return `<section class="study-review panel padded" aria-labelledby="study-review-title"><div class="study-review-header"><div><span class="study-kicker">STUDY RECORD</span><h2 id="study-review-title">Evidence from this run</h2></div><span class="study-case-status study-case-status-${item?.last?.status || 'review'}">${item?.last?.status === 'completed' ? 'Practice targets met' : 'Review needed'}</span></div>
      <p class="study-review-note">${game.studyTopicRevealed ? 'Focused practice: the pathology was visible before the encounter.' : 'Unknown-patient practice: the pathology was concealed during selection.'} ${item ? 'Attempt ' + item.attempts + '.' : ''}</p>
      <div class="study-evidence-grid"><div><h3>Examination <span>${review.checkHits.length}/${review.checks.length}</span></h3>${evidenceList(review.checks, review.checkHits, 'assess')}</div><div><h3>Investigations <span>${review.testHits.length}/${review.tests.length}</span></h3>${evidenceList(review.tests, review.testHits, 'test')}</div><div><h3>Reassessment <span>${review.reassessmentMet ? 'Recorded' : 'Review'}</span></h3>${review.reassessments.length ? '<ul class="study-evidence-list">' + review.reassessments.slice(-4).map(item => `<li class="is-met"><span aria-hidden="true">✓</span><span>${html(item.id === 'recheck' ? 'Repeat vital signs' : findingLabel(item.id, item.kind))}<small>${time(item.time)} · after treatment</small></span></li>`).join('') + '</ul>' : '<p class="study-review-note">No reassessment after treatment was recorded.</p>'}${!review.reassessmentMet && followUpTargets.length ? '<p class="study-review-note">Required follow-up still needed: ' + followUpTargets.map(id => html(findingLabel(id, id === 'glucose' ? 'test' : 'assess'))).join(', ') + '.</p>' : ''}<p class="study-review-note">${accepted.length} accepted care ${accepted.length === 1 ? 'action' : 'actions'} recorded.</p></div></div>
      <p class="study-review-note">${review.handoffMet ? 'Handoff submitted with a working explanation.' : 'Handoff review: record your working explanation and close the encounter when ready.'}</p>
      ${objectives.length ? `<details class="study-review-details"><summary>Learning objectives</summary><ul>${objectives.map(objective => '<li>' + html(objective) + '</li>').join('')}</ul></details>` : ''}
      <details class="study-review-details"><summary>Reflect before the next case</summary><ol><li>Which finding most changed your working explanation?</li><li>What changed after treatment, and what still needed attention?</li><li>What would you assess or do earlier on a repeat attempt?</li></ol></details>
      ${sources.length ? `<details class="study-review-details"><summary>Clinical references <span>${sources.length}</span></summary><ul class="study-sources">${sources.map(source => `<li><a href="${html(source.url)}" target="_blank" rel="noopener noreferrer">${html(source.label)} <span aria-hidden="true">${arrowIcon}</span></a></li>`).join('')}</ul></details>` : ''}
      <p class="study-review-foot">Checks describe recorded actions and returned results. They do not establish clinical competency.${state.sessionOnly ? ' Progress is kept for this session only.' : ''}</p>
    </section>`;
  }
  window.StudyLibrary = { renderHome, pickCase, recordCompletion, debriefPanel, setSelectionMode, setCategory, setStatus, setSearch, setPage, resetFilters, startRandom, launch, isFocused: () => state.selection === 'focused', getSelectionMode: () => state.selection, visibleCases, progressFor, evidence };
}());
