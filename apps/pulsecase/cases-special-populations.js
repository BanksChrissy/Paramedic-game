/* Authored special-population encounters. All numbers and treatment responses are
   fictional teaching states, not validated physiology or clinical instructions.
   Source review: 2026-12-01. Specialist modules intentionally omit doses/technique. */
(function () {
  'use strict';
  const E=(message,reserve=0,hr=0,sbp=0,rr=0,spo2=0)=>[reserve,hr,sbp,rr,spo2,message];
  const V=(hr,sbp,dbp,rr,spo2,temp)=>({hr,sbp,dbp,rr,spo2,temp});
  const source=(label,url)=>({label,url});
  const S={
    ectopic:source('NICE NG126: ectopic pregnancy and miscarriage','https://www.nice.org.uk/guidance/ng126'),
    pregnancyBP:source('NICE NG133: hypertension in pregnancy','https://www.nice.org.uk/guidance/ng133/chapter/Recommendations'),
    birth:source('NICE NG235: intrapartum care and postpartum hemorrhage','https://www.nice.org.uk/guidance/ng235/chapter/Recommendations'),
    antepartum:source('RCOG: antepartum hemorrhage','https://www.rcog.org.uk/guidance/browse-all-guidance/green-top-guidelines/antepartum-haemorrhage-green-top-guideline-no-63/'),
    rupture:source('RCOG: birth after previous cesarean birth','https://www.rcog.org.uk/guidance/browse-all-guidance/green-top-guidelines/birth-after-previous-caesarean-birth-green-top-guideline-no-45/'),
    maternalSepsis:source('RCOG: maternal sepsis during and following pregnancy','https://www.rcog.org.uk/guidance/browse-all-guidance/green-top-guidelines/identification-and-management-of-maternal-sepsis-during-and-following-pregnancy-green-top-guideline-no-64/'),
    ppcm:source('AHA: peripartum cardiomyopathy','https://www.heart.org/en/health-topics/cardiomyopathy/what-is-cardiomyopathy-in-adults/peripartum-cardiomyopathy-ppcm'),
    shoulder:source('RCOG: shoulder dystocia','https://www.rcog.org.uk/guidance/browse-all-guidance/green-top-guidelines/shoulder-dystocia-green-top-guideline-no-42/'),
    cord:source('RCOG: umbilical cord prolapse','https://www.rcog.org.uk/guidance/browse-all-guidance/green-top-guidelines/umbilical-cord-prolapse-green-top-guideline-no-50'),
    breech:source('RCOG: management of breech presentation','https://www.rcog.org.uk/guidance/browse-all-guidance/green-top-guidelines/management-of-breech-presentation-green-top-guideline-no-20b/'),
    bronchiolitis:source('RCH: bronchiolitis','https://www.rch.org.au/clinicalguide/guideline_index/Bronchiolitis_Guideline/'),
    dehydration:source('RCH: dehydration','https://www.rch.org.au/clinicalguide/guideline_index/Dehydration/'),
    febrile:source('RCH: febrile seizure','https://www.rch.org.au/clinicalguide/guideline_index/Febrile_seizure/'),
    pedSepsis:source('RCH: sepsis','https://www.rch.org.au/clinicalguide/guideline_index/Sepsis/'),
    poisoning:source('RCH: acute poisoning assessment','https://www.rch.org.au/clinicalguide/guideline_index/Poisoning_initial_management/'),
    caustic:source('RCH: corrosive and caustic poisoning','https://www.rch.org.au/clinicalguide/guideline_index/Corrosives_-_Caustic_Poisoning/'),
    intussusception:source('RCH: intussusception','https://www.rch.org.au/clinicalguide/guideline_index/intussusception/'),
    vomiting:source('RCH: vomiting and surgical red flags','https://www.rch.org.au/clinicalguide/guideline_index/Vomiting/'),
    infant:source('RCH: the seriously unwell neonate and young infant','https://www.rch.org.au/clinicalguide/guideline_index/Recognition_of_the_seriously_unwell_neonate_and_young_infant/'),
    newborn:source('AHA/AAP 2025: neonatal resuscitation','https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/neonatal-resuscitation/'),
    neonatalSepsis:source('Safer Care Victoria: neonatal sepsis','https://www.safercare.vic.gov.au/best-practice-improvement/clinical-guidance/neonatal/sepsis-in-neonates'),
    glucose:source('RCH: hypoglycemia','https://www.rch.org.au/clinicalguide/guideline_index/hypoglycaemia_guideline/'),
    safeguarding:source('RCH: recognition and response to child abuse','https://www.rch.org.au/clinicalguide/guideline_index/Child_abuse/'),
    heat:source('Wilderness Medical Society: heat illness guidance','https://wms.org/magazine/magazine/1540/Heat-Illness-CPG/default.aspx'),
    hypothermia:source('WMS: accidental hypothermia guideline','https://doi.org/10.1016/j.wem.2019.10.002'),
    drowning:source('WMS: drowning guideline, 2024 update','https://doi.org/10.1177/10806032241227460'),
    burns:source('RCH: acute burn management','https://www.rch.org.au/clinicalguide/guideline_index/Burns/'),
    lightning:source('WMS: lightning injuries guideline','https://doi.org/10.1016/j.wem.2014.08.011'),
    frostbite:source('WMS: frostbite guideline, 2024 update','https://doi.org/10.1177/10806032231222359'),
    envenomation:source('CDC Yellow Book: envenomations','https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/poisonings-envenomations-and-toxic-exposures-during-travel.html'),
    scorpion:source('National Capital Poison Center: scorpion envenomation','https://www.poison.org/articles/scorpions'),
    diving:source('CDC Yellow Book: decompression illness and diving injuries','https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/scuba-diving-decompression-illness-and-other-dive-related-injuries.html'),
    altitude:source('CDC Yellow Book: high-altitude illness','https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html'),
    panic:source('NICE CG113: panic disorder assessment and care','https://www.nice.org.uk/guidance/cg113/chapter/Recommendations'),
    psychosis:source('NICE CG178: psychosis and schizophrenia','https://www.nice.org.uk/Guidance/CG178/chapter/recommendations'),
    mania:source('NICE CG185: bipolar disorder','https://www.nice.org.uk/guidance/cg185/chapter/Recommendations'),
    crisis:source('NICE NG225: psychosocial assessment and safety planning','https://www.nice.org.uk/guidance/ng225/chapter/recommendations'),
    deescalation:source('NICE NG10: de-escalation and least restrictive care','https://www.nice.org.uk/guidance/ng10/chapter/recommendations'),
    delirium:source('NICE CG103: delirium assessment and management','https://www.nice.org.uk/guidance/cg103/chapter/Recommendations'),
    functional:source('AAN: management of functional seizures guideline','https://doi.org/10.1212/WNL.0000000000214466'),
    neuroReferral:source('NICE NG127: neurologic symptoms and functional disorders','https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-adults-aged-over-16'),
    syncope:source('AHA/ACC/HRS: syncope evaluation','https://professional.heart.org/en/science-news/2017-acc-aha-hrs-guideline-for-the-evaluation-and-management-of-patients-with-syncope/top-things-to-know'),
    back:source('NICE NG59: low back pain and sciatica','https://www.nice.org.uk/guidance/ng59/chapter/Recommendations'),
    chestPain:source('AHA/ACC: evaluation of chest pain','https://professional.heart.org/en/science-news/2021-guideline-for-the-evaluation-and-diagnosis-of-chest-pain/top-things-to-know'),
    epistaxis:source('RCH: epistaxis','https://www.rch.org.au/clinicalguide/guideline_index/Epistaxis/'),
    tonsil:source('PCH: post-tonsillectomy hemorrhage','https://pch.health.wa.gov.au/for-health-professionals/emergency-department-guidelines/post-tonsillectomy-haemorrhage'),
    dental:source('NSW Health: ENT and spreading dental infection emergencies','https://www.health.nsw.gov.au/outpatients/referrals/Pages/ent-emergencies.aspx'),
    eyeInjury:source('RCH: acute eye injury','https://www.rch.org.au/clinicalguide/guideline_index/Acute_eye_injury/'),
    eyePenetrating:source('RCH: penetrating eye injury','https://www.rch.org.au/clinicalguide/guideline_index/Penetrating_Eye_Injury/'),
    redEye:source('RCH: acute red eye and sight-threatening findings','https://www.rch.org.au/clinicalguide/guideline_index/acute_red_eye/'),
    orbital:source('RCH: orbital cellulitis','https://www.rch.org.au/clinicalguide/guideline_index/Periorbital_and_Orbital_Cellulitis/'),
    retina:source('National Eye Institute: retinal detachment','https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/retinal-detachment'),
    retinalArtery:source('AAO: retinal and ophthalmic artery occlusions practice pattern','https://www.aao.org/education/preferred-practice-pattern/retinal-ophthalmic-artery-occlusions-ppp')
  };
  const actions=[
    ['obstetric_team','Activate obstetric emergency / operative team','OBSTETRIC'],
    ['maternal_position','Pregnancy-appropriate positioning','OBSTETRIC'],
    ['uterotonic','Uterotonic therapy · obstetric protocol','OBSTETRIC','med'],
    ['txa_ob','Tranexamic acid · postpartum hemorrhage protocol','OBSTETRIC','med',true],
    ['uterine_support','Uterine atony response · assisted protocol','OBSTETRIC'],
    ['pregnancy_bp','Severe pregnancy hypertension treatment · monitored protocol','OBSTETRIC','med',true],
    ['birth_emergency','Shoulder dystocia response · skilled assistance','OBSTETRIC'],
    ['cord_relief','Cord compression relief · skilled obstetric assistance','OBSTETRIC'],
    ['breech_support','Imminent breech birth support · skilled assistance','OBSTETRIC'],
    ['npo','Withhold oral intake for airway / surgical risk','SUPPORT'],
    ['pediatric_team','Activate pediatric acute-care team','PEDIATRIC'],
    ['pediatric_surgery','Urgent pediatric surgical assessment','PEDIATRIC'],
    ['gentle_nasal_suction','Gentle nasal secretion clearance','PEDIATRIC'],
    ['oral_rehydration','Supervised oral rehydration trial','SUPPORT'],
    ['decontaminate','Hazard-specific decontamination · assisted protocol','EXPOSURE'],
    ['neonatal_team','Activate neonatal retrieval / specialist team','NEONATAL'],
    ['neonatal_thermal','Controlled neonatal thermal support','NEONATAL'],
    ['newborn_ventilation','At-birth ventilation support · neonatal protocol','NEONATAL'],
    ['neonatal_glucose','Neonatal glucose rescue · monitored protocol','NEONATAL','med',true],
    ['prostaglandin_pathway','Duct-dependent circulation pathway · specialist infusion','NEONATAL','med',true],
    ['safeguarding','Protective care / safeguarding team assessment','SUPPORT'],
    ['remove_heat','Remove heat load / cool environment','EXPOSURE'],
    ['rewarming','Controlled rewarming / prevent further heat loss','EXPOSURE'],
    ['gentle_handling','Gentle handling and cold-exposure protection','EXPOSURE'],
    ['burn_cover','Burn first aid / protective coverage · assisted','EXPOSURE'],
    ['burn_team','Activate burn-center assessment / transfer','ESCALATE'],
    ['frostbite_care','Protect frostbitten tissue / controlled thaw pathway','EXPOSURE'],
    ['envenomation_care','Limb protection / serial swelling assessment','EXPOSURE'],
    ['antivenom_pathway','Antivenom evaluation · poison specialist pathway','EXPOSURE'],
    ['recompression','Activate hyperbaric / recompression center','ESCALATE'],
    ['descent','Arrange assisted descent / altitude evacuation','ESCALATE'],
    ['dive_support','Diving-injury positioning / monitored transfer','SUPPORT'],
    ['deescalate','Calm communication / reduce stimulation','SUPPORT'],
    ['safety_plan','Collaborative immediate safety plan / support person','SUPPORT'],
    ['crisis_team','Urgent mental-health crisis assessment','ESCALATE'],
    ['supportive_observation','Supportive observation / repeated clinical assessment','SUPPORT'],
    ['psychiatric_review','Collaborative psychiatric assessment / medication review','ESCALATE'],
    ['medication_review','Review and hold suspected contributing medication','SUPPORT'],
    ['paced_breathing','Reassurance and gentle paced breathing','SUPPORT'],
    ['functional_support','Follow documented functional-neurologic care plan','SUPPORT'],
    ['mobility_support','Supported movement / activity and follow-up plan','SUPPORT'],
    ['epistaxis_control','Nasal bleeding control · supervised pathway','ENT'],
    ['ent_team','Urgent ENT / maxillofacial assessment','ESCALATE'],
    ['eye_irrigation','Immediate ocular irrigation · supervised pathway','EYE'],
    ['eye_shield','Rigid eye protection without pressure','EYE'],
    ['ophthalmology','Urgent ophthalmology assessment','ESCALATE'],
    ['glaucoma_pathway','Acute ocular-pressure treatment · ophthalmology protocol','EYE','med']
  ];
  window.PULSE_EXTRA_ACTIONS.push(...actions.map(([id,label,group,section='procedure',iv=false])=>({id,label,group,section,route:'ASSISTED',cost:12,...(iv?{iv:1}:{}),...(section==='med'?{className:'Specialist protocol'}:{})})));
  const tests=[
    ['obstetric_ultrasound','Obstetric ultrasound / specialist report','Imaging',45],
    ['fetal_monitor','Fetal status / obstetric monitoring report','Bedside',12],
    ['urine_protein','Urine protein assessment / report','Laboratory',25],
    ['pediatric_ultrasound','Pediatric abdominal ultrasound / report','Imaging',45],
    ['neonatal_echo','Neonatal echocardiography / report','Imaging',50],
    ['core_temperature','Core-temperature assessment / report','Bedside',8],
    ['mental_status','Structured mental-state assessment','Bedside',10],
    ['suicide_assessment','Private suicide / immediate-safety assessment','Bedside',10],
    ['visual_acuity','Visual acuity and fields / report','Bedside',10],
    ['ocular_ph','Ocular-surface pH / report','Bedside',8],
    ['slit_lamp','Specialist anterior-eye examination / report','Imaging',25],
    ['eye_pressure','Ocular-pressure assessment / report','Bedside',18],
    ['fundus_exam','Dilated retinal examination / report','Imaging',30],
    ['ct_orbits','CT orbits and sinuses / report','Imaging',50],
    ['sp_ck','Creatine kinase / muscle injury report','Laboratory',40],
    ['orthostatic_bp','Supported postural vital-sign assessment','Bedside',15]
  ];
  window.PULSE_EXTRA_TESTS.push(...tests.map(([id,label,group,delay])=>({id,label,group,delay,cost:8,kind:'report'})));
  const specs=[];
  const groups={obstetric:'Obstetric',pediatric:'Pediatric',neonatal:'Neonatal',environmental:'Environmental',behavioral:'Behavioral & mental health',mimics:'Common presentations',eye_ent:'Eye & ENT'};
  function add(category,spec){specs.push({category,categoryLabel:groups[category],authoredPack:'special-populations',...spec});}

  add('obstetric',{
    id:'sp01',dx:'Ruptured ectopic pregnancy with hemorrhagic shock',patient:'29-year-old woman, approximately 8 weeks pregnant',chief:'Lower abdominal pain and faintness',dispatch:'Abdominal pain followed by a collapse',
    history:'Missed period, positive home pregnancy test, no confirmed intrauterine pregnancy. Sudden right-sided pain became generalized; light vaginal spotting and shoulder-tip pain followed.',
    exam:{airway:'Patent; answers briefly.',circulation:'Weak rapid pulse, cool periphery, delayed refill.',abdomen:'Diffuse tenderness and guarding, greatest on the right.',pelvic:'Scant external vaginal blood; internal bleeding is not visible.',neuro:'Drowsy but follows commands.'},
    vitals:V(136,78,44,28,96,36.4),labs:{hgb:10.8,lactate:5.6},stability:44,decline:.07,
    assessmentTargets:['circulation','abdomen','pelvic','history'],testTargets:[],reassessmentTargets:['vitals'],
    testReports:{obstetric_ultrasound:'No intrauterine pregnancy is identified; free intraperitoneal fluid and an adnexal abnormality are reported. Do not delay operative referral for imaging.'},
    goals:['iv','blood','obstetric_team'],criticalGoals:['blood','obstetric_team'],
    benefits:{blood:E('Transfusion support improves perfusion while urgent surgical control is arranged.',12,-10,14),obstetric_team:E('Emergency gynecologic surgery is activated for suspected internal hemorrhage.'),fluid_challenge:E('A reassessed fluid bridge modestly supports perfusion; bleeding continues.',3,0,5)},
    harms:{nitro:E('Vasodilation worsens hemorrhagic hypotension.',-18,8,-18),heparin:E('Anticoagulation increases bleeding risk.',-20,8,-10)},
    responseFindings:{blood:{circulation:'Peripheral perfusion improves somewhat; abdominal guarding and internal bleeding risk remain.'}},
    key:'Recognize a pregnancy-associated internal hemorrhage despite little visible blood; resuscitate and expedite operative care.',teaching:['A small amount of vaginal bleeding does not measure intraperitoneal blood loss.','A normal early hemoglobin value would not exclude major acute bleeding.'],risk:'Do not wait for a complete laboratory or ultrasound workup in an unstable patient.',sources:[S.ectopic]
  });
  add('obstetric',{
    id:'sp02',dx:'Postpartum hemorrhage from uterine atony',patient:'32-year-old woman, 20 minutes after vaginal birth',chief:'Heavy bleeding after birth',dispatch:'Bleeding continues after a home birth',
    history:'The placenta was reported delivered. Bleeding has soaked several pads and continues; the newborn is receiving separate care.',
    exam:{circulation:'Rapid weak radial pulse; pale and clammy.',pelvic:'Heavy ongoing vaginal bleeding with a poorly contracted uterus on trained assessment.',abdomen:'Postpartum uterus feels soft rather than firm.',neuro:'Anxious, increasingly lightheaded.'},
    vitals:V(132,82,48,26,97,36.5),labs:{hgb:9.6,lactate:4.9},stability:45,decline:.065,
    assessmentTargets:['circulation','pelvic','history'],testTargets:[],reassessmentTargets:['pelvic','vitals'],
    goals:['uterine_support','uterotonic','txa_ob','blood','obstetric_team'],criticalGoals:['uterine_support','uterotonic','blood'],
    benefits:{uterine_support:E('The assisted atony response reduces the visible bleeding temporarily.',8,-3,4),uterotonic:E('Uterine tone improves and bleeding slows; ongoing hemorrhage assessment continues.',14,-8,9),txa_ob:E('The postpartum hemorrhage antifibrinolytic pathway is started; definitive bleeding control remains necessary.',4),blood:E('Perfusion improves with hemorrhage resuscitation.',10,-7,12),obstetric_team:E('Obstetric hemorrhage and source-control resources are mobilized.')},
    harms:{heparin:E('Anticoagulation increases ongoing postpartum bleeding.',-20,8,-12)},
    responseFindings:{uterotonic:{pelvic:'The uterus is firmer; bleeding has diminished but has not stopped completely.'},blood:{circulation:'Radial pulses are stronger, but serial perfusion checks remain necessary.'}},
    key:'Treat the hemorrhage and its cause together, with early uterotonic/atony care, indicated TXA, transfusion support and obstetric escalation.',teaching:['Postpartum hemorrhage may involve tone, trauma, retained tissue or coagulation problems.','Improved uterine tone does not eliminate the need to quantify ongoing bleeding and reassess.'],risk:'A referral alone does not control active hemorrhage.',sources:[S.birth]
  });
  add('obstetric',{
    id:'sp03',dx:'Severe preeclampsia with neurologic warning symptoms',patient:'26-year-old woman, 34 weeks pregnant',chief:'Severe headache and blurred vision',dispatch:'Headache with visual changes late in pregnancy',
    history:'Persistent headache, new visual spots and epigastric discomfort. No previous seizure. Antenatal blood pressure had previously been normal.',
    exam:{neuro:'Alert with brisk reflexes; no focal weakness.',abdomen:'Epigastric tenderness without guarding.',pelvic:'No vaginal bleeding or contractions reported.',circulation:'Hypertensive with mild dependent edema.',lungs:'Clear bilateral breath sounds.'},
    vitals:V(98,184,118,22,98,36.9),labs:{cr:1.3},stability:65,decline:.025,
    assessmentTargets:['neuro','circulation','abdomen','history'],testTargets:[],reassessmentTargets:['vitals','neuro'],testReports:{urine_protein:'Proteinuria is present. Severe blood pressure and neurologic symptoms already require urgent assessment.',fetal_monitor:'Fetal rate 145/min with current variability; ongoing maternal-fetal monitoring is required.'},
    goals:['iv','pregnancy_bp','magnesium','obstetric_team'],criticalGoals:['pregnancy_bp','magnesium'],
    benefits:{pregnancy_bp:E('Monitored pregnancy-specific treatment reduces severe pressure without aiming for abrupt normalization.',12,-2,-24),magnesium:E('Seizure prophylaxis is initiated with respiratory and reflex monitoring.',7),obstetric_team:E('The obstetric team prepares definitive maternal-fetal assessment and delivery planning.')},
    harms:{fluids:E('An indiscriminate fluid bolus increases pulmonary edema risk.',-10,0,0,3,-3)},
    responseFindings:{pregnancy_bp:{neuro:'Headache eases somewhat, but visual symptoms and the need for urgent obstetric care persist.'}},
    key:'Severe hypertension with neurologic symptoms in pregnancy requires prompt pressure treatment, seizure prevention and obstetric management.',teaching:['Do not require proteinuria before recognizing severe features.','Avoid a rapid overshoot in blood-pressure reduction.'],risk:'The absence of a seizure does not make this a routine headache.',sources:[S.pregnancyBP]
  });
  add('obstetric',{
    id:'sp04',dx:'Eclampsia',patient:'30-year-old woman, 36 weeks pregnant',chief:'A seizure during late pregnancy',dispatch:'Convulsions in a pregnant patient',
    history:'Family reports headache and flashing lights earlier today. Generalized convulsions began two minutes before arrival; no epilepsy history.',
    exam:{airway:'Secretions present; protection is impaired during convulsions.',breathing:'Irregular breathing during the event.',neuro:'Generalized convulsions with no purposeful response.',pelvic:'No visible bleeding.',circulation:'Severe hypertension and rapid pulse.'},
    vitals:V(122,192,122,10,88,37.1),labs:{glucose:109},stability:46,decline:.06,
    assessmentTargets:['airway','breathing','neuro','history'],testTargets:['glucose'],reassessmentTargets:['neuro','vitals'],
    goals:['maternal_position','magnesium','pregnancy_bp','obstetric_team'],criticalGoals:['magnesium','pregnancy_bp'],
    benefits:{maternal_position:E('Positioning and protective support improve airway management without restraining the convulsions.',4,0,0,0,2),suction:E('Accessible secretions are cleared with appropriate assistance.',3,0,0,0,3),bvm:E('Ventilation is supported while definitive seizure treatment takes effect.',9,0,0,6,6),magnesium:E('Convulsions stop in this scripted response; monitoring for recurrence and toxicity continues.',20,-16,0,7,8),pregnancy_bp:E('Severe pressure decreases under monitored obstetric treatment.',10,0,-26),obstetric_team:E('Emergency obstetric and anesthesia teams are activated.')},
    harms:{oral_glucose:E('Oral treatment during impaired airway protection creates aspiration risk.',-12,0,0,0,-5)},
    responseFindings:{magnesium:{neuro:'Convulsions have ceased; the patient is drowsy and responds to voice.',breathing:'Breathing is more regular after the convulsions stop.'}},
    key:'Protect ventilation, give the obstetric seizure-treatment pathway and manage severe pressure while arranging definitive obstetric care.',teaching:['Eclampsia can also occur after delivery.','Persistent or recurrent seizure requires further assessment and specialist escalation.'],risk:'Do not treat the seizure while overlooking airway compromise and severe hypertension.',sources:[S.pregnancyBP]
  });
  add('obstetric',{
    id:'sp05',dx:'Placental abruption with maternal hemorrhage and fetal compromise',patient:'35-year-old woman, 33 weeks pregnant',chief:'Constant abdominal pain with vaginal bleeding',dispatch:'Pain and bleeding in late pregnancy',
    history:'Sudden constant pain, dark vaginal bleeding and reduced fetal movement. Hypertension in this pregnancy.',
    exam:{abdomen:'Tender, persistently firm uterus between contractions.',pelvic:'Moderate visible dark blood; external loss may underestimate total hemorrhage.',circulation:'Cool extremities and weak rapid pulse.',neuro:'Alert but distressed.'},
    vitals:V(128,88,52,28,97,36.7),labs:{hgb:10.1,lactate:4.8},stability:48,decline:.06,
    assessmentTargets:['abdomen','pelvic','circulation','history'],testTargets:[],reassessmentTargets:['vitals'],testReports:{fetal_monitor:'Persistent fetal bradycardia at 85/min; urgent obstetric delivery assessment is required.',coagulation:'Fibrinogen is reduced with evolving consumptive coagulopathy.'},
    goals:['maternal_position','iv','blood','obstetric_team'],criticalGoals:['blood','obstetric_team'],
    benefits:{maternal_position:E('Pregnancy-appropriate positioning reduces avoidable aortocaval compression.',3,0,3),blood:E('Hemorrhage resuscitation improves maternal perfusion temporarily.',12,-8,14),obstetric_team:E('Emergency obstetric hemorrhage and delivery response is activated.')},
    harms:{heparin:E('Anticoagulation worsens active bleeding risk.',-20,8,-12)},
    responseFindings:{blood:{circulation:'Maternal perfusion is better, but the tender uterus and urgent obstetric concern remain.'}},
    key:'Recognize painful antepartum bleeding with possible concealed loss and urgent maternal-fetal risk.',teaching:['The amount of visible vaginal blood can be misleading.','Ultrasound cannot reliably exclude abruption when the clinical picture is concerning.'],risk:'Do not let apparently modest external bleeding delay a hemorrhage response.',sources:[S.antepartum]
  });
  add('obstetric',{
    id:'sp06',dx:'Placenta previa with significant antepartum bleeding',patient:'31-year-old woman, 32 weeks pregnant',chief:'Painless vaginal bleeding',dispatch:'Sudden bleeding without abdominal pain',
    history:'Bright red blood began suddenly. A prior antenatal scan described a low placenta. No contractions or injury.',
    exam:{abdomen:'Soft, nontender gravid abdomen.',pelvic:'Ongoing bright red external bleeding; digital vaginal examination has not been performed.',circulation:'Pale with tachycardia and postural lightheadedness.'},
    vitals:V(118,96,58,22,98,36.8),labs:{hgb:9.8,lactate:3.1},stability:58,decline:.035,
    assessmentTargets:['abdomen','pelvic','circulation','history'],testTargets:[],reassessmentTargets:['vitals'],testReports:{obstetric_ultrasound:'The placenta overlies the internal cervical os.',fetal_monitor:'Fetal rate 155/min; continued monitoring is needed during maternal bleeding.'},
    goals:['iv','blood','obstetric_team'],criticalGoals:['blood','obstetric_team'],
    benefits:{blood:E('Hemorrhage support improves perfusion while definitive obstetric management is organized.',10,-6,10),obstetric_team:E('The obstetric team is alerted to bleeding with suspected placenta previa.'),maternal_position:E('Maternal positioning supports comfort and circulation.',2)},
    harms:{heparin:E('Anticoagulation increases bleeding risk.',-18,6,-10)},
    key:'Treat significant painless late-pregnancy bleeding as an obstetric emergency and avoid an unplanned digital examination.',teaching:['A painless presentation can still involve severe hemorrhage.','Placental location and delivery planning require skilled obstetric assessment.'],risk:'Do not infer safety from the lack of pain.',sources:[S.antepartum]
  });
  add('obstetric',{
    id:'sp07',dx:'Incomplete miscarriage with hemorrhagic shock',patient:'24-year-old woman, 12 weeks pregnant',chief:'Cramping and heavy vaginal bleeding',dispatch:'Heavy bleeding in early pregnancy',
    history:'A previous scan confirmed an intrauterine pregnancy. Cramping and passage of tissue were followed by continuing heavy bleeding and a brief faint.',
    exam:{circulation:'Weak pulses, pallor and delayed refill.',abdomen:'Lower abdominal cramps without rigid generalized guarding.',pelvic:'Heavy external bleeding and clots; specialist examination is required.',mental:'Distressed and grieving; asks for a support person.'},
    vitals:V(128,84,50,24,98,36.7),labs:{hgb:9.4,lactate:4.3},stability:49,decline:.05,
    assessmentTargets:['circulation','abdomen','pelvic','history'],testTargets:[],reassessmentTargets:['vitals'],testReports:{obstetric_ultrasound:'Retained intrauterine tissue is reported after pregnancy loss.'},
    goals:['iv','blood','obstetric_team','supportive_observation'],criticalGoals:['blood','obstetric_team'],
    benefits:{blood:E('Transfusion support improves perfusion; evacuation/source control remains necessary.',12,-8,12),obstetric_team:E('Urgent gynecologic hemorrhage management is arranged.'),supportive_observation:E('Privacy, compassionate explanation and the requested support person are provided while clinical monitoring continues.')},
    harms:{heparin:E('Anticoagulation worsens bleeding risk.',-18,6,-10)},
    key:'Manage ongoing hemorrhage and urgent gynecologic source control while preserving privacy and compassionate care.',teaching:['Passing tissue does not establish that the hemorrhage has resolved.','Supportive communication is part of care during pregnancy loss.'],risk:'Do not allow diagnostic certainty about miscarriage to replace reassessment of shock.',sources:[S.ectopic]
  });
  add('obstetric',{
    id:'sp08',dx:'Uterine rupture during labor',patient:'36-year-old woman, 39 weeks pregnant',chief:'Sudden severe pain and collapse during labor',dispatch:'Abrupt deterioration during labor',
    history:'Previous cesarean birth. Labor pain changed abruptly to constant severe pain, followed by weakness and a sudden reduction in contractions.',
    exam:{abdomen:'Generalized severe tenderness; labor progression has abruptly changed.',pelvic:'Small visible blood loss does not explain the degree of shock.',circulation:'Thready rapid pulses and cool skin.',neuro:'Responds slowly but remains conscious.'},
    vitals:V(142,72,40,30,95,36.5),labs:{hgb:10.5,lactate:6.1},stability:39,decline:.075,
    assessmentTargets:['circulation','abdomen','pelvic','history'],testTargets:[],reassessmentTargets:['vitals'],testReports:{fetal_monitor:'Fetal bradycardia at 70/min follows the abrupt change in maternal pain.'},
    goals:['iv','blood','maternal_position','obstetric_team'],criticalGoals:['blood','obstetric_team'],
    benefits:{blood:E('Emergency blood support partially improves circulation; operative control remains urgent.',12,-8,14),maternal_position:E('Positioning supports maternal circulation during resuscitation.',2,0,3),obstetric_team:E('Immediate obstetric surgery and neonatal response are activated.')},
    harms:{uterotonic:E('Further uterotonic stimulation is unsafe in suspected rupture.',-20,7,-10)},
    key:'Recognize catastrophic internal bleeding and fetal compromise after a sudden change in labor, particularly with a uterine scar.',teaching:['Visible vaginal loss may be small.','Resuscitation and immediate operative coordination must proceed together.'],risk:'A routine labor pathway is inadequate after sudden maternal deterioration.',sources:[S.rupture]
  });
  add('obstetric',{
    id:'sp09',dx:'Postpartum uterine infection with sepsis',patient:'28-year-old woman, 5 days after cesarean birth',chief:'Fever and worsening lower abdominal pain',dispatch:'A recently postpartum patient is weak and feverish',
    history:'Increasing pain, foul-smelling discharge and chills since yesterday. Poor intake and very little urine today.',
    exam:{abdomen:'Lower abdominal and uterine tenderness.',pelvic:'Malodorous lochia is reported.',circulation:'Tachycardic, warm centrally with delayed peripheral refill.',neuro:'Oriented but slow to answer.'},
    vitals:V(132,86,50,30,95,39.4),labs:{wbc:22.1,lactate:5.4,cr:1.7},stability:48,decline:.055,
    assessmentTargets:['circulation','abdomen','pelvic','history'],testTargets:['lactate'],reassessmentTargets:['vitals'],
    goals:['iv','broad_abx','fluid_challenge','obstetric_team'],criticalGoals:['broad_abx','obstetric_team'],
    benefits:{broad_abx:E('The maternal sepsis antimicrobial pathway is started; clinical recovery is not immediate.',5),fluid_challenge:E('A monitored fluid challenge improves perfusion modestly.',10,-6,11),obstetric_team:E('Obstetric assessment for retained tissue, wound infection and source control is activated.')},
    harms:{nitro:E('Vasodilation worsens the low blood pressure.',-15,6,-14)},
    key:'Connect postpartum infection findings with organ dysfunction and start time-sensitive sepsis care and source evaluation.',teaching:['Postpartum sepsis can progress quickly.','An antibiotic order does not substitute for reassessment and obstetric source control.'],risk:'Do not dismiss fever and increasing pain as routine postpartum recovery.',sources:[S.maternalSepsis]
  });
  add('obstetric',{
    id:'sp10',dx:'Peripartum cardiomyopathy with acute pulmonary edema',patient:'33-year-old woman, 3 weeks postpartum',chief:'Breathlessness when lying flat',dispatch:'Progressive breathlessness after childbirth',
    history:'Increasing orthopnea, ankle swelling and fatigue over four days. No fever; symptoms now occur at rest.',
    exam:{breathing:'Marked respiratory effort and difficulty completing sentences.',lungs:'Bilateral crackles.',circulation:'Tachycardia with peripheral edema.',chest:'No focal chest wall tenderness.',pelvic:'No heavy postpartum bleeding.'},
    vitals:V(124,118,78,32,84,36.8),labs:{bnp:1840,troponin:.04},stability:55,decline:.05,xray:'edema',
    assessmentTargets:['breathing','lungs','circulation','history'],testTargets:['ecg12'],reassessmentTargets:['vitals','breathing'],
    goals:['cpap','iv','icu','obstetric_team'],criticalGoals:['cpap','icu'],
    benefits:{cpap:E('Noninvasive support reduces work of breathing and improves oxygenation.',18,-8,0,-6,12),oxygen:E('Oxygenation improves partly; ventilatory distress persists.',5,0,0,0,5),furosemide:E('A clinician-directed congestion pathway is initiated; no immediate diuretic cure is implied.',3),icu:E('Cardiac critical-care and echocardiographic assessment are arranged.'),obstetric_team:E('The postpartum and cardiac teams coordinate care.')},
    harms:{fluids:E('A large fluid load worsens pulmonary congestion.',-20,6,0,5,-8)},
    key:'Recognize new heart failure after pregnancy; support oxygenation and arrange urgent cardiac and obstetric evaluation.',teaching:['Postpartum breathlessness and edema need assessment rather than automatic attribution to normal recovery.','Echocardiography establishes ventricular dysfunction and helps distinguish other causes.'],risk:'Repeated fluid boluses can worsen congestion.',sources:[S.ppcm]
  });
  add('obstetric',{
    id:'sp11',dx:'Shoulder dystocia during birth',patient:'27-year-old woman in term labor',chief:'Birth has stopped progressing',dispatch:'A birth is in progress and assistance is needed',
    history:'The fetal head delivered but the shoulders have not followed. A trained attendant reports retraction of the head against the perineum.',
    exam:{pelvic:'Head delivered with failure of shoulder delivery; no forceful traction has been applied.',circulation:'Maternal perfusion is currently preserved.',mental:'Alert, frightened and able to follow calm directions.'},
    vitals:V(112,128,78,24,99,36.8),stability:82,decline:0,
    assessmentTargets:['pelvic','circulation','history'],testTargets:[],reassessmentTargets:['pelvic'],
    goals:['obstetric_team','birth_emergency','neonatal_team'],criticalGoals:['birth_emergency'],
    benefits:{obstetric_team:E('Emergency skilled birth assistance is summoned.'),birth_emergency:E('The trained birth team completes the assisted shoulder-release sequence; delivery occurs in this simulation.'),neonatal_team:E('Neonatal resuscitation support is ready for immediate newborn assessment.')},
    responseFindings:{birth_emergency:{pelvic:'Birth is complete. The maternal team checks for hemorrhage and trauma; the newborn needs a separate immediate assessment.'}},
    key:'Identify a time-critical delivery obstruction and request skilled shoulder-dystocia assistance and neonatal readiness.',teaching:['Normal maternal vital signs do not remove fetal urgency.','The simulation abstracts trained maneuvers and is not a procedural tutorial.'],risk:'Forceful traction and fundal pressure can cause harm; obtain skilled assistance.',sources:[S.shoulder]
  });
  add('obstetric',{
    id:'sp12',dx:'Prolapsed umbilical cord with fetal compromise',patient:'30-year-old woman, 37 weeks pregnant',chief:'Something is visible after the waters broke',dispatch:'Labor complication after rupture of membranes',
    history:'Membranes ruptured suddenly; the attendant saw a loop of cord before delivery. Birth is not imminent.',
    exam:{pelvic:'A cord loop is visible before the presenting part; excessive handling has been avoided.',circulation:'Maternal pulse and perfusion remain normal.',abdomen:'Gravid abdomen with regular contractions.'},
    vitals:V(104,126,76,22,99,36.9),stability:84,decline:0,
    assessmentTargets:['pelvic','circulation','history'],testTargets:[],reassessmentTargets:['pelvic'],testReports:{fetal_monitor:'Fetal rate is persistently 80/min after membrane rupture.'},
    goals:['cord_relief','obstetric_team','neonatal_team'],criticalGoals:['cord_relief','obstetric_team'],
    benefits:{cord_relief:E('A skilled clinician maintains pressure-relief measures while emergency delivery is organized; this is temporary support.'),obstetric_team:E('Emergency obstetric delivery and rapid transfer are activated.'),neonatal_team:E('A newborn resuscitation team is readied.')},
    responseFindings:{cord_relief:{pelvic:'Cord compression is being relieved by trained assistance; definitive delivery remains urgent.'}},responseReports:{cord_relief:{fetal_monitor:'Fetal rate improves to 110/min under temporary pressure relief. This does not remove the need for emergency delivery.'}},
    key:'Treat visible cord prolapse as a fetal oxygenation emergency despite stable maternal observations.',teaching:['Relieving compression is a bridge to delivery.','Avoid unnecessary cord handling and prevent transfer delays.'],risk:'An apparently well mother can have a critically compromised fetus.',sources:[S.cord]
  });
  add('obstetric',{
    id:'sp13',dx:'Imminent breech birth',patient:'29-year-old woman in term labor',chief:'Unexpected presentation during birth',dispatch:'A birth is progressing rapidly',
    history:'No time for antenatal records to arrive. The buttocks are visible and birth is progressing; a skilled birth attendant is requested.',
    exam:{pelvic:'Buttocks are presenting at the outlet with imminent delivery.',circulation:'Maternal circulation is preserved.',mental:'Alert and following supportive instructions.'},
    vitals:V(108,124,76,24,99,36.9),stability:86,decline:0,
    assessmentTargets:['pelvic','circulation','history'],testTargets:[],reassessmentTargets:['pelvic'],
    goals:['obstetric_team','breech_support','neonatal_team'],criticalGoals:['breech_support'],
    benefits:{obstetric_team:E('Skilled obstetric help is activated with a clear report of imminent breech delivery.'),breech_support:E('The trained attendant supports the imminent breech birth; delivery is completed in this scripted encounter.'),neonatal_team:E('Thermal and resuscitation equipment are prepared for newborn assessment.')},
    responseFindings:{breech_support:{pelvic:'Birth is complete. Maternal bleeding and the newborn condition require immediate reassessment.'}},
    key:'Recognize the presentation, judge imminence and obtain skilled birth support without delaying an unavoidable delivery.',teaching:['This scenario concerns imminent birth, not elective route-of-delivery planning.','Newborn support and maternal hemorrhage assessment follow delivery.'],risk:'Unskilled pulling or attempts to reverse an imminent birth can cause harm.',sources:[S.breech]
  });

  add('pediatric',{
    id:'sp14',dx:'Infant bronchiolitis with hypoxemia',patient:'4-month-old infant, 6 kg',ageGroup:'pediatric',chief:'Fast breathing and poor feeding',dispatch:'An infant is struggling with feeds and breathing',
    history:'Three days of coryza followed by cough and increasing effort. Intake is under half normal; fewer wet diapers. No known cardiac disease.',
    exam:{airway:'Nasal secretions partially obstruct feeding; airway otherwise patent.',breathing:'Subcostal recession and tachypnea.',lungs:'Diffuse fine crackles and wheeze.',circulation:'Mildly prolonged refill; pulses remain palpable.',neuro:'Alert but tiring with feeds.'},
    vitals:V(168,82,48,62,87,37.8),labs:{glucose:81,cr:.25,hgb:11.2},stability:61,decline:.025,
    assessmentTargets:['airway','breathing','circulation','history'],testTargets:[],reassessmentTargets:['breathing','vitals'],
    goals:['gentle_nasal_suction','oxygen','pediatric_team'],criticalGoals:['oxygen'],
    benefits:{gentle_nasal_suction:E('Nasal obstruction improves; lower-airway disease and feeding risk remain.',5,-4,0,-4,2),oxygen:E('Titrated oxygen improves hypoxemia.',12,-6,0,0,7),hfno:E('Escalated respiratory support is initiated for persistent distress.',14,-7,0,-7,8),pediatric_team:E('Pediatric assessment addresses respiratory support, hydration and observation needs.')},
    responseFindings:{gentle_nasal_suction:{airway:'Nasal secretions are reduced, but feeding is still limited by rapid breathing.'},oxygen:{breathing:'Color improves; subcostal recession persists and needs reassessment.'}},
    key:'Support oxygenation and feeding safety in a young infant; assess fatigue and hydration.',teaching:['Routine bronchodilators and steroids are not the usual treatment for bronchiolitis.','The need for investigations depends on severity and atypical features.'],risk:'A reduction in visible effort can represent fatigue rather than recovery.',sources:[S.bronchiolitis]
  });
  add('pediatric',{
    id:'sp15',dx:'Moderate dehydration from pediatric gastroenteritis',patient:'2-year-old child, 12 kg',ageGroup:'pediatric',chief:'Vomiting, diarrhea and fewer wet diapers',dispatch:'A toddler has poor intake and is unusually quiet',
    history:'Watery diarrhea and intermittent nonbilious vomiting for a day. No blood, focal pain or ingestion history.',
    exam:{airway:'Patent; able to swallow small drinks.',circulation:'Dry mucosa, reduced tears, mildly delayed refill.',abdomen:'Soft without focal tenderness or distension.',neuro:'Tired but interactive and consolable.'},
    vitals:V(142,92,56,28,99,37.5),labs:{glucose:72,na:138,cr:.35,bun:25,co2:19,ph:7.34,pco2:34},stability:78,decline:0,
    assessmentTargets:['circulation','abdomen','neuro','history'],testTargets:[],reassessmentTargets:['circulation','vitals'],
    goals:['oral_rehydration','supportive_observation','pediatric_team'],criticalGoals:[],
    benefits:{oral_rehydration:E('Small supervised oral volumes are retained; interaction and peripheral perfusion improve.',8,-14,4),supportive_observation:E('Intake, ongoing losses and repeated hydration findings are documented.'),pediatric_team:E('A pediatric rehydration and follow-up plan is agreed.')},
    responseFindings:{oral_rehydration:{circulation:'Refill is brisker; mucosa is less dry.',neuro:'More interactive and interested in toys.'}},
    key:'Assess dehydration severity and oral tolerance; reassess a supervised oral rehydration trial.',teaching:['Shock or failed oral therapy changes the route and urgency of care.','Bilious vomiting or focal tenderness would prompt a different differential.'],risk:'Do not label all childhood vomiting as gastroenteritis without examining the abdomen.',sources:[S.dehydration]
  });
  add('pediatric',{
    id:'sp16',dx:'Simple febrile seizure, now resolved',patient:'20-month-old child, 11 kg',ageGroup:'pediatric',chief:'A brief seizure with fever',dispatch:'A toddler had a short convulsion and is now sleepy',
    history:'A generalized seizure lasted two minutes and stopped before arrival. First episode, no focal features, recent upper respiratory symptoms. Development previously typical.',
    exam:{airway:'Patent with protective responses.',breathing:'No respiratory distress.',neuro:'Initially sleepy but rouses; moves all limbs equally.',skin:'Warm, no nonblanching rash.',circulation:'Normal pulses and brisk refill.'},
    vitals:V(146,96,58,28,98,38.8),labs:{glucose:96,cr:.3,hgb:11.8},stability:86,decline:0,
    assessmentTargets:['airway','neuro','skin','history'],testTargets:['glucose'],reassessmentTargets:['neuro'],
    goals:['supportive_observation','pediatric_team'],criticalGoals:[],
    benefits:{supportive_observation:E('During observation the child returns to usual interaction without recurrent seizure.',2,-10),pediatric_team:E('Fever-source assessment and caregiver counseling are arranged.'),acetaminophen:E('Age-appropriate comfort treatment is provided; it is not seizure prophylaxis.')},
    harms:{midazolam:E('Sedation after a resolved brief event causes avoidable drowsiness and respiratory risk.',-8,0,0,-5,-3)},
    responseFindings:{supportive_observation:{neuro:'Alert, recognizes caregiver and uses both arms normally.'}},
    key:'Confirm recovery and assess the source of fever and features suggesting a complex seizure or serious infection.',teaching:['A resolved simple febrile seizure does not require rescue antiseizure treatment.','Persistent altered mental state, meningism, focal findings or recurrence changes the assessment.'],risk:'Do not let the seizure label distract from signs of serious infection.',sources:[S.febrile]
  });
  add('pediatric',{
    id:'sp17',dx:'Pediatric sepsis with shock',patient:'5-year-old child, 19 kg',ageGroup:'pediatric',chief:'Fever, lethargy and cold hands',dispatch:'A child with fever is difficult to engage',
    history:'Fever and cough for two days, rapidly less active today. Minimal urine and poor intake.',
    exam:{airway:'Patent but speech is weak.',breathing:'Tachypnea with increased effort.',circulation:'Mottled cool extremities, weak pulses and delayed refill.',neuro:'Responds to voice, less interactive than usual.',lungs:'Focal right-sided crackles.'},
    vitals:V(166,72,40,40,91,39.6),labs:{glucose:80,lactate:5.8,wbc:24,cr:.9},stability:44,decline:.06,
    assessmentTargets:['airway','breathing','circulation','neuro','history'],testTargets:['glucose','lactate'],reassessmentTargets:['vitals','circulation'],
    goals:['iv','oxygen','fluid_challenge','broad_abx','pediatric_team'],criticalGoals:['fluid_challenge','broad_abx'],
    benefits:{oxygen:E('Oxygenation improves.',7,0,0,0,5),fluid_challenge:E('Age-appropriate reassessed fluid support improves perfusion; lungs are reassessed before further fluid.',12,-12,10),broad_abx:E('The pediatric empiric antimicrobial pathway begins; recovery requires ongoing care.',5),pediatric_team:E('Pediatric critical-care response is activated.')},
    responseFindings:{fluid_challenge:{circulation:'Pulses are stronger and refill is shorter; continued shock monitoring is necessary.'}},
    key:'Recognize pediatric shock from perfusion and behavior, provide reassessed support and prompt antimicrobials.',teaching:['Children can compensate before hypotension appears.','Repeated fluids require reassessment for overload and persistent shock.'],risk:'A single improved blood-pressure reading does not establish recovery.',sources:[S.pedSepsis]
  });
  add('pediatric',{
    id:'sp18',dx:'Accidental clonidine ingestion with central nervous system depression',patient:'3-year-old child, 15 kg',ageGroup:'pediatric',chief:'Unexpected sleepiness and slow breathing',dispatch:'A child is unusually difficult to wake',
    history:'A family member found an open medication organizer. Clonidine tablets may be missing; timing and quantity are uncertain.',
    exam:{airway:'Drowsy with reduced protective responses.',breathing:'Slow shallow breaths.',neuro:'Small pupils, responds briefly to stimulation.',circulation:'Bradycardia and cool extremities.'},
    vitals:V(62,76,42,10,89,36.2),labs:{glucose:92,cr:.3},stability:48,decline:.045,ecg:'report_only',
    assessmentTargets:['airway','breathing','neuro','history'],testTargets:['glucose','ecg12'],reassessmentTargets:['vitals','neuro'],testReports:{ecg12:'Sinus bradycardia without QRS widening; interpret alongside ingestion history.'},
    goals:['bvm','iv','mix_poison_center','pediatric_team'],criticalGoals:['bvm'],
    benefits:{bvm:E('Assisted ventilation improves oxygenation while the exposure is assessed.',16,4,0,10,8),fluid_challenge:E('Cautious perfusion support improves the pressure modestly.',6,0,6),mix_poison_center:E('Toxicology advises monitored supportive care and exposure-specific observation.'),pediatric_team:E('Pediatric monitoring and airway capability are arranged.')},
    harms:{oral_glucose:E('Oral treatment risks aspiration in this drowsy child.',-10,0,0,0,-4)},
    key:'Recognize medication exposure as a cause of pediatric bradycardia, hypoventilation and altered consciousness.',teaching:['Obtain the container and formulation details without assuming the apparent tablet count is exact.','Support ventilation and circulation while seeking poison-specialist advice.'],risk:'Do not delay ventilation while searching for an antidote.',sources:[S.poisoning]
  });
  add('pediatric',{
    id:'sp19',dx:'Caustic chemical ingestion with possible aerodigestive injury',patient:'2-year-old child, 13 kg',ageGroup:'pediatric',chief:'Drooling and painful swallowing',dispatch:'A toddler may have swallowed a cleaning product',
    history:'A concentrated alkaline cleaning bottle was open nearby. The child coughed and cried immediately and now refuses drinks.',
    exam:{airway:'Drooling with a hoarse cry; no complete obstruction yet.',breathing:'Mild increased effort without wheeze.',abdomen:'Epigastric tenderness.',skin:'Small chemical contamination on the shirt; no extensive burn.'},
    vitals:V(148,98,60,30,96,36.9),labs:{glucose:101,cr:.3},stability:67,decline:.02,
    assessmentTargets:['airway','breathing','abdomen','history'],testTargets:[],reassessmentTargets:['airway','vitals'],
    goals:['npo','mix_poison_center','advanced_airway','pediatric_team'],criticalGoals:['advanced_airway','pediatric_team'],
    benefits:{npo:E('Oral intake is withheld because swallowing and airway safety are uncertain.'),mix_poison_center:E('The exact product is reviewed; harmful neutralization and induced vomiting are avoided.'),advanced_airway:E('Experienced airway help is ready for evolving swelling.'),pediatric_team:E('Pediatric gastroenterology and airway assessment are arranged.'),decontaminate:E('External contamination is removed using the appropriate hazard protocol.')},
    harms:{oral_rehydration:E('A forced drink provokes coughing and aspiration risk.',-10,0,0,3,-3)},
    key:'Protect the airway and seek product-specific toxicology and pediatric evaluation after symptomatic caustic ingestion.',teaching:['Normal-looking lips do not exclude deeper injury.','Do not attempt chemical neutralization or induce vomiting.'],risk:'Progressive hoarseness and drooling require repeated airway assessment.',sources:[S.caustic]
  });
  add('pediatric',{
    id:'sp20',dx:'Ileocolic intussusception',patient:'9-month-old infant, 8 kg',ageGroup:'pediatric',chief:'Episodes of crying and pallor',dispatch:'An infant has repeated painful episodes and vomiting',
    history:'Sudden episodes of drawing up the legs alternate with lethargic quiet periods. Vomited twice; no typical diarrheal illness.',
    exam:{abdomen:'Intermittent tenderness with a right-sided fullness; not rigid.',circulation:'Pale during attacks, mildly delayed refill.',neuro:'Alert between some episodes but unexpectedly lethargic between others.'},
    vitals:V(154,86,50,34,99,37.2),labs:{glucose:78,cr:.25,lactate:2.4},stability:72,decline:.015,
    assessmentTargets:['abdomen','circulation','neuro','history'],testTargets:['pediatric_ultrasound'],reassessmentTargets:['abdomen','vitals'],testReports:{pediatric_ultrasound:'A target-shaped bowel lesion is consistent with ileocolic intussusception; no free air is reported.'},
    goals:['npo','iv','pediatric_surgery'],criticalGoals:['pediatric_surgery'],
    benefits:{npo:E('Feeding is withheld pending urgent reduction assessment.'),pediatric_surgery:E('Pediatric surgery and radiology coordinate reduction planning.'),fluid_challenge:E('A reassessed fluid bridge improves peripheral perfusion.',5,-5,4),fentanyl:E('Protocol-guided analgesia reduces distress without replacing serial examination.',3,-5)},
    harms:{oral_rehydration:E('Oral intake aggravates vomiting in suspected obstruction.',-5,0,0,2)},
    key:'Recognize episodic distress or unexplained lethargy as a possible bowel emergency and arrange urgent imaging and reduction expertise.',teaching:['The classic triad is often incomplete.','Clinical deterioration or peritonism increases surgical urgency.'],risk:'Do not wait for bloody stool before considering intussusception.',sources:[S.intussusception]
  });
  add('neonatal',{
    id:'sp21',dx:'Malrotation with midgut volvulus',patient:'10-day-old newborn, 3.4 kg',ageGroup:'neonatal',chief:'Green vomiting and increasing sleepiness',dispatch:'A newborn is vomiting green fluid',
    history:'Initially fed normally, then developed clearly green vomit and progressive distension over several hours.',
    exam:{airway:'Patent, with intermittent vomiting.',abdomen:'Distended and tender with reduced bowel sounds.',circulation:'Cool limbs and delayed refill.',neuro:'Lethargic and feeds poorly.'},
    vitals:V(182,58,32,52,96,36.1),labs:{glucose:65,cr:.45,hgb:15.8,lactate:5.2,ph:7.25,co2:18},stability:48,decline:.05,
    assessmentTargets:['airway','abdomen','circulation','history'],testTargets:['glucose'],reassessmentTargets:['vitals','circulation'],testReports:{pediatric_ultrasound:'Urgent specialist imaging raises concern for twisted mesenteric vessels; surgical assessment must not wait for a complete workup.'},
    goals:['npo','iv','fluid_challenge','pediatric_surgery'],criticalGoals:['pediatric_surgery','fluid_challenge'],
    benefits:{npo:E('Enteral feeds are stopped in suspected bowel obstruction.'),fluid_challenge:E('Neonatal reassessed perfusion support modestly improves circulation.',8,-10,7),pediatric_surgery:E('Emergency pediatric surgery is activated for threatened bowel viability.'),neonatal_thermal:E('Temperature support reduces further heat loss.')},
    harms:{oral_rehydration:E('Feeding worsens vomiting and aspiration risk in obstruction.',-12,0,0,2,-2)},
    key:'Treat bilious vomiting in a newborn as a surgical emergency and support perfusion without delaying referral.',teaching:['Early abdominal examination may be less dramatic than the underlying risk.','Time to definitive care matters when bowel perfusion is threatened.'],risk:'Do not substitute a gastroenteritis pathway for neonatal green vomiting.',sources:[S.vomiting,S.infant]
  });
  add('neonatal',{
    id:'sp22',dx:'Neonatal respiratory compromise with recurrent apnea outside birth transition',patient:'12-day-old infant born at 35 weeks, 2.4 kg',ageGroup:'neonatal',chief:'Breathing pauses and dusky color',dispatch:'A young infant has repeated breathing pauses',
    history:'Discharged home several days ago. Feeding is reduced and caregivers describe repeated pauses with color change; this is not the immediate birth period.',
    exam:{airway:'Airway position requires support; protective responses are weak during pauses.',breathing:'Recurrent apnea alternating with shallow breaths.',neuro:'Poor tone during episodes.',circulation:'Bradycardia accompanies the breathing pauses.',newborn:'Age 12 days: assess acute illness rather than assuming normal transition.'},
    vitals:V(86,62,36,8,78,36.4),labs:{glucose:82,cr:.35,hgb:15.4,ph:7.24,pco2:61},stability:43,decline:.06,
    assessmentTargets:['airway','breathing','neuro','newborn','history'],testTargets:['glucose'],reassessmentTargets:['breathing','vitals'],
    goals:['bvm','neonatal_thermal','neonatal_team'],criticalGoals:['bvm'],
    benefits:{bvm:E('Age-appropriate assisted ventilation improves oxygenation and the bradycardia.',20,45,0,26,15),neonatal_thermal:E('A controlled neutral thermal environment is provided.',3),neonatal_team:E('Urgent neonatal transfer investigates respiratory, infectious, cardiac and metabolic causes.')},
    responseFindings:{bvm:{breathing:'Chest movement and oxygenation improve with support; apnea recurs if support is withdrawn.',neuro:'Tone improves somewhat with oxygenation.'}},
    key:'Support a young infant with apnea and investigate an acute cause; neonatal age does not make this a delivery-room transition problem.',teaching:['Apnea and bradycardia can be presenting signs of serious neonatal illness.','Adequate ventilation takes priority over diagnostic labeling.'],risk:'Do not dismiss recurrent apnea with color change as ordinary periodic breathing.',sources:[S.infant]
  });
  add('neonatal',{
    id:'sp23',dx:'Failed cardiorespiratory transition immediately after birth',patient:'Term newborn, 1 minute after birth, 3.3 kg',ageGroup:'neonatal',chief:'Not breathing effectively after birth',dispatch:'A newly delivered baby needs resuscitation support',
    history:'Just delivered after prolonged labor. The newborn is limp with occasional gasps; heart rate is measurable but below the expected transition range.',
    exam:{airway:'No obvious obstructing material.',breathing:'Occasional gasps without effective ventilation.',newborn:'Poor tone, heart rate 70/min and ineffective respirations immediately after delivery.',circulation:'Weak pulses; heart rate needs repeated assessment.'},
    vitals:V(70,54,30,4,58,36.0),labs:{glucose:58,cr:.6,hgb:17.1},stability:43,decline:.055,
    assessmentTargets:['newborn','airway','breathing'],testTargets:[],reassessmentTargets:['newborn','vitals'],
    goals:['neonatal_thermal','newborn_ventilation','neonatal_team'],criticalGoals:['newborn_ventilation'],
    benefits:{neonatal_thermal:E('Controlled warming and initial newborn support prevent further heat loss.',4),newborn_ventilation:E('Effective assisted ventilation produces a prompt rising heart rate in this scripted response.',25,65,0,34,20),neonatal_team:E('The neonatal resuscitation team prepares escalation and post-resuscitation monitoring.')},
    harms:{compressions:E('Compressions before effective ventilation are inappropriate for this heart rate and scenario.',-8)},
    responseFindings:{newborn_ventilation:{newborn:'Heart rate rises and tone improves with effective ventilation; continued assessment determines further support.',breathing:'Assisted breaths produce visible chest movement and improving color.'}},responseVitals:{newborn_ventilation:{hr:135,rr:38,spo2:82,temp:36.2}},
    key:'Prioritize effective ventilation and thermal support during failed newborn transition, using the heart-rate response to reassess.',teaching:['Immediate newborn oxygen saturation normally changes with minutes since birth.','This encounter is distinct from respiratory failure days after birth.'],risk:'Do not apply adult saturation expectations or skip ventilation assessment.',sources:[S.newborn]
  });
  add('neonatal',{
    id:'sp24',dx:'Neonatal sepsis',patient:'7-day-old newborn, 3.1 kg',ageGroup:'neonatal',chief:'Poor feeding and temperature change',dispatch:'A newborn is difficult to wake for feeds',
    history:'Feeding less for a day with fewer wet diapers. Caregiver describes abnormal sleepiness; the infant feels cold rather than feverish.',
    exam:{airway:'Patent but cry is weak.',breathing:'Tachypnea with intermittent grunting.',circulation:'Mottled skin, weak pulses and delayed refill.',neuro:'Lethargic with reduced interaction.',newborn:'Abnormal feeding, temperature and behavior in the first week of life.'},
    vitals:V(186,54,30,66,90,35.5),labs:{glucose:48,lactate:5.4,wbc:3.1,cr:.7,hgb:16.0},stability:43,decline:.055,
    assessmentTargets:['breathing','circulation','neuro','newborn','history'],testTargets:['glucose'],reassessmentTargets:['vitals','glucose'],
    goals:['iv','broad_abx','neonatal_glucose','neonatal_thermal','neonatal_team'],criticalGoals:['broad_abx','neonatal_team'],
    benefits:{broad_abx:E('A neonatal empiric antimicrobial pathway begins without waiting for all results.',5),neonatal_glucose:E('Age-specific glucose treatment corrects the low level while infection care continues.',7),neonatal_thermal:E('Controlled warming reduces heat loss.',4),fluid_challenge:E('A neonatal reassessed fluid challenge supports perfusion.',7,-8,6),oxygen:E('Titrated oxygen improves hypoxemia.',6,0,0,0,5),neonatal_team:E('Urgent neonatal critical-care and infection workup are arranged.')},
    labChanges:{neonatal_glucose:{glucose:82}},responseVitals:{neonatal_thermal:{temp:36.3}},
    key:'Recognize nonspecific neonatal sepsis signs and address infection, glucose, temperature and perfusion together.',teaching:['Hypothermia can be a neonatal infection sign.','A corrected glucose does not resolve the underlying infection.'],risk:'Do not wait for fever or a high white-cell count.',sources:[S.neonatalSepsis]
  });
  add('neonatal',{
    id:'sp25',dx:'Symptomatic neonatal hypoglycemia',patient:'2-day-old newborn, 4.2 kg',ageGroup:'neonatal',chief:'Jitteriness and poor feeding',dispatch:'A newborn is jittery and feeding poorly',
    history:'Born to a parent with diabetes. Feeds have been inconsistent; new jitteriness and lethargy developed this morning.',
    exam:{airway:'Patent; weak but present protective responses.',neuro:'Jittery, lethargic and poorly coordinated feeding.',circulation:'Pulses present, no marked perfusion deficit.',newborn:'A risk factor for early neonatal glucose disturbance is present.'},
    vitals:V(164,68,42,48,97,36.4),labs:{glucose:27,cr:.55,hgb:17.2},stability:61,decline:.025,
    assessmentTargets:['airway','neuro','newborn','history'],testTargets:['glucose'],reassessmentTargets:['glucose','neuro'],
    goals:['iv','neonatal_glucose','neonatal_team'],criticalGoals:['neonatal_glucose'],
    benefits:{neonatal_glucose:E('Monitored neonatal glucose rescue improves activity and jitteriness.',18,-12),neonatal_team:E('Serial glucose monitoring and a feeding or infusion plan are arranged.'),neonatal_thermal:E('Thermal support avoids additional metabolic stress.',2)},
    harms:{insulin:E('Insulin worsens the profound hypoglycemia.',-24,8),oral_glucose:E('The generic oral rescue module is unsuitable for this lethargic newborn with poor feeding safety.',-6)},
    labChanges:{neonatal_glucose:{glucose:76}},responseFindings:{neonatal_glucose:{neuro:'Jitteriness resolves and the newborn is more alert; recurrence must still be checked.'}},
    key:'Measure glucose early, treat symptomatic neonatal hypoglycemia with the appropriate pathway and document a repeat level.',teaching:['A single improved clinical observation does not prove sustained glucose correction.','Neonatal thresholds and treatment choices depend on age and symptoms.'],risk:'A generic vital-sign recheck cannot substitute for repeat glucose.',sources:[S.glucose]
  });
  add('neonatal',{
    id:'sp26',dx:'Neonatal hypothermia after environmental heat loss',patient:'6-hour-old newborn, 2.6 kg',ageGroup:'neonatal',chief:'Low temperature and weak feeding',dispatch:'A newborn is cold after an unplanned out-of-hospital birth',
    history:'The infant remained wet in a cool room after birth. Breathing was initially normal; feeding effort has since decreased.',
    exam:{newborn:'Cool trunk and reduced activity; temperature requires repeated measurement.',breathing:'Spontaneous but slower than expected for this newborn.',circulation:'Cool periphery with mild delayed refill.',neuro:'Sleepy with a weak suck.'},
    vitals:V(104,62,36,26,94,34.8),labs:{glucose:49,cr:.6,hgb:16.8},stability:63,decline:.02,
    assessmentTargets:['newborn','breathing','circulation','history'],testTargets:['glucose','core_temperature'],reassessmentTargets:['vitals','core_temperature'],testReports:{core_temperature:'Measured temperature 34.8°C; accidental hypothermia following heat loss.'},
    goals:['neonatal_thermal','supportive_observation','neonatal_team'],criticalGoals:['neonatal_thermal'],
    benefits:{neonatal_thermal:E('Controlled warming improves temperature and activity gradually in this scripted state.',14,20,0,8,2),supportive_observation:E('Glucose, breathing and temperature are monitored during warming.'),neonatal_team:E('Neonatal assessment checks ongoing feeding needs and alternative causes of low temperature.')},
    responseVitals:{neonatal_thermal:{temp:36.2,hr:128,rr:38}},responseReports:{neonatal_thermal:{core_temperature:'Repeat temperature 36.2°C; continue controlled thermal support and monitoring.'}},
    key:'Correct accidental heat loss with controlled support and reassess breathing, glucose and temperature.',teaching:['Low temperature can also indicate infection or metabolic illness.','Avoid overheating or direct thermal injury while warming.'],risk:'Do not assume exposure explains every abnormal finding in an unwell newborn.',sources:[S.newborn,S.infant]
  });
  add('neonatal',{
    id:'sp27',dx:'Duct-dependent congenital heart disease presenting with circulatory collapse',patient:'6-day-old newborn, 3.5 kg',ageGroup:'neonatal',chief:'Poor feeding, fast breathing and gray color',dispatch:'A newborn has become poorly perfused over several hours',
    history:'Initially appeared well after birth, then developed sweating with feeds and increasing lethargy. No clear fever or illness exposure.',
    exam:{breathing:'Tachypnea without marked wheeze.',circulation:'Weak femoral pulses, cool legs and delayed refill.',newborn:'Right-hand saturation is 92%; foot saturation is 80%.',neuro:'Lethargic.',lungs:'Mild bilateral crackles.'},
    vitals:V(184,52,28,68,84,36.5),labs:{glucose:73,ph:7.18,co2:16,lactate:7.4,cr:.7,hgb:16.1},stability:40,decline:.055,
    assessmentTargets:['breathing','circulation','newborn','history'],testTargets:['glucose'],reassessmentTargets:['vitals','circulation'],testReports:{neonatal_echo:'A critical left-sided outflow obstruction is suspected with duct-dependent systemic blood flow.'},
    goals:['iv','prostaglandin_pathway','neonatal_team'],criticalGoals:['prostaglandin_pathway','neonatal_team'],
    benefits:{prostaglandin_pathway:E('Specialist-directed ductal support improves systemic perfusion in this simulation; apnea monitoring is required.',16,-12,10),neonatal_team:E('Neonatal cardiac retrieval and definitive echocardiography are mobilized.'),oxygen:E('Oxygen is titrated with specialist guidance; perfusion remains the central concern.',2,0,0,0,2)},
    harms:{fluids:E('An unassessed large fluid load worsens congestion in this cardiac shock model.',-12,4,0,4,-4)},
    responseFindings:{prostaglandin_pathway:{circulation:'Femoral pulses and lower-limb warmth improve somewhat; cardiac transfer remains urgent.'}},
    key:'Consider duct-dependent circulation when a previously well newborn develops shock as the duct closes.',teaching:['Sepsis and congenital heart disease can present similarly.','Pre/postductal findings and pulses help guide the differential without replacing specialist assessment.'],risk:'Oxygen alone does not restore obstructed systemic blood flow.',sources:[S.infant]
  });
  add('pediatric',{
    id:'sp28',dx:'Possible inflicted injury requiring safeguarding assessment',patient:'4-month-old nonmobile infant, 5.8 kg',ageGroup:'pediatric',chief:'Bruising and reduced arm movement',dispatch:'A caregiver reports unexplained bruising',
    history:'Accounts of the injury differ. The infant is not independently mobile; no known bleeding disorder. No conclusion about an individual is established at presentation.',
    exam:{skin:'Bruises on the torso and upper arm; document objective appearance and distribution.',limb:'Pain with left-arm movement; distal perfusion is preserved.',neuro:'Alert with age-appropriate interaction.',circulation:'Normal pulses and refill.'},
    vitals:V(138,86,50,34,99,36.8),labs:{glucose:91,cr:.25,hgb:11.5},stability:88,decline:0,
    assessmentTargets:['skin','limb','neuro','history'],testTargets:[],reassessmentTargets:['limb'],
    goals:['safeguarding','pediatric_team','supportive_observation'],criticalGoals:[],
    benefits:{safeguarding:E('A protective disposition and specialist safeguarding review are arranged using objective documentation.'),pediatric_team:E('Pediatric injury assessment evaluates occult trauma and medical explanations.'),supportive_observation:E('The infant receives calm, supervised care while examination findings and caregiver accounts are recorded.'),acetaminophen:E('Age-appropriate pain relief improves comfort.',2,-5)},
    key:'Treat the injury, document findings neutrally and obtain specialist protective assessment without making an unsupported accusation.',teaching:['Bruising in a nonmobile infant warrants careful assessment.','Potential medical mimics and occult injury both require consideration.'],risk:'Do not let an uncertain mechanism prevent necessary treatment and safeguarding.',sources:[S.safeguarding]
  });

  add('environmental',{
    id:'sp29',dx:'Exertional heat stroke',patient:'22-year-old runner',chief:'Collapse and confusion in hot weather',dispatch:'A runner is confused after collapsing outdoors',
    history:'Strenuous exertion in high heat. Teammates report unusual behavior before collapse; no known seizure disorder or ingestion.',
    exam:{airway:'Patent, but mental state threatens ongoing protection.',skin:'Very hot skin; sweating is present.',neuro:'Confused, unable to follow a multistep instruction.',circulation:'Rapid pulses and delayed refill.',exposure:'Ongoing radiant heat load until moved to a cooling area.'},
    vitals:V(152,94,54,34,96,40.8),labs:{glucose:105,na:140,lactate:4.7,cr:1.6},stability:47,decline:.06,
    assessmentTargets:['airway','neuro','exposure','history'],testTargets:['glucose','core_temperature'],reassessmentTargets:['core_temperature','neuro'],testReports:{core_temperature:'Core temperature 40.8°C with acute central nervous system dysfunction.'},
    goals:['remove_heat','mix_active_cooling','iv','icu'],criticalGoals:['mix_active_cooling'],
    benefits:{remove_heat:E('Environmental heat exposure is stopped and a cooling area is prepared.',3),mix_active_cooling:E('Rapid whole-body cooling reduces the core temperature in this scripted response.',22,-22,6,-6),fluid_challenge:E('Reassessed isotonic support improves perfusion without delaying cooling.',5,-5,5),icu:E('Urgent transfer includes ongoing cooling, temperature and organ-injury monitoring.')},
    responseVitals:{mix_active_cooling:{temp:38.6}},responseFindings:{mix_active_cooling:{neuro:'Follows simple instructions but remains confused; serious organ injury is still possible.'}},responseReports:{mix_active_cooling:{core_temperature:'Repeat core temperature 38.6°C during controlled cooling; avoid overshoot and continue monitoring.'}},
    key:'Identify heat-associated encephalopathy and make rapid cooling the immediate treatment priority.',teaching:['Sweating does not exclude heat stroke.','Hydration alone is insufficient when core temperature and neurologic findings indicate heat stroke.'],risk:'Do not delay cooling for complete laboratory results.',sources:[S.heat]
  });
  add('environmental',{
    id:'sp30',dx:'Heat exhaustion without encephalopathy',patient:'41-year-old outdoor worker',chief:'Weakness, nausea and dizziness in the heat',dispatch:'A worker feels faint after prolonged outdoor activity',
    history:'Several hours working in hot conditions with limited fluids. No collapse, confusion or focal neurologic symptoms.',
    exam:{neuro:'Alert, oriented and coordinated.',skin:'Sweaty and warm.',circulation:'Tachycardia with mild postural symptoms.',exposure:'Symptoms began during heat exposure and improve in shade.'},
    vitals:V(116,106,64,24,99,38.2),labs:{glucose:97,na:138,bun:24},stability:82,decline:0,
    assessmentTargets:['neuro','circulation','exposure','history'],testTargets:['core_temperature'],reassessmentTargets:['vitals','neuro'],testReports:{core_temperature:'Core temperature 38.2°C; cognition remains normal.'},
    goals:['remove_heat','oral_rehydration','supportive_observation'],criticalGoals:[],
    benefits:{remove_heat:E('Rest and a cooler environment reduce the heat load.',6,-6,0,-2),oral_rehydration:E('Tolerated oral fluids improve symptoms and pulse over observation.',6,-12,5),supportive_observation:E('Repeat examination confirms preserved cognition and improving symptoms.')},
    responseVitals:{remove_heat:{temp:37.7}},responseFindings:{oral_rehydration:{circulation:'Less postural dizziness and stronger peripheral pulses.'}},responseReports:{remove_heat:{core_temperature:'Temperature decreases to 37.7°C in the cooler environment.'}},
    key:'Differentiate a heat-related symptomatic illness with intact cognition from heat stroke, while reassessing for deterioration.',teaching:['Persistent symptoms require reconsideration of alternative causes.','Fluid intake should be appropriate to the clinical context rather than indiscriminate.'],risk:'New confusion would change the urgency and treatment pathway.',sources:[S.heat]
  });
  add('environmental',{
    id:'sp31',dx:'Moderate accidental hypothermia',patient:'62-year-old hiker',chief:'Cold exposure with slowed responses',dispatch:'A hiker was found after an overnight exposure',
    history:'Wet clothing and prolonged cold exposure. The patient is now sheltered; no known major fall.',
    exam:{neuro:'Slow responses, slurred speech and impaired coordination.',circulation:'Slow palpable pulse and cool skin.',breathing:'Slow spontaneous respirations.',exposure:'Wet clothing, cold trunk and reduced shivering.'},
    vitals:V(44,86,52,9,92,30.6),labs:{glucose:68,lactate:3.2},stability:56,decline:.02,ecg:'report_only',
    assessmentTargets:['breathing','circulation','neuro','exposure','history'],testTargets:['glucose','core_temperature','ecg3'],reassessmentTargets:['core_temperature','vitals'],testReports:{core_temperature:'Core temperature 30.6°C.',ecg3:'Slow organized rhythm with hypothermia-associated conduction changes; the synthetic standard trace is not used.'},
    goals:['gentle_handling','rewarming','icu'],criticalGoals:['rewarming'],
    benefits:{gentle_handling:E('Further heat loss and unnecessary movement are minimized.',3),rewarming:E('Controlled rewarming gradually improves consciousness and circulation in this scripted state.',15,12,8,4,2),oxygen:E('Oxygen support is provided while respiratory adequacy is reassessed.',3,0,0,0,3),icu:E('Appropriate hypothermia-capable care and monitored transport are arranged.')},
    responseVitals:{rewarming:{temp:32.2}},responseReports:{rewarming:{core_temperature:'Repeat core temperature 32.2°C; continued controlled rewarming is required.'}},responseFindings:{rewarming:{neuro:'Answers are clearer but coordination and temperature remain abnormal.'}},
    key:'Recognize impaired consciousness and bradycardia from cold exposure, prevent further cooling and arrange controlled rewarming.',teaching:['A slow pulse in hypothermia is not automatically an atropine-responsive problem.','Handle and transport carefully while reassessing breathing and circulation.'],risk:'Direct uncontrolled heat can injure cold tissue.',sources:[S.hypothermia]
  });
  add('environmental',{
    id:'sp32',dx:'Drowning with persistent respiratory impairment',patient:'19-year-old swimmer',chief:'Cough and shortness of breath after water rescue',dispatch:'A rescued swimmer is coughing and struggling to breathe',
    history:'Submerged briefly in a lake. Breathing and pulses are present after rescue; there was no reported head-first dive.',
    exam:{airway:'Patent with coughing and small amounts of frothy fluid.',breathing:'Marked work of breathing.',lungs:'Bilateral coarse crackles.',neuro:'Alert but anxious.',exposure:'Wet and cold after rescue.'},
    vitals:V(122,112,70,32,83,35.6),labs:{glucose:108,ph:7.31,pco2:46,lactate:3.4},stability:54,decline:.045,
    assessmentTargets:['airway','breathing','lungs','exposure','history'],testTargets:[],reassessmentTargets:['breathing','vitals'],
    goals:['oxygen','rewarming','icu'],criticalGoals:['oxygen'],
    benefits:{oxygen:E('Oxygen improves saturation, but respiratory impairment persists.',15,-6,0,-3,10),oxygen_nrb:E('High-concentration oxygen improves saturation while respiratory effort is monitored.',17,-6,0,-3,12),bvm:E('Assisted ventilation is available if effort becomes inadequate.',12,0,0,0,8),rewarming:E('Wet exposure is addressed and further heat loss is prevented.',3),icu:E('Monitored transfer is arranged for ongoing respiratory impairment.')},
    responseFindings:{oxygen:{breathing:'Color improves but crackles and increased work remain.'}},
    key:'Treat the oxygenation and ventilation problem after drowning and monitor persistent respiratory impairment.',teaching:['Do not attempt to drain water from the lungs.','This patient has pulses and spontaneous breathing; resuscitation decisions depend on actual findings.'],risk:'Initial improvement after rescue does not erase ongoing hypoxemia.',sources:[S.drowning]
  });
  add('environmental',{
    id:'sp33',dx:'Significant thermal burn',patient:'38-year-old adult',chief:'Painful burns after a cooking-fuel fire',dispatch:'A person sustained burns when fuel ignited',
    history:'Flames involved the torso and arms. The patient is out of danger; no enclosed-space smoke exposure reported.',
    exam:{airway:'Normal voice, no oral soot or stridor.',skin:'Mixed partial- and full-thickness burns over roughly one-fifth of body surface.',circulation:'Tachycardia; distal hand perfusion is intact.',limb:'Arm burns are not circumferential; finger movement and distal perfusion are preserved.',exposure:'Burn depth and extent require careful assessment; prevent whole-body cooling.'},
    vitals:V(124,108,66,26,98,36.4),labs:{glucose:125,lactate:2.7},stability:68,decline:.015,
    assessmentTargets:['airway','skin','circulation','limb','exposure','history'],testTargets:[],reassessmentTargets:['vitals','limb'],
    goals:['burn_cover','iv','fentanyl','burn_team'],criticalGoals:['burn_team'],
    benefits:{burn_cover:E('Appropriate burn first aid and protective coverage reduce ongoing injury without inducing hypothermia.',5),fentanyl:E('Monitored analgesia reduces severe pain.',5,-10,0,-3),fluid_challenge:E('Reassessed perfusion support is coordinated with the burn pathway.',4,0,5),burn_team:E('Burn-center consultation guides fluid needs and transfer.')},
    responseFindings:{burn_cover:{skin:'Burns are protected; depth, perfusion and temperature still require repeated checks.'},fentanyl:{limb:'The patient permits reassessment; hand pulses and refill remain preserved.'}},
    key:'Assess burn extent and airway risk, provide analgesia and appropriate initial wound care, and arrange burn expertise.',teaching:['Fluid requirements depend on size, timing and ongoing assessment.','Pain and visible redness do not alone establish burn depth.'],risk:'Avoid whole-body hypothermia during burn care.',sources:[S.burns]
  });
  add('environmental',{
    id:'sp34',dx:'Smoke inhalation injury with carbon monoxide exposure',patient:'46-year-old adult rescued from a house fire',chief:'Hoarse voice, cough and headache',dispatch:'A person has escaped an enclosed-space fire',
    history:'Several minutes in a smoke-filled room. Headache and nausea accompany progressive hoarseness.',
    exam:{airway:'Soot around the mouth, hoarse voice and increasing swelling.',breathing:'Tachypnea with cough.',lungs:'Scattered wheeze.',neuro:'Slow to answer but follows commands.',skin:'Small superficial facial burns.',exposure:'Enclosed-space smoke exposure; the patient is now out of the contaminated area.'},
    vitals:V(122,114,70,30,99,37.0),labs:{lactate:3.8,glucose:118},stability:62,decline:.035,
    assessmentTargets:['airway','breathing','neuro','exposure','history'],testTargets:['mix_coox'],reassessmentTargets:['airway','neuro'],testReports:{mix_coox:'Carboxyhemoglobin 22%; a standard pulse oximeter reading of 99% does not exclude impaired oxygen carriage.'},
    goals:['oxygen_nrb','advanced_airway','burn_team'],criticalGoals:['oxygen_nrb','advanced_airway'],
    benefits:{oxygen_nrb:E('High-concentration oxygen is provided for smoke-associated CO exposure.',12,-6,0,-3),advanced_airway:E('Experienced airway assessment and early controlled airway planning are activated.'),burn_team:E('Burn and inhalation-injury expertise are arranged.')},
    responseFindings:{oxygen_nrb:{neuro:'Headache eases slightly; ongoing CO and airway evaluation remain necessary.'}},
    key:'Recognize evolving airway injury and treat CO exposure despite an apparently normal pulse-oximeter value.',teaching:['Airway swelling can progress after leaving the fire.','Co-oximetry and exposure context address a limitation of routine pulse oximetry.'],risk:'Do not use a normal SpO₂ reading to dismiss smoke-associated toxicity.',sources:[S.burns]
  });
  add('environmental',{
    id:'sp35',dx:'Alkaline chemical skin burn',patient:'34-year-old industrial worker',chief:'Burning pain after a chemical spill',dispatch:'Chemical exposure to both forearms',
    history:'Concentrated alkaline cleaner soaked clothing and forearm skin. The product label is available; no ingestion reported.',
    exam:{airway:'Normal voice and no respiratory symptoms.',skin:'Wet contaminated sleeves with painful erythema and patchy pale areas.',exposure:'Residual chemical remains on clothing and skin.',limb:'Finger movement and distal perfusion are currently intact.'},
    vitals:V(110,132,80,22,99,36.8),stability:82,decline:0,
    assessmentTargets:['skin','exposure','limb','history'],testTargets:[],reassessmentTargets:['skin','limb'],
    goals:['decontaminate','mix_poison_center','burn_team'],criticalGoals:['decontaminate'],
    benefits:{decontaminate:E('Hazard-specific decontamination stops ongoing exposure and reduces burning pain.',10,-8,0,-2),mix_poison_center:E('The chemical identity guides decontamination and systemic-risk assessment.'),burn_team:E('Burn assessment is arranged because depth may evolve.'),fentanyl:E('Monitored analgesia improves comfort.',3,-4)},
    responseFindings:{decontaminate:{skin:'Visible contamination is removed; residual pale and painful areas need burn review.',exposure:'The contaminant is isolated with rescuer protection maintained.'}},
    key:'Protect rescuers, stop ongoing chemical contact and use agent-specific advice while reassessing tissue injury.',teaching:['Chemical injury can continue while material remains in contact.','Neutralizing one chemical with another can create additional injury.'],risk:'Do not confuse a small surface area with a minor-depth burn.',sources:[S.burns,S.caustic]
  });
  add('environmental',{
    id:'sp36',dx:'High-voltage electrical injury with deep tissue damage',patient:'40-year-old utility worker',chief:'Burns and muscle pain after electrical contact',dispatch:'An electrical source has been isolated after an injury',
    history:'High-voltage contact followed by a short fall. The source is confirmed isolated before patient contact.',
    exam:{airway:'Patent.',skin:'Small contact burns at hand and foot.',limb:'Painful swollen forearm; distal pulse remains present.',circulation:'Irregular pulse with occasional premature beats.',spine:'Back tenderness after a fall; neurologic evaluation is required.'},
    vitals:V(116,108,66,24,97,36.6),labs:{k:5.5,cr:1.4},stability:66,decline:.02,ecg:'report_only',
    assessmentTargets:['circulation','skin','limb','spine','history'],testTargets:['ecg12','chem','sp_ck'],reassessmentTargets:['limb','vitals'],testReports:{ecg12:'Sinus tachycardia with ventricular ectopy after electrical exposure.',sp_ck:'Creatine kinase 7,800 U/L, consistent with significant muscle injury.'},
    goals:['telemetry','iv','burn_team','trauma'],criticalGoals:['burn_team'],
    benefits:{telemetry:E('Continuous rhythm surveillance is established.'),burn_team:E('Electrical burn expertise assesses hidden deep-tissue injury.'),trauma:E('Associated fall and trauma injuries are assessed.'),fluid_challenge:E('Reassessed perfusion and renal-support fluid planning begins.',5,0,5)},
    key:'Assess electrical, cardiac, muscle and traumatic consequences beyond the visible burn.',teaching:['Small external marks can accompany deep injury.','A palpable distal pulse does not exclude a developing compartment problem.'],risk:'Do not re-enter an energized scene or assume the skin findings show the full injury.',sources:[S.burns]
  });
  add('environmental',{
    id:'sp37',dx:'Lightning injury with respiratory arrest and preserved circulation',patient:'27-year-old outdoor recreation participant',chief:'Not breathing effectively after a lightning strike',dispatch:'Lightning has injured a person outdoors',
    history:'Witnessed nearby strike with collapse. Scene hazards have been reassessed. A central pulse is present but breathing remains inadequate.',
    exam:{airway:'Patent after positioning.',breathing:'Occasional ineffective gasps.',circulation:'A regular central pulse is present.',neuro:'Unresponsive; later examination is needed after oxygenation.',skin:'Branching erythematous markings and small superficial burns.'},
    vitals:V(86,104,66,4,70,36.7),labs:{glucose:106},stability:39,decline:.06,
    assessmentTargets:['airway','breathing','circulation','neuro','history'],testTargets:['ecg12'],reassessmentTargets:['breathing','vitals'],
    goals:['bvm','telemetry','trauma','icu'],criticalGoals:['bvm'],
    benefits:{bvm:E('Ventilatory support corrects hypoxemia while circulation remains present.',25,8,0,12,20),telemetry:E('Rhythm monitoring detects delayed cardiac complications.'),trauma:E('The team evaluates associated trauma, neurologic and auditory injury.'),icu:E('Critical-care observation is arranged after respiratory arrest.')},
    responseFindings:{bvm:{breathing:'Assisted breaths produce chest rise and improving color; spontaneous breathing begins to return.',neuro:'Begins to respond to painful stimulation after oxygenation improves.'}},
    key:'Recognize respiratory failure with a pulse after lightning and provide immediate ventilation while evaluating associated injury.',teaching:['The initial priorities depend on breathing and circulation, not the extent of skin marks.','Neurologic deficits and associated trauma require reassessment.'],risk:'Do not overlook ventilation because the pulse has returned or remains present.',sources:[S.lightning]
  });
  add('environmental',{
    id:'sp38',dx:'Deep frostbite of the feet',patient:'49-year-old stranded traveler',chief:'Numb, discolored feet after cold exposure',dispatch:'A person has cold-injured feet after overnight exposure',
    history:'Prolonged freezing exposure. Now in a heated medical shelter with no expected refreezing risk; core temperature is normal.',
    exam:{exposure:'Frozen footwear removed by the clinical team; no ongoing systemic cold exposure.',limb:'Toes are pale, firm and insensate before controlled thawing.',skin:'No warmth-related blistering yet.',neuro:'Alert and coherent.'},
    vitals:V(94,128,78,20,98,36.2),stability:88,decline:0,
    assessmentTargets:['exposure','limb','skin','history'],testTargets:['core_temperature'],reassessmentTargets:['limb'],testReports:{core_temperature:'Core temperature 36.2°C; local freezing injury remains significant.'},
    goals:['frostbite_care','iv','fentanyl','burn_team'],criticalGoals:[],
    benefits:{frostbite_care:E('The team protects tissue and begins the appropriate controlled thaw pathway after confirming no refreezing risk.'),fentanyl:E('Monitored analgesia improves pain during rewarming.',3,-6),burn_team:E('Urgent frostbite expertise assesses tissue salvage options and timing.')},
    responseFindings:{frostbite_care:{limb:'After controlled thawing, toes are swollen and mottled with hemorrhagic blisters; tissue viability remains uncertain.'}},
    key:'Protect tissue, establish refreezing risk and systemic temperature, provide analgesia and arrange timely frostbite expertise.',teaching:['The final depth of injury may not be clear immediately.','Normal core temperature does not exclude severe local tissue injury.'],risk:'Avoid rubbing, direct high heat or a thaw-refreeze cycle.',sources:[S.frostbite]
  });
  add('environmental',{
    id:'sp39',dx:'Rattlesnake envenomation with progressive swelling and coagulopathy',patient:'37-year-old hiker in the Mojave region',chief:'Increasing pain and swelling after a bite',dispatch:'A hiker was bitten on the calf',
    history:'A snake was seen but not captured. Swelling has progressed rapidly from the calf toward the knee; nausea and gum bleeding developed.',
    exam:{limb:'Two punctures with expanding swelling and tenderness; distal perfusion remains present.',skin:'Ecchymosis around the bite.',circulation:'Tachycardia with mild hypotension.',neuro:'Alert without current weakness.'},
    vitals:V(118,96,60,24,97,36.8),labs:{hgb:12.2},stability:62,decline:.025,
    assessmentTargets:['limb','skin','circulation','history'],testTargets:['coagulation'],reassessmentTargets:['limb','vitals'],testReports:{coagulation:'Platelets are reduced, fibrinogen is low and clotting times are prolonged.'},
    goals:['envenomation_care','mix_poison_center','antivenom_pathway','iv'],criticalGoals:['antivenom_pathway'],
    benefits:{envenomation_care:E('The limb is protected and serial swelling and perfusion findings are documented.'),mix_poison_center:E('Regional toxicology guides species-relevant assessment and treatment.'),antivenom_pathway:E('Specialist-directed antivenom care begins; progression slows in this scripted response.',12,-8,8)},
    harms:{tourniquet:E('An occlusive tourniquet risks additional ischemic injury.',-14,5),heparin:E('Anticoagulation is inappropriate for this venom-associated bleeding pattern.',-12)},
    responseFindings:{antivenom_pathway:{limb:'Swelling remains substantial but the marked border is no longer advancing rapidly.'}},
    key:'Recognize progressive local and systemic envenomation and arrange regional poison and antivenom care.',teaching:['Treatment depends on the regional species and clinical effects.','Do not risk another bite by trying to capture the animal.'],risk:'Normal pulses do not rule out serious envenomation.',sources:[S.envenomation]
  });
  add('environmental',{
    id:'sp40',dx:'Systemic bark-scorpion envenomation',patient:'3-year-old child in southern Nevada, 14 kg',ageGroup:'pediatric',chief:'Uncontrolled movements and drooling after a sting',dispatch:'A child has become very distressed after a sting',
    history:'A scorpion was seen near a shoe. The child now has abnormal eye movements, excessive saliva and muscle jerking.',
    exam:{airway:'Copious saliva with swallowing difficulty.',breathing:'Increased effort; closely monitor protection and ventilation.',neuro:'Roving eye movements and generalized involuntary muscle activity.',skin:'A small painful sting site without a large local lesion.'},
    vitals:V(168,118,72,38,94,37.2),labs:{glucose:121,cr:.3},stability:58,decline:.025,
    assessmentTargets:['airway','breathing','neuro','skin','history'],testTargets:[],reassessmentTargets:['airway','neuro'],
    goals:['mix_poison_center','antivenom_pathway','pediatric_team'],criticalGoals:['antivenom_pathway'],
    benefits:{mix_poison_center:E('Regional toxicology identifies a systemic scorpion syndrome and appropriate treatment resources.'),antivenom_pathway:E('Specialist-directed antivenom treatment reduces neuromuscular symptoms in this simulation.',15,-20,0,-6,2),pediatric_team:E('Pediatric airway and monitoring support are mobilized.'),suction:E('Accessible secretions are cleared with appropriate assistance.',4,0,0,0,2)},
    harms:{tourniquet:E('An occlusive tourniquet provides no benefit and can injure the limb.',-12)},
    responseFindings:{antivenom_pathway:{neuro:'Involuntary movements and abnormal eye movements diminish.',airway:'Secretions decrease, but protective responses still require reassessment.'}},
    key:'Distinguish systemic neuromuscular toxicity from a simple painful local sting, particularly in a young child.',teaching:['A small skin mark can accompany significant systemic symptoms.','Antivenom decisions and availability require regional specialist guidance.'],risk:'Do not interpret agitation solely as a behavioral problem.',sources:[S.scorpion,S.envenomation]
  });
  add('environmental',{
    id:'sp41',dx:'Decompression sickness with neurologic symptoms',patient:'44-year-old recreational diver',chief:'Joint pain and tingling after diving',dispatch:'A diver feels unwell after repetitive dives',
    history:'Deep repetitive dives finished one hour ago. Shoulder pain is followed by leg tingling and an unsteady gait; no sudden surface collapse.',
    exam:{neuro:'Reduced leg sensation and ataxic gait.',limb:'Deep joint discomfort without traumatic deformity.',breathing:'Spontaneous breathing without marked distress.',circulation:'Stable pulse and perfusion.'},
    vitals:V(106,132,82,22,97,36.7),labs:{glucose:102},stability:76,decline:0,
    assessmentTargets:['neuro','limb','breathing','history'],testTargets:['glucose'],reassessmentTargets:['neuro'],
    goals:['oxygen_nrb','dive_support','recompression'],criticalGoals:['recompression'],
    benefits:{oxygen_nrb:E('High-concentration oxygen is started for suspected decompression illness.',5),dive_support:E('Monitored transfer is organized without unnecessary altitude exposure.'),recompression:E('A hyperbaric center coordinates definitive evaluation and recompression.')},
    key:'Connect delayed neurologic and musculoskeletal symptoms to recent diving and initiate oxygen and recompression referral.',teaching:['A normal saturation does not negate decompression illness.','Symptoms can occur despite apparently compliant dive profiles.'],risk:'Do not send the patient on an unplanned flight or back into the water for recompression.',sources:[S.diving]
  });
  add('environmental',{
    id:'sp42',dx:'Arterial gas embolism after rapid ascent',patient:'31-year-old diver',chief:'Sudden weakness immediately after surfacing',dispatch:'A diver collapsed just after a rapid ascent',
    history:'An uncontrolled ascent was followed within minutes by confusion and left-sided weakness. Witnesses report a brief loss of consciousness.',
    exam:{airway:'Patent with protective responses; reassess as consciousness changes.',neuro:'Left arm and leg weakness with confusion.',breathing:'Chest discomfort but bilateral breath sounds.',circulation:'Tachycardia with maintained pressure.',chest:'No obvious traumatic chest injury.'},
    vitals:V(118,138,84,26,94,36.6),labs:{glucose:108},stability:59,decline:.02,
    assessmentTargets:['airway','breathing','neuro','history'],testTargets:['glucose'],reassessmentTargets:['neuro','vitals'],
    goals:['oxygen_nrb','dive_support','recompression','icu'],criticalGoals:['oxygen_nrb','recompression'],
    benefits:{oxygen_nrb:E('High-concentration oxygen is provided immediately; partial symptom improvement does not cancel referral.',8,0,0,0,3),dive_support:E('Appropriate monitored transport is arranged with attention to possible pulmonary barotrauma.'),recompression:E('Emergency hyperbaric consultation is activated for suspected arterial gas embolism.'),icu:E('Airway and neurologic monitoring are maintained during transfer.')},
    key:'Recognize abrupt neurologic symptoms near surfacing as a diving emergency requiring oxygen and urgent hyperbaric coordination.',teaching:['Arterial gas embolism and decompression sickness have overlapping initial care.','Transient improvement does not prove the injury has resolved.'],risk:'Do not let a routine stroke workup delay diving-specific consultation.',sources:[S.diving]
  });
  add('environmental',{
    id:'sp43',dx:'High-altitude pulmonary edema',patient:'28-year-old climber at 3,900 m',chief:'Shortness of breath at rest after ascent',dispatch:'A climber has worsening cough and breathlessness',
    history:'Rapid ascent two days ago. Exercise tolerance fell yesterday; now breathless at rest with a wet cough.',
    exam:{breathing:'Tachypnea and marked effort at rest.',lungs:'Bilateral crackles.',neuro:'Alert and coordinated currently.',circulation:'Tachycardia without peripheral edema.'},
    vitals:V(126,124,76,34,68,37.3),labs:{glucose:106},stability:51,decline:.045,
    assessmentTargets:['breathing','lungs','neuro','history'],testTargets:[],reassessmentTargets:['breathing','vitals'],
    goals:['oxygen','descent'],criticalGoals:['oxygen','descent'],
    benefits:{oxygen:E('Supplemental oxygen improves oxygenation and reduces distress.',15,-8,0,-4,12),descent:E('Assisted descent to lower altitude reduces the environmental driver of illness.',15,-10,0,-5,10),cpap:E('Experienced noninvasive support is used as a bridge while descent is arranged.',6,0,0,-3,4)},
    harms:{fluids:E('An unneeded fluid load aggravates pulmonary edema.',-15,4,0,3,-5)},
    responseFindings:{descent:{breathing:'Work of breathing eases after descent and oxygen; crackles and monitoring needs persist.'}},
    key:'Recognize altitude-associated respiratory distress and prioritize oxygen and assisted descent with minimal exertion.',teaching:['Consider pneumonia, embolism and cardiac causes in the differential.','Medication does not replace oxygen and descent.'],risk:'Do not ask a hypoxemic patient to walk down unassisted.',sources:[S.altitude]
  });
  add('environmental',{
    id:'sp44',dx:'High-altitude cerebral edema',patient:'35-year-old trekker at 4,500 m',chief:'Confusion and inability to walk steadily',dispatch:'A trekker has headache and worsening coordination',
    history:'Rapid ascent followed by headache and nausea. Companions now report behavior change and inability to walk a straight line.',
    exam:{neuro:'Truncal ataxia, confusion and drowsiness without a clear focal deficit.',breathing:'Mild tachypnea.',circulation:'Perfusion remains preserved.',exposure:'High-altitude environment with continued exposure.'},
    vitals:V(116,136,84,28,73,36.5),labs:{glucose:98,na:139},stability:51,decline:.04,
    assessmentTargets:['neuro','breathing','exposure','history'],testTargets:['glucose'],reassessmentTargets:['neuro','vitals'],
    goals:['oxygen','descent','dexamethasone'],criticalGoals:['descent'],
    benefits:{oxygen:E('Oxygen supports cerebral oxygen delivery.',8,0,0,0,10),descent:E('Assisted descent reduces hypoxic exposure; neurologic recovery still needs monitoring.',15,-6,0,-3,8),dexamethasone:E('The altitude cerebral-edema adjunct is given under protocol while descent proceeds.',6)},
    responseFindings:{descent:{neuro:'More alert after oxygen and descent, but ataxia has not fully resolved.'}},
    key:'Treat altitude-associated ataxia and altered consciousness as a descent emergency while excluding glucose and other mimics.',teaching:['Severe ataxia distinguishes this from uncomplicated altitude headache.','Oxygen and corticosteroid therapy support rather than replace descent.'],risk:'Do not wait for coma before initiating evacuation.',sources:[S.altitude]
  });

  add('behavioral',{
    id:'sp45',dx:'Panic attack with hyperventilation after medical assessment',patient:'25-year-old adult',chief:'Chest tightness and tingling',dispatch:'Sudden distress with fast breathing',
    history:'Symptoms began during an intensely stressful meeting. Similar previous episodes were medically evaluated, but this encounter still needs assessment. No ingestion, fever or exertional onset.',
    exam:{breathing:'Rapid deep breathing without wheeze or accessory-muscle fatigue.',lungs:'Clear bilateral air entry.',circulation:'Warm and well perfused.',neuro:'Alert, bilateral fingertip tingling without focal deficit.',mental:'Frightened, able to engage in calm conversation.'},
    vitals:V(116,136,82,34,100,36.8),labs:{glucose:98},stability:90,decline:0,
    assessmentTargets:['breathing','lungs','neuro','mental','history'],testTargets:['glucose','ecg12'],reassessmentTargets:['mental','vitals'],
    goals:['deescalate','paced_breathing','supportive_observation'],criticalGoals:[],
    benefits:{deescalate:E('A quiet setting and nonjudgmental reassurance make it easier to describe symptoms.',0,-5),paced_breathing:E('Gentle paced breathing reduces overbreathing and tingling in this scripted encounter.',0,-12,0,-14),supportive_observation:E('Repeat assessment confirms improving symptoms without new medical red flags.')},
    responseFindings:{paced_breathing:{mental:'Less frightened, able to discuss the episode and an agreed follow-up plan.',neuro:'Tingling resolves as breathing settles; no focal deficit emerges.'}},
    key:'Assess dangerous medical causes, then provide calm support and reassessment for a panic-pattern presentation.',teaching:['Anxiety can accompany serious cardiopulmonary illness; it is not an exclusion test.','Do not use paper-bag rebreathing.'],risk:'Do not diagnose panic solely because a patient appears distressed.',sources:[S.panic,S.chestPain]
  });
  add('behavioral',{
    id:'sp46',dx:'Acute psychosis requiring collaborative assessment',patient:'23-year-old adult',chief:'Frightening experiences and difficulty sleeping',dispatch:'A person requests help because they feel unsafe',
    history:'Several days of hearing voices and feeling watched. No known intoxication or head injury. The patient is frightened and requests that staff explain each step.',
    exam:{mental:'Reports distressing voices and persecutory beliefs; no expressed intent to harm anyone. Attention and orientation are preserved.',neuro:'No focal deficit or fluctuation in consciousness.',skin:'No fever or toxidrome findings.',circulation:'Normal perfusion.'},
    vitals:V(104,128,78,20,99,36.8),labs:{glucose:103},stability:94,decline:0,
    assessmentTargets:['mental','neuro','history'],testTargets:['glucose','mental_status'],reassessmentTargets:['mental'],testReports:{mental_status:'The patient can engage with one calm clinician. Assess medical/substance causes, needs, capacity and immediate safety individually; psychosis does not imply violence.'},
    goals:['deescalate','psychiatric_review','safety_plan'],criticalGoals:[],
    benefits:{deescalate:E('Predictable communication and reduced stimulation build trust.',0,-8),psychiatric_review:E('A collaborative specialist assessment addresses symptoms, medication options and support.'),safety_plan:E('The patient agrees to a supported plan and identifies a trusted person.')},
    harms:{midazolam:E('Unindicated sedation obscures assessment and risks avoidable harm in this cooperative patient.',-5,0,0,-3)},
    responseFindings:{deescalate:{mental:'More willing to talk; voices remain distressing and still need assessment.'}},
    key:'Offer respectful engagement, medical exclusion and an individualized mental-health and safety assessment.',teaching:['The symptom description does not establish a chronic diagnosis.','Restriction or sedation is not a default response to psychosis.'],risk:'Do not confront beliefs aggressively or equate unusual perceptions with dangerousness.',sources:[S.psychosis,S.deescalation]
  });
  add('behavioral',{
    id:'sp47',dx:'Acute manic episode',patient:'34-year-old adult',chief:'Very little sleep and escalating activity',dispatch:'Family is concerned about several days of marked behavior change',
    history:'Almost no sleep for five nights, rapidly increasing projects and spending, and missed usual mood medication. Denies stimulant use; collateral information is available with consent.',
    exam:{mental:'Pressured speech, racing ideas, elevated and irritable mood; readily distracted but oriented.',neuro:'No focal deficit or fluctuating consciousness.',circulation:'Normal perfusion.',skin:'Afebrile without marked diaphoresis.'},
    vitals:V(108,136,82,20,99,36.9),labs:{glucose:101},stability:94,decline:0,
    assessmentTargets:['mental','neuro','history'],testTargets:['glucose','mental_status'],reassessmentTargets:['mental'],testReports:{mental_status:'Assessment identifies reduced sleep, accelerated thinking and impaired judgment. Review medical/substance causes, capacity, self-neglect and support needs without assuming aggression.'},
    goals:['deescalate','psychiatric_review','safety_plan','supportive_observation'],criticalGoals:[],
    benefits:{deescalate:E('Clear brief communication and a low-stimulation setting improve engagement.',0,-6),psychiatric_review:E('A clinician reviews mood treatment, physical health and the need for crisis care.'),safety_plan:E('A supported plan addresses rest, supervision, practical risks and the person’s preferences.'),supportive_observation:E('Hydration, nutrition, sleep needs and changes in behavior are monitored.')},
    responseFindings:{deescalate:{mental:'Speech remains rapid, but the patient can participate in a brief shared plan.'}},
    key:'Recognize a manic pattern, assess medical contributors and coordinate collaborative crisis and treatment review.',teaching:['Sleep loss and impaired judgment may create serious needs without violence.','A calm interaction does not by itself resolve the episode.'],risk:'Do not reduce the assessment to whether the patient is disruptive.',sources:[S.mania]
  });
  add('behavioral',{
    id:'sp48',dx:'Depressive crisis with suicidal ideation',patient:'42-year-old adult',chief:'Feeling unable to stay safe',dispatch:'A person has asked for urgent emotional support',
    history:'Several weeks of worsening depression. The person tells a friend they are afraid they may act on suicidal thoughts and has agreed to assessment. No ingestion or injury is disclosed.',
    exam:{mental:'Tearful and hopeless, reports current suicidal thoughts; remains willing to engage. Private direct assessment is needed.',neuro:'Alert and oriented.',circulation:'Normal perfusion.',skin:'No injury identified on consented assessment.'},
    vitals:V(88,122,76,18,99,36.7),stability:95,decline:0,
    assessmentTargets:['mental','history'],testTargets:['suicide_assessment'],reassessmentTargets:['mental'],testReports:{suicide_assessment:'Current suicidal thoughts and concern about acting on them require urgent individualized assessment. The person accepts continuous supportive contact and specialist crisis care. A numerical score cannot determine safety.'},
    goals:['deescalate','safety_plan','crisis_team','supportive_observation'],criticalGoals:[],
    benefits:{deescalate:E('The person feels heard after calm, direct, nonjudgmental conversation.'),safety_plan:E('A collaborative immediate plan identifies supportive contacts and reduces access to hazards while urgent care is arranged.'),crisis_team:E('A mental-health crisis clinician accepts the urgent handover.'),supportive_observation:E('The person remains with a supportive clinician rather than being left alone while risk is assessed.')},
    responseFindings:{deescalate:{mental:'More willing to disclose concerns; expressed relief does not establish that risk has resolved.'}},
    key:'Take disclosure seriously, assess directly and privately, maintain supportive contact and arrange urgent crisis care.',teaching:['Normal vital signs do not describe suicide risk.','A safety plan supports care; it does not replace urgent assessment when current safety is uncertain.'],risk:'Do not infer safety from a promise, a low score or a moment of improved mood.',sources:[S.crisis]
  });
  add('behavioral',{
    id:'sp49',dx:'Substance-associated agitation with preserved attention',patient:'28-year-old adult',chief:'Restlessness and palpitations',dispatch:'A distressed person has rapid speech and a racing heart',
    history:'Voluntarily reports stimulant use earlier tonight and little sleep. Requests water and a quieter space; no chest pain, seizure or violent behavior is reported.',
    exam:{mental:'Restless and anxious but oriented, attentive and cooperative.',skin:'Mild diaphoresis.',neuro:'No focal deficit or sustained rigidity.',circulation:'Tachycardia with normal perfusion.'},
    vitals:V(128,152,90,24,99,37.5),labs:{glucose:112,na:140},stability:87,decline:0,
    assessmentTargets:['mental','neuro','skin','history'],testTargets:['glucose','ecg12','core_temperature'],reassessmentTargets:['mental','vitals'],testReports:{core_temperature:'Core temperature 37.5°C; no current severe hyperthermia.'},
    goals:['deescalate','supportive_observation','mix_poison_center'],criticalGoals:[],
    benefits:{deescalate:E('A quieter environment and calm explanation reduce distress.',0,-10,0,-3),supportive_observation:E('Temperature, chest symptoms, mental state and circulation are repeatedly assessed.'),mix_poison_center:E('Substance-specific advice helps determine monitoring and escalation needs.')},
    responseFindings:{deescalate:{mental:'Can remain seated and participate in assessment; intoxication still needs monitoring.'}},
    key:'Assess toxic and medical complications while using respectful de-escalation for a cooperative intoxicated patient.',teaching:['Agitation is a finding requiring assessment, not a diagnosis or a justification for force.','Hyperthermia, seizure, chest pain or loss of attention changes urgency.'],risk:'Do not overlook physiological complications or apply automatic restraint.',sources:[S.deescalation,S.poisoning]
  });
  add('behavioral',{
    id:'sp50',dx:'Acute medical delirium associated with medication and dehydration',patient:'79-year-old adult',chief:'New confusion and fluctuating alertness',dispatch:'Family reports a sudden change from usual behavior',
    history:'Usually independent. A sedating over-the-counter antihistamine was started two days ago; intake has been poor. Family describes marked fluctuation over hours.',
    exam:{mental:'Inattention, disorientation and fluctuating alertness; this differs from baseline.',neuro:'No clear focal deficit.',circulation:'Dry mucosa with mild postural symptoms.',skin:'Afebrile.',abdomen:'No focal abdominal tenderness.'},
    vitals:V(108,106,64,20,97,36.7),labs:{glucose:104,na:144,bun:34,cr:1.3},stability:82,decline:0,
    assessmentTargets:['mental','neuro','circulation','history'],testTargets:['glucose','chem','mental_status'],reassessmentTargets:['mental','vitals'],testReports:{mental_status:'Acute onset, fluctuation and inattention support a delirium syndrome. Review medication, hydration, oxygenation, infection and other causes; no single cause is assumed sufficient.'},
    goals:['medication_review','fluid_challenge','supportive_observation','consult'],criticalGoals:[],
    benefits:{medication_review:E('The contributing medication is identified and held pending clinician review.'),fluid_challenge:E('Reassessed hydration improves circulation modestly.',5,-6,6),supportive_observation:E('Reorientation, familiar support and sensory aids improve comfort while causes are investigated.')},
    harms:{midazolam:E('Unindicated sedation further clouds consciousness and risks respiratory depression.',-8,0,0,-4)},
    responseFindings:{supportive_observation:{mental:'Less distressed with familiar support, but inattention persists and still needs medical evaluation.'}},
    key:'Treat new fluctuating inattention as a medical syndrome, investigate causes and provide supportive reorientation.',teaching:['Delirium can be quiet or withdrawn rather than agitated.','A psychiatric history does not exclude a new medical illness.'],risk:'Do not label acute confusion as baseline dementia without collateral assessment.',sources:[S.delirium]
  });
  add('mimics',{
    id:'sp51',dx:'Recurrent functional limb weakness with an established specialist care plan',patient:'29-year-old adult',chief:'Leg weakness after a stressful day',dispatch:'A person is having difficulty walking',
    history:'A neurologist previously diagnosed functional motor symptoms using positive findings. The patient and available care plan describe this episode as their usual pattern; no new back pain, trauma or bladder change.',
    exam:{neuro:'Variable voluntary leg power with preserved automatic movement on skilled examination; no new cranial-nerve finding.',spine:'No new saddle symptoms or spinal tenderness.',mental:'Distressed by real loss of function and concerned about being dismissed.',circulation:'Normal perfusion.'},
    vitals:V(92,124,76,20,99,36.8),labs:{glucose:99},stability:94,decline:0,
    assessmentTargets:['neuro','spine','mental','history'],testTargets:['glucose'],reassessmentTargets:['neuro'],
    goals:['functional_support','supportive_observation','consult'],criticalGoals:[],
    benefits:{functional_support:E('The documented plan uses a clear explanation and supported movement without confrontation.'),supportive_observation:E('Symptoms and any new neurologic red flags are reassessed; dignity and comfort are preserved.')},
    responseFindings:{functional_support:{neuro:'Some supported movement improves; this response is not itself proof of diagnosis.'}},
    key:'Use the established positive specialist diagnosis and current assessment while remaining alert to new neurological disease.',teaching:['Functional symptoms are real and not evidence of fabrication.','New or different deficits still require an appropriate acute neurologic pathway.'],risk:'Do not diagnose functional symptoms solely because routine tests are normal.',sources:[S.neuroReferral]
  });
  add('mimics',{
    id:'sp52',dx:'Functional seizure matching a documented specialist diagnosis',patient:'32-year-old adult',chief:'A recurrent episode of shaking',dispatch:'A person is having a seizure-like episode',
    history:'A specialist video-EEG assessment established functional seizures; a written plan describes the current typical episode. No coexisting epilepsy is documented. No new injury, illness or exposure is reported.',
    exam:{airway:'Patent with preserved protective responses.',breathing:'Regular breathing and stable oxygenation during the event.',neuro:'Variable asynchronous movements matching the documented typical event; ongoing observation checks for atypical features.',mental:'Distress is apparent when able to communicate.'},
    vitals:V(104,128,78,22,99,36.8),labs:{glucose:96},stability:94,decline:0,
    assessmentTargets:['airway','breathing','neuro','history'],testTargets:['glucose'],reassessmentTargets:['neuro'],
    goals:['functional_support','supportive_observation','consult'],criticalGoals:[],
    benefits:{functional_support:E('The known care plan is followed with calm support and protection from injury.'),supportive_observation:E('The episode settles during supportive observation; new red flags remain grounds for reassessment.')},
    harms:{midazolam:E('Unindicated benzodiazepine treatment adds sedation risk without treating the documented functional mechanism.',-8,0,0,-4),midazolam_im:E('Unindicated benzodiazepine treatment can cause avoidable respiratory harm.',-8,0,0,-4)},
    responseFindings:{supportive_observation:{neuro:'Movements have stopped; the patient can explain the episode and participate in the follow-up plan.'}},
    key:'Protect the patient and follow a verified functional-seizure plan while assessing any new or atypical features.',teaching:['Functional and epileptic seizures can coexist in some patients.','No single observed movement pattern safely establishes the diagnosis in an undifferentiated event.'],risk:'Avoid stigmatizing language and unnecessary escalation that causes iatrogenic harm.',sources:[S.functional]
  });
  add('mimics',{
    id:'sp53',dx:'Vasovagal syncope with complete recovery',patient:'21-year-old adult',chief:'A brief faint after seeing blood',dispatch:'A person briefly lost consciousness',
    history:'Nausea, warmth and dimming vision preceded a short faint during a blood draw. Rapid recovery on lying down; no exertional event, chest pain or family history of sudden death.',
    exam:{neuro:'Fully oriented, no focal deficit.',circulation:'Pulse and perfusion are now normal.',skin:'Pallor is resolving.',chest:'No cardiopulmonary abnormality on focused assessment.'},
    vitals:V(72,110,68,18,99,36.7),labs:{glucose:93},stability:94,decline:0,
    assessmentTargets:['neuro','circulation','history'],testTargets:['glucose','ecg12'],reassessmentTargets:['vitals'],
    goals:['supportive_observation','oral_rehydration','consult'],criticalGoals:[],
    benefits:{supportive_observation:E('Observed recovery and repeat examination show no persistent neurologic or circulatory deficit.'),oral_rehydration:E('Tolerated fluids and rest improve residual lightheadedness.',0,0,4)},
    key:'Recognize a compatible trigger, prodrome and recovery while screening for cardiac, hemorrhagic and neurologic red flags.',teaching:['A faint during exertion or without prodrome would change the risk assessment.','An ECG and careful history support, rather than replace, clinical judgment.'],risk:'Do not assume every transient loss of consciousness is a benign faint.',sources:[S.syncope]
  });
  add('mimics',{
    id:'sp54',dx:'Orthostatic syncope associated with dehydration and medication',patient:'70-year-old adult',chief:'Lightheadedness when standing',dispatch:'A person fainted shortly after getting out of bed',
    history:'Poor intake during a minor illness and a recently increased antihypertensive dose. Symptoms occur on standing and ease lying down. No bleeding, chest pain or focal symptoms.',
    exam:{circulation:'Dry mucosa; resting perfusion is preserved.',neuro:'Normal examination at rest.',skin:'No melena or bruising reported.',mental:'Alert and able to describe the postural trigger.'},
    vitals:V(94,116,70,18,98,36.8),labs:{glucose:101,bun:29,cr:1.2,hgb:13.1},stability:87,decline:0,
    assessmentTargets:['circulation','neuro','history'],testTargets:['ecg12','orthostatic_bp'],reassessmentTargets:['vitals'],testReports:{orthostatic_bp:'With supported standing, BP falls from 116/70 to 86/54 mmHg and reproduces lightheadedness; the test is stopped safely.'},
    goals:['medication_review','oral_rehydration','supportive_observation'],criticalGoals:[],
    benefits:{medication_review:E('Potential contributors are reviewed with the prescribing clinician.'),oral_rehydration:E('Tolerated fluid replacement improves postural symptoms.',3,-4,5),supportive_observation:E('Fall precautions and repeat examination guide a safe disposition.')},
    responseReports:{oral_rehydration:{orthostatic_bp:'Repeat supported assessment shows less pressure drop and no presyncope; ongoing medication review is still needed.'}},
    key:'Link a reproduced postural pressure fall to symptoms while assessing medication, volume and serious alternative causes.',teaching:['A positive orthostatic finding does not rule out coexisting cardiac disease or bleeding.','Prevent a further fall during assessment.'],risk:'Do not conduct an unsupported standing test in an unstable patient.',sources:[S.syncope]
  });
  add('mimics',{
    id:'sp55',dx:'Musculoskeletal chest wall pain after clinical assessment',patient:'36-year-old adult',chief:'Localized chest pain after lifting',dispatch:'Chest discomfort began while moving furniture',
    history:'Sharp focal pain after lifting an awkward load, worsened by arm movement. No breathlessness, syncope, diaphoresis or exertional pressure pattern.',
    exam:{chest:'The same focal pain is reproduced by chest-wall palpation and resisted arm movement.',lungs:'Clear bilateral air entry.',circulation:'Normal perfusion.',neuro:'Normal alertness and motor examination.'},
    vitals:V(84,126,78,18,99,36.8),labs:{troponin:.01},stability:95,decline:0,
    assessmentTargets:['chest','lungs','circulation','history'],testTargets:['ecg12'],reassessmentTargets:['chest'],
    goals:['acetaminophen','mobility_support','consult'],criticalGoals:[],
    benefits:{acetaminophen:E('Appropriate nonopioid pain relief reduces discomfort.',0,-2),mobility_support:E('A comfortable movement and follow-up plan is agreed with clear return precautions.')},
    responseFindings:{acetaminophen:{chest:'Focal movement-related pain is reduced; no new cardiopulmonary findings appear.'}},
    key:'Assess dangerous chest-pain causes before accepting a musculoskeletal pattern and provide proportionate care.',teaching:['Reproducible tenderness alone does not exclude acute coronary syndrome.','Risk, history and associated findings determine whether further testing is needed.'],risk:'Do not use response to analgesia as a diagnostic test.',sources:[S.chestPain]
  });
  add('mimics',{
    id:'sp56',dx:'Acute mechanical low back pain without red flags',patient:'43-year-old adult',chief:'Lower back pain after lifting',dispatch:'A person has back pain and difficulty moving comfortably',
    history:'Pain began lifting a box. No major trauma, cancer history, immunosuppression, fever, new urinary dysfunction or saddle sensory change.',
    exam:{spine:'Paraspinal tenderness and painful movement; no midline bony tenderness or sacral neurologic deficit.',neuro:'Leg strength and sensation are preserved.',circulation:'Normal perfusion.',abdomen:'Soft, nontender, no pulsatile mass on focused assessment.'},
    vitals:V(88,132,80,18,99,36.8),stability:95,decline:0,
    assessmentTargets:['spine','neuro','abdomen','history'],testTargets:[],reassessmentTargets:['spine'],
    goals:['mobility_support','supportive_observation','consult'],criticalGoals:[],
    benefits:{mobility_support:E('Comfortable supported movement and an activity plan improve function without forced manipulation.'),supportive_observation:E('Repeat assessment confirms no emerging neurologic or systemic red flags.')},
    responseFindings:{mobility_support:{spine:'Can change position and take a few supported steps more comfortably; no new weakness or saddle symptoms.'}},
    key:'Screen for spinal, vascular and systemic emergencies, then support activity and an individualized symptom-management plan.',teaching:['Routine imaging is not indicated solely by uncomplicated acute back pain.','New bladder dysfunction, saddle sensory loss or progressive weakness requires urgent reassessment.'],risk:'Do not assign a mechanical label before checking red flags.',sources:[S.back]
  });

  add('eye_ent',{
    id:'sp57',dx:'Significant epistaxis with ongoing blood loss',patient:'16-year-old adolescent, 60 kg',ageGroup:'pediatric',chief:'A nosebleed that will not stop',dispatch:'Persistent nasal bleeding with lightheadedness',
    history:'Bleeding has continued for 40 minutes despite brief intermittent attempts at pressure. No major facial trauma; bleeding history and medication use need review.',
    exam:{airway:'Able to speak; blood is being swallowed and spat out.',circulation:'Pale with tachycardia and mild delayed refill.',skin:'No petechiae or widespread bruising.',neuro:'Alert, feels faint when standing.'},
    vitals:V(120,98,60,22,98,36.7),labs:{hgb:11.8,cr:.7},stability:73,decline:.012,
    assessmentTargets:['airway','circulation','history'],testTargets:[],reassessmentTargets:['airway','vitals'],testReports:{coagulation:'No major coagulation abnormality is identified in this authored sample.'},
    goals:['epistaxis_control','iv','ent_team'],criticalGoals:['epistaxis_control'],
    benefits:{epistaxis_control:E('Supervised nasal bleeding control substantially reduces the flow.',12,-8,5),ent_team:E('ENT assessment is requested for persistent significant bleeding.'),fluid_challenge:E('Reassessed volume support improves lightheadedness.',4,0,4)},
    harms:{heparin:E('Anticoagulation worsens the bleeding risk.',-15,4,-5)},
    responseFindings:{epistaxis_control:{airway:'Little fresh blood is now seen; continued observation checks for recurrent or posterior bleeding.'}},
    key:'Protect the airway, control bleeding, assess perfusion and escalate persistent significant epistaxis.',teaching:['Swallowed blood can hide the apparent volume lost.','Recurrent or unusually heavy bleeding warrants assessment for contributing disease or medication.'],risk:'Do not send a persistently bleeding, lightheaded patient away without reassessment.',sources:[S.epistaxis]
  });
  add('eye_ent',{
    id:'sp58',dx:'Secondary post-tonsillectomy hemorrhage',patient:'9-year-old child, 30 kg',ageGroup:'pediatric',chief:'Spitting and vomiting fresh blood',dispatch:'Bleeding several days after throat surgery',
    history:'Tonsillectomy six days ago. The child has been swallowing frequently and has now vomited fresh blood.',
    exam:{airway:'Fresh oropharyngeal bleeding with frequent swallowing; aspiration risk is present.',circulation:'Pale with rapid weak peripheral pulse.',neuro:'Anxious and alert.',breathing:'Spontaneous respirations with no current complete obstruction.'},
    vitals:V(138,86,48,28,97,37.2),labs:{hgb:10.2,cr:.5,lactate:3.9},stability:56,decline:.035,
    assessmentTargets:['airway','breathing','circulation','history'],testTargets:[],reassessmentTargets:['airway','vitals'],
    goals:['npo','iv','blood','ent_team','advanced_airway'],criticalGoals:['ent_team','blood'],
    benefits:{npo:E('Oral intake is withheld while urgent hemorrhage and anesthesia care are arranged.'),blood:E('Blood-product support improves perfusion; the surgical bleeding source persists.',10,-8,10),ent_team:E('Immediate ENT and operating-theater assessment are activated.'),advanced_airway:E('An experienced airway clinician prepares for a potentially difficult bloody airway.'),suction:E('Accessible blood is cleared with appropriate assistance without blind deep instrumentation.',3,0,0,0,1)},
    harms:{oral_rehydration:E('Oral intake increases aspiration risk and complicates urgent operative care.',-8,0,0,0,-3)},
    key:'Treat post-tonsillectomy bleeding as an airway and hemorrhage emergency with early ENT and anesthesia involvement.',teaching:['Children may swallow significant blood before obvious hematemesis.','A temporary pause in bleeding does not establish safety.'],risk:'Do not delay specialist escalation while waiting for a hemoglobin result.',sources:[S.tonsil]
  });
  add('eye_ent',{
    id:'sp59',dx:'Odontogenic infection with spreading floor-of-mouth involvement',patient:'45-year-old adult',chief:'Jaw swelling and difficulty swallowing',dispatch:'Facial swelling with a changing voice',
    history:'Several days of lower molar pain progressed to submandibular swelling, fever and difficulty swallowing. Now unable to open the mouth fully.',
    exam:{airway:'Muffled voice, drooling and trismus; floor of mouth is raised.',breathing:'Increased effort with concern for evolving obstruction.',skin:'Firm submandibular swelling and erythema.',circulation:'Tachycardic but perfused.'},
    vitals:V(124,108,66,26,95,38.9),labs:{wbc:20,lactate:2.7},stability:61,decline:.03,
    assessmentTargets:['airway','breathing','circulation','history'],testTargets:[],reassessmentTargets:['airway','vitals'],
    goals:['npo','iv','broad_abx','advanced_airway','ent_team'],criticalGoals:['advanced_airway','ent_team'],
    benefits:{npo:E('Oral intake is withheld while airway safety is uncertain.'),broad_abx:E('Broad antimicrobial coverage begins; drainage and airway assessment remain necessary.',4),advanced_airway:E('Expert airway planning is initiated before complete obstruction develops.'),ent_team:E('Maxillofacial and ENT teams coordinate source control.')},
    harms:{oral_rehydration:E('A forced oral drink is unsafe with drooling and impaired swallowing.',-8,0,0,0,-3)},
    key:'Identify spreading dental infection with airway-risk features and arrange early expert airway and surgical care.',teaching:['A dental origin does not imply a minor infection.','Antibiotics alone may not control an established deep-space collection.'],risk:'Do not wait for stridor or hypoxemia before calling airway expertise.',sources:[S.dental]
  });
  add('eye_ent',{
    id:'sp60',dx:'Alkaline chemical eye injury',patient:'31-year-old laboratory worker',chief:'Severe eye pain after a splash',dispatch:'A chemical has splashed into one eye',
    history:'An alkaline cleaning solution entered the right eye minutes ago. The product label is available; no penetrating mechanism.',
    exam:{eyes:'Marked tearing, blepharospasm and reduced right-eye vision; corneal haze is visible.',skin:'Minor nearby splash contamination.',neuro:'Alert without other neurologic symptoms.',exposure:'A chemical ocular exposure is ongoing until appropriate irrigation and decontamination occur.'},
    vitals:V(108,138,84,22,99,36.8),stability:90,decline:0,
    assessmentTargets:['eyes','exposure','history'],testTargets:['ocular_ph','visual_acuity'],reassessmentTargets:['ocular_ph'],testReports:{ocular_ph:'Right ocular-surface pH 10.5. Start or continue irrigation immediately; do not wait for a full examination.',visual_acuity:'Right eye: counting fingers; left eye: 20/20.'},
    goals:['eye_irrigation','ophthalmology'],criticalGoals:['eye_irrigation'],
    benefits:{eye_irrigation:E('Prompt supervised irrigation corrects the surface pH; damage still requires specialist assessment.',0,-8,0,-2),ophthalmology:E('Urgent ophthalmic review evaluates corneal and deeper injury.')},
    responseReports:{eye_irrigation:{ocular_ph:'Repeat ocular-surface pH 7.1 after irrigation and reassessment; continue checking for rebound contamination.',visual_acuity:'Right eye: 20/100 after irrigation; vision remains impaired.'}},responseFindings:{eye_irrigation:{eyes:'Pain and spasm lessen, but corneal haze and impaired vision persist.'}},
    key:'Begin immediate irrigation, verify pH response and arrange urgent ophthalmology without delaying decontamination for tests.',teaching:['Visual recovery may be incomplete despite a corrected surface pH.','Repeated pH assessment checks for residual material or rebound alkalinity.'],risk:'A detailed examination must not postpone irrigation.',sources:[S.eyeInjury]
  });
  add('eye_ent',{
    id:'sp61',dx:'Penetrating eye injury with suspected open globe',patient:'39-year-old metalworker',chief:'Sudden eye pain and vision loss after an impact',dispatch:'A fragment struck the eye during metalwork',
    history:'High-velocity metal-on-metal impact without adequate eye protection. No chemical splash.',
    exam:{eyes:'Irregular pupil, visible corneal wound and reduced vision; examination stops before pressure is applied.',neuro:'Alert without loss of consciousness.',skin:'No major external hemorrhage.'},
    vitals:V(98,132,80,20,99,36.8),stability:92,decline:0,
    assessmentTargets:['eyes','history'],testTargets:['visual_acuity'],reassessmentTargets:['eyes'],testReports:{visual_acuity:'Injured eye: hand movement only on noncontact assessment. Other eye: 20/20.',eye_pressure:'NOT PERFORMED: suspected open globe. Tonometry and pressure on the globe are avoided.',slit_lamp:'Limited noncontact specialist assessment supports suspected full-thickness injury; urgent surgery evaluation is required.'},
    goals:['eye_shield','npo','ophthalmology'],criticalGoals:['eye_shield','ophthalmology'],
    benefits:{eye_shield:E('A rigid protective shield is placed without pressure or manipulation.'),npo:E('Oral intake is withheld pending urgent operative assessment.'),ophthalmology:E('Emergency ophthalmic surgery assessment is activated.'),ondansetron:E('Nausea is treated to reduce distress and vomiting risk.',0)},
    harms:{eye_irrigation:E('Irrigation and manipulation are inappropriate for this penetrating mechanism.',-8)},
    key:'Recognize possible open-globe injury, avoid pressure or manipulation and arrange immediate ophthalmic care.',teaching:['Do not remove an embedded foreign body.','External wound size does not establish the extent of internal injury.'],risk:'Pressure from examination or a padded dressing can worsen an open-globe injury.',sources:[S.eyePenetrating]
  });
  add('eye_ent',{
    id:'sp62',dx:'Acute angle-closure glaucoma',patient:'65-year-old adult',chief:'Severe eye pain with nausea and blurred vision',dispatch:'Painful red eye with headache and vomiting',
    history:'Sudden unilateral pain, halos around lights and declining vision. No trauma or chemical exposure.',
    exam:{eyes:'Red painful eye, hazy cornea and a poorly reactive mid-dilated pupil.',neuro:'No focal limb deficit.',circulation:'Stable perfusion.',abdomen:'Nausea without focal abdominal tenderness.'},
    vitals:V(104,152,88,22,99,36.7),stability:88,decline:0,
    assessmentTargets:['eyes','neuro','history'],testTargets:['visual_acuity','eye_pressure'],reassessmentTargets:['eye_pressure'],testReports:{visual_acuity:'Affected eye: 20/200; other eye: 20/30.',eye_pressure:'Affected eye pressure 48 mmHg, markedly elevated.'},
    goals:['glaucoma_pathway','ophthalmology'],criticalGoals:['glaucoma_pathway','ophthalmology'],
    benefits:{glaucoma_pathway:E('Specialist-directed pressure-lowering treatment begins; pain partially improves.',0,-6),ophthalmology:E('Emergency ophthalmic assessment and definitive treatment are arranged.')},
    responseReports:{glaucoma_pathway:{eye_pressure:'Repeat pressure 28 mmHg; still above the desired range and requiring specialist treatment.'}},responseFindings:{glaucoma_pathway:{eyes:'Pain and nausea ease, but vision remains blurred.'}},
    key:'Identify a painful red eye with reduced vision and raised pressure as a sight-threatening emergency.',teaching:['Nausea and headache can dominate the presentation.','Symptomatic improvement does not replace definitive ophthalmic treatment.'],risk:'Do not label this a routine migraine or conjunctivitis without examining vision and the eye.',sources:[S.redEye]
  });
  add('eye_ent',{
    id:'sp63',dx:'Orbital cellulitis',patient:'11-year-old child, 38 kg',ageGroup:'pediatric',chief:'Swollen painful eye with fever',dispatch:'A child has worsening swelling around one eye',
    history:'Recent sinus symptoms followed by fever and progressive unilateral swelling. Eye movement is painful and vision seems reduced.',
    exam:{eyes:'Proptosis, painful restricted eye movements and reduced acuity.',skin:'Marked eyelid erythema and swelling.',neuro:'Alert; headache is present without focal weakness.',circulation:'Tachycardic but well perfused.'},
    vitals:V(128,108,66,24,98,39.0),labs:{wbc:19.6,cr:.5,hgb:12.4},stability:75,decline:.008,
    assessmentTargets:['eyes','neuro','history'],testTargets:['visual_acuity','ct_orbits'],reassessmentTargets:['eyes'],testReports:{visual_acuity:'Affected eye: 20/80 with painful eye movements; other eye: 20/20.',ct_orbits:'Postseptal inflammation with a subperiosteal collection and adjacent sinus disease.'},
    goals:['npo','iv','broad_abx','ophthalmology','ent_team'],criticalGoals:['broad_abx','ophthalmology'],
    benefits:{npo:E('Oral intake is withheld until the need for surgery is clarified.'),broad_abx:E('Urgent IV antimicrobial treatment begins; vision and intracranial risk require continued monitoring.',4),ophthalmology:E('Urgent ophthalmology review is activated.'),ent_team:E('ENT evaluates sinus disease and possible surgical drainage.')},
    key:'Distinguish orbital red flags from a superficial eyelid infection and arrange urgent imaging, IV treatment and specialist care.',teaching:['Painful or restricted movements, proptosis and reduced vision suggest orbital involvement.','A collection may need drainage in addition to antimicrobials.'],risk:'Do not manage this as uncomplicated conjunctivitis or minor periorbital swelling.',sources:[S.orbital]
  });
  add('eye_ent',{
    id:'sp64',dx:'Retinal detachment',patient:'58-year-old adult',chief:'Flashes, floaters and a shadow in one eye',dispatch:'A new shadow is spreading across vision',
    history:'Sudden flashes and many new floaters followed by a painless curtain-like shadow. Prior myopia and recent cataract surgery.',
    exam:{eyes:'Painless field defect with no red eye or corneal haze.',neuro:'No limb weakness, speech change or other focal findings.',circulation:'Normal perfusion.'},
    vitals:V(82,132,78,18,99,36.7),stability:95,decline:0,
    assessmentTargets:['eyes','neuro','history'],testTargets:['visual_acuity','fundus_exam'],reassessmentTargets:['eyes'],testReports:{visual_acuity:'Affected eye: 20/60 with a peripheral field defect; other eye: 20/25.',fundus_exam:'Dilated specialist examination identifies an elevated detached retinal segment; central macular involvement needs urgent assessment.'},
    goals:['ophthalmology','supportive_observation'],criticalGoals:['ophthalmology'],
    benefits:{ophthalmology:E('Same-day emergency retinal assessment and treatment planning are arranged.'),supportive_observation:E('Visual symptoms and safe assisted mobility are monitored during transfer.')},
    key:'Recognize painless flashes, floaters and a progressive field shadow as a retinal emergency.',teaching:['Absence of pain does not imply a harmless visual complaint.','Time-sensitive specialist assessment aims to preserve remaining vision.'],risk:'Do not provide routine follow-up alone for a new curtain-like visual defect.',sources:[S.retina]
  });
  add('eye_ent',{
    id:'sp65',dx:'Acute central retinal artery occlusion',patient:'72-year-old adult',chief:'Sudden painless loss of vision in one eye',dispatch:'Abrupt monocular visual loss',
    history:'Severe right-eye visual loss began 35 minutes ago. No preceding flashes, trauma or pain; vascular risk factors are present. No headache or jaw symptoms reported.',
    exam:{eyes:'Marked monocular loss with a relative afferent pupillary defect; the eye is not red.',neuro:'No limb or language deficit on focused assessment.',circulation:'Regular pulse with maintained perfusion.'},
    vitals:V(88,164,90,18,99,36.7),labs:{glucose:115},stability:94,decline:0,
    assessmentTargets:['eyes','neuro','history'],testTargets:['visual_acuity'],reassessmentTargets:['eyes','neuro'],testReports:{visual_acuity:'Right eye: hand movement only; left eye: 20/30.',fundus_exam:'A specialist reports retinal pallor and a central red spot consistent with acute retinal arterial ischemia.'},
    goals:['stroke_alert','ophthalmology'],criticalGoals:['stroke_alert','ophthalmology'],
    benefits:{stroke_alert:E('The patient is routed for immediate stroke-center assessment, including timing and vascular evaluation.'),ophthalmology:E('Urgent ophthalmic confirmation proceeds alongside the stroke pathway.')},
    key:'Treat abrupt painless monocular visual loss from suspected retinal arterial ischemia as a stroke-center emergency.',teaching:['A normal limb examination does not exclude a retinal stroke.','Reperfusion decisions require an appropriate specialist pathway and are not simulated as guaranteed visual recovery.'],risk:'Do not delay urgent referral for routine outpatient eye review.',sources:[S.retinalArtery]
  });

  window.PulseCaseFactory.register(specs);
}());
