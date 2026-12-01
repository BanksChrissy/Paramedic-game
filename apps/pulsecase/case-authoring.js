/* Shared defaults for authored encounters. Defaults are teaching assumptions;
   each pack supplies its own pathology, pertinent evidence, actions and sources. */
(function () {
  'use strict';
  window.PULSE_CASES = window.PULSE_CASES || [];
  window.PULSE_EXTRA_ACTIONS = window.PULSE_EXTRA_ACTIONS || [];
  window.PULSE_EXTRA_TESTS = window.PULSE_EXTRA_TESTS || [];
  window.PULSE_EXTRA_ASSESS = [
    {id:'eyes',label:'Vision / eye examination',cost:12,group:'Focused'},
    {id:'pelvic',label:'Pelvic / pregnancy assessment',cost:14,group:'Focused'},
    {id:'mental',label:'Mental state / immediate safety',cost:15,group:'Focused'},
    {id:'exposure',label:'Exposure / temperature / environment',cost:12,group:'Focused'},
    {id:'newborn',label:'Newborn transition assessment',cost:10,group:'Focused'},
    {id:'spine',label:'Spinal / sacral neurologic assessment',cost:14,group:'Focused'},
    {id:'airway_device',label:'Tracheostomy / airway device check',cost:10,group:'Primary'}
  ];
  const normalVitals = {hr:86,sbp:124,dbp:76,rr:18,spo2:98,temp:36.8};
  const normalLabs = {glucose:102,na:139,k:4.1,cl:103,co2:24,bun:16,cr:.9,wbc:8,hgb:13.6,troponin:.01,bnp:45,lactate:1.2,ph:7.40,pco2:40,ketones:.2};
  const examKeys = ['airway','breathing','lungs','circulation','neuro','skin','chest','abdomen','limb','eyes','pelvic','mental','exposure','newborn','spine','airway_device'];
  function make(spec) {
    if (!spec || !/^[a-z][a-z0-9_-]+$/i.test(spec.id || '')) throw new Error('An authored case needs a stable ID.');
    for (const key of ['dx','chief','history','key']) if (typeof spec[key] !== 'string' || !spec[key].trim()) throw new Error(spec.id + ': missing ' + key);
    if (!Array.isArray(spec.goals) || !spec.goals.length) throw new Error(spec.id + ': missing care objectives');
    const exam = Object.fromEntries(examKeys.map(key => [key,'No additional finding is modeled for this examination. Use the other available clinical evidence.']));
    const support = {iv:[0,0,0,0,0,'Vascular access is available for indicated care.'],io:[0,0,0,0,0,'Assisted intraosseous access is available for indicated care.'],iv2:[0,0,0,0,0,'A second vascular access route is available.']};
    if (spec.goals.includes('consult')) support.consult=[0,0,0,0,0,'Appropriate ongoing assessment and care are coordinated. The underlying condition still needs treatment and monitoring.'];
    const c = {
      name:'Simulated patient',patient:'Adult patient',ageGroup:'adult',category:'general',categoryLabel:'General',
      report:spec.dispatch || spec.chief,arrival:spec.arrival || spec.chief,dispatch:spec.dispatch || spec.chief,
      audio:'unmodeled',stability:78,decline:0,ecg:'normal',xray:'unmodeled',
      assessmentTargets:['airway','circulation','history'],testTargets:[],reassessmentTargets:['vitals'],
      goalOptions:{},criticalGoals:[],benefits:{},harms:{},responseFindings:{},responseVitals:{},responseEcg:{},
      labChanges:{},testReports:{},responseReports:{},actionRequirements:{},sources:[],teaching:[],
      risk:'Reassess the patient and escalate when findings change.',
      ...spec,
      vitals:{...normalVitals,...spec.vitals},labs:{...normalLabs,...spec.labs},exam:{...exam,...spec.exam},
      authoredLabKeys:Object.keys(spec.labs||{}),authoredEcg:Object.prototype.hasOwnProperty.call(spec,'ecg'),
      benefits:{...support,...spec.benefits},
      authoredPack:spec.authoredPack || 'expanded',
      playable:true
    };
    return c;
  }
  function register(specs) {
    const used = new Set(window.PULSE_CASES.map(c=>c.id));
    const cases = specs.map(make);
    for (const c of cases) {
      if (used.has(c.id)) throw new Error('Duplicate case ID: '+c.id);
      used.add(c.id);
    }
    window.PULSE_CASES.push(...cases);
    return cases;
  }
  window.PulseCaseFactory = {make,register};
})();
