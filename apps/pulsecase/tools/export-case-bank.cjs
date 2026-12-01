/* Build the reviewable coverage index from the live authored catalog. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {loadCases} = require('../tests/load-cases.cjs');
const root = path.join(__dirname, '..');
const context = vm.createContext({window:{}});
const cases = loadCases(context);
const range = (prefix, start, end) => Array.from({length:end-start+1}, (_,i) => prefix + String(start+i).padStart(2,'0'));
const areas = [
  {id:'airway_respiratory',label:'Airway and respiratory',caseIds:['c1','c7','c8',...range('med',1,15)]},
  {id:'cardiac_vascular',label:'Cardiac and vascular',caseIds:['c4',...range('med',16,33)]},
  {id:'neurologic',label:'Neurologic',caseIds:['c11','c12','c13',...range('med',34,47)]},
  {id:'endocrine_metabolic',label:'Endocrine and metabolic',caseIds:['c2','c5','c14',...range('med',48,57)]},
  {id:'infection_allergy_hematology',label:'Infection, allergy, and hematology',caseIds:['c6','c10',...range('med',58,70)]},
  {id:'gastrointestinal',label:'Gastrointestinal',caseIds:['c15',...range('mix',1,12)]},
  {id:'renal_pelvic',label:'Renal, genitourinary, and pelvic',caseIds:range('mix',13,22)},
  {id:'trauma',label:'Trauma and minor injury',caseIds:['c3','c16','c18',...range('mix',23,47)]},
  {id:'toxicology',label:'Toxicology and withdrawal',caseIds:['c9',...range('mix',48,67)]},
  {id:'obstetric',label:'Obstetric and childbirth',caseIds:range('sp',1,13)},
  {id:'pediatric_neonatal',label:'Pediatric and neonatal',caseIds:['c17',...range('sp',14,28)]},
  {id:'environmental',label:'Environmental and exposure',caseIds:range('sp',29,44)},
  {id:'behavioral_mimics',label:'Behavioral emergencies and common mimics',caseIds:range('sp',45,56)},
  {id:'eye_ent',label:'Eye and ENT',caseIds:range('sp',57,65)},
  {id:'resuscitation',label:'Reusable resuscitation states',caseIds:range('res',1,6)}
];
const ids=areas.flatMap(area=>area.caseIds), lookup=new Map(cases.map(c=>[c.id,c]));
if(ids.length!==226 || new Set(ids).size!==226 || cases.length!==226)throw new Error('Coverage must contain exactly 226 unique planned encounters.');
for(const id of ids)if(!lookup.has(id))throw new Error('Missing planned encounter '+id);
const bank={schemaVersion:1,release:'12',scope:'Previously agreed emergency pathology catalog, including named variants and six resuscitation states',encounterCount:cases.length,areas,cases:ids.map(id=>{
  const c=lookup.get(id),area=areas.find(a=>a.caseIds.includes(id));
  return {id,area:area.id,pathology:c.dx,chief:c.chief,ageGroup:c.ageGroup||'adult',libraryCategory:c.category,careObjectives:c.goals,assessments:c.assessmentTargets||[],investigations:c.testTargets||[],reassessment:c.reassessmentTargets||[],sources:c.sources||[]};
})};
fs.writeFileSync(path.join(root,'case-bank.json'),JSON.stringify(bank,null,2)+'\n');
const escape=value=>String(value).replaceAll('|','\\|').replaceAll('\n',' ');
let md='# Pulse//Case V12 — pathology coverage\n\n';
md+='The agreed catalog is implemented as **226 playable encounters**: 18 retained cases, 202 additional pathology/variant encounters, and six resuscitation encounters. Each entry below refers to an executable definition loaded by the game, not a future placeholder. Several entries are variants, presentations, or physiologic states rather than separate diseases.\n\n';
md+='The fourteen original clinical areas are retained in this index. Resuscitation states are shown separately. The in-game category filter splits some areas into narrower groups, such as neonatal, allergy, and hematology.\n\n';
md+='## Coverage totals\n\n| Clinical area | Encounters |\n|---|---:|\n';
for(const area of areas)md+='| '+area.label+' | '+area.caseIds.length+' |\n';
md+='| **Total** | **226** |\n\n';
md+='## Reading the case bank\n\nUse **Unknown patient** to work from complaints and findings, or **Focused study** to select a named pathology. Search and random selection use the complete filtered bank; pagination displays twelve cards at a time. Existing c1–c18 identifiers are preserved so prior device progress remains attached to the same encounters.\n\n';
md+='Cases include their own history, pertinent examinations, required investigations, accepted actions, reassessment targets, teaching explanation, and clinical-source links. Findings and study results are saved at collection time. Orders without an authored result return an explicit unmodeled response, not a normal or negative study. Some required investigations are hospital resources in the fictional clinical bay.\n\n';
md+='Care-module initiation or specialist activation is recorded separately from definitive treatment. The arrest encounters end in ongoing-resuscitation handoff; they do not award a pulse or ROSC for a successful click. Pediatric and neonatal encounters use authored age-specific observations; generic adult laboratory flags and monitor alarm cutoffs are not applied.\n\n';
md+='This release implements the planned **content bank**. It remains a decision-practice game with scripted responses, synthetic media, and simplified timing. It does not implement a validated, continuously coupled physiology or pharmacology engine, real medication dosing, or automatic grading of a free-text differential.\n\n';
for(const area of areas){
  md+='## '+area.label+'\n\n| Case ID | Pathology or presentation |\n|---|---|\n';
  for(const id of area.caseIds)md+='| '+id+' | '+escape(lookup.get(id).dx)+' |\n';
  md+='\n';
}
md+='## Cross-coverage\n\nMissed-dialysis hyperkalemia is retained as c2 in the metabolic area; missed-dialysis fluid overload is mix14. Sepsis sources also appear in respiratory, abdominal, urinary, obstetric, pediatric, and neonatal encounters. Shock, declining consciousness, respiratory failure, and threatened airways are represented within their underlying pathologies as well as in the dedicated resuscitation encounters.\n\n';
md+='## Maintenance and verification\n\nCase definitions load in this order: cases.js; case-authoring.js; cases-medical.js; cases-injury-toxicology.js; cases-special-populations.js; cases-resuscitation.js. Run `node tools/export-case-bank.cjs` from this directory after a catalog change. Run `node --test tests/*.test.cjs` for content contracts, every accepted care pathway, a timed prioritized-care path through every encounter, report immutability, reassessment and handoff requirements, hidden diagnoses, library pagination, device progress, and display fidelity.\n';
fs.writeFileSync(path.join(root,'PATHOLOGY_COVERAGE.md'),md);
console.log(JSON.stringify({encounters:cases.length,areas:areas.map(a=>({area:a.label,count:a.caseIds.length}))},null,2));
