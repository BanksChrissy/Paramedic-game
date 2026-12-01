/* Reusable resuscitation states. Initial care and an ongoing-care handoff are
   the endpoints; a successful order never guarantees ROSC or survival. */
(function () {
  'use strict';
  const als={label:'AHA 2025: Adult Advanced Life Support',url:'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support'};
  const bls={label:'AHA 2025: Adult Basic Life Support',url:'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support'};
  const post={label:'AHA 2025: Post–Cardiac Arrest Care',url:'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/post-cardiac-arrest-care'};
  window.PULSE_EXTRA_ACTIONS.push(
    {id:'resus_team',label:'Activate resuscitation team / ongoing care',section:'procedure',group:'RESUS',route:'TEAM',cost:8},
    {id:'arrest_epinephrine',label:'Epinephrine · cardiac-arrest protocol module',section:'med',group:'RESUS',route:'IV/IO',cost:16,iv:1},
    {id:'arrest_cause_review',label:'Review reversible arrest causes with team',section:'procedure',group:'RESUS',route:'TEAM',cost:14},
    {id:'post_arrest_bundle',label:'Coordinated post-arrest care / temperature and neurologic monitoring',section:'procedure',group:'RESUS',route:'TEAM',cost:18}
  );
  window.PULSE_EXTRA_TESTS.push({id:'rhythm_check',label:'Immediate resuscitation rhythm assessment / report',group:'Monitoring',kind:'report',cost:5,delay:0});

  const arrestExam={
    airway:'Unresponsive; no speech. Airway patency needs active assessment and support.',
    breathing:'No effective spontaneous breathing. Occasional gasps are not normal ventilation.',
    lungs:'No spontaneous air entry. Assess chest movement and air entry during assisted ventilation.',
    circulation:'No definite central pulse. No measurable cuff pressure; pulse oximetry has no reliable signal.',
    neuro:'No response to voice or pain. No purposeful movement.',
    skin:'Cool, pale skin with peripheral mottling.',
    chest:'No visible chest injury. The immediate examination does not establish an arrest cause.'
  };
  const arrestCare={
    compressions:[12,0,0,0,0,'The assisted CPR response is running. Organ perfusion remains dependent on resuscitation; no spontaneous pulse is detected.'],
    bvm:[8,0,0,10,0,'Assisted ventilation produces chest movement. Continue CPR and assess the rhythm; ventilation alone has not restored circulation.'],
    resus_team:[0,0,0,0,0,'The resuscitation team is activated and continuing the response. This is an ongoing-resuscitation handoff.'],
    arrest_cause_review:[0,0,0,0,0,'The team reviews the available history, ventilation, volume status, electrolytes, and obstructive or toxic causes without pausing CPR. No cause is assumed to be corrected.']
  };
  const arrestResponse={
    compressions:{circulation:'CPR is ongoing. There is no confirmed spontaneous pulse or ROSC.'},
    bvm:{breathing:'Chest movement is present with assisted ventilation. No effective spontaneous breathing has returned.',lungs:'Bilateral air entry is heard with assisted breaths.'}
  };
  const common={category:'resuscitation',categoryLabel:'Resuscitation',authoredPack:'resuscitation',arrest:true,ecg:'report_only',audio:'unmodeled',stability:52,decline:.025,
    assessmentTargets:['airway','breathing','circulation'],testTargets:['rhythm_check'],reassessmentTargets:['circulation','rhythm_check'],
    criticalGoals:['compressions','bvm'],exam:arrestExam,benefits:arrestCare,responseFindings:arrestResponse,
    vitals:{hr:0,sbp:0,dbp:0,rr:0,spo2:0,temp:36.6,etco2:12},
    sources:[als,bls],handoffLabel:'Initial resuscitation recorded; ongoing resuscitation required.',
    risk:'A rhythm label does not establish a pulse. These scenarios do not model a guaranteed ROSC or a termination-of-resuscitation decision.'};
  window.PulseCaseFactory.register([
    {...common,id:'res01',dx:'Ventricular fibrillation cardiac arrest',patient:'62-year-old adult',chief:'Witnessed sudden collapse',
      report:'A witness reports abrupt collapse after the patient grabbed their chest. The response team is assembling.',arrival:'The patient is unresponsive with occasional gasps and no definite central pulse.',
      history:'The witness reports chest pressure shortly before collapse. No known trauma or toxic exposure. CPR was started by a bystander.',
      testReports:{rhythm_check:'Chaotic ventricular activity without organized QRS complexes: ventricular fibrillation. No pulse is present. This is a shockable arrest rhythm.',ecg12:'During arrest, immediate rhythm assessment and resuscitation take priority over a diagnostic 12-lead ECG.'},
      goals:['compressions','defib','bvm','resus_team'],criticalGoals:['compressions','defib','bvm'],
      benefits:{...arrestCare,defib:[12,0,0,0,0,'A defibrillation attempt is delivered through the verified module and CPR resumes. The next authored rhythm check still shows VF; ROSC has not occurred.']},
      actionRequirements:{defib:{tests:['rhythm_check'],assessments:['circulation'],message:'Confirm pulselessness and the immediately available shockable rhythm; do not wait for a 12-lead ECG.'}},
      responseReports:{defib:{rhythm_check:'At the next planned rhythm assessment, VF persists and no pulse is present. Continue the resuscitation algorithm; a shock does not guarantee conversion.'}},
      harms:{cardioversion:[-10,0,0,0,0,'Synchronized cardioversion is not the appropriate shock mode for ventricular fibrillation.'],atropine:[-6,0,0,0,0,'Atropine does not treat this shockable arrest.']},
      key:'Recognize VF, begin CPR, prioritize defibrillation, support ventilation, and hand over an ongoing resuscitation. Persisting VF after one shock is possible.',
      studyObjectives:['Differentiate shockable arrest from a perfusing rhythm.','Do not wait for a full diagnostic workup before initial resuscitation.','Reassess rhythm and perfusion without assuming ROSC.']},
    {...common,id:'res02',dx:'Pulseless ventricular tachycardia',patient:'57-year-old adult',chief:'Collapse with a rapid monitor rhythm',
      report:'The patient collapsed after several minutes of palpitations and dizziness.',arrival:'Unresponsive, no effective breathing, and no central pulse despite rapid electrical activity.',
      history:'Prior myocardial infarction and cardiomyopathy. A family member reports sudden palpitations before the collapse.',
      vitals:{...common.vitals,hr:210},
      testReports:{rhythm_check:'Regular broad-complex ventricular tachycardia at approximately 210/min. No pulse is present: pulseless VT, a shockable arrest rhythm.',ecg12:'Rapid broad-complex rhythm. The absence of a pulse determines the arrest pathway; do not delay it for this report.'},
      goals:['compressions','defib','bvm','resus_team'],criticalGoals:['compressions','defib','bvm'],
      benefits:{...arrestCare,defib:[12,0,0,0,0,'An unsynchronized shock is delivered and CPR resumes. Persistent pulseless VT is reported at the next check; ongoing resuscitation remains necessary.']},
      actionRequirements:{defib:{tests:['rhythm_check'],assessments:['circulation'],message:'Confirm pulselessness and the immediate shockable rhythm assessment.'}},
      responseReports:{defib:{rhythm_check:'Persistent pulseless VT on the next planned check. No spontaneous pulse is detected. Continue the resuscitation response.'}},
      harms:{cardioversion:[-10,0,0,0,0,'The patient has no pulse; a synchronized cardioversion pathway delays the appropriate arrest response.'],adenosine:[-10,0,0,0,0,'A perfusing-tachycardia drug strategy does not replace CPR and defibrillation for pulseless VT.']},
      key:'The same broad-complex appearance leads to different immediate priorities depending on whether there is a pulse. Pulseless VT requires the shockable-arrest pathway.',
      studyObjectives:['Establish clinical perfusion rather than trusting the displayed electrical rate.','Recognize pulseless VT and deliver the initial shockable-arrest response.']},
    {...common,id:'res03',dx:'Pulseless electrical activity',patient:'71-year-old adult',chief:'Unresponsive after worsening breathlessness',
      report:'The patient became progressively breathless, then stopped responding shortly before arrival.',arrival:'No central pulse and no effective spontaneous breaths; the monitor is not yet connected.',
      history:'Several hours of worsening respiratory symptoms before collapse. The immediate history is incomplete; hypoxia is plausible, but the arrest cause is not yet established.',
      vitals:{...common.vitals,hr:48},
      testReports:{rhythm_check:'Organized slow electrical complexes at approximately 48/min with no palpable pulse. This is PEA, a nonshockable arrest rhythm.',ecg12:'Organized electrical activity without clinical perfusion. A diagnostic ECG must not interrupt CPR.'},
      goals:['compressions','bvm','arrest_epinephrine','arrest_cause_review','resus_team'],
      benefits:{...arrestCare,arrest_epinephrine:[8,0,0,0,0,'The nonshockable-arrest medication protocol is initiated. Continue CPR, ventilation, and investigation of reversible causes; a pulse has not returned.']},
      actionRequirements:{arrest_epinephrine:{tests:['rhythm_check'],assessments:['circulation'],message:'Establish the nonshockable arrest and confirm absent perfusion while CPR continues.'}},
      harms:{defib:[-12,0,0,0,0,'PEA is not a shockable rhythm. An unnecessary shock interrupts the appropriate response.'],cardioversion:[-12,0,0,0,0,'An organized electrical tracing without a pulse requires arrest care, not synchronized cardioversion.']},
      key:'An organized ECG does not prove circulation. PEA requires CPR, ventilation, the nonshockable-arrest pathway, and cause-directed assessment.',
      studyObjectives:['Distinguish electrical activity from a perfusing pulse.','Recognize a nonshockable rhythm.','Review reversible causes without inventing a definitive cause.']},
    {...common,id:'res04',dx:'Asystolic cardiac arrest',patient:'76-year-old adult',chief:'Found unresponsive and not breathing',
      report:'Family found the patient unresponsive. The duration since last seen well is uncertain.',arrival:'No response, no effective breathing, and no central pulse.',
      history:'The patient was last seen talking earlier in the day. No reliable downtime or cause is available. Resuscitation decisions follow the responding service protocol.',
      testReports:{rhythm_check:'No ventricular electrical activity after the team checks connections and confirms the finding in another lead. Asystole; no pulse. This is a nonshockable rhythm.',ecg12:'No organized ventricular activity. The immediate verified rhythm check is the relevant study during ongoing resuscitation.'},
      goals:['compressions','bvm','arrest_epinephrine','arrest_cause_review','resus_team'],
      benefits:{...arrestCare,arrest_epinephrine:[8,0,0,0,0,'The nonshockable-arrest protocol is initiated through established access. CPR and cause assessment continue; asystole persists in this authored encounter.']},
      actionRequirements:{arrest_epinephrine:{tests:['rhythm_check'],assessments:['circulation'],message:'Confirm the nonshockable arrest while the CPR response continues.'}},
      harms:{defib:[-12,0,0,0,0,'Confirmed asystole is not treated with defibrillation.'],pacing:[-8,0,0,0,0,'Routine pacing does not replace the appropriate asystolic-arrest response.']},
      key:'Confirm that apparent asystole is not a connection problem, follow nonshockable-arrest priorities, and communicate uncertain downtime. The game does not decide termination from a timer or one monitor value.',
      studyObjectives:['Verify the rhythm and recognize a nonshockable arrest.','Communicate uncertainty and the ongoing resuscitation status accurately.']},
    {id:'res05',dx:'Post-ROSC shock with respiratory compromise',category:'resuscitation',categoryLabel:'Resuscitation',authoredPack:'resuscitation',
      patient:'64-year-old adult',chief:'Pulse returned; still unresponsive and poorly perfused',
      report:'The resuscitation team reports a sustained pulse after a witnessed arrest. The patient remains unresponsive.',arrival:'A weak central pulse is present. Breathing is slow and shallow, and the cuff pressure is low.',
      history:'Recent chest pressure followed by witnessed VF arrest. ROSC occurred before this encounter begins. No baseline neurologic assessment is available.',
      vitals:{hr:108,sbp:76,dbp:44,rr:6,spo2:88,temp:36.4,etco2:51},labs:{ph:7.22,pco2:54,co2:21,lactate:6.4,troponin:.25},ecg:'report_only',stability:46,decline:.035,
      exam:{airway:'Unresponsive with poor airway protection.',breathing:'Slow, shallow breaths with inadequate chest expansion.',lungs:'Bilateral air entry is present but ventilation is inadequate.',circulation:'Weak central pulse; cool extremities and delayed capillary refill.',neuro:'No response to verbal commands. This early examination cannot determine long-term neurologic outcome.',skin:'Cool and pale; no external bleeding.'},
      assessmentTargets:['airway','breathing','circulation','neuro','history'],testTargets:['ecg12','glucose','gas'],reassessmentTargets:['vitals','breathing','circulation'],
      testReports:{ecg12:'Sinus tachycardia with persistent anterior ST elevation after ROSC. Urgent coronary assessment is indicated in this authored presentation.'},
      goals:['bvm','pressors','cath','post_arrest_bundle','icu'],criticalGoals:['bvm','pressors'],
      benefits:{bvm:[15,-3,0,6,6,'Assisted ventilation improves chest movement and oxygenation. Reassess ventilation and avoid excessive support.'],pressors:[15,0,20,0,0,'Titrated circulatory support raises the pressure modestly. Poor perfusion still requires close reassessment.'],cath:[0,0,0,0,0,'The coronary pathway is activated for the persistent ischemic ECG findings. Revascularization has not yet occurred.'],post_arrest_bundle:[0,0,0,0,0,'The team coordinates oxygenation, ventilation, blood pressure, temperature management, and neurologic monitoring. No early outcome prediction is made.'],icu:[0,0,0,0,0,'Critical-care transfer is arranged with continued monitoring for recurrent arrest.'],advanced_airway:[0,0,0,0,0,'The airway team is requested. Continue effective assisted ventilation while waiting.']},
      responseFindings:{bvm:{breathing:'Assisted breaths produce adequate chest movement; spontaneous breathing remains insufficient.'},pressors:{circulation:'The central pulse persists and the pressure improves, but peripheral perfusion remains reduced.'}},
      responseVitals:{bvm:{rr:12,spo2:94,etco2:42}},actionRequirements:{cath:{tests:['ecg12'],message:'Record the post-ROSC ECG to establish the authored coronary pathway indication.'}},
      harms:{compressions:[-10,0,-6,0,0,'A sustained perfusing pulse is present. Unnecessary compressions do not address the current respiratory and circulatory problems.'],nitro:[-18,0,-18,0,0,'Vasodilation worsens the existing hypotension.'],defib:[-20,0,-14,0,0,'No shockable arrest rhythm is present at this point.']},
      key:'ROSC starts a new phase of care. Maintain ventilation and perfusion, investigate the cause, and arrange ongoing critical care without making an early neurologic prognosis.',
      studyObjectives:['Recognize continued instability despite a returned pulse.','Reassess response to respiratory and circulatory support.','Communicate recurrent-arrest risk and ongoing care needs.'],
      risk:'Recurrent arrest remains possible; initial improvements are not a guarantee of recovery.',sources:[post,als]},
    {id:'res06',dx:'Respiratory arrest with a pulse',category:'resuscitation',categoryLabel:'Resuscitation',authoredPack:'resuscitation',
      patient:'43-year-old adult',chief:'Unresponsive with no effective breaths',
      report:'A family member found the patient unresponsive after increasing drowsiness. The cause is uncertain.',arrival:'No effective spontaneous breathing. A definite central pulse is present.',
      history:'Increasing drowsiness over an hour. The family cannot provide a complete medication or exposure history. There was no witnessed convulsion or major trauma.',
      vitals:{hr:68,sbp:108,dbp:64,rr:0,spo2:68,temp:36.7,etco2:0},labs:{glucose:104,ph:7.11,pco2:78,lactate:2.8},stability:42,decline:.06,
      exam:{airway:'Unresponsive with reduced airway tone; active airway support is needed.',breathing:'No effective spontaneous breaths.',lungs:'No air entry until assisted breaths are given.',circulation:'A definite central pulse is present. Peripheral pulse is weak.',neuro:'Unresponsive. Pupils are equal; this finding does not establish the cause.',skin:'Dusky around the lips; no major external injury.'},
      assessmentTargets:['airway','breathing','circulation','neuro','history'],testTargets:['glucose'],reassessmentTargets:['breathing','circulation','vitals'],
      goals:['bvm','advanced_airway','consult'],criticalGoals:['bvm'],
      benefits:{bvm:[24,5,4,10,24,'Assisted ventilation produces chest movement and improves oxygenation. The pulse persists; the underlying cause still needs assessment.'],advanced_airway:[0,0,0,0,0,'Expert airway support is requested. Continue effective ventilation while the team prepares.'],oxygen:[0,0,0,0,1,'Oxygen is available, but no effective breath is being delivered. Ventilation is still required.'],oxygen_nrb:[0,0,0,0,1,'A reservoir mask does not provide the absent ventilation.'],naloxone:[0,0,0,0,0,'No clear response is observed in this authored encounter. Continue ventilation and investigate the cause.']},
      responseFindings:{bvm:{breathing:'Adequate chest movement with assisted breaths; spontaneous breathing has not yet returned.',lungs:'Bilateral air entry with assisted ventilation.',circulation:'The central pulse remains present and peripheral color improves.'}},
      responseVitals:{bvm:{rr:10,spo2:94,etco2:48}},
      harms:{compressions:[-10,0,-6,0,0,'A definite pulse is present. The immediate support needed is ventilation, with repeated pulse assessment.'],cpap:[-12,0,-8,0,0,'Noninvasive pressure support is not an appropriate substitute for controlled ventilation in this unresponsive apneic presentation.']},
      key:'Absence of breathing does not by itself establish cardiac arrest. Support ventilation, reassess the pulse, and investigate the cause without waiting for an antidote response.',
      studyObjectives:['Distinguish respiratory arrest from cardiac arrest.','Recognize that oxygen delivery alone does not create ventilation.','Reassess breathing and perfusion after assistance.'],sources:[bls,als]}
  ]);
})();
