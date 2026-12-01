// Case content is loaded separately so new study cases share one runtime.
const CASES = Array.isArray(window.PULSE_CASES) ? window.PULSE_CASES : [];
const ESCALATIONS = Object.assign({}, window.PULSE_ESCALATIONS || {}, Object.fromEntries(CASES.filter(c=>c.escalation).map(c=>[c.id,c.escalation])));
const ASSESS=[{id:'airway',label:'Airway & speech',cost:7,group:'Primary'},{id:'breathing',label:'Work of breathing',cost:9,group:'Primary'},{id:'lungs',label:'Auscultate lungs',cost:13,group:'Primary'},{id:'circulation',label:'Pulses & perfusion',cost:10,group:'Primary'},{id:'neuro',label:'Neurologic exam',cost:13,group:'Focused'},{id:'skin',label:'Skin & extremities',cost:9,group:'Focused'},{id:'chest',label:'Chest assessment',cost:11,group:'Focused'},{id:'history',label:'Ask history / medications',cost:15,group:'History'}];
const TESTS=[{id:'ecg3',label:'3-lead rhythm strip',group:'Monitoring',delay:12,cost:8,kind:'ecg'},{id:'ecg12',label:'12-lead ECG',group:'Monitoring',delay:24,cost:16,kind:'ecg'},{id:'glucose',label:'Finger-stick glucose',group:'Bedside',delay:6,cost:7,kind:'lab'},{id:'chem',label:'Basic metabolic panel',group:'Laboratory',delay:100,cost:11,kind:'lab'},{id:'cbc',label:'Complete blood count',group:'Laboratory',delay:85,cost:11,kind:'lab'},{id:'lactate',label:'Venous lactate',group:'Laboratory',delay:65,cost:10,kind:'lab'},{id:'gas',label:'Blood gas',group:'Laboratory',delay:75,cost:11,kind:'lab'},{id:'troponin',label:'High-sensitivity troponin',group:'Laboratory',delay:130,cost:10,kind:'lab'},{id:'bnp',label:'BNP',group:'Laboratory',delay:150,cost:10,kind:'lab'},{id:'xray',label:'Portable chest X-ray',group:'Imaging',delay:95,cost:13,kind:'xray'}];
// Orders are carried out by a fictional verified assistance station. There are
// deliberately no procedural instructions or real-world medication doses.
function entry(id,label,section,group,route,cost,extra={}){return {id,label,section,group,route,cost,...extra}}
const TREAT=[
 // AIRWAY + VENTILATION
 entry('position','Upright / recovery positioning','procedure','AIRWAY','POSITION',8),
 entry('oxygen','Oxygen · nasal cannula','procedure','AIRWAY','LOW FLOW',12),
 entry('oxygen_nrb','Oxygen · reservoir mask','procedure','AIRWAY','HIGH FLOW',13,{alias:'oxygen'}),
 entry('hfno','Heated high-flow nasal oxygen','procedure','AIRWAY','HFNC',22,{alias:'oxygen'}),
 entry('cpap','Noninvasive positive pressure · CPAP','procedure','AIRWAY','NIV',24),
 entry('bipap','Noninvasive ventilation · bilevel','procedure','AIRWAY','NIV',26,{alias:'cpap'}),
 entry('suction','Assisted airway suction','procedure','AIRWAY','AIRWAY',12),
 entry('bvm','Assisted bag-mask ventilation','procedure','AIRWAY','VENTILATE',21),
 entry('airwayadj','Prepare airway adjunct system','procedure','AIRWAY','AIRWAY',18),
 entry('advanced_airway','Request advanced airway team','procedure','AIRWAY','ESCALATE',16),
 entry('decompress','Emergency chest decompression · supervised kit','procedure','AIRWAY','SPECIALIST ASSIST',23),
 // VASCULAR + PERFUSION
 entry('iv','Establish first IV access','procedure','ACCESS','VASCULAR',19),
 entry('iv2','Establish second IV access','procedure','ACCESS','VASCULAR',17),
 entry('io','Establish assisted IO access','procedure','ACCESS','VASCULAR',22),
 entry('fluids','Crystalloid fluid bolus','procedure','ACCESS','IV/IO',23,{iv:1,titratable:1,repeat:1,alias:'fluids'}),
 entry('fluid_challenge','Small reassessed fluid challenge','procedure','ACCESS','IV/IO',16,{iv:1,repeat:1}),
 entry('plr','Passive leg raise / perfusion check','procedure','ACCESS','BEDSIDE',11),
 entry('blood','Request blood products / transfusion team','procedure','ACCESS','ESCALATE',19),
 // ELECTRICAL + OBSERVATION
 entry('telemetry','Continuous rhythm monitoring','procedure','MONITOR','TELEMETRY',9),
 entry('pads','Place external defibrillation pads','procedure','MONITOR','MONITOR',12),
 entry('capno','Continuous capnography','procedure','MONITOR','ETCO₂',9),
 entry('recheck','Repeat full vital-sign set','procedure','MONITOR','MONITOR',12,{repeat:1,maxRepeats:20}),
 entry('neuro_recheck','Repeat focused neurologic exam','procedure','MONITOR','EXAM',13,{repeat:1,maxRepeats:20}),
 entry('pacing','Transcutaneous pacing · verified device','procedure','RESUS','ELECTRICAL',25),
 entry('cardioversion','Synchronized cardioversion · verified device','procedure','RESUS','ELECTRICAL',25),
 entry('defib','Defibrillation · verified device','procedure','RESUS','ELECTRICAL',20),
 entry('compressions','Chest compressions / resuscitation response','procedure','RESUS','CPR',18),
 // SPECIALIST COORDINATION
 entry('cath','Activate cath lab / reperfusion pathway','procedure','ESCALATE','CARDIOLOGY',13),
 entry('dialysis','Activate urgent dialysis pathway','procedure','ESCALATE','RENAL',17,{alias:'consult'}),
 entry('chesttube','Request chest drainage team','procedure','ESCALATE','THORACIC',15,{alias:'consult'}),
 entry('trauma','Activate trauma team','procedure','ESCALATE','TRAUMA',13,{alias:'consult'}),
 entry('icu','Request critical-care bed / retrieval','procedure','ESCALATE','ICU',15,{alias:'consult'}),
 entry('consult','Call higher-acuity clinician','procedure','ESCALATE','CONSULT',15),
 entry('stroke_alert','Activate urgent stroke assessment pathway','procedure','ESCALATE','STROKE',12),
 entry('hemorrhage_control','Direct pressure / wound-packing assistance','procedure','ACCESS','BLEEDING',15),
 entry('tourniquet','Extremity tourniquet · supervised kit','procedure','ACCESS','BLEEDING',16),
 entry('splint','Immobilize injured limb and recheck circulation','procedure','ACCESS','SUPPORT',22),
 entry('dka_pathway','Activate monitored insulin / electrolyte pathway','procedure','ESCALATE','IV/IO',24,{iv:1}),
 // CARDIOVASCULAR DRUGS
 entry('aspirin','Aspirin','med','CARDIAC','PO',12,{className:'Antiplatelet'}),
 entry('nitro','Nitroglycerin · sublingual','med','CARDIAC','SL',12,{className:'Vasodilator'}),
 entry('nitroinf','Nitroglycerin · infusion','med','CARDIAC','IV/IO',30,{iv:1,titratable:1,alias:'nitro',className:'Vasodilator'}),
 entry('heparin','Unfractionated heparin · ACS pathway','med','CARDIAC','IV/IO',23,{iv:1,className:'Anticoagulant'}),
 entry('ticagrelor','Ticagrelor · ACS pathway','med','CARDIAC','PO',15,{className:'Antiplatelet'}),
 entry('furosemide','Furosemide','med','CARDIAC','IV/IO',22,{iv:1,className:'Loop diuretic'}),
 entry('atropine','Atropine','med','CARDIAC','IV/IO',17,{iv:1,className:'Antimuscarinic'}),
 entry('amiodarone','Amiodarone','med','CARDIAC','IV/IO',23,{iv:1,className:'Antiarrhythmic'}),
 entry('adenosine','Adenosine','med','CARDIAC','IV/IO',17,{iv:1,className:'Antiarrhythmic'}),
 entry('metoprolol','Metoprolol','med','CARDIAC','IV/IO',19,{iv:1,className:'Beta blocker'}),
 entry('magnesium','Magnesium sulfate','med','CARDIAC','IV/IO',19,{iv:1,className:'Electrolyte / antiarrhythmic'}),
 entry('pressors','Norepinephrine · infusion','med','PERFUSION','IV/IO',36,{iv:1,titratable:1,className:'Vasopressor'}),
 entry('epinephrine_infusion','Epinephrine · infusion','med','PERFUSION','IV/IO',32,{iv:1,titratable:1,className:'Vasopressor'}),
 entry('vasopressin','Vasopressin · adjunct','med','PERFUSION','IV/IO',29,{iv:1,className:'Vasopressor adjunct'}),
 entry('dobutamine','Dobutamine · infusion','med','PERFUSION','IV/IO',31,{iv:1,titratable:1,className:'Inotrope'}),
 // RESPIRATORY DRUGS
 entry('albuterol','Albuterol · nebulized','med','RESPIRATORY','NEB',18,{className:'Beta-2 agonist'}),
 entry('ipratropium','Ipratropium · nebulized','med','RESPIRATORY','NEB',17,{className:'Antimuscarinic'}),
 entry('duoneb','Albuterol + ipratropium','med','RESPIRATORY','NEB',20,{className:'Combination bronchodilator'}),
 entry('methylpred','Methylprednisolone','med','RESPIRATORY','IV/IO',23,{iv:1,className:'Corticosteroid'}),
 entry('epi_im','Epinephrine · IM','med','RESPIRATORY','IM',17,{className:'Adrenergic agonist'}),
 // METABOLIC + ELECTROLYTE DRUGS
 entry('calcium','Calcium gluconate · ECG stabilization','med','METABOLIC','IV/IO',17,{iv:1,className:'Calcium salt'}),
 entry('calcium_cl','Calcium chloride · verified pathway','med','METABOLIC','IV/IO',19,{iv:1,alias:'calcium',className:'Calcium salt'}),
 entry('insulin','Insulin + dextrose · hyperkalemia protocol','med','METABOLIC','IV/IO',28,{iv:1,className:'Paired electrolyte treatment'}),
 entry('insulin_regular','Regular insulin · standalone','med','METABOLIC','IV/IO',22,{iv:1,className:'Insulin'}),
 entry('dextrose','IV dextrose · rescue module','med','METABOLIC','IV/IO',17,{iv:1,className:'Carbohydrate replacement'}),
 entry('dextrose_infusion','Dextrose · maintenance infusion','med','METABOLIC','IV/IO',24,{iv:1,alias:'dextrose',className:'Glucose infusion'}),
 entry('oral_glucose','Oral glucose','med','METABOLIC','PO',13,{className:'Carbohydrate replacement'}),
 entry('glucagon','Glucagon · IM','med','METABOLIC','IM',20,{alias:'dextrose',className:'Counter-regulatory hormone'}),
 entry('bicarbonate','Sodium bicarbonate','med','METABOLIC','IV/IO',23,{iv:1,className:'Buffer'}),
 entry('potassium','Potassium chloride','med','METABOLIC','IV/IO',25,{iv:1,className:'Electrolyte replacement'}),
 // ANTI-INFECTIVE AND SUPPORTIVE DRUGS
 entry('antibiotics','Ceftriaxone · empiric pathway','med','INFECTION','IV/IO',30,{iv:1,className:'Cephalosporin'}),
 entry('azithro','Azithromycin','med','INFECTION','IV/IO',29,{iv:1,className:'Macrolide'}),
 entry('broad_abx','Broad-spectrum antimicrobial bundle','med','INFECTION','IV/IO',34,{iv:1,alias:'antibiotics',className:'Empiric antibiotic'}),
 entry('hydrocortisone','Hydrocortisone','med','INFECTION','IV/IO',24,{iv:1,className:'Corticosteroid'}),
 entry('ondansetron','Ondansetron','med','SYMPTOMS','IV/IO',18,{iv:1,className:'Antiemetic'}),
 entry('fentanyl','Fentanyl','med','SYMPTOMS','IV/IO',21,{iv:1,titratable:1,className:'Opioid analgesic'}),
 entry('morphine','Morphine','med','SYMPTOMS','IV/IO',22,{iv:1,className:'Opioid analgesic'}),
 entry('ketamine','Ketamine · analgesia module','med','SYMPTOMS','IV/IO',25,{iv:1,titratable:1,className:'Dissociative analgesic'}),
 entry('midazolam','Midazolam','med','SYMPTOMS','IV/IO',23,{iv:1,titratable:1,className:'Benzodiazepine'}),
 entry('naloxone','Naloxone','med','SYMPTOMS','IN',17,{className:'Opioid antagonist'}),
 entry('midazolam_im','Midazolam · IM seizure-control module','med','SYMPTOMS','IM',17,{className:'Benzodiazepine'}),
 entry('epi_neb','Epinephrine · nebulized','med','RESPIRATORY','NEB',20,{className:'Adrenergic agonist'}),
 entry('dexamethasone','Dexamethasone','med','RESPIRATORY','ASSISTED',19,{className:'Corticosteroid'}),
 entry('acetaminophen','Acetaminophen','med','SYMPTOMS','PO',12,{className:'Nonopioid analgesic'})
];
ASSESS.push({id:'abdomen',label:'Abdominal examination',cost:12,group:'Focused'},{id:'limb',label:'Injured limb / distal circulation',cost:12,group:'Focused'});
TESTS.push({id:'limb_xray',label:'Injured-limb X-ray / report',group:'Imaging',delay:70,cost:14,kind:'report'},{id:'ct_head',label:'Noncontrast head CT / urgent report',group:'Imaging',delay:80,cost:16,kind:'ct'},{id:'ketones',label:'Blood ketones',group:'Bedside',delay:12,cost:8,kind:'lab'});
function extendCatalog(target, additions, defaults={}){
 const ids=new Set(target.map(item=>item.id));
 for(const item of additions||[]){
  if(!item||!/^[a-z][a-z0-9_]*$/i.test(item.id||''))throw new Error('Invalid clinical catalog entry');
  if(ids.has(item.id))throw new Error('Duplicate clinical catalog entry: '+item.id);
  ids.add(item.id);target.push({...defaults,...item});
 }
}
extendCatalog(ASSESS,window.PULSE_EXTRA_ASSESS,{cost:12,group:'Focused'});
extendCatalog(TREAT,window.PULSE_EXTRA_ACTIONS,{section:'procedure',group:'ESCALATE',route:'ASSISTED',cost:18});
extendCatalog(TESTS,window.PULSE_EXTRA_TESTS,{kind:'report',group:'Imaging',cost:12,delay:45});
const ACCESS_IDS=new Set(['iv','io','iv2']);
const supportsAccess=()=>g&&g.performed.some(id=>ACCESS_IDS.has(id));
function treatmentMatches(goal,done,c=getCase()){
 if(done===goal)return true;
 const alternatives=c?.goalOptions?.[goal];
 if(Array.isArray(alternatives))return alternatives.includes(done);
 // A specialty referral is not interchangeable with every other referral.
 if(goal==='consult')return false;
 return TREAT.some(t=>t.id===done&&t.alias===goal);
}
const goalDone=goal=>!!g&&(g.effectiveActions||[]).some(id=>treatmentMatches(goal,id));
const completedGoalCount=c=>(c.goals||[]).filter(goalDone).length;
function afterRelevantCare(c=getCase()){return g.treatmentSequence>0&&criticalProgress(c)>0}
function criticalProgress(c){const goals=c.criticalGoals||c.goals||[];return goals.length?goals.filter(goalDone).length/goals.length:1}
function studyObjectiveSummary(c=getCase()){
 if(!g||!c)return null;
 const targets=(ids,check)=>({total:ids.length,met:ids.filter(check).length,items:ids.map(id=>({id,met:!!check(id)}))});
 const usable=g.reassessments.filter(o=>o.afterTreatment&&(o.ready==null||o.ready<=g.time));
 const required=c.reassessmentTargets||[];
 const checks=required.map(id=>({id,met:usable.some(o=>o.id===id&&(id!=='glucose'||o.kind==='test'))}));
 return {
  assessments:targets(c.assessmentTargets||[],id=>g.observations.some(o=>o.id===id)),
  tests:targets(c.testTargets||[],id=>(g.testHistory[id]||[]).some(o=>g.time>=o.ready)),
  care:targets(c.goals||[],goalDone),
  reassessment:{met:required.length?checks.every(o=>o.met):usable.length>0,items:checks,events:usable},
  handoff:{met:g.finishReason==='handoff'&&!!g.workingDx.trim(),workingDiagnosis:g.workingDx.trim()}
 };
}

function actionLimit(item){return item.maxRepeats||2}

// Case-specific effects. Format: reserve, ΔHR, ΔSBP, ΔRR, ΔSpO2, operator observation.
// This is a game model, not a dosing/therapeutic model; avoid assigning benefit to
// procedures unrelated to the selected fictional case.
const ADDITIONAL_EFFECTS={
 c1:{
  position:[5,-2,0,-2,1,'Upright positioning modestly eases breathing.'],
  oxygen_nrb:[8,-2,0,-2,7,'Oxygenation improves but the patient continues struggling to breathe.'],
  hfno:[9,-3,0,-2,7,'High-flow oxygen eases hypoxemia. The crackles persist.'],
  bipap:[21,-11,-5,-5,12,'Supported ventilation reduces distress and improves gas exchange.'],
  nitroinf:[17,-10,-27,-3,3,'Afterload falls. The patient can speak in longer phrases.'],
  furosemide:[5,-1,-4,-1,1,'Diuresis has been initiated, but the immediate respiratory crisis persists.'],
  telemetry:[1,0,0,0,0,'Continuous rhythm monitoring is confirmed.'],
  fluid_challenge:[-13,4,0,2,-4,'Another fluid load increases crackles and worsens breathing.'],
  blood:[-9,1,0,3,-3,'Extra intravascular volume worsens congestion.'],
  epinephrine_infusion:[-18,11,13,2,-2,'The already severe hypertension and tachycardia worsen.'],
  metoprolol:[-12,-5,-10,0,-2,'Beta blockade during acute decompensation worsens reserve.'],
  nitro:[18,-11,-29,-3,4,'Blood pressure falls and breathing eases.']
 },
 c2:{
  calcium_cl:[25,21,9,0,0,'Conduction improves after calcium, but the potassium burden remains.'],
  dialysis:[19,5,7,0,0,'Definitive potassium removal has been requested.'],
  pacing:[5,7,2,0,0,'Electrical support is prepared, but the electrolyte emergency remains.'],
  atropine:[3,5,1,0,0,'There is a small transient pulse response; the wide complexes remain.'],
  duoneb:[5,2,0,0,0,'Nebulized beta agonist provides an adjunct potassium shift.'],
  bicarbonate:[4,1,0,0,0,'Buffer is administered for documented acidemia. Other measures remain essential.'],
  potassium:[-52,-13,-13,0,0,'Potassium load worsens already unstable electrical conduction.'],
  insulin_regular:[-14,0,0,0,0,'Unpaired insulin creates hypoglycemia risk without verified glucose support.'],
  pressors:[4,0,9,0,0,'Blood pressure transiently improves; unstable potassium conduction remains uncorrected.'],
  nitroinf:[-20,0,-22,0,0,'Further vasodilation collapses perfusion pressure.'],
  metoprolol:[-21,-8,-8,0,0,'The bradycardia worsens after rate-slowing medication.'],
  adenosine:[-18,-8,-4,0,0,'This is not a reentrant SVT; conduction worsens.'],
  cardioversion:[-18,-5,-7,0,0,'An inappropriate synchronized shock does not correct the metabolic cause.']
 },
 c3:{
  oxygen_nrb:[10,-2,0,-2,7,'High-concentration oxygen briefly improves saturation.'],
  hfno:[7,-1,0,-1,5,'Oxygen improves but obstructive shock persists.'],
  trauma:[8,0,0,0,0,'Trauma backup acknowledges the request.'],
  pressors:[4,0,9,0,0,'Perfusion pressure increases slightly, but the thoracic obstruction remains.'],
  chesttube:[8,0,3,0,0,'A thoracic team is prepared for definitive drainage.'],
  fluid_challenge:[4,-1,5,0,0,'A small fluid challenge briefly supports pressure but not the obstruction.'],
  bipap:[-27,10,-18,4,-8,'Positive pressure worsens the untreated tension physiology.'],
  bvm:[-15,5,-12,2,-3,'Positive-pressure assistance worsens perfusion before decompression.'],
  furosemide:[-18,5,-13,0,-2,'Diuresis worsens low circulating volume in shock.'],
  nitroinf:[-27,0,-22,0,0,'Vasodilation causes severe hypotension.'],
  fentanyl:[-5,-1,-8,-1,0,'Pain eases but blood pressure falls; the obstructive crisis remains.'],
  morphine:[-12,-1,-12,-2,-1,'Sedation and vasodilation worsen hemodynamic reserve.']
 },
 c4:{
  heparin:[8,0,0,0,0,'Anticoagulation is started for the suspected coronary event.'],
  ticagrelor:[9,0,0,0,0,'Second antiplatelet agent is initiated through the verified ACS pathway.'],
  nitroinf:[5,-3,-13,0,0,'Chest pain eases but blood pressure falls.'],
  ondansetron:[2,0,0,0,0,'Nausea improves. Chest discomfort persists.'],
  iv2:[1,0,0,0,0,'Additional vascular access is available.'],
  oxygen_nrb:[0,0,0,0,0,'No hypoxemia was present; extra oxygen provides no meaningful benefit.'],
  fentanyl:[1,0,-4,0,0,'Pain reduces somewhat; ischemic injury remains unresolved.'],
  morphine:[0,0,-7,0,0,'Pain relief does not address reperfusion.'],
  metoprolol:[0,-6,-5,0,0,'Rate falls; definitive reperfusion remains the priority.'],
  cardioversion:[-21,0,-12,0,0,'An unnecessary electrical intervention worsens stability.']
 },
 c5:{
  glucagon:[33,-12,0,-2,0,'Glucagon improves consciousness, though response may be less predictable than IV glucose.'],
  dextrose_infusion:[19,-7,0,-1,0,'Glucose support is sustained and the patient becomes more responsive.'],
  oral_glucose:[-28,1,0,7,-7,'The confused patient coughs and cannot safely swallow. Aspiration is suspected.'],
  insulin_regular:[-48,2,0,0,0,'Unnecessary insulin worsens profound hypoglycemia.'],
  midazolam:[-21,0,-5,-5,-2,'Sedation obscures worsening neuroglycopenia and reduces respiratory effort.'],
  fentanyl:[-14,-2,-10,-3,-2,'The confused patient becomes less responsive after an opioid.'],
  bvm:[-6,0,0,-3,0,'Ventilation support does not correct the glucose emergency.'],
  dextrose:[46,-22,0,-4,0,'The patient becomes alert and is able to answer questions.']
 },
 c6:{
  position:[2,0,0,0,1,'Positioning eases respiratory effort slightly.'],
  oxygen_nrb:[10,-2,0,-3,8,'Oxygen improves saturation, but circulation remains poor.'],
  hfno:[10,-3,0,-4,8,'High-flow oxygen reduces work of breathing.'],
  bipap:[8,-2,-4,-3,5,'Ventilatory support helps oxygenation but hemodynamics require reassessment.'],
  fluid_challenge:[8,-3,9,-1,0,'Perfusion improves after a cautious fluid challenge. Further reassessment is required.'],
  broad_abx:[20,-5,3,0,0,'Early broad-spectrum antimicrobials are initiated.'],
  azithro:[7,-1,0,0,0,'Additional respiratory-pathogen coverage is initiated.'],
  vasopressin:[7,-2,9,0,0,'Adjunct vasopressor raises pressure; perfusion must be rechecked.'],
  epinephrine_infusion:[9,-1,12,0,0,'An additional vasopressor improves pressure but increases cardiac demand.'],
  hydrocortisone:[5,0,2,0,0,'Steroid support is initiated while the shock state is reassessed.'],
  nitroinf:[-29,0,-27,0,0,'Vasodilation worsens shock.'],
  furosemide:[-17,3,-14,0,0,'Fluid removal worsens perfusion.'],
  metoprolol:[-12,-5,-12,0,0,'Reduced heart rate coincides with worse shock perfusion.'],
  trauma:[0,0,0,0,0,'The trauma response has been notified, with no direct benefit to this illness.']
 }
};
const LOW_RISK_SUPPORT=new Set(['telemetry','pads','capno','recheck','plr','suction','airwayadj','advanced_airway','iv2','icu','blood','chesttube','trauma','dialysis']);
const HIGH_RISK_ACTIONS={defib:32,cardioversion:24,compressions:37,pacing:18,adenosine:19,amiodarone:14,metoprolol:14,midazolam:17,insulin_regular:29,potassium:33,epinephrine_infusion:19,ketamine:11,morphine:9,pressors:17};
// No hidden pathology is leaked by this catalog or by the order-entry screen.
function caseActionValue(map,item,c){
 if(!map)return undefined;
 if(Object.prototype.hasOwnProperty.call(map,item.id))return map[item.id];
 if(item.alias&&treatmentMatches(item.alias,item.id,c)&&Object.prototype.hasOwnProperty.call(map,item.alias))return map[item.alias];
 for(const goal of Object.keys(c.goalOptions||{}))if(treatmentMatches(goal,item.id,c)&&Object.prototype.hasOwnProperty.call(map,goal))return map[goal];
 return undefined;
}
function actionOutcome(item,c){
 const id=item.id;
 const requirements=c.actionRequirements?.[id]||(id==='dka_pathway'?{tests:['chem','glucose'],message:'Obtain and review chemistry and glucose before starting the monitored insulin/electrolyte pathway.'}:null);
 if(requirements){
  const missingTest=(requirements.tests||[]).some(test=>!(g.testHistory[test]||[]).some(sample=>sample.ready<=g.time));
  const missingExam=(requirements.assessments||[]).some(exam=>!g.observations.some(o=>o.id===exam));
  const missingCare=(requirements.goals||[]).some(goal=>!goalDone(goal));
  if(missingTest||missingExam||missingCare)return {effect:null,harm:false,accepted:false,blocked:requirements.message||'This monitored pathway needs its prerequisite assessment before it can start.'};
 }
 if(id==='oral_glucose'&&c.id==='c5'&&goalDone('dextrose'))return {effect:[4,0,0,0,0,'Now awake and able to swallow, the patient accepts oral carbohydrate.'],harm:false};
 if(c.id==='c3'&&goalDone('decompress')&&['bvm','cpap','bipap'].includes(id))return {effect:[2,0,0,0,1,'The chest obstruction has been relieved. Respiratory support is reassessed against current breathing and perfusion.'],harm:false};
 // Explicit reviewed case responses take precedence over legacy supplementary effects.
 if(c.benefits?.[id])return {effect:c.benefits[id],harm:false};
 if(c.harms?.[id])return {effect:c.harms[id],harm:true};
 const mapped=ADDITIONAL_EFFECTS[c.id]?.[id];
 if(mapped)return {effect:mapped,harm:mapped[0]<0};
 const benefit=caseActionValue(c.benefits,item,c),harm=caseActionValue(c.harms,item,c);
 if(benefit)return {effect:benefit,harm:false};
 if(harm)return {effect:harm,harm:true};
 if(id==='oral_glucose')return {effect:[0,0,0,0,0,'No hypoglycemic indication was established for this order.'],harm:false,accepted:false};
 if(LOW_RISK_SUPPORT.has(id)||id==='neuro_recheck')return {effect:[0,0,0,0,0,'The support or reassessment is complete. The observations are recorded.'],harm:false};
 if(HIGH_RISK_ACTIONS[id]){const res=HIGH_RISK_ACTIONS[id];return {effect:[-res,0,-Math.round(res*.42),0,0,'The intervention causes avoidable instability without treating the underlying problem.'],harm:true}}
 return {effect:null,harm:false,accepted:false};
}

const REFERENCES={ketones:['Blood ketones','mmol/L','<0.6'],glucose:['Glucose','mg/dL','70–100 fasting'],na:['Sodium','mmol/L','135–145'],k:['Potassium','mmol/L','3.5–5.0'],cl:['Chloride','mmol/L','98–107'],co2:['Total CO₂','mmol/L','22–29'],bun:['BUN','mg/dL','7–20'],cr:['Creatinine','mg/dL','0.6–1.3'],wbc:['WBC','×10³/µL','4.0–11.0'],hgb:['Hemoglobin','g/dL','12–17'],troponin:['hs-troponin','ng/mL','Assay dependent; illustrative'],bnp:['BNP','pg/mL','Often <100'],lactate:['Lactate','mmol/L','0.5–2.0'],ph:['pH','','7.35–7.45'],pco2:['pCO₂','mm Hg','35–45']};
'use strict';
const storage={getItem(k){try{return localStorage.getItem(k)}catch(e){return null}},setItem(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let mode='study',g=null,pendingDispatch=null,modal=null,modalSampleIndex=null,careDraft=null,audioOn=false,audioCtx=null,beepAt=0,lastFrameTime=performance.now(),nextTaskId=1,lastVisualRefresh=0,monitorBeatCycles=0,monitorBreathCycles=0,lastHudRefresh=0,monitorClock=0,monitorBeats=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const niceTime=s=>{let n=Math.floor(Math.max(0,s));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const getCase=()=>CASES.find(c=>c.id===g?.caseId);
const GROUPED_LABS={ketones:['ketones'],glucose:['glucose'],chem:['na','k','cl','co2','bun','cr','glucose'],cbc:['wbc','hgb'],lactate:['lactate'],gas:['ph','pco2','co2'],troponin:['troponin'],bnp:['bnp']};
const CLARIFICATIONS={
 'assess:lungs':{line:'I have the stethoscope. One side sounds different. What information matters?',choices:[
  ['Compare matching areas on both sides and describe the difference.',true],
  ['Give me an initial impression, then repeat the comparison.', 'cautious'],
  ['Only check whichever side you can reach quickly.',false]]},
 'test:ecg12':{line:'The 12-lead unit wants a setup check. The patient is moving.',choices:[
  ['Use its placement verification before transmitting the tracing.',true],
  ['Send an initial recording and request a verified repeat.', 'cautious'],
  ['Skip setup checks and call the first tracing definitive.',false]]},
 'test:xray':{line:'The portable unit is here. This patient looks unstable. Should we move them?',choices:[
  ['Keep the patient in the bay and use the bedside equipment.',true],
  ['Request a radiology operator to assist at the bedside.', 'cautious'],
  ['Move the unstable patient to the main imaging suite.',false]]},
 'treat:cpap':{line:'They keep reaching for the mask. They are frightened. Do you still want it?',choices:[
  ['Coach them, explain the mask, and reassess tolerance.',true],
  ['Take a brief pause and ask for supervised re-attempt.', 'cautious'],
  ['Hold the mask in place regardless of their response.',false]]},
 'treat:decompress':{line:'The invasive-assist unit is requesting authorization and safety verification.',choices:[
  ['Activate the guided specialist-assist check and confirm the patient.',true],
  ['Request an additional remote verification first.', 'cautious'],
  ['Bypass verification to activate it immediately.',false]]},
 'treat:iv':{line:'The access device wants me to confirm who this patient is. The alarm is distracting.',choices:[
  ['Check the wristband against the device prompts.',true],
  ['Ask me to read the identifier back before activation.', 'cautious'],
  ['Skip identity verification. We need speed.',false]]},
 'treat:insulin':{line:'The paired glucose safety check is flashing. Is that part of the order?',choices:[
  ['Confirm glucose and use the paired medication protocol.',true],
  ['Hold the order and request a second verification.', 'cautious'],
  ['Skip the paired check and administer now.',false]]},
 'treat:pressors':{line:'The infusion unit has a safety checklist. The patient is deteriorating.',choices:[
  ['Follow the pump verification prompts with remote support.',true],
  ['Request remote double-check before proceeding.', 'cautious'],
  ['Bypass the checks. Start whatever the unit has loaded.',false]]},
 'treat:dextrose':{line:'They are confused and may not swallow safely. The unit lists more than one route.',choices:[
  ['Use the ordered assisted vascular route and confirm access.',true],
  ['Hold briefly while you verify route and access with me.', 'cautious'],
  ['Try to pour an oral drink into their mouth.',false]]}
};

// THE OBSERVER — hidden fictional consequence system.
// Pressure is not rendered to the player. Clinical choices and communication,
// not random rolls, drive the escalation. Explicit rationale appears at debrief.
const TRAP_THRESHOLDS=[18,45,95,145];
const TRAP_SCENES={
  1:{title:'A sound behind the wall',signal:'ROOM MICROPHONE / UNEXPLAINED NOISE',text:'Three metallic clicks, spaced evenly. The light above the bay shifts to amber. Mara stops speaking for a second.'},
  2:{title:'The restraint moves',signal:'ROOM FEED / OPERATOR INJURED',text:'A restraint snaps against the console. Mara cries out and pulls back. Her wrist is cut and bruised; she can still work, but her grip is painful.'},
  3:{title:'The price of a second',signal:'ROOM FEED / SERIOUS HAND TRAUMA',text:'A harsh mechanical snap overwhelms the microphone. Mara screams. When the audio clears, she says one finger is gone. She is conscious and wrapping her injured hand, but fine movements are difficult.'},
  4:{title:'The line goes quiet',signal:'ROOM FEED / SIGNAL LOST',text:'The overhead warning light goes solid red. Mara calls for you, a mechanism slams, and the headset drops. The room microphone is silent. The operator is unresponsive.'}
};
function trapAudit(cause,delta){if(!g?.trap)return;g.trap.audit.push({time:g.time,cause,delta});}
function playTrapCue(stage){if(!audioOn||!audioCtx)return;try{const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.setValueAtTime(stage>=3?108:180,now);osc.frequency.exponentialRampToValueAtTime(stage>=3?44:82,now+.32);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.048,now+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+.4);osc.connect(gain).connect(audioCtx.destination);osc.start(now);osc.stop(now+.42)}catch(e){}}
function changeTrapPressure(points,cause){
 if(!g||g.finished||!g.trap||g.mode==='study')return;
 const trap=g.trap;
 if(points>0)trapAudit(cause,points);
 trap.pressure=clamp(trap.pressure+points,0,200);
 let newStage=trap.stage;
 TRAP_THRESHOLDS.forEach((threshold,index)=>{if(trap.pressure>=threshold)newStage=Math.max(newStage,index+1)});
 if(newStage<=trap.stage)return;
 trap.stage=newStage;
 const scene=TRAP_SCENES[newStage];
 trap.incidents.push({stage:newStage,time:g.time,summary:scene.title});
 record('Room feed: '+scene.signal.toLowerCase()+'.',newStage>=2?'bad':'warn');
 if(newStage===1){
   addDialogue('MARA','Did you hear that? Something in the wall just moved.');
   g.lastClinicalEvent='An unfamiliar mechanical noise came from the bay.';
   g.lastClinicalEventAt=g.time;
   playTrapCue(newStage);
   return;
 }
 if(newStage===2){g.operator.injury='wrist';g.operator.composure=clamp(g.operator.composure-20,0,100);addDialogue('MARA','My wrist—there is blood on my sleeve. I can still move my hand.');}
 else if(newStage===3){g.operator.injury='finger';g.operator.composure=clamp(g.operator.composure-34,0,100);addDialogue('MARA','I lost a finger. Please, please stay on the line. I can still try.');}
 else if(newStage===4){g.operator.injury='fatal';g.operator.composure=0;addDialogue('ROOM MICROPHONE','A sudden impact. Audio link lost.');}
 trap.notice={stage:newStage,...scene};
 trap.hold=true;
 playTrapCue(newStage);
 if(newStage===4)finish('operator_fatal');
}
function acknowledgeTrap(){
 if(!g?.trap?.notice)return;
 g.trap.notice=null;g.trap.hold=false;
 lastFrameTime=performance.now();render();
}
function trapOverlay(){
 if(!g?.trap?.notice)return '';
 const scene=g.trap.notice,terminal=scene.stage===4;
 return `<div class="overlay trap-overlay"><section class="modal trap-modal" role="alertdialog" aria-modal="true" aria-label="Room emergency"><div class="trap-top"><span class="trap-indicator">●</span><span>${esc(scene.signal)}</span></div><div class="trap-glyph" aria-hidden="true">${terminal?'⊘':scene.stage===3?'✦':'⌁'}</div><h2>${esc(scene.title)}</h2><p>${esc(scene.text)}</p><div class="trap-outcome">${terminal?'RELAY LOST · CASE TERMINATED':scene.stage===3?'OPERATOR STATUS: CONSCIOUS / HAND FUNCTION IMPAIRED':'OPERATOR STATUS: CONSCIOUS / INJURED'}</div><button class="btn solid full" type="button" onclick="acknowledgeTrap()">${terminal?'OPEN THE FINAL RECORD':'RETURN TO THE RELAY'} ↗</button><p class="trap-fiction">BAY 04 / AUDIO RECORDING RECOVERED</p></section></div>`;
}
function operatorCondition(){
 const i=g?.operator?.injury;
 return i==='finger'?'Serious hand injury · fine motor tasks impaired':i==='wrist'?'Wrist injury · grip painful':'Open audio link · inexperienced';
}
function roomCondition(){
 if(g?.mode==='study')return 'Study session. Mara is at the bedside; clinical changes and responses are recorded for your debrief.';
 if(!g?.trap?.stage)return 'The bay is quiet except for monitors and ventilation. Mara can see sealed, numbered machinery behind the observation glass.';
 if(g.trap.stage===1)return 'An amber indicator is blinking behind the observation glass. The source of the mechanical clicks is unknown.';
 if(g.trap.stage===2)return 'Mara has wrapped her cut wrist. The amber indicator remains lit.';
 if(g.trap.stage>=3)return 'Mara is working one-handed with a makeshift dressing. The room is otherwise silent.';
 return '';
}

function addDialogue(speaker,message){if(!g)return;g.comms.push({speaker,message,time:g.time});if(g.comms.length>16)g.comms.shift()}
function record(message,type='info'){if(!g)return;g.events.unshift({time:g.time,message,type});if(g.events.length>100)g.events.length=100}
function toast(message,type='info'){const root=$('toast-root');if(!root)return;const el=document.createElement('div');el.className='toast '+type;el.textContent=message;root.appendChild(el);setTimeout(()=>el.remove(),3200)}
function chooseMode(v){if(!['rush','study'].includes(v))return;mode=v;render()}
function selectScenario(caseId=null){
 let c;
 if(caseId!==null){c=CASES.find(item=>item.id===caseId);if(!c){toast('That case is not available.','bad');return false}}
 else if(window.StudyLibrary?.pickCase){const selected=window.StudyLibrary.pickCase(CASES);c=typeof selected==='string'?CASES.find(item=>item.id===selected):selected;if(!c){toast('No playable cases match this selection.');return false}}
 else {const previous=storage.getItem('pulseLastCaseId');const pool=CASES.length>1?CASES.filter(item=>item.id!==previous):CASES;c=pool[Math.floor(Math.random()*pool.length)];if(!c){toast('No scenarios are available.','bad');return false}}
 return c;
}
function startCase(caseId=null){
 const c=selectScenario(caseId);if(!c)return false;
 careDraft=null;modal=null;modalSampleIndex=null;
 g=null;
 pendingDispatch={caseId:c.id,mode,studyTopicRevealed:!!window.StudyLibrary?.isFocused?.()};
 lastFrameTime=performance.now();render();window.scrollTo(0,0);return true;
}
function respondToDispatch(){
 if(!pendingDispatch)return false;
 const assignment=pendingDispatch;
 return beginScenario(assignment.caseId,assignment);
}
function cancelDispatch(){
 if(!pendingDispatch)return false;
 pendingDispatch=null;g=null;modal=null;careDraft=null;modalSampleIndex=null;
 render();window.scrollTo(0,0);return true;
}
function dispatchBriefing(){
 const c=CASES.find(item=>item.id===pendingDispatch?.caseId);if(!c)return home();
 if(window.PulseDispatch)return window.PulseDispatch.render(c,pendingDispatch);
 return `<main class="dispatch-screen"><section class="dispatch-sheet"><div class="dispatch-sheet-body"><h1>Dispatch briefing</h1><h2>${esc(c.dispatch||c.chief)}</h2><p>${esc(c.patient)}</p><p>The clinical clock starts when you respond.</p><button class="dispatch-respond" type="button" onclick="respondToDispatch()">Respond to call</button><button class="dispatch-back" type="button" onclick="cancelDispatch()">Back to calls</button></div></section></main>`;
}
function beginScenario(caseId=null,assignment=null){
 const c=selectScenario(caseId);if(!c)return false;
 pendingDispatch=null;
 const encounterMode=assignment?.mode==='rush'?'rush':assignment?.mode==='study'?'study':mode;
 careDraft=null;modal=null;modalSampleIndex=null;nextTaskId=1;
 storage.setItem('pulseLastCaseId',c.id);
 g={caseId:c.id,mode:encounterMode,studyTopicRevealed:assignment?!!assignment.studyTopicRevealed:!!window.StudyLibrary?.isFocused?.(),time:0,stability:c.stability,vitals:{...c.vitals},ecgType:c.ecg,labs:{...c.labs},exam:{...c.exam},testReports:{...c.testReports},tab:'room',resultsTab:'labs',careSection:'med',registerFilters:{},registerQueries:{},observations:[],events:[],ordered:{},testHistory:{},reports:{},performed:[],effectiveActions:[],actionHistory:[],reassessments:[],lastTherapeuticAt:-1,treatmentSequence:0,actionCounts:{},lastActionAt:{},errors:[],score:0,seenEscalation:false,lastClinicalEvent:'',lastClinicalEventAt:-1000,workingDx:'',paused:false,finished:false,finishReason:'',operator:{name:'Mara',composure:72,lastSupport:-1000,misses:0,injury:'none'},trap:{pressure:0,stage:0,hold:false,notice:null,audit:[],incidents:[]},comms:[],queue:[],activeTask:null,completedTasks:[],caseID:'04',alarmState:false,monitorOn:false};
 window.PulseGame?.reset(c.id);
 addDialogue('MARA','I can hear you. I am at the bedside and ready for your instructions.');
 addDialogue('SYSTEM',g.mode==='study'?'Study session. Clinical changes continue; pause whenever you need.':'Challenge session. All bedside tasks require relay.');
 record('Remote link connected. Bedside assessment is available.');
 initMonitorTimeline();lastFrameTime=performance.now();render();window.scrollTo(0,0);toast('Connection open. Assess the patient.','good');return true;
}
function home(){if(window.StudyLibrary?.renderHome)return window.StudyLibrary.renderHome();return `<div class="boot-frame">
<header class="appbar"><div class="inner"><div class="brand">PULSE<span class="slash">//</span>CASE<small>CLINICAL RELAY SYSTEM</small></div><span class="station-id">STATION 04 <i class="signal-bullet"></i> AVAILABLE</span></div></header>
<main class="boot-main">
<div class="boot-rule"><span>OPERATIONS RECORD / 04</span><span>UNCLASSIFIED INTAKE</span></div>
<div class="boot-grid"><section class="boot-primary">
<div class="boot-stamp">INBOUND TRANSMISSION <span class="signal-bullet"></span></div>
<h1>UNKNOWN<br>PATIENT.</h1>
<div class="boot-statement">Remote bedside relay.<br>Unknown patient.</div>
<p class="boot-copy">A patient is inside Bay 04. Mara is untrained and can only act on your instructions. Diagnose through the workstation, manage the radio, and decide what happens next.</p>
<div class="boot-setting"><span>SIMULATION SPEED</span><div class="boot-toggle" aria-label="Simulation speed"><button class="${mode==='rush'?'current':''}" onclick="chooseMode('rush')">RUSH <small>2.2×</small></button><button class="${mode==='study'?'current':''}" onclick="chooseMode('study')">STUDY <small>0.85×</small></button></div></div>
<button class="boot-enter" onclick="startCase()"><span>CONNECT TO BAY 04</span><span>ENTER &gt;</span></button>
<div class="boot-foot">${CASES.length} UNKNOWN ENCOUNTERS <span>·</span> PATHOLOGY CONCEALED <span>·</span> LIVE RELAY</div>
</section>
<aside class="boot-aside"><div class="boot-aside-label">INCOMING FIELD REPORT</div>
<div class="redacted-form"><div><span>CASE NUMBER</span><b>04 / PENDING</b></div><div><span>PATIENT</span><b class="redacted">WITHHELD UNTIL CONNECT</b></div><div><span>DIAGNOSIS</span><b class="redacted">UNAVAILABLE</b></div><div><span>RESPONSIBLE OPERATOR</span><b>MARA // NO MEDICAL TRAINING</b></div><div><span>MONITOR LINK</span><b>STANDBY</b></div></div>
<div class="boot-caution"><span>NOTICE</span><p>Orders are transmitted through an inexperienced person. Clinical choices and unclear communication have consequences. This is a fictional game, not a procedural guide.</p></div>
<div class="boot-index">P/C—04 / CLINICAL WORKSTATION<br>NO DIAGNOSIS PROVIDED</div>
</aside></div>
</main></div>`}
function statusText(){if(getCase().arrest)return goalDone('compressions')?'Arrest · resuscitation ongoing':'Cardiac arrest';return g.stability>=78?'Stabilizing':g.stability>=54?'Unstable':g.stability>=29?'Declining':'Critical'}
function statusColor(){return getCase().arrest||g.stability<30?'var(--red)':g.stability<54?'var(--amber)':'var(--mint)'}
function topbar(){return `<header class="appbar" id="work-appbar"><div class="inner"><div class="brand">PULSE<span class="slash">//</span>CASE<small>RELAY CONTROL / 04</small></div><div class="top-meta"><span class="top-mode">${g.mode==='rush'?'RUSH / 2.2×':'STUDY / 0.85×'}</span>${g.finished?'<span class="top-mode">SESSION CLOSED</span>':`<button class="top-pause" onclick="togglePause()">${g.paused?'RESUME':'PAUSE'} <span aria-hidden="true">${g.paused?'▶':'II'}</span></button>`}</div></div></header>`}
// All displayed values and signals are fictional. EtCO2 is a scenario model,
// not an independently measured parameter or a diagnostic-quality capnogram.
function demoEtCO2(){if(!g)return 0;const c=getCase();const base=(g.labs.pco2||40)-(c.id==='c3'||c.id==='c6'?15:5);return Math.round(clamp(g.vitals.etco2??(base+(g.stability-c.stability)*.1-(g.vitals.rr-c.vitals.rr)*.12),0,100))}
function vitalData(){const v=g.vitals;return [
 {id:'hr',label:'HEART RATE',value:String(Math.round(v.hr)),unit:'bpm',hint:'ECG',status:v.hr<45||v.hr>140?'alert':v.hr>115?'warn':'',color:'mint'},
 {id:'spo2',label:'SpO₂',value:Math.round(v.spo2)+'%',unit:'pulse ox',hint:'PLETH',status:v.spo2<90?'alert':v.spo2<95?'warn':'',color:'blue'},
 {id:'bp',label:'NIBP',value:Math.round(v.sbp)+'/'+Math.round(v.dbp),unit:'mmHg',hint:'CUFF',status:v.sbp<90?'alert':v.sbp<105?'warn':'',color:'white'},
 {id:'rr',label:'RESP RATE',value:String(Math.round(v.rr)),unit:'/min',hint:'RESP',status:v.rr<8?'alert':v.rr>30?'warn':'',color:'amber'},
 {id:'etco2',label:'EtCO₂',value:String(demoEtCO2()),unit:'mmHg · sim',hint:'CAPNO',status:'',color:'gold'},
 {id:'temp',label:'TEMP',value:v.temp.toFixed(1),unit:'°C',hint:'CORE',status:'',color:'white'}
]}
function vitalById(id){return vitalData().find(v=>v.id===id)}
function ageSpecificPatient(c=getCase()){return /pediatric|neonat|infant|child/i.test(c.ageGroup||'')}
function vitalDisplay(id){const v=vitalById(id);if(!v)return {value:'—',unit:''};if(!g?.monitorOn)return {...v,value:'—',unit:'NOT CONNECTED',status:''};if(ageSpecificPatient())v.status='';if(getCase().arrest&&['spo2','bp'].includes(id))return {...v,value:'—',unit:id==='spo2'?'NO RELIABLE SIGNAL':'UNOBTAINABLE',status:'alert'};if(id==='hr'&&!ecgModeled())return {...v,value:'—',unit:'RHYTHM REPORT',status:''};if(id==='etco2'&&g.vitals.rr<=0)return {...v,value:'—',unit:'NO EXHALED BREATH',status:'alert'};return v;}
function telemetryTraceCard(kind,tag,hint,vitalId){const v=vitalDisplay(vitalId);return `<div class="trace-card ${g.monitorOn?'is-on':'is-off'} trace-card-${kind} ${v.status||''}" data-vital="${v.id}"><div class="trace-card-head"><span class="trace-tag">${tag}</span><span class="trace-hint">${hint}</span></div><div class="trace-screen"><canvas class="signal-canvas" id="wave-${kind}" role="img" aria-label="Synthetic ${hint} waveform. Not a real patient signal."></canvas></div><div class="trace-value ${v.status||''}"><label>${v.label}</label><b id="vital-${v.id}" class="mono">${v.value}</b><small id="unit-${v.id}">${v.unit}</small></div></div>`}
function metricCard(vitalId){const v=vitalDisplay(vitalId);return `<div class="metric-card ${g.monitorOn?'is-on':'is-off'} ${v.status||''}" data-vital="${v.id}"><div class="metric-card-head"><span>${v.hint}</span><small>${v.label}</small></div><div class="metric-card-value"><b id="vital-${v.id}" class="mono">${v.value}</b><small id="unit-${v.id}">${v.unit}</small></div></div>`}
function monitorHTML(){return `<section class="panel monitor ${g.monitorOn?'on':'off'}" aria-label="Patient telemetry">
<div class="module-head monitor-top"><div><div class="module-kicker">01 / TELEMETRY FEED</div><div class="module-heading">PATIENT MONITOR <span class="minor">/ SIMULATED</span></div></div><div class="monitor-top-actions"><button class="monitor-toggle ${g.monitorOn?'live':''}" onclick="powerMonitor()">${g.monitorOn?'MONITOR ON':'TURN MONITOR ON'}</button></div></div>
<div class="monitor-rack" aria-label="Simulated telemetry overview">${telemetryTraceCard('ecg','II','ECG','hr')}${telemetryTraceCard('pleth','SpO₂','PLETH','spo2')}${telemetryTraceCard('capno','CO₂','CAPNO','etco2')}${telemetryTraceCard('resp','RESP','IMPEDANCE','rr')}${metricCard('bp')}${metricCard('temp')}</div>
<div class="monitor-disclaimer"><span class="sim-pill">${g.monitorOn?'SIM':'STANDBY'}</span>${g.monitorOn?' Signals active. NIBP intermittent.':' Telemetry idle until enabled.'}</div></section>`}

function renderOperator(){const op=g.operator,active=g.activeTask;const comms=g.comms.slice(-3);const stressed=op.composure<32;const injury=op.injury!=='none';return `<section class="panel operator" id="operator-console" aria-label="Operator relay"><div class="module-head operator-top"><div><div class="module-kicker">02 / RADIO LINK · BAY 04</div><div class="module-heading">MARA <span class="minor">/ BEDSIDE OPERATOR</span></div></div><span class="module-on-air ${stressed||injury?'degraded':''}"><i class="signal-bullet"></i>${injury?'INJURED':stressed?'UNSTEADY':'CONNECTED'}</span></div>
<div class="radio-line"><span class="radio-port">CH 01 / AUDIO</span><span class="radio-state">${esc(operatorCondition())}</span></div>
<div class="operator-history" id="operator-history" aria-label="Recent radio traffic">${comms.map(x=>`<div class="transcript-line ${x.speaker==='MARA'?'from-mara':''}"><span class="transcript-id">${esc(x.speaker)}</span><span class="transcript-time">${niceTime(x.time)}</span><span class="transcript-message">${esc(x.message)}</span></div>`).join('')}</div>
<div class="operator-task ${active?.status==='clarify'?'needs-answer':''}">
${active?`<div class="task-meta"><span>${active.status==='clarify'?'REPLY REQUIRED':'TRANSMITTED / IN PROGRESS'}</span><span>${esc(active.kind).toUpperCase()}</span></div><div class="task-title">${esc(active.label)}</div>
${active.status==='clarify'?`<div class="challenge"><p><span>MARA /</span> “${esc(active.prompt.line)}”</p><div class="challenge-choices">${active.prompt.choices.map((x,i)=>`<button class="decision-choice" onclick="resolveChoice(${i})"><span class="choice-num">${String(i+1).padStart(2,'0')}</span><span class="choice-copy">${esc(x[0])}</span><span class="choice-send">SEND</span></button>`).join('')}</div><button class="abort-task" onclick="abortTask()">CANCEL REQUEST / RETURN TO STANDBY</button></div>`:
`<div class="progress"><div id="task-progress" style="width:${clamp(100*(g.time-active.started)/(active.finishAt-active.started),0,100)}%"></div></div><div class="task-remaining" id="task-remaining">EXECUTION EST. ${niceTime(active.finishAt-g.time)}</div>`}`:
`<div class="task-meta"><span>RELATIONSHIP / OPEN</span><span>QUEUE CLEAR</span></div><div class="task-title standby-copy">Waiting for instruction.</div>`}</div>
${g.queue.length?`<div class="queue-line"><span>QUEUE ${g.queue.length}/3</span><div class="queue-items">${g.queue.map(t=>`<div><span>${esc(t.label)}</span><button onclick="cancelQueuedTask(${t.uid})" aria-label="Cancel queued ${esc(t.label)}">REMOVE</button></div>`).join('')}</div></div>`:''}
<div class="com-actions"><button class="btn small" onclick="reassureOperator()">REASSURE</button><button class="btn small ghost" onclick="repeatCommand()" ${!active?'disabled':''}>REPEAT ORDER</button><button class="btn small ghost" onclick="toggleAudio()">AUDIO ${audioOn?'ON':'OFF'}</button></div></section>`}
const NAV=[['room','CASE','01'],['exam','EXAM','02'],['orders','TESTS','03'],['results','RESULTS','04'],['care','CARE','05'],['chart','CHART','06']];
function navButtons(){return NAV.map(([id,label,symbol])=>`<button type="button" class="tab ${g.tab===id?'active':''}" onclick="switchTab('${id}')" aria-current="${g.tab===id?'page':'false'}"><span class="symbol">${symbol}</span><span class="nav-text">${label}</span>${id==='results'&&TESTS.some(t=>g.ordered[t.id]&&g.ordered[t.id].ready<=g.time)?'<i class="nav-pip"></i>':''}</button>`).join('')}
function readyResultsCount(){return TESTS.filter(t=>g.ordered[t.id]&&g.ordered[t.id].ready<=g.time).length}
function liveTaskCount(){return g.queue.length+(g.activeTask?1:0)}
function deskStatus(){return `<div class="desk-statusbar"><div class="desk-stat"><span>RELAY</span><b>${g.activeTask?(g.activeTask.status==='clarify'?'REPLY REQUIRED':'TASK LIVE'):'STANDBY'}</b><small>${g.activeTask?esc(g.activeTask.label):'Queue clear'}</small></div><div class="desk-stat"><span>QUEUE</span><b>${String(liveTaskCount()).padStart(2,'0')}</b><small>${g.queue.length} waiting</small></div><div class="desk-stat"><span>RESULTS</span><b>${String(readyResultsCount()).padStart(2,'0')}</b><small>${Object.keys(g.ordered).length} ordered</small></div><div class="desk-stat"><span>STATUS</span><b style="color:${statusColor()}">${statusText().toUpperCase()}</b><small>${Math.round(g.stability)}% reserve</small></div></div>`}
function miniTelemetry(){return `<div id="telemetry-mini" class="telemetry-mini" hidden aria-label="Floating patient vitals"><span>HR <strong class="mono" id="mini-hr">${vitalDisplay('hr').value}</strong></span><span>SpO₂ <strong class="mono" id="mini-spo2">${vitalDisplay('spo2').value}</strong></span><span>BP <strong class="mono" id="mini-bp">${vitalDisplay('bp').value}</strong></span><span>RR <strong class="mono" id="mini-rr">${vitalDisplay('rr').value}</strong></span><button class="mini-jump" type="button" onclick="jumpToMonitor()" aria-label="Return to patient monitor">↑</button></div><div id="operator-alert" class="operator-alert" hidden><button type="button" onclick="jumpToOperator()"><span class="lamp" style="background:var(--amber)"></span><b>Mara needs an answer</b><span>Open relay ↑</span></button></div>`}
function jumpToOperator(){if(window.PulseGame&&g&&!g.finished){window.PulseGame.open('relay');return}const op=document.querySelector('.operator');if(op)window.scrollTo({top:Math.max(0,window.scrollY+op.getBoundingClientRect().top-105),behavior:'auto'})}
function jumpToMonitor(){if(window.PulseGame&&g&&!g.finished){window.PulseGame.open('monitor');return}const op=document.querySelector('.monitor');if(op)window.scrollTo({top:Math.max(0,window.scrollY+op.getBoundingClientRect().top-105),behavior:'auto'})}
function powerMonitor(force){if(!g||g.finished)return;const next=typeof force==='boolean'?force:!g.monitorOn;if(next===g.monitorOn)return;g.monitorOn=next;if(next){record('Telemetry feed enabled.');toast('Telemetry activated.','good');}else{record('Telemetry feed placed in standby.');toast('Telemetry paused.');}render()}
function updateFloatingHud(){if(!g||g.finished)return;const mini=$('telemetry-mini'),monitor=document.querySelector('.monitor');if(mini&&monitor){mini.hidden=!g.monitorOn||monitor.getBoundingClientRect().bottom>100;for(const id of ['hr','spo2','bp','rr']){const value=vitalDisplay(id).value,e=$('mini-'+id);if(e&&e.textContent!==String(value))e.textContent=String(value)}}
 const alert=$('operator-alert'),challenge=document.querySelector('.challenge');if(alert){const show=g.activeTask?.status==='clarify' && (!challenge||challenge.getBoundingClientRect().top>window.innerHeight-145||challenge.getBoundingClientRect().bottom<100);alert.hidden=!show}}
function mainCase(){const c=getCase();if(window.PulseGame)return window.PulseGame.renderCase(c,g);return `${topbar()}${miniTelemetry()}<div class="dashboard"><div class="patient-head"><div class="patient-identity"><div class="patient-key"><span class="patient-case">FILE 04 / <span class="onair">ACTIVE</span></span><span class="patient-age">${esc(c.patient)}</span></div><h1>${esc(c.name)}</h1><p class="patient-complaint">${esc(c.chief)}</p></div><div class="patient-status"><span class="reserve-label" id="status-label" style="color:${statusColor()}">${statusText()}</span><span class="reserve-track"><span id="reserve-fill" class="reserve-fill" style="display:block;width:${g.stability}%;background:${statusColor()}"></span></span><span class="patient-last">${g.studyTopicRevealed?'FOCUSED PRACTICE':'DIAGNOSIS UNKNOWN'}</span></div><div class="case-clock-wrap"><span class="time-label">ELAPSED</span><div class="case-clock mono" id="clock">${niceTime(g.time)}</div></div></div><div class="workgrid">${monitorHTML()}<aside class="left-rail">${renderOperator()}</aside><section class="panel desk"><div class="desk-top"><div class="module-kicker">03 / CLINICAL WORKSTATION · SESSION LIVE</div><div class="desk-name">${({room:'CASE RECORD',exam:'PHYSICAL EXAM',orders:'DIAGNOSTIC ORDERS',results:'RESULTS INBOX',care:'CARE / ORDERS',chart:'ENCOUNTER RECORD'})[g.tab]}</div><span class="desk-time mono" id="desk-clock">${niceTime(g.time)}</span></div>${deskStatus()}<nav class="tabs" aria-label="Workstation sections">${navButtons()}</nav><div class="desk-body" id="desk-body">${tabContent()}</div></section></div></div><nav class="dock" aria-label="Quick navigation">${navButtons()}</nav>`}
function eventList(n){return g.events.slice(0,n).map(x=>`<div class="activity"><span class="stamp mono">${niceTime(x.time)}</span><span class="body">${esc(x.message)}</span></div>`).join('')||'<p class="tiny">No events yet.</p>'}
function switchTab(id){if(!g||g.finished)return;g.tab=id;if(window.PulseGame){window.PulseGame.open('clinical',id);return}render();if(window.matchMedia('(max-width:790px)').matches){const pane=document.querySelector('.desk');if(pane){const top=Math.max(0,window.scrollY+pane.getBoundingClientRect().top-105);window.scrollTo({top,behavior:'auto'})}}}
function tabContent(){switch(g.tab){case 'room':return room();case 'exam':return exam();case 'orders':return orders();case 'results':return results();case 'care':return care();case 'chart':return chart();default:return room()}}
function room(){const c=getCase();return `<div class="room-grid"><div class="room-main"><div class="case-record"><div class="record-line"><span>DISPATCH NOTES</span><span class="mono">${niceTime(g.time)}</span></div><div class="dispatch-copy">${esc(window.PulseDispatch?window.PulseDispatch.notesFor(c).report:c.report)}</div><div class="record-line secondary"><span>ON APPROACH</span><span>INITIAL IMPRESSION</span></div><div class="dispatch-copy">${esc(c.arrival)}</div><div class="record-line secondary"><span>RELAY OPERATOR</span><span>MARA / UNTRAINED</span></div><div class="record-line secondary"><span>CLINICAL STATE</span><span id="case-record-status">${statusText().toUpperCase()}</span></div></div><div class="room-register panel-lite"><div class="register-head"><div><span class="module-kicker">DIRECT ACCESS / FIRST CONTACT</span><h3>Transmit an instruction</h3></div><span class="register-sub">COMMON STARTING TASKS</span></div><div class="quick-command-list">${[{kind:'assess',id:'airway',text:'Assess airway and speech'},{kind:'assess',id:'breathing',text:'Check work of breathing'},{kind:'assess',id:'circulation',text:'Check pulses and perfusion'},{kind:'test',id:'glucose',text:'Obtain bedside glucose'},{kind:'test',id:'ecg12',text:'Record a 12-lead ECG'}].map((q,i)=>`<button class="quick-command" onclick="${q.kind==='test'?`testClick('${q.id}')`:`queueCommand('${q.kind}','${q.id}')`}"><span class="quick-no">${String(i+1).padStart(2,'0')}</span><span>${q.text}</span><span class="quick-chevron">→</span></button>`).join('')}</div></div></div><aside class="room-side"><div class="relay-snapshot"><div class="feed-title"><span>RELAY SNAPSHOT</span><span>${g.activeTask?(g.activeTask.status==='clarify'?'REPLY REQUIRED':'TASK LIVE'):'STANDBY'}</span></div><div class="relay-brief">${g.activeTask?`<strong>${esc(g.activeTask.label)}</strong><p>${g.activeTask.status==='clarify'?'Mara is waiting for a response in the radio console.':'Transmission is in progress. Open the relay panel to monitor execution.'}</p>`:`<strong>Queue clear.</strong><p>Mara is waiting for a bedside instruction. Use the quick commands or open Exam, Tests, or Care to build the next step.</p>`}</div>${g.queue.length?`<div class="relay-queue"><span>QUEUED NEXT</span><ul>${g.queue.map(t=>`<li>${esc(t.label)}</li>`).join('')}</ul></div>`:''}</div><div class="case-lower"><div class="feed-title"><span>ROOM AUDIO / LIVE</span><button onclick="jumpToOperator()">OPEN RELAY ↗</button></div><div class="ambient-line">${esc(roomCondition())}</div><div class="feed-title"><span>EVENT REGISTER</span><span>${g.events.length} ENTRIES</span></div>${eventList(8)}</div></aside></div>`}
function taskOf(kind,id){return (g.activeTask&&g.activeTask.kind===kind&&g.activeTask.id===id)||g.queue.some(x=>x.kind===kind&&x.id===id)}
function registerQueryKey(kind){return kind==='treat'?'treat-'+(g.careSection||'med'):kind}
function registerQuery(kind){return (g.registerQueries?.[registerQueryKey(kind)]||'').trim().toLowerCase()}
function actionButton(kind,item){
 const id=item.id,done=kind==='assess'?g.observations.some(x=>x.id===id):kind==='test'?g.ordered[id]:g.performed.includes(id);
 const queued=taskOf(kind,id),ready=kind==='test'&&done&&g.time>=g.ordered[id].ready;
 const list=kind==='assess'?ASSESS:kind==='test'?TESTS:TREAT;
 const index=String(list.findIndex(x=>x.id===id)+1).padStart(2,'0');
 let detail='';
 if(kind==='assess')detail=done?'REPEAT EXAM / COMPARE FINDINGS':queued?'RELAY PROCESSING':`EST. ${item.cost} SEC`;
 else if(kind==='test')detail=ready?'REPORT AVAILABLE':done?`ETA ${niceTime(g.ordered[id].ready-g.time)}`:queued?'AWAITING OPERATOR':`SETUP ${item.cost}s · RESULT ${item.delay}s`;
 else detail=queued?'IN RELAY QUEUE':done?(item.repeat&&g.actionCounts[id]<actionLimit(item)?'ELIGIBLE FOR REPEAT':'ADMINISTERED / FILED'):`${item.route} · ${item.className||item.group} · ${item.cost}s`;
 const state=ready?'OPEN':queued?'SENT':done?(kind==='test'?'PENDING':kind==='assess'?'REASSESS':kind==='treat'&&item.repeat&&g.actionCounts[id]<actionLimit(item)?'REPEAT':'FILED'):'OPEN';
 const detailSearch=(item.label+' '+item.group+' '+(item.route||'')+' '+(item.className||'')).toLowerCase();
 const onclick=kind==='test'?`testClick('${id}')`:kind==='treat'?`openCareOrder('${id}')`:`queueCommand('assess','${id}')`;
 return `<button type="button" class="register-row ${done?'done':''} ${queued?'queued':''} ${ready?'ready':''}" data-search="${esc(detailSearch)}" ${detailSearch.includes(registerQuery(kind))?'':'hidden'} data-group="${esc(item.group)}" onclick="${onclick}"><span class="register-index mono">${index}</span><span class="register-copy"><strong>${esc(item.label)}</strong><small>${esc(detail)}</small></span><span class="register-state">${state}<span aria-hidden="true">${ready?'↗':queued?'•':'›'}</span></span></button>`;
}
function setRegisterGroup(kind,group){if(!g)return;g.registerFilters=g.registerFilters||{};g.registerFilters[kind]=group;const pane=$('desk-body');if(pane)pane.innerHTML=tabContent()}
function filterRegister(input){
 const value=input.value.trim().toLowerCase(),kind=input.dataset.registerKind;
 g.registerQueries=g.registerQueries||{};g.registerQueries[registerQueryKey(kind)]=input.value;
 const pane=input.closest('.desk-body');if(!pane)return;let count=0;
 pane.querySelectorAll('.register-row').forEach(row=>{const show=row.dataset.search?.includes(value);row.hidden=!show;if(show)count++});
 const empty=pane.querySelector('.register-empty');if(empty)empty.hidden=count>0;
 const counter=$('register-count-'+kind);if(counter)counter.textContent=String(count).padStart(2,'0')+' AVAILABLE';
}
function registerPanel(kind,items,groups,heading,subtext){
 const selected=g.registerFilters?.[kind]||'ALL',visible=selected==='ALL'?items:items.filter(x=>x.group===selected);
 const query=g.registerQueries?.[registerQueryKey(kind)]||'',matching=visible.filter(item=>(item.label+' '+item.group+' '+(item.route||'')+' '+(item.className||'')).toLowerCase().includes(query.trim().toLowerCase()));
 return `<div class="register-head"><div><div class="module-kicker">${kind==='assess'?'EXAMINATION REQUESTS':kind==='test'?'DIAGNOSTIC ORDER ENTRY':'ASSISTED INTERVENTIONS'}</div><h3>${heading}</h3></div><span id="register-count-${kind}" class="register-sub mono">${String(matching.length).padStart(2,'0')} AVAILABLE</span></div><div class="register-help">${subtext}</div><div class="register-tools"><div class="register-filters">${['ALL',...groups].map(group=>`<button class="filter-button ${group===selected?'is-on':''}" onclick="setRegisterGroup('${kind}','${group}')">${esc(({Monitoring:'MONITOR',Bedside:'BEDSIDE',Laboratory:'LABS',Imaging:'IMAGING','Airway & breathing':'AIRWAY','Access & circulation':'ACCESS',Medications:'MEDS','Consults & disposition':'DISPO'})[group]||group)}</button>`).join('')}</div><label class="search-register"><span>FIND</span><input type="search" value="${esc(query)}" data-register-kind="${kind}" placeholder="Search commands" oninput="filterRegister(this)" autocomplete="off" aria-label="Search commands"></label></div><div class="register-list">${visible.map(x=>actionButton(kind,x)).join('')}<div class="register-empty" ${matching.length?'hidden':''}>NO MATCHING ORDERS</div></div><div class="register-tail">ALL REQUESTS PASS THROUGH THE ROOM OPERATOR · QUEUE LIMIT 03</div>`;
}
function exam(){return `${registerPanel('assess',ASSESS,['Primary','Focused','History'],'EXAMINATION','Request observations rather than uncovering a prefilled exam. Only completed checks appear below.')}<div class="report-divider"><span>RETURNED FINDINGS</span><span>${g.observations.length} RECORDED</span></div><div class="finding-register">${g.observations.slice().reverse().map(o=>`<div class="finding-row"><span class="finding-stamp mono">${niceTime(o.time)}</span><div><strong>${esc(o.label)}</strong><p>${esc(o.text)}</p>${o.id==='lungs'?(lungSoundAvailable()?`<button class="inline-order" onclick="playLungSound()">PLAY INITIAL SYNTHETIC AUDIO ›</button>`:'<p class="tiny">Text findings available; audio not modeled.</p>'):''}</div></div>`).join('')||'<div class="empty-record">No clinical findings transmitted.</div>'}</div>`}
function orders(){return registerPanel('test',TESTS,[...new Set(TESTS.map(t=>t.group))],'DIAGNOSTIC REQUESTS','Collect at bedside, then receive studies after their processing time. No automatic workup is selected.')}
function testClick(id){if(!g||g.finished||g.paused)return;let ordered=g.ordered[id];if(ordered&&g.time>=ordered.ready)openTest(id);else if(ordered)toast(`Test is pending · ${niceTime(ordered.ready-g.time)} remaining`);else queueCommand('test',id)}
function care(){
 const section=g.careSection||'med';const items=TREAT.filter(item=>item.section===section);
 const groups=[...new Set(items.map(item=>item.group))];
 return `<div class="care-selector"><button class="care-switch ${section==='med'?'active':''}" onclick="setCareSection('med')">MEDICATIONS <small>${TREAT.filter(x=>x.section==='med').length}</small></button><button class="care-switch ${section==='procedure'?'active':''}" onclick="setCareSection('procedure')">INTERVENTIONS <small>${TREAT.filter(x=>x.section==='procedure').length}</small></button></div>`+
 registerPanel('treat',items,groups,section==='med'?'MEDICATION REGISTER':'INTERVENTION REGISTER',section==='med'?'Choose a medication to open an order. The fictional auto-dispensing station handles preparation.':'Assess, assist, resuscitate or request specialists. Every bedside action requires Mara’s relay.');
}
function setCareSection(section){if(!g||!['med','procedure'].includes(section))return;g.careSection=section;g.registerFilters=g.registerFilters||{};g.registerFilters.treat='ALL';const el=$('desk-body');if(el)el.innerHTML=tabContent()}
function openCareOrder(id){
 if(!g||g.finished||g.paused||g.trap?.hold)return;
 const t=TREAT.find(x=>x.id===id);if(!t)return;
 if(taskOf('treat',id)){toast('Instruction is already in the relay queue.');return}
 if(g.performed.includes(id)&&(!t.repeat||(g.actionCounts[id]||0)>=actionLimit(t))){toast('This order has already been completed.');return}
 careDraft={id,preset:'standard'};renderCareDraft();
}
function setCarePreset(preset){if(!careDraft||!['measured','standard','escalated'].includes(preset))return;careDraft.preset=preset;renderCareDraft()}
function closeCareOrder(){careDraft=null;if(!modal&&!g?.trap?.notice)$('overlay-root').innerHTML=''}
function commitCareOrder(){if(!careDraft||!g||g.finished)return;
 const t=TREAT.find(x=>x.id===careDraft.id);if(!t)return;
 const preset=t.titratable?careDraft.preset:'standard';
 careDraft=null;queueCommand('treat',t.id,{preset});
}
function renderCareDraft(){if(!careDraft||!g||g.finished||g.paused||g.trap?.hold)return;
 const t=TREAT.find(x=>x.id===careDraft.id);if(!t)return;
 const hasAccess=supportsAccess()||taskOf('treat','iv')||taskOf('treat','io');
 const repeats=g.actionCounts[t.id]||0;
 const options=[['measured','REDUCED / REASSESS','Slower, smaller initial response'],['standard','STANDARD PRESET','Verified assist-device program'],['escalated','RAPID / HIGH-INTENSITY','Faster response, greater adverse-effect exposure']];
 $('overlay-root').innerHTML=`<div class="overlay order-overlay" onclick="if(event.target===this)closeCareOrder()"><section class="order-sheet" role="dialog" aria-modal="true" aria-label="Order ${esc(t.label)}">
 <header class="order-sheet-top"><span>ORDER ENTRY / ${t.section==='med'?'PHARMACY':'BEDSIDE'}</span><button onclick="closeCareOrder()" aria-label="Close order">✕</button></header>
 <div class="order-title">${esc(t.label)}</div><div class="order-record"><div><small>ROUTE / MODULE</small><b>${esc(t.route)}</b></div><div><small>CATEGORY</small><b>${esc(t.group)}</b></div><div><small>OPERATOR TIME</small><b>${t.cost}s</b></div></div>
 <p class="order-desc">${t.section==='med'?'Verified, sealed medication module. Clinical selection remains your responsibility.':'Supervised fictional assist equipment; no real procedure instructions.'}</p>
 ${t.titratable?`<div class="order-label">DELIVERY PRESET <span>SIMULATION ONLY — NO DOSING</span></div><div class="order-presets">${options.map(([id,name,desc])=>`<button class="order-preset ${careDraft.preset===id?'selected':''}" onclick="setCarePreset('${id}')"><b>${name}</b><small>${desc}</small></button>`).join('')}</div>`:'<div class="order-verified">VERIFIED MODULE · FIXED SIMULATION PRESET</div>'}
 ${t.iv&&!hasAccess?'<p class="order-blocked">Vascular access not established. Send an access order first.</p>':''}
 ${repeats?`<p class="order-repeat">PREVIOUSLY COMPLETED ${repeats} TIME${repeats>1?'S':''} · THIS IS A REPEAT ORDER</p>`:''}
 <div class="order-actions"><button class="order-cancel" onclick="closeCareOrder()">CANCEL</button><button class="order-transmit" ${t.iv&&!hasAccess?'disabled':''} onclick="commitCareOrder()">TRANSMIT TO MARA ↗</button></div>
 <footer>ALL CLINICAL EFFECTS ARE FICTIONAL AND SIMPLIFIED · ORDERS ARE LOGGED</footer></section></div>`;
}
function results(){return `<div class="result-tabs">${[['labs','LABORATORY'],['ecg','ECG'],['imaging','IMAGING / REPORTS']].map(([id,label])=>`<button class="result-tab ${g.resultsTab===id?'selected':''}" onclick="resultsTab('${id}')">${label}</button>`).join('')}</div>${resultBody()}`}
function resultsTab(id){g.resultsTab=id;render()}
function resultsFor(kind){return TESTS.filter(x=>x.kind===kind||kind==='ecg'&&x.id.startsWith('ecg')).map(t=>({t,o:g.ordered[t.id]}))}
function resultBody(){const kind=g.resultsTab;const subset=kind==='labs'?TESTS.filter(t=>t.kind==='lab'):kind==='ecg'?TESTS.filter(t=>t.kind==='ecg'):TESTS.filter(t=>t.kind==='xray'||t.kind==='ct'||t.kind==='report');const resulted=subset.filter(t=>g.ordered[t.id]&&g.time>=g.ordered[t.id].ready).length;return `<div class="result-index"><span>${String(resulted).padStart(2,'0')} RESULTED</span><span>${String(subset.length-resulted).padStart(2,'0')} PENDING / NOT ORDERED</span></div><div class="result-register">${subset.map(t=>{const o=g.ordered[t.id],ready=o&&g.time>=o.ready;return `<div class="study-entry ${ready?'has-result':''}"><button class="study-header" onclick="${ready?`openTest('${t.id}')`:o?`testClick('${t.id}')`:`queueCommand('test','${t.id}')`}"><span class="study-icon">${kind==='ecg'?'ECG':kind==='labs'?'LAB':'RAD'}</span><span class="study-details"><strong>${esc(t.label)}</strong><small>${o?`COLLECTED ${niceTime(o.collected)}${ready?'':` / ETA ${niceTime(o.ready-g.time)}`}`:'NOT ORDERED'}</small></span><span class="study-status ${ready?'resulted':o?'processing':''}">${ready?'VIEW':o?'PENDING':'ORDER'}<span>›</span></span></button>${ready&&kind==='labs'?`<div class="study-inline">${labTable(t.id,true)}</div>`:''}${ready?`<button class="inline-order" onclick="repeatTest('${t.id}')">COLLECT REPEAT ›</button>`:''}${(g.testHistory[t.id]||[]).length>1?`<div class="study-inline">${sampleHistoryButtons(t.id)}</div>`:''}</div>`}).join('')}</div><div class="register-tail">${kind==='imaging'?'CURRENT IMAGES ARE SCHEMATIC / NOT REAL RADIOGRAPHS':kind==='ecg'?'ECG SIGNALS ARE SYNTHETIC / NOT DIAGNOSTIC TRACINGS':'REFERENCE INTERVALS ARE ILLUSTRATIVE'}</div>`}
function labValue(key){return g?.labs?.[key]}
function testSamples(testId){return g?.testHistory?.[testId]||[]}
function testSample(testId,index=null){const samples=testSamples(testId);return index===null?(g?.ordered?.[testId]||samples[samples.length-1]):samples[index]}
function sampleHistoryButtons(testId){return testSamples(testId).map((sample,index)=>`<button class="inline-order" ${sample.ready>g.time?'disabled':''} onclick="openTest('${testId}',${index})">${sample.ready>g.time?'PENDING':'SAMPLE '+(index+1)} · ${niceTime(sample.collected)}</button>`).join(' ')}
function repeatTest(id){
 if(!g||g.finished||g.paused||g.trap?.hold)return;
 const latest=g.ordered[id];if(latest&&latest.ready>g.time){toast('The current sample is still processing.');return}
 if(taskOf('test',id)){toast('A repeat collection is already queued.');return}
 modal=null;modalSampleIndex=null;queueCommand('test',id,{repeat:true});
}

function labAbnormal(key,v){if(v==null)return false;if(key==='ketones')return v>=.6;if(key==='glucose')return v<70||v>180;if(key==='k')return v<3.5||v>5.0;if(key==='na')return v<135||v>145;if(key==='co2')return v<22||v>29;if(key==='ph')return v<7.35||v>7.45;if(key==='pco2')return v<35||v>45;if(key==='lactate')return v>2;if(key==='bnp')return v>100;if(key==='cr')return v>1.3;if(key==='wbc')return v>11||v<4;if(key==='hgb')return v<12||v>17;if(key==='cl')return v<98||v>107;if(key==='bun')return v<7||v>20;if(key==='troponin')return v>.04;return false}
function labFlag(key,val){
 const ranges={ketones:[0,.6],glucose:[70,180],na:[135,145],k:[3.5,5],cl:[98,107],co2:[22,29],bun:[7,20],cr:[.6,1.3],wbc:[4,11],hgb:[12,17],troponin:[0,.04],bnp:[0,100],lactate:[.5,2],ph:[7.35,7.45],pco2:[35,45]};
 const limits=ranges[key];if(!limits)return '—';
 const [low,high]=limits;if(val<low)return (key==='glucose'&&val<54)||(key==='ph'&&val<7.20)?'CRIT L':'LOW';
 if(val>high)return (key==='k'&&val>=6.5)||(key==='glucose'&&val>400)?'CRIT H':'HIGH';
 return '—'
}
function labTable(testId,compact=false,sample=null){
 const keys=GROUPED_LABS[testId]||[];if(!keys.length)return '';
 const result=sample||testSample(testId);if(!result||result.ready>g.time)return '<p class="tiny">This sample is still processing.</p>';
 if(result.report)return `<div class="finding">${esc(result.report)}</div>`;
 const ageSpecific=ageSpecificPatient(),c=getCase();
 return `<table class="lab-table"><thead><tr><th>Analyte</th><th>Result</th><th style="text-align:right">Flag</th></tr></thead><tbody>${keys.map(k=>{const val=result.values?.[k],def=REFERENCES[k],abnormal=!ageSpecific&&labAbnormal(k,val),reference=c.labReferences?.[k]||(ageSpecific?'Age-specific range not modeled':def[2]);return `<tr><td>${esc(def[0])}<div class="ref">Ref: ${esc(reference)}</div></td><td class="mono">${val==null?'Not available':esc(val)} <span class="ref">${val==null?'':esc(def[1])}</span></td><td>${ageSpecific&&val!=null?'REVIEW':abnormal?'<span class="flag">'+labFlag(k,val)+'</span>':'—'}</td></tr>`}).join('')}</tbody></table>${compact?'':`<p class="modal-note">Collected ${niceTime(result.collected)}. These results belong to this sample; repeat collection is required to assess a change.${ageSpecific?' Interpret using the patient’s age and clinical findings; adult reference flags are not applied.':''}</p>`}`;
}

function testModeled(c,t){
 if(!c.authoredPack)return true;
 if(c.testReports?.[t.id]||(c.testTargets||[]).includes(t.id)||(c.reassessmentTargets||[]).includes(t.id))return true;
 if(Object.values(c.actionRequirements||{}).some(r=>(r.tests||[]).includes(t.id)))return true;
 if((GROUPED_LABS[t.id]||[]).some(k=>(c.authoredLabKeys||[]).includes(k)))return true;
 if(['ecg3','ecg12'].includes(t.id))return !!c.testReports?.ecg12||!!c.testReports?.ecg3||!!c.authoredEcg;
 if(t.id==='xray')return ['normal','edema','tension','pneumonia'].includes(c.xray);
 return t.id==='ct_head'?!!c.ctHead:t.id==='limb_xray'?!!c.limbXray:false;
}

function chart(){return `<div class="record-line"><span>CASE FILE</span><span>04 / IN PROGRESS</span></div><div class="chart-stats"><div><span>ELAPSED</span><b>${niceTime(g.time)}</b></div><div><span>EXECUTED</span><b>${String(g.completedTasks.length).padStart(2,'0')}</b></div><div><span>RESULTS</span><b>${String(Object.values(g.ordered).filter(o=>g.time>=o.ready).length).padStart(2,'0')}</b></div></div><div class="report-divider"><span>WORKING DIAGNOSIS</span><span>UNVERIFIED</span></div><input id="dxinput" class="field" placeholder="Enter your differential here…" value="${esc(g.workingDx)}" oninput="setDiagnosis(this.value)"><p class="record-hint">Record your working differential, then compare it with the revealed pathology in the debrief.</p><div class="report-divider"><span>EXECUTED COMMANDS</span><span>${g.completedTasks.length} TASKS</span></div>${g.completedTasks.length?g.completedTasks.slice().reverse().map(x=>`<div class="record-event"><time>${niceTime(x.doneAt)}</time><span>${esc(x.label)}</span><small>${esc(x.kind.toUpperCase())}</small></div>`).join(''):'<div class="empty-record">No commands executed.</div>'}<div class="report-divider"><span>CHARTED FINDINGS</span><span>${g.observations.length} ENTRIES</span></div>${g.observations.map(o=>`<div class="record-event"><time>${niceTime(o.time)}</time><span><b>${esc(o.label)}</b><br>${esc(o.text)}</span></div>`).join('')||'<div class="empty-record">No exam findings received.</div>'}<div class="report-divider"><span>EVENT LOG</span><span>${g.events.length} ENTRIES</span></div>${eventList(35)}<div class="file-close"><button onclick="finish('handoff')">CLOSE CASE / BEGIN DEBRIEF <span>↗</span></button><p>End the encounter and reveal the underlying pathology.</p></div>`}
function setDiagnosis(value){if(g)g.workingDx=value}
function queueCommand(kind,id,settings={}){
 if(!g||g.finished||g.paused||g.trap?.hold)return;
 const data=kind==='assess'?ASSESS:kind==='test'?TESTS:TREAT;
 const item=data.find(x=>x.id===id);if(!item)return;
 if(kind==='test'&&g.ordered[id]&&(!settings.repeat||g.time<g.ordered[id].ready)){testClick(id);return}
 const count=g.actionCounts?.[id]||0;
 if(kind==='treat'&&g.performed.includes(id)&&(!item.repeat||count>=actionLimit(item))){toast('Already performed in this encounter.');return}
 if(kind==='treat'&&item.repeat&&count>0&&g.time-(g.lastActionAt?.[id]||0)<22){toast('Allow time for reassessment before repeating.');return}
 if(taskOf(kind,id)){toast('This instruction is already in the relay queue.');return}
 if(g.queue.length>=3){toast('Relay is overloaded. Three instructions are already queued.','bad');return}
 if(kind==='treat'&&item.iv&&!supportsAccess()&&!taskOf('treat','iv')&&!taskOf('treat','io')){toast('Assisted vascular access must be established before this order.','bad');return}
 const preset=['measured','standard','escalated'].includes(settings.preset)?settings.preset:'standard';
 const obj={uid:nextTaskId++,kind,id,label:item.label,duration:item.cost+(preset==='measured'?12:preset==='escalated'?-4:0),requested:g.time,status:'queued',preset,prompt:CLARIFICATIONS[kind+':'+id]||null};
 g.queue.push(obj);g.operator.composure=clamp(g.operator.composure-2-(g.queue.length>2?4:0),0,100);
 record('Sent relay instruction: '+item.label+(preset!=='standard'?' ['+preset+']':''));
 addDialogue('YOU',describeCommand(kind,item));if(g.queue.length>1)addDialogue('MARA','I heard it. Let me finish the first thing before I start that.');processTasks();render();
}
function describeCommand(kind,item){if(kind==='assess')return 'Please assess '+item.label.toLowerCase()+'. Tell me what you find.';if(kind==='test')return 'Use the prepared equipment to obtain '+item.label.toLowerCase()+'. Confirm when collected.';return 'Initiate '+item.label.toLowerCase()+' using the assisted care system. Report the response.'}
function processTasks(){if(!g||g.finished||g.trap?.hold||g.activeTask||!g.queue.length)return;const task=g.queue.shift();g.activeTask=task;if(task.prompt){task.prompt={...task.prompt,choices:Math.random()<.5?task.prompt.choices.slice().reverse():task.prompt.choices.slice()};task.status='clarify';addDialogue('MARA',task.prompt.line);record('Operator requested clarification: '+task.label,'warn')}else beginExecution(task)}
function beginExecution(task,delay=0){if(!g||g.finished)return;if(g.operator.composure<35)addDialogue('MARA','My hands are shaking, but I am following what you said.');task.status='working';task.started=g.time;const injury=g.operator.injury;const factor=1+(100-g.operator.composure)*.006+(injury==='wrist'?.22:injury==='finger'?.83:0);const meta=TREAT.find(x=>x.id===task.id);const fineMotor=task.kind==='treat'&&(meta?.iv||['iv','io','decompress','pacing'].includes(task.id));const handling=injury==='finger'&&fineMotor?16:0;task.finishAt=g.time+Math.max(6,task.duration*factor)+delay+handling;addDialogue('MARA','Okay. I am doing '+task.label.toLowerCase()+' now.');}
function resolveChoice(i){if(!g||g.finished||g.paused||g.trap?.hold||g.activeTask?.status!=='clarify')return;
 const task=g.activeTask,choice=task.prompt.choices[i];if(!choice)return;
 const decision=choice[1];addDialogue('YOU',choice[0]);
 if(decision===true){
  g.operator.composure=clamp(g.operator.composure+4,0,100);g.score+=5;beginExecution(task);
  changeTrapPressure(-7,'Clear instruction');record('Verified instruction: '+task.label,'good');
 }else if(decision==='cautious'){
  g.operator.composure=clamp(g.operator.composure+1,0,100);g.score+=1;beginExecution(task,16);
  addDialogue('MARA','Understood. I will confirm it again before I act.');
  record('Additional verification requested: '+task.label,'info');
  changeTrapPressure(-2,'Additional verification / slow relay');
 }else{
  g.operator.composure=clamp(g.operator.composure-16,0,100);g.operator.misses++;g.score-=8;
  g.errors.push('Unverified relay instruction for '+task.label);beginExecution(task,20);
  addDialogue('MARA','I think I understand. I am frightened of making a mistake.');
  record('Mara hesitates at the equipment for '+task.label+'.','warn');toast('The relay crackles. Mara sounds unsure.','info');
  changeTrapPressure(['treat:decompress','treat:dextrose','treat:pressors'].includes(task.kind+':'+task.id)?70:24,'Unsafe or unverified instruction: '+task.label);
 }
 render()}
function abortTask(){if(!g||g.finished||g.paused||g.trap?.hold||g.activeTask?.status!=='clarify')return;
 const task=g.activeTask;g.activeTask=null;g.operator.composure=clamp(g.operator.composure-1,0,100);
 addDialogue('YOU','Cancel that request. Return to standby.');
 addDialogue('MARA','Copy. I have not started it.');record('Canceled unstarted request: '+task.label,'info');
 advance(4);if(g&&!g.finished){processTasks();render()}}
function cancelQueuedTask(uid){if(!g||g.finished||g.paused||g.trap?.hold)return;
 const index=g.queue.findIndex(t=>t.uid===uid);if(index<0)return;
 const [task]=g.queue.splice(index,1);addDialogue('YOU','Cancel the pending '+task.label.toLowerCase()+' instruction.');
 record('Removed pending relay instruction: '+task.label);render()}
function repeatCommand(){if(!g||g.finished||g.paused||!g.activeTask)return;let task=g.activeTask;addDialogue('YOU',describeCommand(task.kind,{label:task.label}));g.operator.composure=clamp(g.operator.composure+3,0,100);record('Rephrased instruction for '+task.label);render()}
function reassureOperator(){if(!g||g.finished||g.paused||g.trap?.hold)return;if(g.time-g.operator.lastSupport<22){toast('Mara heard you. Give them a moment.');return}g.operator.lastSupport=g.time;addDialogue('YOU','I am here. One step at a time. Tell me if anything looks wrong.');g.operator.composure=clamp(g.operator.composure+15,0,100);record('Reassured room operator.','good');advance(6);if(g&&!g.finished){addDialogue('MARA','Okay. One step. I can do one step.');render()}}
function applyAction(task){
 if(!g||g.finished||g.paused)return;
 const c=getCase();
 if(task.kind==='assess'){
  const item=ASSESS.find(x=>x.id===task.id);if(!item)return;
  const msg=task.id==='history'?c.history:g.exam[task.id];
  const repeat=g.observations.some(o=>o.id===task.id);
  const observation={id:task.id,label:item.label,text:msg||'No additional finding is available from this examination in this case.',time:g.time,repeat,treatmentSequence:g.treatmentSequence};
  g.observations.push(observation);
  if(repeat)g.reassessments.push({kind:'assess',id:task.id,time:g.time,afterTreatment:afterRelevantCare(c)});
  if(!repeat)g.score+=4;
  record((repeat?'Repeat ':'')+item.label+': '+observation.text,'result');addDialogue('MARA',observation.text);toast(item.label+' reported.','good');return;
 }
 if(task.kind==='test'){
  const t=TESTS.find(x=>x.id===task.id);if(!t)return;
  const values=Object.fromEntries((GROUPED_LABS[t.id]||[]).map(key=>[key,labValue(key)]));
  const prior=testSamples(t.id);
  const report=g.testReports[t.id]||((t.id==='ecg12'||t.id==='ecg3')&&!ecgModeled()?g.testReports.ecg12||g.testReports.ecg3:'')||(!testModeled(c,t)?'No result is authored for this study in this encounter. This is not a normal or negative result. Use the available clinical evidence.':'');
  const sample={collected:g.time,ready:g.time+t.delay,announced:false,values,report:typeof report==='function'?report(g,c):report,ecgType:clinicalEcgType(c),xrayType:c.xray,ctHead:c.ctHead,limbXray:c.limbXray,vitals:{...g.vitals},treatmentSequence:g.treatmentSequence,index:prior.length};
  g.testHistory[t.id]=[...prior,sample];g.ordered[t.id]=sample;
  if(prior.length)g.reassessments.push({kind:'test',id:t.id,time:g.time,ready:sample.ready,afterTreatment:afterRelevantCare(c),values:{...values}});
  record((prior.length?'Repeat ':'')+t.label+' acquired. Processing result.');addDialogue('MARA','Collection confirmed. This sample is time-stamped; the result will follow.');toast(t.label+' processing.','good');return;
 }
 const t=TREAT.find(x=>x.id===task.id);if(!t)return;
 if(t.iv&&!supportsAccess()){
  g.errors.push('Attempted '+t.label+' without established access');g.operator.composure=clamp(g.operator.composure-8,0,100);addDialogue('MARA','The access module is not ready. I cannot complete that order.');record(t.label+' not administered: no vascular access.','bad');return;
 }
 const count=g.actionCounts[t.id]||0;if(count>0&&(!t.repeat||count>=actionLimit(t)))return;
 const outcome=actionOutcome(t,c);
 if(outcome.blocked){g.actionHistory.push({id:t.id,time:g.time,harm:false,accepted:false,blocked:true,message:outcome.blocked});record(t.label+' held: '+outcome.blocked,'warn');addDialogue('MARA',outcome.blocked);toast(outcome.blocked);return}
 g.actionCounts[t.id]=count+1;g.lastActionAt[t.id]=g.time;
 if(t.id==='telemetry')g.monitorOn=true;
 if(!g.performed.includes(t.id))g.performed.push(t.id);
 const {effect,harm}=outcome;
 const accepted=!!effect&&!harm&&outcome.accepted!==false;
 if(accepted&&!g.effectiveActions.includes(t.id))g.effectiveActions.push(t.id);
 if(!effect){g.actionHistory.push({id:t.id,time:g.time,harm:false,accepted:false,message:'No significant immediate change.'});record(t.label+' → No significant immediate change.');addDialogue('MARA','That is done. I do not see an immediate change.');g.score-=2;return}
 const [reserve,hr,bp,rr,spo,message]=effect;
 const previousSpO2=g.vitals.spo2;
 let factor=task.preset==='measured'?.67:task.preset==='escalated'?1.25:1;
 if(count>0)factor*=.58;
 g.stability=clamp(g.stability+reserve*factor,0,100);
 g.vitals.hr=clamp(g.vitals.hr+hr*factor,0,240);
 g.vitals.sbp=clamp(g.vitals.sbp+bp*factor,35,260);
 g.vitals.dbp=clamp(g.vitals.dbp+bp*factor*.48,15,Math.max(25,g.vitals.sbp-8));
 g.vitals.rr=clamp(g.vitals.rr+rr*factor,0,70);
 g.vitals.spo2=clamp(g.vitals.spo2+spo*factor,50,100);
 if(accepted){
  Object.assign(g.exam,caseActionValue(c.responseFindings,t,c)||{});
  Object.assign(g.labs,caseActionValue(c.labChanges,t,c)||{});
  Object.assign(g.testReports,caseActionValue(c.responseReports,t,c)||{});
  Object.assign(g.vitals,caseActionValue(c.responseVitals,t,c)||{});
  const nextEcg=caseActionValue(c.responseEcg,t,c);if(nextEcg)g.ecgType=nextEcg;
  if(c.oxygenTarget&&['oxygen','oxygen_nrb','hfno'].includes(t.id)&&previousSpO2<c.oxygenTarget[1])g.vitals.spo2=clamp(g.vitals.spo2,c.oxygenTarget[0],c.oxygenTarget[1]);
 }
 // These encounters end at an ongoing-resuscitation handoff. A care click must
 // not create a pulse, a cuff pressure, or ROSC that the case has not authored.
 if(c.arrest){g.vitals.sbp=0;g.vitals.dbp=0;}
 const satisfies=(c.goals||[]).some(goal=>treatmentMatches(goal,t.id,c));
 const isRecheck=['recheck','neuro_recheck'].includes(t.id);
 if(accepted&&!isRecheck&&(reserve>0||satisfies)&&!['iv','iv2','io','telemetry','pads','capno'].includes(t.id)){g.lastTherapeuticAt=g.time;g.treatmentSequence++}
 if(t.id==='recheck'){
  g.reassessments.push({kind:'vitals',id:'vitals',time:g.time,afterTreatment:afterRelevantCare(c),values:{...g.vitals}});
  record(c.arrest?`Reassessment: no spontaneous pulse; cuff pressure unobtainable; pulse oximetry has no reliable signal. Ventilation rate ${Math.round(g.vitals.rr)}/min. Continue the resuscitation and rhythm assessment.`:`Repeat vital signs: HR ${Math.round(g.vitals.hr)}, BP ${Math.round(g.vitals.sbp)}/${Math.round(g.vitals.dbp)}, RR ${Math.round(g.vitals.rr)}, SpO₂ ${Math.round(g.vitals.spo2)}%.`,'result');
 }
 if(t.id==='neuro_recheck'){
  const text=g.exam.neuro||'No focused neurologic finding is available.';
  const repeated=g.observations.some(o=>o.id==='neuro');
  g.observations.push({id:'neuro',label:'Repeat neurologic exam',text,time:g.time,repeat:repeated,treatmentSequence:g.treatmentSequence});
  g.reassessments.push({kind:'assess',id:'neuro',time:g.time,afterTreatment:afterRelevantCare(c)});record('Neurologic reassessment: '+text,'result');
 }
 g.actionHistory.push({id:t.id,time:g.time,harm:!!harm,accepted,message});
 if(harm){
  g.score-=17*(count>0?1.4:1);g.errors.push(t.label+(count?' (repeat)':''));
  record(t.label+' → '+message,'bad');toast(message,'bad');
  changeTrapPressure(clamp(12+Math.abs(reserve*factor)*1.65,15,105),'Harmful treatment decision: '+t.label);
 }else{
  g.score+=count>0?0:accepted&&satisfies?24:t.id==='iv'||t.id==='io'?5:reserve>0?8:0;
  if(reserve>0)changeTrapPressure(satisfies?-12:-4,'Patient stabilization');
  record(t.label+' → '+message,'good');toast(message,'good');
 }
 addDialogue('MARA',message);
}

function completeTask(){if(!g||g.finished||!g.activeTask)return;const t=g.activeTask;t.status='done';t.doneAt=g.time;g.activeTask=null;g.completedTasks.push(t);applyAction(t);if(!g.finished)processTasks();render()}
function checkReady(){if(!g)return false;let changed=false;for(const [id,o] of Object.entries(g.ordered)){if(!o.announced&&g.time>=o.ready){o.announced=true;const t=TESTS.find(x=>x.id===id);record(t.label+' RESULTED.','result');toast(t.label+' available in Results.','good');g.score+=2;changed=true}}for(const [id,o] of Object.entries(g.reports)){if(!o.announced&&g.time>=o.ready){o.announced=true;record('Radiology report transmitted.','result');toast('Formal imaging report available.','good');changed=true}}return changed}
function checkEscalation(){if(!g||g.seenEscalation)return false;const s=ESCALATIONS[g.caseId];if(!s||g.time<s.time)return false;g.seenEscalation=true;if(goalDone(s.need))return false;Object.assign(g.exam,s.findings||{});Object.assign(g.labs,s.labs||{});g.lastClinicalEvent=s.message;g.lastClinicalEventAt=g.time;g.operator.composure=clamp(g.operator.composure-12,0,100);for(const [k,v] of Object.entries(s.effects)){if(k==='reserve')g.stability=clamp(g.stability+v,0,100);else if(k in g.vitals)g.vitals[k]+=v}addDialogue('MARA','Something is changing. '+s.message+' What should I do?');record(s.message,'bad');toast('Patient deterioration!','bad');changeTrapPressure(18,'Critical care delayed past escalation: '+s.need);return true}
function physiologyDrift(sec,c){
 if(c.decline<=0)return;
 if(c.arrest){g.vitals.sbp=0;g.vitals.dbp=0;return;}
 const frac=Math.max(0,1-criticalProgress(c));
 if(c.drift){for(const [key,rate] of Object.entries(c.drift))if(typeof g.vitals[key]==='number')g.vitals[key]+=sec*rate*frac}
 else {
  g.vitals.spo2-=sec*.005*frac*(c.vitals.spo2<92?2:1);
  g.vitals.sbp-=sec*.025*frac*(c.vitals.sbp<105?2:1);
  g.vitals.hr+=sec*(c.id==='c2'?-.02:.015)*frac;
 }
 g.vitals.hr=clamp(g.vitals.hr,0,240);g.vitals.rr=clamp(g.vitals.rr,0,70);g.vitals.spo2=clamp(g.vitals.spo2,50,100);g.vitals.sbp=clamp(g.vitals.sbp,35,260);g.vitals.dbp=clamp(g.vitals.dbp,15,g.vitals.sbp-8);
 if(c.id==='c4'&&g.time>=300)g.labs.troponin=.58;
}

function advance(sec){if(!Number.isFinite(sec)||sec<=0)return false;if(!g||g.finished||g.paused||g.trap?.hold)return false;const c=getCase();const fraction=criticalProgress(c);g.time+=sec;g.stability=clamp(g.stability-sec*c.decline*(1-fraction),0,100);physiologyDrift(sec,c);const escalated=checkEscalation(),arrived=checkReady();let changed=escalated||arrived;if(g.activeTask?.status==='working'&&g.time>=g.activeTask.finishAt){completeTask();changed=true}if(g.stability<24&&!g.alarmState){g.alarmState=true;g.operator.composure=clamp(g.operator.composure-10,0,100);record('Monitor alarm: rapidly deteriorating patient.','bad');addDialogue('MARA','The monitor is alarming. Please do not leave me alone.');changed=true}if(g.stability<=0){changeTrapPressure(160,'Patient collapsed before successful stabilization');if(!g.finished)finish('collapse');return true}return changed}
function tick(now){if(!g||g.paused||g.finished||g.trap?.hold){lastFrameTime=now;return}
 const elapsed=clamp((now-lastFrameTime)/1000,0,.18);lastFrameTime=now;if(elapsed<=0)return;
 const speed=g.mode==='rush'?2.2:.85;
 const sec=elapsed*speed;
 // Register R peaks at immutable timestamps so completed beats never change
 // height or position when the patient's heart rate changes.
 const bpm=Math.max(26,g.vitals.hr),before=monitorBeatCycles,delta=sec*bpm/60;
 for(let n=Math.floor(before)+1;n<=Math.floor(before+delta);n++){
  const at=monitorClock+(n-before)/delta*sec;
  monitorBeats.push({at,rr:60/bpm,type:clinicalEcgType(getCase())});
 }
 monitorBeatCycles+=delta;monitorClock+=sec;
 monitorBreathCycles+=sec*Math.max(6,g.vitals.rr)/60;
 while(monitorBeats.length>1&&monitorBeats[0].at<monitorClock-8)monitorBeats.shift();
 const changed=advance(sec);
 if(!g||g.finished)return;
 if(changed)render();
 else if(now-lastVisualRefresh>130){lastVisualRefresh=now;updateLiveReadouts()}
}
function updateLiveReadouts(){if(!g||g.finished)return;window.PulseGame?.update();let el=$('clock');if(el)el.textContent=niceTime(g.time);
 el=$('desk-clock');if(el)el.textContent='SESSION '+niceTime(g.time);
 for(const source of vitalData()){const v=vitalDisplay(source.id);let value=$('vital-'+v.id);if(value&&value.textContent!==v.value)value.textContent=v.value;const unit=$('unit-'+v.id);if(unit&&unit.textContent!==v.unit)unit.textContent=v.unit;const tile=document.querySelector('[data-vital="'+v.id+'"]');if(tile){tile.classList.toggle('alert',v.status==='alert');tile.classList.toggle('warn',v.status==='warn');tile.classList.toggle('is-off',!g.monitorOn);tile.classList.toggle('is-on',g.monitorOn)}}
 el=$('status-label');if(el){el.textContent=statusText();el.style.color=statusColor()}
 el=$('reserve-fill');if(el){el.style.width=g.stability+'%';el.style.background=statusColor()}
 el=$('composure-val');if(el)el.textContent=Math.round(g.operator.composure)+'%';el=$('composure-fill');if(el){el.style.width=g.operator.composure+'%';el.style.background=g.operator.composure<32?'var(--red)':'var(--amber)'}
 el=$('task-progress');if(el&&g.activeTask?.status==='working'){const t=g.activeTask;el.style.width=clamp((g.time-t.started)/(t.finishAt-t.started)*100,0,100)+'%'}
 el=$('task-remaining');if(el&&g.activeTask?.status==='working')el.textContent='Estimated '+niceTime(g.activeTask.finishAt-g.time)+' remaining'
}
function togglePause(){if(!g||g.finished||g.trap?.hold)return;g.paused=!g.paused;lastFrameTime=performance.now();render()}
function toggleAudio(){audioOn=!audioOn;if(audioOn){initAudio();beep()}render()}
function initAudio(){try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch(e){audioOn=false;toast('Audio not available on this browser.')}}
function beep(){if(!audioOn||!audioCtx)return;try{const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sine';osc.frequency.value=660;gain.gain.setValueAtTime(.055,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.075);osc.connect(gain).connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+.08)}catch(e){}}
function lungSoundAvailable(c=getCase()){return !!c&&['clear','unilateral','crackles','focal'].includes(c.audio)}
function playLungSound(){if(!lungSoundAvailable()){toast('Text findings available; audio not modeled.');return}initAudio();if(!audioCtx)return;const c=getCase(),type=c.audio,duration=3,sr=audioCtx.sampleRate,n=Math.floor(sr*duration),buf=audioCtx.createBuffer(1,n,sr),data=buf.getChannelData(0);let last=0;for(let i=0;i<n;i++){let phase=(i/sr%2)/2,env=Math.sin(Math.PI*phase)**2,rand=Math.random()*2-1;last=last*.84+rand*.16;let sound=(rand*.17+last*.7)*env;if(type==='unilateral')sound*=.36;if(type==='crackles'&&phase>.25&&phase<.85&&Math.random()<.0025)sound+=(Math.random()*2-1)*1.3;if(type==='focal'&&Math.random()<.0015)sound+=(Math.random()*2-1)*.7;data[i]=sound*.32}const src=audioCtx.createBufferSource(),gain=audioCtx.createGain();src.buffer=buf;gain.gain.value=.8;src.connect(gain).connect(audioCtx.destination);src.start();toast('Synthetic breathing sound. Not a real recording.');}
function openTest(id,sampleIndex=null){
 if(!g||g.finished)return;
 const sample=testSample(id,sampleIndex);
 if(!sample||g.time<sample.ready){toast('Result is not available yet.');return}
 modal=id;modalSampleIndex=sampleIndex===null?sample.index:sampleIndex;renderModal();
}

function closeModal(){modal=null;modalSampleIndex=null;$('overlay-root').innerHTML=''}
function toggleViewerZoom(){const v=$('study-viewer');if(v)v.classList.toggle('zoom')}
function toggleViewerContrast(){const v=$('study-viewer');if(v)v.classList.toggle('bright')}
function requestFormalReport(){if(!g||g.paused||g.finished)return;if(g.reports.xray)return;g.reports.xray={ready:g.time+75,announced:false};record('Radiology interpretation requested.');toast('Formal read requested. Expected in approximately 75 sim seconds.');renderModal()}
function formalImageText(){const c=getCase();return ({edema:'Bilateral perihilar opacity with a pattern concerning for pulmonary edema.',tension:'Hemithorax hyperlucency and displaced central structures in this illustrative study. Immediate clinical treatment should not await imaging.',pneumonia:'Focal air-space opacity concerning for pneumonia.',normal:'No obvious acute finding on this illustrative chest schematic.'})[c.xray]||'Indeterminate schematic.'}
function renderModal(){
 if(!modal||!g||g.finished){if(!modal&&$('overlay-root'))$('overlay-root').innerHTML='';return}
 const c=getCase(),t=TESTS.find(x=>x.id===modal),sample=testSample(modal,modalSampleIndex);
 if(!t||!sample||sample.ready>g.time)return;
 let content='';
 if(sample.report){
  content=`<div class="smallcaps">SIMULATED STUDY REPORT</div><div class="finding" style="margin-top:12px">${esc(sample.report)}</div><p class="modal-note">Authored teaching report from this collection. Interpret with the examination and clinical course.</p>`;
 }else if((modal==='ecg3'||modal==='ecg12')&&!ecgModeled(sample.ecgType)){
  content='<p class="finding">A diagnostic waveform is not modeled for this rhythm. Request the available rhythm report and assess clinical perfusion.</p>';
 }else if(modal==='ecg3'||modal==='ecg12'){
  content=`<div id="study-viewer" class="viewer">${mediaGraphic(c,modal==='ecg12'?'ecg12':'ecg3',buildECGSVG(sample.ecgType,modal==='ecg12'))}</div><div class="viewer-tools"><button class="btn small" onclick="toggleViewerZoom()">⊕ Zoom</button><button class="btn small" onclick="toggleViewerContrast()">◐ Contrast</button></div><p class="modal-note">Synthetic illustrative tracing. This recording reflects the collection-time state; it does not update after treatment.</p>`;
 }else if(modal==='xray'&&!['normal','edema','tension','pneumonia'].includes(sample.xrayType)){
  content='<p class="finding">No diagnostic chest image is modeled for this encounter. Use the available examination and authored reports; this is not a normal chest X-ray result.</p>';
 }else if(modal==='xray'){
  const rep=g.reports.xray;
  content=`<div id="study-viewer" class="viewer">${mediaGraphic(c,'xray',buildXraySVG(sample.xrayType))}</div><div class="viewer-tools"><button class="btn small" onclick="toggleViewerZoom()">⊕ Zoom / pan</button><button class="btn small" onclick="toggleViewerContrast()">◐ Contrast</button></div><p class="modal-note">Illustrative chest schematic. Imaging must not delay urgent treatment of an unstable patient.</p><hr class="hr"><div class="between"><div><div class="smallcaps">RADIOLOGY READ</div><p class="tiny">Request a formal interpretation when useful.</p></div>${!rep?`<button class="btn" onclick="requestFormalReport()">Request read</button>`:`<span class="chip ${g.time>=rep.ready?'':'amber'}">${g.time>=rep.ready?'RESULTED':'PENDING'}</span>`}</div>${rep&&g.time>=rep.ready?`<div class="finding" style="margin-top:9px">${esc(formalImageText())}</div>`:rep?`<p class="tiny">ETA ${niceTime(rep.ready-g.time)}</p>`:''}`;
 }else if(modal==='ct_head'||modal==='limb_xray'){
  const report=modal==='ct_head'?sample.ctHead:sample.limbXray;
  content=`<div class="smallcaps">SIMULATED RADIOLOGY REPORT</div><div class="finding" style="margin-top:12px">${esc(report||'This simulated study provides no further diagnostic conclusion. Continue clinical assessment and specialist review.')}</div><p class="modal-note">A text report is provided for this case. No diagnostic image is represented.</p>`;
 }else if(t.kind==='report'){
  content='<p class="finding">No additional diagnostic report is modeled for this study in the current encounter.</p>';
 }else content=labTable(modal,false,sample);
 const latest=g.ordered[modal],pending=latest&&latest.ready>g.time;
 $('overlay-root').innerHTML=`<div class="overlay" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(t.label)}"><div class="modal-head"><div><div class="smallcaps">SAMPLE ${(sample.index||0)+1} / COLLECTED ${niceTime(sample.collected)}</div><h2>${esc(t.label)}</h2></div><button class="btn small" onclick="closeModal()">✕ Close</button></div>${testSamples(modal).length>1?`<div class="viewer-tools">${sampleHistoryButtons(modal)}</div>`:''}${content}<hr class="hr"><button class="btn" ${pending||g.paused?'disabled':''} onclick="repeatTest('${modal}')">${pending?'Repeat sample processing':'Collect a repeat'}</button><p class="modal-note">Interpret the finding in clinical context. Earlier results remain attached to their original collection time.</p></div></div>`;
}

function finish(reason){
 if(!g||g.finished)return;
 const toastRoot=$('toast-root');if(toastRoot)toastRoot.replaceChildren();
 if(reason==='handoff'&&g.mode==='rush'){
  const c=getCase(),hits=(c.goals||[]).filter(goalDone).length;
  if(hits===0&&g.time>70){changeTrapPressure(g.stability<30?150:65,'Patient left unstable with no critical intervention');if(g.finished)return}
  else if(hits/Math.max(1,c.goals.length)<.5&&g.time>130){changeTrapPressure(35,'Prolonged delay before stabilization or handoff');if(g.finished)return}
 }
 modal=null;modalSampleIndex=null;careDraft=null;g.finished=true;g.paused=true;g.finishReason=reason;
 const c=getCase(),hits=(c.goals||[]).filter(goalDone);
 g.score=Math.max(0,Math.round(g.score+12*hits.length-8*(c.goals.length-hits.length)-(reason==='collapse'?30:reason==='operator_fatal'?55:0)));
 storage.setItem('pulseCasesPlayed',String(+(storage.getItem('pulseCasesPlayed')||0)+1));
 record('Encounter closed: '+(reason==='operator_fatal'?'operator relay terminated':reason==='collapse'?'physiology collapsed':'handoff submitted'));
 if(!g.completionRecorded){g.completionRecorded=true;try{window.StudyLibrary?.recordCompletion?.(g,c)}catch(error){record('Study progress could not be saved for this session.','warn')}}
 render();window.scrollTo(0,0);
}
function goalLabel(id,c=getCase()){
 return c.goalLabels?.[id]||({bronchodilator:'Effective bronchodilator therapy',ventilate:'Restore adequate ventilation',seizure_control:'Control ongoing seizure',analgesia:'Appropriate pain relief',bleeding_control:'Control external hemorrhage',resuscitation:'Initial perfusion support'})[id]||TREAT.find(t=>t.id===id)?.label||id.replaceAll('_',' ');
}
function debrief(){
 const c=getCase(),hits=(c.goals||[]).filter(goalDone),misses=(c.goals||[]).filter(x=>!goalDone(x));
 const objectives=studyObjectiveSummary(c);
 const success=objectives.handoff.met&&['assessments','tests','care'].every(key=>objectives[key].met===objectives[key].total)&&objectives.reassessment.met&&!g.errors.length;
 const label=id=>esc(goalLabel(id,c));
 return `${topbar()}<div class="debrief"><div class="eyebrow">SESSION CLOSED / CLINICAL DEBRIEF</div><h1>${g.finishReason==='operator_fatal'?'The operator did not survive.':success?esc(c.handoffLabel||'Initial care recorded; continue reassessment.'):g.finishReason==='collapse'?'The patient deteriorated.':'Handoff recorded — review the gaps.'}</h1><p class="muted">${g.studyTopicRevealed?'Focused practice: compare your decisions with the clinical findings.':'The underlying condition is now revealed. Compare it with the explanation you formed during the case.'}</p><div class="panel padded" style="margin:16px 0"><div class="smallcaps">UNDERLYING PATHOLOGY</div><h2 class="reveal">${esc(c.dx)}</h2><p class="muted" style="font-size:12px">${esc(c.patient)} · ${esc(c.chief)}</p><div class="metrics" style="margin-top:17px"><div class="metric"><span>GAME SCORE</span><b class="mono">${g.score}</b></div><div class="metric"><span>CARE TARGETS</span><b class="mono">${hits.length}/${c.goals.length}</b></div><div class="metric"><span>RELAY ERRORS</span><b class="mono">${g.operator.misses}</b></div></div><hr class="hr"><div class="smallcaps">YOUR WORKING DIAGNOSIS</div><p>${esc(g.workingDx)||'<span class="muted">Not recorded</span>'}</p><div class="smallcaps" style="margin-top:18px">CLINICAL OBJECTIVE</div><p>${esc(c.key)}</p><div class="smallcaps" style="margin-top:18px">CARE TARGETS ADDRESSED</div><p class="accent">${hits.length?hits.map(label).join(' · '):'None'}</p>${misses.length?`<div class="smallcaps" style="margin-top:18px">CARE TARGETS TO REVIEW</div><p class="warning">${misses.map(label).join(' · ')}</p>`:''}${g.errors.length?`<div class="smallcaps" style="margin-top:18px">POTENTIALLY UNSAFE DECISIONS</div><p class="danger">${esc(g.errors.join(' · '))}</p>`:''}</div>
 ${window.StudyLibrary?.debriefPanel?window.StudyLibrary.debriefPanel(g,c):''}
 ${g.mode==='rush'?`<div class="panel padded"><div class="section-title"><h3>Consequences in Bay 04</h3><span class="chip ${g.trap.stage>=3?'red':'amber'}">${g.trap.stage===4?'FATAL':g.trap.stage===3?'PERMANENT INJURY':g.trap.stage===2?'INJURED':'RELAY INTACT'}</span></div><p>${g.trap.stage===4?'Mara died following trap activation.':g.trap.stage===3?'Mara survived with traumatic loss of a finger.':g.trap.stage===2?'Mara survived a cut and bruised wrist.':g.trap.stage===1?'Mara heard the mechanism but suffered no physical injury.':'Mara was uninjured.'}</p><div class="smallcaps">WHAT CAUSED ESCALATION</div>${g.trap.audit.filter(e=>e.delta>0).map(e=>`<div class="activity"><span class="stamp mono">${niceTime(e.time)}</span><span class="body">${esc(e.cause)}</span></div>`).join('')||'<p class="tiny">No major operator hazard triggers were recorded.</p>'}</div>`:''}
 <div class="panel padded"><div class="section-title"><h3>Reasoning review</h3><span class="chip grey">PHYSIOLOGY</span></div><ul>${(c.teaching||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="tiny"><b>Decision to watch:</b> ${esc(c.risk)}</p><hr class="hr"><div class="section-title"><h3>Operator transmission log</h3><span class="chip amber">${g.comms.length} MESSAGES</span></div>${g.comms.slice(-9).map(x=>`<div class="activity"><span class="stamp mono">${niceTime(x.time)}</span><span class="body"><b>${esc(x.speaker)}:</b> ${esc(x.message)}</span></div>`).join('')}</div><div class="subhead">FULL EVENT LOG</div>${eventList(55)}<div class="stack" style="margin:22px 0"><button class="btn solid full" onclick="startCase('${c.id}')">Replay this case ↻</button><button class="btn full" onclick="startCase()">Receive another case ↗</button><button class="btn full ghost" onclick="g=null;modal=null;careDraft=null;render()">Return to case library</button></div><p class="footer-note">Invented patients and simplified scripted responses. This is decision practice; the synthetic waveforms and imaging are illustrative.</p></div>`;
}

function gauss(x,m,s){return Math.exp(-.5*((x-m)/s)**2)}
function waveform(phase,type,lead='II'){let polarity=lead==='aVR'?-.78:lead==='V1'?-.58:lead==='aVL'?.48:lead==='III'?.72:lead==='V2'?.65:1;let qrsWidth=type==='hyperk'?.038:type==='treatedk'?.026:.019,tWidth=type==='hyperk'?.024:type==='treatedk'?.052:.075;let p=type==='hyperk'?.035:type==='treatedk'?.09:.14;let amp=phase=>0;let base=p*gauss(phase,.12,.027)-.19*gauss(phase,.225,qrsWidth*.55)+1.13*gauss(phase,.252,qrsWidth)-.29*gauss(phase,.278,qrsWidth*.7);let st=0;if(type==='stemi'){let anterior=['V2','V3','V4'].includes(lead);let reciprocal=['II','III','aVF'].includes(lead);let elevation=anterior?.45:reciprocal?-.17:0;let rise=1/(1+Math.exp(-(phase-.286)*160)),fall=1/(1+Math.exp((phase-.465)*45));st=elevation*rise*fall;}let T=(type==='hyperk'?.93:type==='treatedk'?.50:.33)*gauss(phase,type==='hyperk'?.45:.5,tWidth);return polarity*(base+T)+st}
function ecgTrace(type,lead,x,y,w,h,seconds=2.5,scale=32){let bpm=type==='hyperk'?44:type==='treatedk'?62:type==='tachy'?122:type==='stemi'?108:95,rr=60/bpm,steps=Math.ceil(w/2.8),pts=[];for(let i=0;i<=steps;i++){let time=(i/steps)*seconds,phase=((time/rr)%1),amp=waveform(phase,type,lead),px=x+i/steps*w,py=y+h/2-amp*scale;pts.push((i?'L':'M')+px.toFixed(1)+' '+py.toFixed(1))}return pts.join(' ')}
function clinicalEcgType(c){return g?.ecgType||c.ecg}
function ecgModeled(type=clinicalEcgType(getCase())){return ['normal','tachy','stemi','hyperk','treatedk'].includes(type)}
function mediaGraphic(c,kind,fallback){let ext=kind==='xray'?'jpg':'png';let suffix=kind==='xray'?'xray':kind==='ecg12'?'12lead':'3lead';let src='assets/'+c.id+'-'+suffix+'.'+ext;return '<div><img class="img-preview" style="width:100%" src="'+src+'" alt="Curated '+kind+' image" onload="this.nextElementSibling.style.display=\'none\'" onerror="this.style.display=\'none\'"/><div>'+fallback+'</div></div>'}
function buildECGSVG(type,full){let leadGrid=[['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];let w=1000,h=full?560:210;let cells='';if(full){leadGrid.forEach((row,r)=>row.forEach((lead,col)=>{let x=col*250+8,y=r*132+23;cells+=`<text x="${x+5}" y="${y+12}" font-family="monospace" font-size="16" fill="#202c31">${lead}</text><path d="${ecgTrace(type,lead,x+8,y+19,232,94,2.5,28)}" stroke="#192326" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`}));cells+=`<text x="16" y="430" font-size="16" font-family="monospace" fill="#202c31">II rhythm</text><path d="${ecgTrace(type,'II',13,428,973,94,10,29)}" stroke="#192326" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`}else{cells=`<text x="15" y="25" font-family="monospace" font-size="17" fill="#202c31">II • illustrative rhythm strip</text><path d="${ecgTrace(type,'II',15,35,970,150,8,39)}" stroke="#192326" stroke-width="3" fill="none" stroke-linecap="round"/>`}return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic ${full?'12-lead':'3-lead'} ECG" viewBox="0 0 ${w} ${h}" style="width:100%;background:#fae9ea;border-radius:8px;border:1px solid #a99191"><defs><pattern id="sg" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" stroke="#edc7ca" stroke-width=".6" fill="none"/></pattern><pattern id="lg" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#sg)"/><path d="M50 0H0V50" stroke="#d6a0a9" stroke-width="1.1" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#lg)"/>${cells}<text x="13" y="${h-10}" font-size="13" fill="#554248" font-family="monospace">25 mm/s · 10 mm/mV · SYNTHETIC DEMO TRACING</text></svg>`}
function buildXraySVG(type){let out='';if(type==='edema')out=`<g fill="#b6cbd4" opacity=".45"><ellipse cx="228" cy="255" rx="95" ry="108"/><ellipse cx="475" cy="255" rx="95" ry="108"/><path d="M280 270 Q352 170 424 278 L445 388 Q365 413 271 381Z" /></g>`;if(type==='pneumonia')out=`<g fill="#ced9df" opacity=".57"><path d="M403 316 Q451 277 524 302L531 420 Q477 434 392 404Z"/></g>`;if(type==='tension')out=`<g stroke="#c5d3d6" stroke-width="3" opacity=".77" fill="none"><path d="M128 165 Q190 150 255 176 Q257 292 279 423" stroke-dasharray="9 7"/><path d="M244 190Q225 265 249 345"/></g><g fill="#050b11" opacity=".67"><ellipse cx="202" cy="278" rx="105" ry="157"/></g><path d="M400 155 Q460 200 426 406" stroke="#b8c7ce" stroke-width="18" fill="none" opacity=".33"/>`;let lungs=type==='tension'?'<ellipse cx="210" cy="271" rx="131" ry="170" fill="#030910" opacity=".5"/>':'';return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic chest image" viewBox="0 0 700 510" style="width:100%;max-height:400px;background:#020711;border:1px solid #334b59;border-radius:10px"><defs><radialGradient id="bg"><stop offset="0" stop-color="#374957"/><stop offset="1" stop-color="#050c13"/></radialGradient><radialGradient id="lung"><stop offset="0" stop-color="#080f16"/><stop offset="1" stop-color="#1d2b38"/></radialGradient></defs><rect width="700" height="510" fill="url(#bg)"/><path d="M272 70 Q215 80 130 154 Q81 253 120 405 Q164 452 290 447 L322 355L315 120Z" fill="url(#lung)" stroke="#aab7bf" stroke-width="7" opacity=".75"/><path d="M425 70 Q490 88 575 160 Q630 252 585 407Q529 449 405 440L384 360L383 123Z" fill="url(#lung)" stroke="#aab7bf" stroke-width="7" opacity=".75"/><g stroke="#8b9cab" stroke-width="10" opacity=".24" fill="none">${Array.from({length:8},(_,i)=>`<path d="M 348 ${96+i*36} Q 240 ${67+i*35} 117 ${121+i*35} M 351 ${96+i*36} Q 479 ${67+i*35} 585 ${121+i*35}"/>`).join('')}</g><path d="M334 42 L341 417" stroke="#b5c1c9" stroke-width="21" opacity=".25"/><path d="M340 135 Q389 157 401 227 Q444 282 406 416 L317 415 Q287 376 286 314Q275 219 340 135" fill="#a2b0b9" opacity=".48"/>${lungs}${out}<text x="20" y="35" fill="#ccdbe3" font-size="15" font-family="monospace">R</text><text x="665" y="35" fill="#ccdbe3" font-size="15" font-family="monospace">L</text><text x="350" y="482" fill="#b6c5cf" font-size="13" text-anchor="middle" font-family="monospace">SYNTHETIC CHEST SCHEMATIC · NOT A REAL X-RAY</text></svg>`}
function render(){const app=$('app');if(!app)return;document.body.classList.toggle('case-active',!!g&&!g.finished);document.body.classList.toggle('case-finished',!!g&&g.finished);document.body.classList.toggle('case-dispatch',!!pendingDispatch&&!g);const oldDesk=document.querySelector('.desk');const oldTop=oldDesk?oldDesk.getBoundingClientRect().top:null;const keepDesk=oldTop!==null&&oldTop<150&&window.scrollY>140&&g&&!g.finished;const focusDx=document.activeElement?.id==='dxinput',focusRegister=document.activeElement?.dataset?.registerKind;const preserveFocus=focusDx||!!focusRegister;const start=preserveFocus?document.activeElement.selectionStart:0;const end=preserveFocus?document.activeElement.selectionEnd:0;window.PulseGame?.unmount();window.PulseDispatch?.unmount();app.innerHTML=!g?(pendingDispatch?dispatchBriefing():home()):g.finished?debrief():mainCase();if(keepDesk){const newer=document.querySelector('.desk');if(newer){const delta=newer.getBoundingClientRect().top-oldTop;if(Math.abs(delta)>1)window.scrollBy(0,delta)}}if(g?.trap?.notice){$('overlay-root').innerHTML=trapOverlay()}else if(g&&g.paused&&!g.finished){$('overlay-root').innerHTML=`<div class="overlay"><div class="modal" style="max-width:370px"><span class="eyebrow">CASE PAUSED</span><h2 style="margin:9px 0">The clock is stopped.</h2><p class="muted" style="font-size:13px">Resume when you're ready to continue.</p><button class="btn solid full" onclick="togglePause()">▶ Resume</button></div></div>`}else if(careDraft)renderCareDraft();else if(modal)renderModal();else $('overlay-root').innerHTML='';if(preserveFocus&&g&&!g.finished){const field=focusDx?$('dxinput'):document.querySelector('[data-register-kind="'+focusRegister+'"]');if(field){field.focus();try{field.setSelectionRange(start,end)}catch(e){}}}window.PulseGame?.mount();window.PulseDispatch?.mount();lastFrameTime=performance.now()}
// V4 monitor renderer: preserve sampled R peak amplitude and the timing of
// completed beats. Earlier versions undersampled sub-pixel QRS tips, producing
// a distracting apparent change in height while the strip scrolled.
const positiveFrac=x=>x-Math.floor(x);
function initMonitorTimeline(){
 monitorClock=0;monitorBeatCycles=.35;monitorBreathCycles=0;monitorBeats=[];
 const rr=60/Math.max(26,g.vitals.hr),type=clinicalEcgType(getCase());
 for(let at=-.35*rr;at>=-8;at-=rr)monitorBeats.unshift({at,rr,type});
}
function eventECG(t,event){
 const type=event.type,rr=event.rr;
 // Fixed time-domain durations: a narrow QRS must not shrink in pixels when
 // the heart rate accelerates. Intervals between complexes still reflect HR.
 const broad=type==='hyperk',treated=type==='treatedk';
 const rWidth=broad?.035:treated?.025:.020;
 const qWidth=broad?.020:.014,sWidth=broad?.022:.015;
 const pAt=-Math.min(.22,Math.max(.105,rr*.27));
 const tAt=Math.min(.34,Math.max(.18,rr*.34));
 const pAmp=broad?.025:treated?.10:.15;
 let v=pAmp*gauss(t,pAt,.030)
    -.19*gauss(t,-.037,qWidth)
    +1.15*gauss(t,0,rWidth)
    -.30*gauss(t,.039,sWidth)
    +(broad?.94:treated?.48:.33)*gauss(t,tAt,broad?.052:.075);
 if(type==='stemi'){
  const up=1/(1+Math.exp(-(t-.064)/.010));
  const down=1/(1+Math.exp((t-.16)/.013));
  v+=.10*up*down;
 }
 return v;
}
function monitorECGAt(time){
 let value=0;
 for(const beat of monitorBeats){
  const t=time-beat.at;
  // Include pre-R P wave, QRS, and post-R T wave, including overlap.
  if(t>-.56&&t<.68)value+=eventECG(t,beat);
 }
 return value;
}
function monitorSignal(kind,behind){
 if((kind==='ecg'&&!ecgModeled())||(kind==='pleth'&&getCase().arrest)||(['resp','capno'].includes(kind)&&g.vitals.rr<=0))return 0;
 const hr=Math.max(26,g.vitals.hr),rr=Math.max(6,g.vitals.rr),beat=hr/60,breath=rr/60;
 if(kind==='ecg')return monitorECGAt(monitorClock-behind);
 if(kind==='pleth'){
  const p=positiveFrac(monitorBeatCycles-(behind+.19)*beat-.25);
  const smooth=x=>{const q=clamp(x,0,1);return q*q*(3-2*q)};
  if(p<.19)return smooth(p/.19);
  if(p<.53)return 1-.55*smooth((p-.19)/.34);
  if(p<.60)return .45-.16*smooth((p-.53)/.07);
  if(p<.72)return .29+.13*Math.sin(Math.PI*smooth((p-.60)/.12));
  return .29*(1-smooth((p-.72)/.28));
 }
 const p=positiveFrac(monitorBreathCycles-behind*breath);
 if(kind==='resp')return .54*Math.sin(p*Math.PI*2-.7)+.08*Math.sin(p*Math.PI*4);
 if(kind==='capno'){
  if(p<.18)return 0;
  if(p<.30)return (p-.18)/.12;
  if(p<.71)return .94+.09*((p-.3)/.41);
  if(p<.82)return Math.max(0,1.03*(.82-p)/.11);
  return 0;
 }
 return 0;
}
const traceParams={
 ecg:{color:'#73e3c4',duration:4.5,baseline:.62,amplitude:.31,line:1.75},
 pleth:{color:'#7dbeff',duration:4.5,baseline:.83,amplitude:.66,line:1.75},
 capno:{color:'#efca83',duration:12,baseline:.82,amplitude:.65,line:1.75},
 resp:{color:'#b7a1f0',duration:12,baseline:.5,amplitude:.37,line:1.65}
};
function traceSamplePositions(kind,w,duration){
 const n=Math.max(2,Math.ceil(w/(kind==='ecg'?.65:1.25)));
 const x=[];for(let i=0;i<=n;i++)x.push(i*w/n);
 if(kind==='ecg'){
  // Capture R, Q and S extrema at their *exact* subpixel coordinates. A
  // regular pixel grid can completely miss a narrow QRS as it moves.
  const oldest=monitorClock-duration;
  for(const beat of monitorBeats){
   for(const shift of [-.037,0,.039]){
    const px=(beat.at+shift-oldest)*w/duration;
    if(px>=0&&px<=w)x.push(px);
   }
  }
  x.sort((a,b)=>a-b);
 }
 return x;
}
function paintTrace(kind,canvas){const b=canvas.getBoundingClientRect();if(b.width<4||b.height<4)return;
 const dpr=Math.min(3,Math.max(1,window.devicePixelRatio||1)),w=b.width,h=b.height;
 const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const param=traceParams[kind];
 if(!g?.monitorOn){ctx.strokeStyle='rgba(133,164,174,.42)';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(0,h*.62);ctx.lineTo(w,h*.62);ctx.stroke();ctx.fillStyle='rgba(186,201,207,.55)';ctx.font='10px ui-monospace, monospace';ctx.fillText('STANDBY',8,13);return}
 if((kind==='ecg'&&!ecgModeled())||(kind==='pleth'&&getCase().arrest)){ctx.fillStyle='rgba(186,201,207,.7)';ctx.font='10px ui-monospace, monospace';ctx.fillText(kind==='ecg'?'SEE RHYTHM REPORT':'NO RELIABLE SIGNAL',8,18);return}
 ctx.strokeStyle=g.stability<22&&kind==='ecg'?'#ff808d':param.color;ctx.lineWidth=param.line;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
 const positions=traceSamplePositions(kind,w,param.duration);
 for(let i=0;i<positions.length;i++){
  const x=positions[i],behind=(1-x/w)*param.duration;
  const amp=monitorSignal(kind,behind);
  const y=clamp(h*(param.baseline-param.amplitude*amp),2,h-2);
  if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 ctx.stroke();
}
function drawMonitor(now){tick(now);if(g&&!g.finished){for(const kind of Object.keys(traceParams)){const canvas=$('wave-'+kind);if(canvas)paintTrace(kind,canvas)}if(now-lastHudRefresh>130){lastHudRefresh=now;updateFloatingHud()}if(g.monitorOn&&audioOn&&!g.paused&&ecgModeled()&&g.vitals.hr>0&&now>beepAt){beepAt=now+60000/Math.max(26,g.vitals.hr);beep()}}requestAnimationFrame(drawMonitor)}
render();
requestAnimationFrame(drawMonitor);

