# Pulse//Case V12 — pathology coverage

The agreed catalog is implemented as **226 playable encounters**: 18 retained cases, 202 additional pathology/variant encounters, and six resuscitation encounters. Each entry below refers to an executable definition loaded by the game, not a future placeholder. Several entries are variants, presentations, or physiologic states rather than separate diseases.

The fourteen original clinical areas are retained in this index. Resuscitation states are shown separately. The in-game category filter splits some areas into narrower groups, such as neonatal, allergy, and hematology.

## Coverage totals

| Clinical area | Encounters |
|---|---:|
| Airway and respiratory | 18 |
| Cardiac and vascular | 19 |
| Neurologic | 17 |
| Endocrine and metabolic | 13 |
| Infection, allergy, and hematology | 15 |
| Gastrointestinal | 13 |
| Renal, genitourinary, and pelvic | 10 |
| Trauma and minor injury | 28 |
| Toxicology and withdrawal | 21 |
| Obstetric and childbirth | 13 |
| Pediatric and neonatal | 16 |
| Environmental and exposure | 16 |
| Behavioral emergencies and common mimics | 12 |
| Eye and ENT | 9 |
| Reusable resuscitation states | 6 |
| **Total** | **226** |

## Reading the case bank

Use **Unknown patient** to work from complaints and findings, or **Focused study** to select a named pathology. Search and random selection use the complete filtered bank; pagination displays twelve cards at a time. Existing c1–c18 identifiers are preserved so prior device progress remains attached to the same encounters.

Cases include their own history, pertinent examinations, required investigations, accepted actions, reassessment targets, teaching explanation, and clinical-source links. Findings and study results are saved at collection time. Orders without an authored result return an explicit unmodeled response, not a normal or negative study. Some required investigations are hospital resources in the fictional clinical bay.

Care-module initiation or specialist activation is recorded separately from definitive treatment. The arrest encounters end in ongoing-resuscitation handoff; they do not award a pulse or ROSC for a successful click. Pediatric and neonatal encounters use authored age-specific observations; generic adult laboratory flags and monitor alarm cutoffs are not applied.

This release implements the planned **content bank**. It remains a decision-practice game with scripted responses, synthetic media, and simplified timing. It does not implement a validated, continuously coupled physiology or pharmacology engine, real medication dosing, or automatic grading of a free-text differential.

## Airway and respiratory

| Case ID | Pathology or presentation |
|---|---|
| c1 | Acute cardiogenic pulmonary edema |
| c7 | Severe asthma exacerbation |
| c8 | COPD exacerbation with acute hypercapnic respiratory failure |
| med01 | Moderate asthma exacerbation |
| med02 | Sympathetic crashing acute pulmonary edema (SCAPE) |
| med03 | Localized community-acquired pneumonia |
| med04 | Pulmonary embolism |
| med05 | Severe foreign-body airway obstruction |
| med06 | Stable primary spontaneous pneumothorax |
| med07 | Aspiration pneumonitis |
| med08 | Aspiration pneumonia |
| med09 | Histamine-mediated allergic angioedema |
| med10 | ACE inhibitor associated bradykinin angioedema |
| med11 | Adult epiglottitis / supraglottitis |
| med12 | Deep neck space infection with airway risk |
| med13 | Noncardiogenic pulmonary edema / ARDS |
| med14 | Obstructed tracheostomy tube |
| med15 | Dislodged tracheostomy tube |

## Cardiac and vascular

| Case ID | Pathology or presentation |
|---|---|
| c4 | Acute anterior ST-elevation myocardial infarction |
| med16 | Non-ST-elevation myocardial infarction |
| med17 | Unstable angina |
| med18 | Regular narrow-complex supraventricular tachycardia |
| med19 | Unstable monomorphic ventricular tachycardia with a pulse |
| med20 | Symptomatic high-grade atrioventricular block |
| med21 | Complete atrioventricular block with shock |
| med22 | Atrial fibrillation with rapid ventricular response |
| med23 | Atrial flutter with rapid ventricular response |
| med24 | Sustained torsades de pointes with a pulse |
| med25 | Preexcited atrial fibrillation |
| med26 | Acute decompensated heart failure with low output |
| med27 | Cardiac tamponade |
| med28 | Acute type A aortic dissection |
| med29 | Ruptured abdominal aortic aneurysm |
| med30 | Hypertensive emergency with encephalopathy |
| med31 | Acute pericarditis |
| med32 | Acute myocarditis |
| med33 | Acute limb ischemia |

## Neurologic

| Case ID | Pathology or presentation |
|---|---|
| c11 | Acute ischemic stroke, left hemispheric presentation |
| c12 | Acute intracerebral hemorrhage |
| c13 | Ongoing generalized convulsive status epilepticus |
| med34 | Posterior circulation ischemic stroke |
| med35 | Large-vessel occlusion ischemic stroke |
| med36 | Resolved generalized seizure with postictal state |
| med37 | Aneurysmal subarachnoid hemorrhage |
| med38 | Nonconvulsive status epilepticus |
| med39 | Acute bacterial meningitis |
| med40 | Suspected herpes simplex encephalitis |
| med41 | Migraine with aura after stroke-mimic evaluation |
| med42 | Benign paroxysmal positional vertigo |
| med43 | Bell palsy |
| med44 | Myasthenic crisis / impending ventilatory failure |
| med45 | Guillain–Barré syndrome with respiratory risk |
| med46 | Spinal epidural abscess with cord compression |
| med47 | Cauda equina syndrome |

## Endocrine and metabolic

| Case ID | Pathology or presentation |
|---|---|
| c2 | Severe hyperkalemia with ECG changes |
| c5 | Severe symptomatic hypoglycemia |
| c14 | Diabetic ketoacidosis |
| med48 | Hypoglycemia presenting as a focal stroke mimic |
| med49 | Euglycemic diabetic ketoacidosis |
| med50 | Hyperosmolar hyperglycemic state |
| med51 | Severe hypokalemia with ECG changes |
| med52 | Severe symptomatic hyponatremia |
| med53 | Severe hypernatremic dehydration |
| med54 | Symptomatic hypocalcemia |
| med55 | Adrenal crisis |
| med56 | Thyroid storm |
| med57 | Myxedema coma / decompensated hypothyroidism |

## Infection, allergy, and hematology

| Case ID | Pathology or presentation |
|---|---|
| c6 | Sepsis from community-acquired pneumonia with shock |
| c10 | Anaphylaxis with respiratory and circulatory compromise |
| med58 | Sepsis from a urinary source |
| med59 | Sepsis from an intra-abdominal source |
| med60 | Sepsis from a soft-tissue infection |
| med61 | Isolated urticaria / local allergic reaction |
| med62 | Uncomplicated cellulitis |
| med63 | Localized cutaneous abscess |
| med64 | Necrotizing soft-tissue infection |
| med65 | Infective endocarditis |
| med66 | Febrile neutropenia / suspected neutropenic sepsis |
| med67 | Sickle cell vaso-occlusive pain episode |
| med68 | Acute chest syndrome in sickle cell disease |
| med69 | Severe symptomatic anemia |
| med70 | Major anticoagulant-associated bleeding |

## Gastrointestinal

| Case ID | Pathology or presentation |
|---|---|
| c15 | Acute upper gastrointestinal hemorrhage with hypoperfusion |
| mix01 | Acute variceal upper gastrointestinal hemorrhage |
| mix02 | Acute lower gastrointestinal hemorrhage with hypovolemia |
| mix03 | Acute gastroenteritis with moderate dehydration |
| mix04 | Acute appendicitis |
| mix05 | Adhesive small bowel obstruction |
| mix06 | Perforated peptic ulcer with generalized peritonitis |
| mix07 | Acute mesenteric ischemia from arterial embolism |
| mix08 | Acute pancreatitis with volume depletion |
| mix09 | Acute calculous cholecystitis |
| mix10 | Ascending cholangitis with septic shock |
| mix11 | Overt hepatic encephalopathy precipitated by constipation |
| mix12 | Spontaneous esophageal rupture after forceful vomiting |

## Renal, genitourinary, and pelvic

| Case ID | Pathology or presentation |
|---|---|
| mix13 | Acute kidney injury from volume depletion and nephrotoxic exposure |
| mix14 | Missed dialysis with pulmonary edema and volume overload |
| mix15 | Uncomplicated ureteric colic |
| mix16 | Acute pyelonephritis with systemic illness |
| mix17 | Infected obstructed ureter with septic shock |
| mix18 | Acute urinary retention from bladder-outlet obstruction |
| mix19 | Testicular torsion |
| mix20 | Ovarian torsion |
| mix21 | Pelvic inflammatory disease |
| mix22 | Ruptured hemorrhagic ovarian cyst without ongoing shock |

## Trauma and minor injury

| Case ID | Pathology or presentation |
|---|---|
| c3 | Left-sided tension pneumothorax |
| c16 | Traumatic external hemorrhage with shock |
| c18 | Stable isolated closed ankle fracture |
| mix23 | Blunt splenic injury with internal hemorrhage |
| mix24 | Unstable pelvic-ring injury with retroperitoneal hemorrhage |
| mix25 | Concussion without current high-risk intracranial features |
| mix26 | Expanding epidural hematoma |
| mix27 | Acute-on-chronic subdural hematoma in an anticoagulated older adult |
| mix28 | Severe diffuse traumatic brain injury |
| mix29 | Open traumatic pneumothorax |
| mix30 | Traumatic hemothorax |
| mix31 | Massive traumatic hemothorax with hemorrhagic shock |
| mix32 | Pulmonary contusion after blunt chest trauma |
| mix33 | Flail chest with associated pulmonary contusion |
| mix34 | Penetrating cardiac injury with tamponade |
| mix35 | Traumatic cervical spinal cord injury without current shock |
| mix36 | Cervical spinal cord injury with neurogenic shock |
| mix37 | Open tibial fracture with intact distal perfusion |
| mix38 | Anterior shoulder dislocation with intact neurovascular examination |
| mix39 | Knee dislocation with threatened distal limb perfusion |
| mix40 | Traumatic forearm amputation with major external hemorrhage |
| mix41 | Crush injury before systemic crush syndrome |
| mix42 | Crush syndrome with rhabdomyolysis and hyperkalemic conduction toxicity |
| mix43 | Acute compartment syndrome after tibial injury |
| mix44 | Penetrating neck injury with evolving airway and vascular threat |
| mix45 | Severe facial trauma with airway contamination |
| mix46 | Uncomplicated forearm laceration |
| mix47 | Uncomplicated lateral ankle sprain |

## Toxicology and withdrawal

| Case ID | Pathology or presentation |
|---|---|
| c9 | Opioid-associated respiratory depression |
| mix48 | Acute alcohol intoxication without current respiratory failure |
| mix49 | Sedative-hypnotic toxicity with hypoventilation |
| mix50 | Alcohol withdrawal with recurrent generalized seizure |
| mix51 | Alcohol withdrawal delirium (delirium tremens) |
| mix52 | Acute benzodiazepine withdrawal with autonomic instability |
| mix53 | Sympathomimetic toxicity with agitation and hyperthermia |
| mix54 | Anticholinergic toxicity with delirium and urinary retention |
| mix55 | Organophosphate poisoning with cholinergic respiratory failure |
| mix56 | Tricyclic antidepressant poisoning with sodium-channel blockade |
| mix57 | Beta-blocker poisoning with bradycardic cardiogenic shock |
| mix58 | Calcium-channel blocker poisoning with shock and hyperglycemia |
| mix59 | Chronic digoxin toxicity with dysrhythmia and renal impairment |
| mix60 | Salicylate poisoning with mixed acid-base disturbance |
| mix61 | Acetaminophen poisoning presenting before obvious liver failure |
| mix62 | Ethylene glycol poisoning with high-anion-gap acidosis and acute kidney injury |
| mix63 | Carbon monoxide poisoning |
| mix64 | Suspected cyanide toxicity after enclosed-space smoke exposure |
| mix65 | Acquired methemoglobinemia after oxidant exposure |
| mix66 | Serotonin toxicity with clonus and hyperthermia |
| mix67 | Neuroleptic malignant syndrome |

## Obstetric and childbirth

| Case ID | Pathology or presentation |
|---|---|
| sp01 | Ruptured ectopic pregnancy with hemorrhagic shock |
| sp02 | Postpartum hemorrhage from uterine atony |
| sp03 | Severe preeclampsia with neurologic warning symptoms |
| sp04 | Eclampsia |
| sp05 | Placental abruption with maternal hemorrhage and fetal compromise |
| sp06 | Placenta previa with significant antepartum bleeding |
| sp07 | Incomplete miscarriage with hemorrhagic shock |
| sp08 | Uterine rupture during labor |
| sp09 | Postpartum uterine infection with sepsis |
| sp10 | Peripartum cardiomyopathy with acute pulmonary edema |
| sp11 | Shoulder dystocia during birth |
| sp12 | Prolapsed umbilical cord with fetal compromise |
| sp13 | Imminent breech birth |

## Pediatric and neonatal

| Case ID | Pathology or presentation |
|---|---|
| c17 | Croup with stridor at rest |
| sp14 | Infant bronchiolitis with hypoxemia |
| sp15 | Moderate dehydration from pediatric gastroenteritis |
| sp16 | Simple febrile seizure, now resolved |
| sp17 | Pediatric sepsis with shock |
| sp18 | Accidental clonidine ingestion with central nervous system depression |
| sp19 | Caustic chemical ingestion with possible aerodigestive injury |
| sp20 | Ileocolic intussusception |
| sp21 | Malrotation with midgut volvulus |
| sp22 | Neonatal respiratory compromise with recurrent apnea outside birth transition |
| sp23 | Failed cardiorespiratory transition immediately after birth |
| sp24 | Neonatal sepsis |
| sp25 | Symptomatic neonatal hypoglycemia |
| sp26 | Neonatal hypothermia after environmental heat loss |
| sp27 | Duct-dependent congenital heart disease presenting with circulatory collapse |
| sp28 | Possible inflicted injury requiring safeguarding assessment |

## Environmental and exposure

| Case ID | Pathology or presentation |
|---|---|
| sp29 | Exertional heat stroke |
| sp30 | Heat exhaustion without encephalopathy |
| sp31 | Moderate accidental hypothermia |
| sp32 | Drowning with persistent respiratory impairment |
| sp33 | Significant thermal burn |
| sp34 | Smoke inhalation injury with carbon monoxide exposure |
| sp35 | Alkaline chemical skin burn |
| sp36 | High-voltage electrical injury with deep tissue damage |
| sp37 | Lightning injury with respiratory arrest and preserved circulation |
| sp38 | Deep frostbite of the feet |
| sp39 | Rattlesnake envenomation with progressive swelling and coagulopathy |
| sp40 | Systemic bark-scorpion envenomation |
| sp41 | Decompression sickness with neurologic symptoms |
| sp42 | Arterial gas embolism after rapid ascent |
| sp43 | High-altitude pulmonary edema |
| sp44 | High-altitude cerebral edema |

## Behavioral emergencies and common mimics

| Case ID | Pathology or presentation |
|---|---|
| sp45 | Panic attack with hyperventilation after medical assessment |
| sp46 | Acute psychosis requiring collaborative assessment |
| sp47 | Acute manic episode |
| sp48 | Depressive crisis with suicidal ideation |
| sp49 | Substance-associated agitation with preserved attention |
| sp50 | Acute medical delirium associated with medication and dehydration |
| sp51 | Recurrent functional limb weakness with an established specialist care plan |
| sp52 | Functional seizure matching a documented specialist diagnosis |
| sp53 | Vasovagal syncope with complete recovery |
| sp54 | Orthostatic syncope associated with dehydration and medication |
| sp55 | Musculoskeletal chest wall pain after clinical assessment |
| sp56 | Acute mechanical low back pain without red flags |

## Eye and ENT

| Case ID | Pathology or presentation |
|---|---|
| sp57 | Significant epistaxis with ongoing blood loss |
| sp58 | Secondary post-tonsillectomy hemorrhage |
| sp59 | Odontogenic infection with spreading floor-of-mouth involvement |
| sp60 | Alkaline chemical eye injury |
| sp61 | Penetrating eye injury with suspected open globe |
| sp62 | Acute angle-closure glaucoma |
| sp63 | Orbital cellulitis |
| sp64 | Retinal detachment |
| sp65 | Acute central retinal artery occlusion |

## Reusable resuscitation states

| Case ID | Pathology or presentation |
|---|---|
| res01 | Ventricular fibrillation cardiac arrest |
| res02 | Pulseless ventricular tachycardia |
| res03 | Pulseless electrical activity |
| res04 | Asystolic cardiac arrest |
| res05 | Post-ROSC shock with respiratory compromise |
| res06 | Respiratory arrest with a pulse |

## Cross-coverage

Missed-dialysis hyperkalemia is retained as c2 in the metabolic area; missed-dialysis fluid overload is mix14. Sepsis sources also appear in respiratory, abdominal, urinary, obstetric, pediatric, and neonatal encounters. Shock, declining consciousness, respiratory failure, and threatened airways are represented within their underlying pathologies as well as in the dedicated resuscitation encounters.

## Maintenance and verification

Case definitions load in this order: cases.js; case-authoring.js; cases-medical.js; cases-injury-toxicology.js; cases-special-populations.js; cases-resuscitation.js. Run `node tools/export-case-bank.cjs` from this directory after a catalog change. Run `node --test tests/*.test.cjs` for content contracts, every accepted care pathway, a timed prioritized-care path through every encounter, report immutability, reassessment and handoff requirements, hidden diagnoses, library pagination, device progress, and display fidelity.
