/* Patient appearance is independent of pathology and clinical decision rules.
 * These are art-production age bands, not treatment/protocol age cutoffs. */
(function () {
  'use strict';
  const ageBands = Object.freeze([
    { id: 'neonate', label: 'Newborn', exampleAge: 0, example: '10 days' },
    { id: 'infant', label: 'Infant', exampleAge: .5, example: '6 months' },
    { id: 'toddler', label: 'Young child', exampleAge: 3, example: '3 years' },
    { id: 'child', label: 'Child', exampleAge: 8, example: '8 years' },
    { id: 'adolescent', label: 'Adolescent', exampleAge: 15, example: '15 years' },
    { id: 'adult', label: 'Adult', exampleAge: 35, example: '35 years' },
    { id: 'older-adult', label: 'Older adult', exampleAge: 75, example: '75 years' }
  ].map(Object.freeze));
  const sexes = Object.freeze(['female', 'male', 'unspecified']);
  const skinTones = Object.freeze(['light', 'medium', 'deep']);
  const hairStyles = Object.freeze(['cropped', 'swept', 'bob', 'long', 'bald']);
  const validBand = value => ageBands.some(band => band.id === value);
  const finiteAge = value => (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
  const agePrefix = /^(?:(?:a|an)\s+)?(\d+(?:\.\d+)?)\s*[- ]?\s*(year|month|week|day|hour|minute)s?\s*[- ]?\s*old\b/i;
  const demographicClause = text => String(text || '').trim().split(/[,;]/, 1)[0];
  function normalizeSex(value) {
    const v = String(value || '').toLowerCase();
    if (['f', 'female', 'woman', 'girl'].includes(v)) return 'female';
    if (['m', 'male', 'man', 'boy'].includes(v)) return 'male';
    return 'unspecified';
  }
  function parseAge(text) {
    // Only the patient's leading description supplies demographics. Later
    // relatives, gestational ages and postpartum intervals are not their age.
    const descriptor = demographicClause(text), m = descriptor.match(agePrefix);
    if (m) return Number(m[1]) * ({ year: 1, month: 1 / 12, week: 7 / 365.25, day: 1 / 365.25, hour: 1 / 8766, minute: 1 / 525960 })[m[2].toLowerCase()];
    if (/^(?:(?:a|an|term|preterm)\s+)*(?:newborn|neonate)\b/i.test(descriptor)) return 0;
    return null;
  }
  function parseSex(text) {
    const descriptor = demographicClause(text).replace(agePrefix, '').trim();
    const m = descriptor.match(/^(?:(?:a|an|transgender|trans|cisgender|cis|older|elderly|adult|adolescent|term|preterm|newborn|neonate|infant|child|toddler)\s+)*(woman|female|girl|man|male|boy)\b/i);
    return m ? normalizeSex(m[1]) : 'unspecified';
  }
  function bandForAge(age) {
    if (age < 28 / 365.25) return 'neonate';
    if (age < 1) return 'infant';
    if (age < 5) return 'toddler';
    if (age < 12) return 'child';
    if (age < 18) return 'adolescent';
    return age < 65 ? 'adult' : 'older-adult';
  }
  function hash(value) { let n = 0; for (const char of String(value)) n = (Math.imul(n, 31) + char.charCodeAt(0)) >>> 0; return n; }
  function resolve(input = {}) {
    const appearance = input.appearance || {}, demographics = input.demographics || {};
    const descriptor = String(input.patient || '');
    let ageYears = finiteAge(demographics.ageYears ?? input.ageYears);
    if (ageYears === null) ageYears = parseAge(descriptor);
    let ageBand = appearance.ageBand || input.ageBand;
    if (!validBand(ageBand)) {
      if (ageYears !== null) ageBand = bandForAge(ageYears);
      else if (/neonat/i.test(input.ageGroup || '')) ageBand = 'neonate';
      else if (/infant/i.test(input.ageGroup || '')) ageBand = 'infant';
      else if (/adolescent/i.test(input.ageGroup || '')) ageBand = 'adolescent';
      else if (/pediatric|child/i.test(input.ageGroup || '')) ageBand = 'child';
      else ageBand = 'adult';
    }
    const explicitSex = appearance.sex ?? demographics.sex ?? input.sex;
    const sex = explicitSex !== undefined ? normalizeSex(explicitSex) : parseSex(descriptor);
    const seed = hash(input.id || input.templateId || descriptor || ageBand + ':' + sex);
    const skinTone = skinTones.includes(appearance.skinTone || input.skinTone) ? appearance.skinTone || input.skinTone : skinTones[seed % skinTones.length];
    const defaultHair = ageBand === 'neonate' ? 'bald' : ageBand === 'infant' ? 'cropped' : sex === 'female' ? 'bob' : sex === 'male' ? 'cropped' : 'swept';
    const hair = hairStyles.includes(appearance.hair || input.hair) ? appearance.hair || input.hair : defaultHair;
    return Object.freeze({ templateId: ageBand + '-' + sex, ageBand, sex, ageYears, skinTone, hair, grayHair: appearance.grayHair ?? input.grayHair ?? ageBand === 'older-adult' });
  }
  const catalog = Object.freeze(ageBands.flatMap(band => sexes.map(sex => resolve({ ageBand: band.id, sex, ageYears: band.exampleAge, skinTone: 'medium' }))));
  window.PulsePatientModel = Object.freeze({ ageBands, sexes, skinTones, hairStyles, resolve, catalog });
})();
