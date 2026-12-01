// Pulse//Case: authored educational encounters.
// Clinical response values and timing are illustrative game assumptions, not a validated physiological model.
// No real-world medication doses or invasive procedural instructions are encoded here.
window.PULSE_CASES = [
  {
    "id": "c1",
    "dx": "Acute cardiogenic pulmonary edema",
    "patient": "68-year-old woman",
    "name": "Morgan Ellis",
    "chief": "Severe shortness of breath",
    "arrival": "Arrives upright, unable to finish a sentence, clutching the stretcher rails. Symptoms progressed rapidly over 40 minutes.",
    "report": "Brought in for severe respiratory distress. Family reports several nights of needing extra pillows.",
    "history": "History of hypertension and heart failure. Missed several days of home medication. No recent trauma or fever.",
    "exam": {
      "airway": "Airway patent; speaks in 2–3 word phrases.",
      "breathing": "Marked work of breathing, accessory muscles, tachypnea.",
      "lungs": "Diffuse bilateral inspiratory crackles. Breath sounds present on both sides.",
      "circulation": "Cool extremities, pitting edema at both ankles, bounding central pulse.",
      "neuro": "Awake, anxious and oriented.",
      "skin": "Pale, clammy skin. No focal rash.",
      "chest": "No chest wall tenderness or unilateral hyperresonance."
    },
    "audio": "crackles",
    "vitals": {
      "hr": 126,
      "sbp": 202,
      "dbp": 112,
      "rr": 34,
      "spo2": 81,
      "temp": 36.8
    },
    "stability": 63,
    "decline": 0.085,
    "ecg": "tachy",
    "xray": "edema",
    "labs": {
      "glucose": 152,
      "na": 138,
      "k": 4.5,
      "cl": 103,
      "co2": 22,
      "bun": 32,
      "cr": 1.6,
      "wbc": 10.8,
      "hgb": 12.8,
      "troponin": 0.05,
      "bnp": 1460,
      "lactate": 2.8,
      "ph": 7.31,
      "pco2": 49,
      "ketones": 0.2
    },
    "benefits": {
      "oxygen": [
        5,
        0,
        0,
        -1,
        3,
        "Oxygenation improves slightly. Work of breathing remains severe."
      ],
      "cpap": [
        24,
        -13,
        -7,
        -5,
        14,
        "Positive pressure reduces work of breathing and improves oxygenation."
      ],
      "nitro": [
        18,
        -11,
        -29,
        -3,
        4,
        "Afterload falls; patient breathes more comfortably."
      ],
      "iv": [
        2,
        0,
        0,
        0,
        0,
        "IV access established."
      ],
      "consult": [
        7,
        0,
        0,
        0,
        0,
        "Higher-acuity team is mobilized."
      ]
    },
    "harms": {
      "fluids": [
        -29,
        9,
        0,
        4,
        -8,
        "Respiratory distress worsens after the fluid bolus."
      ],
      "decompress": [
        -15,
        10,
        -12,
        4,
        0,
        "Invasive procedure causes avoidable harm."
      ]
    },
    "goals": [
      "cpap",
      "nitro"
    ],
    "key": "Reduce preload/afterload and recruit alveoli while arranging definitive assessment.",
    "teaching": [
      "Flash pulmonary edema can present with severe hypertension, hypoxemia and diffuse crackles.",
      "CPAP/NIV can improve gas exchange and work of breathing in an appropriately selected, cooperative patient.",
      "Large empiric fluid boluses may worsen hydrostatic pulmonary edema."
    ],
    "risk": "Giving large-volume IV fluids despite wet lungs and severe hypertension.",
    "escalation": {
      "time": 75,
      "need": "cpap",
      "message": "New finding: pink frothy sputum. Oxygen saturation is falling.",
      "effects": {
        "spo2": -4,
        "rr": 2,
        "reserve": -8
      }
    },
    "category": "respiratory",
    "categoryLabel": "Respiratory",
    "dispatch": "Sudden breathlessness at home",
    "title": "Sudden breathlessness at home",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "airway",
      "breathing",
      "lungs",
      "circulation"
    ],
    "testTargets": [
      "ecg12"
    ],
    "sources": [
      {
        "label": "ESC 2026 heart-failure guideline",
        "url": "https://academic.oup.com/eurheartj/article/47/38/5346/8766302"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Acute elevation of left-sided filling pressure produces alveolar edema, impaired oxygenation, and high work of breathing. Severe hypertension increases cardiac workload; positive pressure and appropriate vasodilation address different parts of the problem.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {
      "cpap": {
        "breathing": "Work of breathing is lower with noninvasive support. The patient speaks in longer phrases; reassess mask tolerance and blood pressure.",
        "lungs": "Bilateral crackles persist despite improved air movement."
      },
      "bipap": {
        "breathing": "Ventilatory support has reduced effort. The patient is cooperative and able to clear secretions; continue reassessing tolerance.",
        "lungs": "Crackles remain audible on both sides."
      },
      "nitro": {
        "circulation": "The pulse feels less forceful. Recheck the blood pressure before additional vasodilator treatment.",
        "neuro": "Alert, less distressed, and able to answer longer questions."
      },
      "nitroinf": {
        "circulation": "Blood pressure is lower on the verified infusion; continued hemodynamic reassessment is needed."
      }
    },
    "labChanges": {
      "cpap": {
        "ph": 7.35,
        "pco2": 44
      },
      "bipap": {
        "ph": 7.35,
        "pco2": 44
      }
    },
    "responseVitals": {},
    "goalOptions": {
      "cpap": [
        "cpap",
        "bipap"
      ],
      "nitro": [
        "nitro",
        "nitroinf"
      ]
    },
    "criticalGoals": [
      "cpap",
      "nitro"
    ],
    "reassessmentTargets": []
  },
  {
    "id": "c2",
    "dx": "Severe hyperkalemia with ECG changes",
    "patient": "61-year-old man",
    "name": "Elliot Park",
    "chief": "Weakness, dizziness and near-syncope",
    "arrival": "Sits slumped in a wheelchair. Says his legs feel heavy and his heart feels “slow.”",
    "report": "Family called after progressive weakness and an episode of almost fainting at home.",
    "history": "Dialysis-dependent kidney disease. Missed the last two scheduled treatments. Takes several antihypertensives.",
    "exam": {
      "airway": "Airway clear; answers slowly but appropriately.",
      "breathing": "No major respiratory distress. Lungs clear.",
      "lungs": "Vesicular breath sounds bilaterally; no crackles.",
      "circulation": "Slow regular central pulse, weak radial pulses, delayed capillary refill.",
      "neuro": "Generalized weakness with intact speech and symmetric movement.",
      "skin": "Cool, slightly diaphoretic; dialysis access visible at left arm.",
      "chest": "No chest wall tenderness or focal injury."
    },
    "audio": "clear",
    "vitals": {
      "hr": 42,
      "sbp": 93,
      "dbp": 57,
      "rr": 20,
      "spo2": 96,
      "temp": 36.7
    },
    "stability": 59,
    "decline": 0.093,
    "ecg": "hyperk",
    "xray": "normal",
    "labs": {
      "glucose": 107,
      "na": 131,
      "k": 7.4,
      "cl": 100,
      "co2": 16,
      "bun": 88,
      "cr": 8.3,
      "wbc": 8.9,
      "hgb": 10.2,
      "troponin": 0.03,
      "bnp": 340,
      "lactate": 1.5,
      "ph": 7.24,
      "pco2": 34,
      "ketones": 0.2
    },
    "benefits": {
      "calcium": [
        27,
        22,
        10,
        0,
        0,
        "Membrane stabilization improves electrical conduction; serum potassium is not removed."
      ],
      "insulin": [
        23,
        13,
        6,
        0,
        0,
        "Potassium begins to shift intracellularly after treatment."
      ],
      "albuterol": [
        7,
        3,
        0,
        0,
        0,
        "Adjunctive potassium shift therapy is initiated."
      ],
      "iv": [
        3,
        0,
        0,
        0,
        0,
        "IV access established."
      ],
      "consult": [
        16,
        0,
        0,
        0,
        0,
        "Urgent dialysis capability is being arranged."
      ]
    },
    "harms": {
      "nitro": [
        -19,
        0,
        -22,
        0,
        0,
        "Blood pressure falls further."
      ],
      "decompress": [
        -19,
        0,
        -12,
        0,
        0,
        "Unnecessary thoracic procedure causes harm."
      ]
    },
    "goals": [
      "calcium",
      "insulin",
      "consult"
    ],
    "key": "Stabilize cardiac membranes, shift potassium, then arrange potassium removal.",
    "teaching": [
      "Widening QRS and peaked T waves in a patient with missed dialysis are a dangerous pattern.",
      "IV calcium stabilizes myocardium but does not lower total-body potassium.",
      "Insulin with dextrose shifts potassium; dialysis is required for definitive elimination in this scenario."
    ],
    "risk": "Waiting for chemistry confirmation before addressing unstable ECG changes.",
    "escalation": {
      "time": 70,
      "need": "calcium",
      "message": "Monitor alert: heart rate slows further and complexes appear wider.",
      "effects": {
        "hr": -8,
        "sbp": -8,
        "reserve": -10
      }
    },
    "category": "metabolic",
    "categoryLabel": "Metabolic",
    "dispatch": "Weakness after missed treatments",
    "title": "Weakness after missed treatments",
    "ageGroup": "adult",
    "difficulty": "Advanced",
    "assessmentTargets": [
      "circulation",
      "neuro",
      "history"
    ],
    "testTargets": [
      "ecg12",
      "glucose",
      "chem"
    ],
    "sources": [
      {
        "label": "AHA 2025: special circumstances of resuscitation",
        "url": "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Extracellular potassium excess impairs cardiac conduction. Calcium supports membrane stability without removing potassium; intracellular shifting is temporary and requires monitoring while elimination is arranged.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {
      "calcium": {
        "circulation": "The pulse becomes more regular and easier to palpate. This does not establish potassium removal."
      },
      "calcium_cl": {
        "circulation": "Conduction and peripheral pulse quality improve; the underlying potassium excess still needs treatment."
      },
      "insulin": {
        "neuro": "Weakness begins to ease. Repeat potassium and glucose measurements remain necessary."
      }
    },
    "labChanges": {
      "insulin": {
        "k": 6.1,
        "glucose": 146
      }
    },
    "responseVitals": {},
    "goalOptions": {
      "calcium": [
        "calcium",
        "calcium_cl"
      ],
      "insulin": [
        "insulin"
      ],
      "consult": [
        "dialysis",
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "calcium",
      "insulin"
    ],
    "reassessmentTargets": [
      "glucose"
    ],
    "responseEcg": {
      "calcium": "normal",
      "calcium_cl": "normal"
    },
    "actionRequirements": {
      "insulin": {
        "tests": [
          "glucose"
        ],
        "message": "Obtain a glucose measurement and verify the paired insulin/glucose pathway before starting treatment."
      }
    }
  },
  {
    "id": "c3",
    "dx": "Left-sided tension pneumothorax",
    "patient": "32-year-old man",
    "name": "Alex Rivera",
    "chief": "Chest pain and respiratory distress",
    "arrival": "On a trauma stretcher after a fall from scaffolding. Increasingly agitated and struggling to breathe.",
    "report": "Witnesses report a fall of roughly 10 feet. No head injury was apparent at the scene.",
    "history": "No known chronic medical illness. Reports left-sided pleuritic pain and difficulty inhaling.",
    "exam": {
      "airway": "Airway patent. Short, breathless speech.",
      "breathing": "Markedly asymmetric chest rise; left side moves poorly.",
      "lungs": "Very reduced breath sounds on the left, breath sounds on right; percussion is more resonant on left.",
      "circulation": "Tachycardic with thready pulses, narrowing pulse pressure.",
      "neuro": "Anxious and restless; increasingly difficult to reassure.",
      "skin": "Cool and sweaty; left lateral chest contusion.",
      "chest": "Left chest wall tenderness and bruising; asymmetric excursion."
    },
    "audio": "unilateral",
    "vitals": {
      "hr": 144,
      "sbp": 81,
      "dbp": 55,
      "rr": 36,
      "spo2": 84,
      "temp": 36.6
    },
    "stability": 54,
    "decline": 0.13,
    "ecg": "tachy",
    "xray": "tension",
    "labs": {
      "glucose": 116,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 20,
      "bun": 15,
      "cr": 1,
      "wbc": 14.2,
      "hgb": 13.7,
      "troponin": 0.01,
      "bnp": 63,
      "lactate": 4.4,
      "ph": 7.27,
      "pco2": 52,
      "ketones": 0.2
    },
    "benefits": {
      "oxygen": [
        7,
        -1,
        0,
        0,
        3,
        "Oxygenation improves slightly but obstructive physiology persists."
      ],
      "decompress": [
        47,
        -29,
        39,
        -12,
        13,
        "Air releases under pressure. Perfusion and ventilation improve rapidly."
      ],
      "iv": [
        2,
        0,
        0,
        0,
        0,
        "Vascular access obtained."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "Trauma and chest drainage teams mobilized."
      ],
      "fluids": [
        2,
        0,
        8,
        0,
        0,
        "Temporary perfusion support but the obstruction remains."
      ],
      "bvm": [
        0,
        0,
        0,
        0,
        0,
        "Assess ventilation. If breathing fails, support it while urgently addressing the chest obstruction; do not delay decompression."
      ]
    },
    "harms": {
      "cpap": [
        -29,
        13,
        -18,
        4,
        -10,
        "Positive pressure worsens intrathoracic pressure and hypotension before decompression."
      ],
      "nitro": [
        -18,
        0,
        -18,
        0,
        0,
        "Blood pressure drops further."
      ]
    },
    "goals": [
      "decompress",
      "consult"
    ],
    "key": "Recognize and relieve obstructive physiology immediately; do not delay for imaging.",
    "teaching": [
      "Tension pneumothorax is a clinical diagnosis in an unstable patient.",
      "Unilateral absent breath sounds plus shock after chest trauma warrants urgent intervention.",
      "Radiography should not delay decompression in a strongly suspected unstable case."
    ],
    "risk": "Sending the unstable patient for imaging before treating suspected tension physiology.",
    "escalation": {
      "time": 50,
      "need": "decompress",
      "message": "Abrupt decline: pulses weaken and oxygenation drops further.",
      "effects": {
        "spo2": -5,
        "sbp": -13,
        "reserve": -11
      }
    },
    "category": "trauma",
    "categoryLabel": "Trauma",
    "dispatch": "Fall with worsening chest pain",
    "title": "Fall with worsening chest pain",
    "ageGroup": "adult",
    "difficulty": "Advanced",
    "assessmentTargets": [
      "breathing",
      "lungs",
      "circulation",
      "chest"
    ],
    "testTargets": [],
    "sources": [
      {
        "label": "NICE: major trauma, assessment and initial management",
        "url": "https://www.nice.org.uk/guidance/ng39/chapter/Recommendations"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Rising pleural pressure impairs ventilation and venous return, creating obstructive shock. Decompression addresses the mechanical cause; continued respiratory and circulatory reassessment remains necessary.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {
      "decompress": {
        "breathing": "Chest expansion is more symmetric and respiratory effort falls. Watch for renewed asymmetry.",
        "lungs": "Left-sided air entry is now audible, although still reduced compared with the right.",
        "circulation": "Pulses are stronger after relief of the thoracic pressure.",
        "neuro": "The patient is less restless and can answer questions.",
        "chest": "Left chest bruising and pain persist. Definitive drainage and reassessment are still required."
      }
    },
    "labChanges": {},
    "responseVitals": {},
    "goalOptions": {
      "decompress": [
        "decompress"
      ],
      "consult": [
        "chesttube",
        "trauma",
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "decompress"
    ],
    "reassessmentTargets": [],
    "actionRequirements": {}
  },
  {
    "id": "c4",
    "dx": "Acute anterior ST-elevation myocardial infarction",
    "patient": "58-year-old woman",
    "name": "Dana Brooks",
    "chief": "Heavy chest pressure with nausea",
    "arrival": "Pale and diaphoretic, clutching her chest. Pain began while loading groceries 30 minutes ago.",
    "report": "Reports ongoing chest pressure radiating to the left shoulder. No trauma.",
    "history": "Hypertension, type 2 diabetes, and former smoking. No reported aspirin allergy or active bleeding.",
    "exam": {
      "airway": "Airway patent; speaks in full sentences.",
      "breathing": "Mild tachypnea, no severe respiratory distress.",
      "lungs": "Lungs clear without crackles.",
      "circulation": "Regular rapid pulse, warm hands, no peripheral edema.",
      "neuro": "Alert and oriented, anxious but coherent.",
      "skin": "Cool, clammy skin; no rash.",
      "chest": "No reproducible chest wall tenderness."
    },
    "audio": "clear",
    "vitals": {
      "hr": 112,
      "sbp": 153,
      "dbp": 91,
      "rr": 23,
      "spo2": 96,
      "temp": 36.9
    },
    "stability": 70,
    "decline": 0.06,
    "ecg": "stemi",
    "xray": "normal",
    "labs": {
      "glucose": 184,
      "na": 137,
      "k": 4.4,
      "cl": 101,
      "co2": 23,
      "bun": 18,
      "cr": 1.1,
      "wbc": 11.9,
      "hgb": 13.2,
      "troponin": 0.02,
      "bnp": 90,
      "lactate": 1.7,
      "ph": 7.39,
      "pco2": 39,
      "ketones": 0.2
    },
    "benefits": {
      "aspirin": [
        15,
        -3,
        0,
        0,
        0,
        "Antiplatelet therapy initiated. Pain persists; reperfusion remains essential."
      ],
      "cath": [
        30,
        0,
        0,
        0,
        0,
        "STEMI pathway activated and reperfusion team mobilized."
      ],
      "nitro": [
        6,
        -4,
        -11,
        0,
        0,
        "Chest pressure eases; blood pressure falls moderately."
      ],
      "iv": [
        2,
        0,
        0,
        0,
        0,
        "IV access established."
      ],
      "consult": [
        4,
        0,
        0,
        0,
        0,
        "Cardiology informed."
      ]
    },
    "harms": {
      "fluids": [
        -3,
        0,
        0,
        0,
        0,
        "Unnecessary fluid adds risk without relieving ischemia."
      ],
      "decompress": [
        -18,
        10,
        -10,
        0,
        0,
        "Unnecessary invasive procedure causes harm."
      ]
    },
    "goals": [
      "aspirin",
      "cath"
    ],
    "key": "Identify the ECG pattern and activate prompt reperfusion.",
    "teaching": [
      "ST elevation in contiguous anterior leads supports acute LAD-territory injury in the right clinical setting.",
      "An early troponin may still be within the reference interval and cannot exclude an early STEMI.",
      "Antiplatelet therapy and prompt reperfusion matter more than serial testing delays."
    ],
    "risk": "Waiting for a positive troponin before activating the reperfusion pathway.",
    "escalation": {
      "time": 155,
      "need": "cath",
      "message": "Persistent crushing pain; no reperfusion team has been mobilized.",
      "effects": {
        "hr": 9,
        "reserve": -9
      }
    },
    "category": "cardiac",
    "categoryLabel": "Cardiac & vascular",
    "dispatch": "Chest pressure while loading groceries",
    "title": "Chest pressure while loading groceries",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "circulation",
      "history",
      "chest"
    ],
    "testTargets": [
      "ecg12"
    ],
    "sources": [
      {
        "label": "AHA/ACC 2025 acute coronary syndrome guideline",
        "url": "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001309"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Acute coronary occlusion causes myocardial ischemia. Symptoms and early biomarkers can change independently; symptom relief does not establish reperfusion.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {
      "nitro": {
        "chest": "Pressure is less intense, but residual discomfort remains. Relief does not exclude ongoing ischemia."
      },
      "nitroinf": {
        "chest": "Chest discomfort has eased on treatment; definitive reperfusion assessment remains urgent."
      }
    },
    "labChanges": {},
    "responseVitals": {},
    "goalOptions": {
      "aspirin": [
        "aspirin"
      ],
      "cath": [
        "cath"
      ]
    },
    "criticalGoals": [
      "cath"
    ],
    "reassessmentTargets": [],
    "actionRequirements": {
      "cath": {
        "tests": [
          "ecg12"
        ],
        "message": "Obtain the 12-lead ECG for this ECG-directed reperfusion activation. General urgent clinical consultation remains available now."
      }
    }
  },
  {
    "id": "c5",
    "dx": "Severe symptomatic hypoglycemia",
    "patient": "47-year-old man",
    "name": "Jamie Chen",
    "chief": "Acute confusion and sweating",
    "arrival": "Found disoriented at work. He can state his name but repeatedly loses his train of thought.",
    "report": "Coworkers report abrupt behavioral change; no witnessed fall, convulsion or toxin exposure.",
    "history": "Uses insulin for diabetes. Skipped lunch after giving his usual morning dose.",
    "exam": {
      "airway": "Airway patent; swallowing appears uncertain because of altered mentation.",
      "breathing": "Spontaneous, unlabored ventilation.",
      "lungs": "Breath sounds clear and equal.",
      "circulation": "Rapid pulse, skin warm and moist.",
      "neuro": "Confused, slow responses, no focal weakness or facial droop.",
      "skin": "Profuse diaphoresis; no obvious trauma.",
      "chest": "No chest wall injury or focal pain."
    },
    "audio": "clear",
    "vitals": {
      "hr": 118,
      "sbp": 135,
      "dbp": 78,
      "rr": 21,
      "spo2": 98,
      "temp": 36.6
    },
    "stability": 66,
    "decline": 0.082,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 32,
      "na": 138,
      "k": 3.7,
      "cl": 103,
      "co2": 25,
      "bun": 15,
      "cr": 0.9,
      "wbc": 8.4,
      "hgb": 14.1,
      "troponin": 0.01,
      "bnp": 42,
      "lactate": 1.9,
      "ph": 7.4,
      "pco2": 40,
      "ketones": 0.2
    },
    "benefits": {
      "dextrose": [
        40,
        -20,
        0,
        -3,
        0,
        "After the simulated treatment response, the patient becomes more coherent. Repeat glucose and neurologic assessment are still needed."
      ],
      "iv": [
        3,
        0,
        0,
        0,
        0,
        "IV access established."
      ],
      "consult": [
        2,
        0,
        0,
        0,
        0,
        "Care team prepares to monitor for recurrent hypoglycemia."
      ],
      "glucagon": [
        31,
        -12,
        0,
        -2,
        0,
        "The patient becomes more responsive after the modeled glucagon response. Verify glucose recovery and continue observation."
      ],
      "dextrose_infusion": [
        28,
        -14,
        0,
        -2,
        0,
        "Verified glucose replacement has begun and responsiveness improves. Recheck glucose rather than assuming the value is normal."
      ],
      "bvm": [
        0,
        0,
        0,
        0,
        0,
        "Spontaneous ventilation is currently adequate. Additional respiratory support does not correct the low glucose."
      ]
    },
    "harms": {
      "insulin": [
        -49,
        0,
        0,
        0,
        0,
        "Additional insulin worsens neuroglycopenia."
      ],
      "nitro": [
        -9,
        0,
        -15,
        0,
        0,
        "Unnecessary vasodilator causes hypotension."
      ],
      "decompress": [
        -20,
        0,
        -10,
        0,
        0,
        "Unnecessary invasive procedure causes harm."
      ]
    },
    "goals": [
      "dextrose"
    ],
    "key": "Rapidly recognize and reverse neuroglycopenia, then monitor for recurrence.",
    "teaching": [
      "Point-of-care glucose is a high-yield early test in altered mental status.",
      "If an altered patient cannot safely swallow, oral carbohydrate is not appropriate.",
      "Recheck glucose and determine why the low value occurred."
    ],
    "risk": "Failing to check glucose early in altered mental status.",
    "escalation": {
      "time": 78,
      "need": "dextrose",
      "message": "The patient is now difficult to arouse and no longer answers questions.",
      "effects": {
        "reserve": -12
      }
    },
    "category": "metabolic",
    "categoryLabel": "Metabolic",
    "dispatch": "Confusion during a work shift",
    "title": "Confusion during a work shift",
    "ageGroup": "adult",
    "difficulty": "Foundational",
    "assessmentTargets": [
      "airway",
      "neuro",
      "history"
    ],
    "testTargets": [
      "glucose"
    ],
    "sources": [
      {
        "label": "ADA 2026: hospital care and hypoglycemia",
        "url": "https://doi.org/10.2337/dc26-s016"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Insufficient available glucose impairs brain function. Correcting the measured low glucose can reverse the authored confusion; recurrence risk and any persistent neurologic abnormality require reassessment.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {
      "dextrose": {
        "airway": "Alert enough to converse and swallow safely after reassessment.",
        "neuro": "Oriented, following commands, with symmetric movement and no focal deficit.",
        "skin": "Diaphoresis is settling; skin remains warm."
      },
      "glucagon": {
        "airway": "Alert enough to converse and swallow safely after reassessment.",
        "neuro": "Oriented, following commands, with symmetric movement and no focal deficit.",
        "skin": "Diaphoresis is settling; skin remains warm."
      },
      "dextrose_infusion": {
        "airway": "Alert enough to converse and swallow safely after reassessment.",
        "neuro": "Oriented, following commands, with symmetric movement and no focal deficit.",
        "skin": "Diaphoresis is settling; skin remains warm."
      }
    },
    "labChanges": {
      "dextrose": {
        "glucose": 108
      },
      "glucagon": {
        "glucose": 108
      },
      "dextrose_infusion": {
        "glucose": 108
      }
    },
    "responseVitals": {},
    "goalOptions": {
      "dextrose": [
        "dextrose",
        "glucagon",
        "dextrose_infusion"
      ]
    },
    "criticalGoals": [
      "dextrose"
    ],
    "reassessmentTargets": [
      "glucose"
    ],
    "actionRequirements": {
      "dextrose": {
        "tests": [
          "glucose"
        ],
        "message": "Measure glucose to verify the metabolic indication before this treatment."
      },
      "glucagon": {
        "tests": [
          "glucose"
        ],
        "message": "Measure glucose to verify the metabolic indication before this treatment."
      },
      "dextrose_infusion": {
        "tests": [
          "glucose"
        ],
        "message": "Measure glucose to verify the metabolic indication before this treatment."
      }
    }
  },
  {
    "id": "c6",
    "dx": "Sepsis from community-acquired pneumonia with shock",
    "patient": "74-year-old woman",
    "name": "Robin Foster",
    "chief": "Fever, weakness and difficulty breathing",
    "arrival": "Drowsy but arousable. Productive cough for 4 days, now too weak to stand.",
    "report": "Family noticed confusion and rapid breathing today. Oral intake has been poor.",
    "history": "Chronic hypertension and recent respiratory illness. No known heart failure or dialysis dependence.",
    "exam": {
      "airway": "Airway patent; voice weak but intelligible.",
      "breathing": "Tachypnea and moderate increased work of breathing.",
      "lungs": "Focal coarse crackles and bronchial breath sounds at right base.",
      "circulation": "Fast weak pulses, delayed capillary refill; extremities mottled.",
      "neuro": "Disoriented to date; follows simple commands.",
      "skin": "Warm trunk, cool mottled extremities; febrile to touch.",
      "chest": "No traumatic chest injury; discomfort with coughing."
    },
    "audio": "focal",
    "vitals": {
      "hr": 132,
      "sbp": 81,
      "dbp": 48,
      "rr": 32,
      "spo2": 89,
      "temp": 39.3
    },
    "stability": 52,
    "decline": 0.087,
    "ecg": "tachy",
    "xray": "pneumonia",
    "labs": {
      "glucose": 160,
      "na": 132,
      "k": 4,
      "cl": 99,
      "co2": 18,
      "bun": 34,
      "cr": 1.8,
      "wbc": 19.5,
      "hgb": 11.3,
      "troponin": 0.07,
      "bnp": 150,
      "lactate": 5,
      "ph": 7.3,
      "pco2": 31,
      "ketones": 0.2
    },
    "benefits": {
      "oxygen": [
        7,
        -2,
        0,
        -3,
        6,
        "Oxygenation improves with supplemental oxygen."
      ],
      "fluids": [
        19,
        -8,
        18,
        -3,
        0,
        "Perfusion improves after initial crystalloid, though reassessment remains necessary."
      ],
      "antibiotics": [
        20,
        0,
        0,
        0,
        0,
        "Appropriate empiric antimicrobial treatment is initiated. It does not immediately normalize fever, lactate, or blood pressure."
      ],
      "pressors": [
        17,
        -5,
        20,
        0,
        0,
        "Vasopressor support improves perfusion pressure."
      ],
      "iv": [
        3,
        0,
        0,
        0,
        0,
        "Vascular access established."
      ],
      "consult": [
        6,
        0,
        0,
        0,
        0,
        "Higher-acuity care and source management are arranged."
      ],
      "broad_abx": [
        20,
        0,
        0,
        0,
        0,
        "The empiric antimicrobial pathway has started. Ongoing circulatory and respiratory support is still required."
      ]
    },
    "harms": {
      "nitro": [
        -25,
        0,
        -30,
        0,
        0,
        "Vasodilation worsens severe hypotension."
      ],
      "decompress": [
        -18,
        0,
        -10,
        0,
        0,
        "Unnecessary invasive procedure causes harm."
      ]
    },
    "goals": [
      "fluids",
      "antibiotics",
      "consult"
    ],
    "key": "Support perfusion and oxygenation while promptly treating suspected infection.",
    "teaching": [
      "Infection-associated organ dysfunction with hypotension and elevated lactate indicates high-risk sepsis.",
      "Early antibiotics, hemodynamic reassessment, and tailored fluid/vasopressor management are central.",
      "Fluid responsiveness requires reassessment; shock should not be treated with unlimited fluids."
    ],
    "risk": "Delaying treatment until every diagnostic study results.",
    "escalation": {
      "time": 67,
      "need": "fluids",
      "message": "Perfusion worsening: mottling extends and blood pressure falls.",
      "effects": {
        "sbp": -11,
        "reserve": -9
      }
    },
    "category": "infection",
    "categoryLabel": "Infection",
    "dispatch": "Cough, weakness, and new confusion",
    "title": "Cough, weakness, and new confusion",
    "ageGroup": "adult",
    "difficulty": "Advanced",
    "assessmentTargets": [
      "breathing",
      "lungs",
      "circulation",
      "neuro",
      "history"
    ],
    "testTargets": [
      "lactate"
    ],
    "sources": [
      {
        "label": "Surviving Sepsis Campaign 2026 adult guidelines",
        "url": "https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Infection-associated inflammation and circulatory dysfunction impair tissue perfusion. Treating infection and supporting circulation are complementary; fluid and vasopressor decisions require repeated assessment.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {
      "fluids": {
        "circulation": "Pulse volume and capillary refill improve somewhat after the initial bolus. Reassess for persistent hypoperfusion and signs of congestion."
      },
      "fluid_challenge": {
        "circulation": "There is a partial perfusion response to the small bolus; further resuscitation should be guided by reassessment."
      },
      "pressors": {
        "circulation": "Perfusion pressure improves with monitored support; tissue perfusion and the infection source still require attention."
      }
    },
    "labChanges": {},
    "responseVitals": {},
    "goalOptions": {
      "fluids": [
        "fluids",
        "fluid_challenge",
        "pressors"
      ],
      "antibiotics": [
        "antibiotics",
        "broad_abx"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "fluids",
      "antibiotics"
    ],
    "reassessmentTargets": []
  },
  {
    "id": "c7",
    "dx": "Severe asthma exacerbation",
    "patient": "29-year-old woman",
    "name": "Riley Amari",
    "chief": "Worsening shortness of breath",
    "arrival": "Sits upright, leaning forward, and can speak only a few words between breaths.",
    "report": "Breathing became progressively more difficult over several hours despite using her reliever inhaler.",
    "history": "Asthma since childhood, prior intensive-care admission, no known heart failure. No new food, sting, rash, or facial swelling.",
    "exam": {
      "airway": "Patent airway; short phrases without stridor.",
      "breathing": "Marked accessory-muscle use and prolonged expiration.",
      "lungs": "Bilateral expiratory wheeze with markedly reduced air entry at the bases.",
      "circulation": "Fast regular pulse; peripheral pulses remain palpable.",
      "neuro": "Alert but tiring and anxious; answers remain appropriate.",
      "skin": "Diaphoretic. No urticaria, lip swelling, or peripheral edema.",
      "chest": "Symmetric expansion without focal chest injury."
    },
    "audio": "wheeze",
    "vitals": {
      "hr": 126,
      "sbp": 144,
      "dbp": 86,
      "rr": 34,
      "spo2": 86,
      "temp": 37.1
    },
    "stability": 60,
    "decline": 0.065,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 132,
      "na": 139,
      "k": 3.8,
      "cl": 103,
      "co2": 22,
      "bun": 16,
      "cr": 1.0,
      "wbc": 11.0,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 2.9,
      "ph": 7.28,
      "pco2": 48,
      "ketones": 0.2
    },
    "benefits": {
      "oxygen": [
        5,
        0,
        0,
        -1,
        6,
        "Oxygenation improves; airflow obstruction and high effort remain."
      ],
      "albuterol": [
        24,
        2,
        0,
        -5,
        4,
        "Air entry improves after bronchodilation. Reassess effort and mental status."
      ],
      "duoneb": [
        27,
        2,
        0,
        -6,
        5,
        "Airflow improves after combined bronchodilator treatment."
      ],
      "ipratropium": [
        9,
        0,
        0,
        -2,
        1,
        "An adjunct bronchodilator is delivered; substantial obstruction persists."
      ],
      "methylpred": [
        4,
        0,
        0,
        0,
        0,
        "Anti-inflammatory treatment is started. Its effect is delayed."
      ],
      "dexamethasone": [
        4,
        0,
        0,
        0,
        0,
        "Corticosteroid treatment is started; immediate relief still depends on other measures."
      ],
      "magnesium": [
        7,
        0,
        -2,
        -1,
        1,
        "An adjunct treatment for persistent severe obstruction is initiated with reassessment."
      ],
      "iv": [
        2,
        0,
        0,
        0,
        0,
        "Vascular access is established without interrupting respiratory care."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "Senior respiratory and airway support is mobilized."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "Critical-care support is mobilized."
      ],
      "bvm": [
        4,
        0,
        0,
        -2,
        2,
        "Assisted support is available if ventilation is failing; monitor chest movement and expiratory time."
      ]
    },
    "harms": {
      "midazolam": [
        -12,
        0,
        -4,
        -4,
        -3,
        "Sedation worsens respiratory reserve in this tiring patient without treating the obstruction."
      ],
      "morphine": [
        -10,
        0,
        -5,
        -3,
        -2,
        "Respiratory depression increases risk while severe obstruction remains."
      ],
      "decompress": [
        -12,
        3,
        -5,
        2,
        0,
        "There is no supported indication for invasive pleural treatment in this symmetric presentation."
      ]
    },
    "goals": [
      "bronchodilator",
      "oxygen",
      "consult"
    ],
    "key": "Treat obstruction and hypoxemia while judging improvement through air movement, effort, and mental status.",
    "teaching": [
      "Reduced wheeze can reflect improved airflow or worsening air movement; compare the whole examination.",
      "A rising or non-low carbon dioxide in a tiring patient with severe asthma can signal failing ventilation.",
      "Bronchodilator response does not remove the need for ongoing observation and anti-inflammatory treatment."
    ],
    "risk": "Mistaking a quieter, tiring patient for clinical improvement.",
    "goalOptions": {
      "bronchodilator": [
        "albuterol",
        "duoneb"
      ],
      "oxygen": [
        "oxygen",
        "oxygen_nrb",
        "hfno",
        "bvm"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "bronchodilator",
      "oxygen"
    ],
    "responseFindings": {
      "albuterol": {
        "lungs": "Air entry is better bilaterally; residual expiratory wheeze remains.",
        "breathing": "Effort is lower, and the patient can speak in longer phrases."
      },
      "duoneb": {
        "lungs": "Improved bilateral air movement with persistent but less intense expiratory wheeze.",
        "breathing": "Retractions and expiratory effort are reduced.",
        "neuro": "Remains alert and is less exhausted."
      }
    },
    "labChanges": {
      "albuterol": {
        "ph": 7.35,
        "pco2": 42
      },
      "duoneb": {
        "ph": 7.35,
        "pco2": 42
      }
    },
    "escalation": {
      "time": 95,
      "need": "bronchodilator",
      "message": "Air movement becomes quieter and the patient is increasingly fatigued.",
      "effects": {
        "spo2": -4,
        "reserve": -8
      }
    },
    "category": "respiratory",
    "categoryLabel": "Respiratory",
    "dispatch": "Breathlessness despite an inhaler",
    "title": "Breathlessness despite an inhaler",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "airway",
      "breathing",
      "lungs",
      "neuro"
    ],
    "testTargets": [],
    "sources": [
      {
        "label": "GINA 2026: asthma management and exacerbations",
        "url": "https://ginasthma.org/2026-gina-summary-guide/"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Acute airway narrowing limits expiratory flow, increases work of breathing, and can progress to ventilatory fatigue. Air entry and responsiveness matter alongside oxygen saturation.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c8",
    "dx": "COPD exacerbation with acute hypercapnic respiratory failure",
    "patient": "71-year-old man",
    "name": "Sam Vega",
    "chief": "Increasing breathlessness and fatigue",
    "arrival": "Arrives sitting forward, breathing rapidly and looking exhausted.",
    "report": "Three days of worsening breathlessness and increased sputum; family says he is sleepier today.",
    "history": "COPD with usual home oxygen. Normally converses and walks short distances. No chest trauma or new sedative exposure.",
    "exam": {
      "airway": "Patent airway; can answer short questions and clear secretions.",
      "breathing": "Prolonged expiration, accessory-muscle use, and tiring respiratory effort.",
      "lungs": "Bilateral diminished air entry with expiratory wheeze. No focal absent side.",
      "circulation": "Tachycardic, warm central skin, palpable radial pulses.",
      "neuro": "Drowsy but easily arousable, follows commands, and remains cooperative.",
      "skin": "No rash or new peripheral edema.",
      "chest": "Symmetric hyperexpanded chest without focal tenderness."
    },
    "audio": "wheeze",
    "vitals": {
      "hr": 116,
      "sbp": 148,
      "dbp": 86,
      "rr": 30,
      "spo2": 83,
      "temp": 37.8
    },
    "stability": 60,
    "decline": 0.055,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 126,
      "na": 137,
      "k": 4.3,
      "cl": 96,
      "co2": 29,
      "bun": 24,
      "cr": 1.1,
      "wbc": 13.2,
      "hgb": 14.8,
      "troponin": 0.02,
      "bnp": 120,
      "lactate": 1.7,
      "ph": 7.23,
      "pco2": 72,
      "ketones": 0.2
    },
    "benefits": {
      "oxygen": [
        6,
        0,
        0,
        -1,
        7,
        "Controlled oxygen improves hypoxemia. Continue to assess ventilation and the individual saturation target."
      ],
      "oxygen_nrb": [
        5,
        0,
        0,
        0,
        7,
        "Initial hypoxemia is treated; promptly titrate oxygen and assess ventilation rather than withholding it."
      ],
      "albuterol": [
        11,
        2,
        0,
        -2,
        1,
        "Airflow improves somewhat, but ventilatory fatigue persists."
      ],
      "duoneb": [
        14,
        2,
        0,
        -3,
        2,
        "Air entry improves after bronchodilation; carbon dioxide retention still requires attention."
      ],
      "ipratropium": [
        6,
        0,
        0,
        -1,
        0,
        "Adjunct bronchodilator treatment is delivered."
      ],
      "bipap": [
        27,
        -6,
        -2,
        -6,
        6,
        "A cooperative patient tolerates noninvasive ventilatory support, with improved effort and alertness."
      ],
      "cpap": [
        20,
        -4,
        -2,
        -4,
        5,
        "Noninvasive support improves breathing; reassess ventilation and whether additional pressure support is needed."
      ],
      "methylpred": [
        4,
        0,
        0,
        0,
        0,
        "Systemic anti-inflammatory treatment is initiated; the response is not immediate."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "A higher-acuity respiratory team is engaged."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "Critical care accepts ongoing ventilatory assessment."
      ],
      "advanced_airway": [
        7,
        0,
        0,
        0,
        0,
        "The airway team is ready if noninvasive support fails."
      ]
    },
    "harms": {
      "midazolam": [
        -12,
        0,
        -4,
        -4,
        -3,
        "Sedation worsens ventilatory reserve in the current hypercapnic presentation."
      ],
      "morphine": [
        -10,
        0,
        -4,
        -3,
        -2,
        "Respiratory depression worsens the ventilation problem."
      ],
      "decompress": [
        -12,
        3,
        -5,
        2,
        0,
        "Unilateral tension physiology is not supported by this examination."
      ]
    },
    "goals": [
      "bronchodilator",
      "oxygen",
      "bipap",
      "consult"
    ],
    "key": "Correct hypoxemia and airflow obstruction, then provide appropriate pressure-support ventilation for acute hypercapnic acidosis.",
    "teaching": [
      "Hypoxemia still requires oxygen in COPD; titrate it to an appropriate target.",
      "A better saturation does not establish adequate carbon dioxide clearance.",
      "NIV requires repeated checks of airway protection, tolerance, effort, and clinical response."
    ],
    "risk": "Treating the saturation alone while drowsiness and ventilatory failure progress.",
    "goalOptions": {
      "bronchodilator": [
        "albuterol",
        "duoneb"
      ],
      "oxygen": [
        "oxygen",
        "oxygen_nrb",
        "hfno",
        "cpap",
        "bipap"
      ],
      "consult": [
        "consult",
        "icu"
      ],
      "bipap": [
        "bipap"
      ]
    },
    "criticalGoals": [
      "bronchodilator",
      "bipap"
    ],
    "oxygenTarget": [
      88,
      92
    ],
    "responseFindings": {
      "duoneb": {
        "lungs": "Air entry is moderately improved, with persistent expiratory wheeze."
      },
      "albuterol": {
        "lungs": "Some improvement in air entry; prolonged expiration remains."
      },
      "bipap": {
        "breathing": "Breathing is supported with lower effort and adequate chest movement.",
        "neuro": "More alert, cooperative, and answering questions promptly."
      },
      "cpap": {
        "breathing": "Effort is reduced, but continued assessment of ventilation is necessary.",
        "neuro": "The patient is easier to engage and still protects the airway."
      }
    },
    "labChanges": {
      "bipap": {
        "ph": 7.31,
        "pco2": 58,
        "co2": 28
      },
      "cpap": {
        "ph": 7.28,
        "pco2": 62,
        "co2": 28
      }
    },
    "escalation": {
      "time": 100,
      "need": "bipap",
      "message": "The patient grows more fatigued and needs repeated prompting to stay engaged.",
      "effects": {
        "reserve": -8,
        "spo2": -3
      }
    },
    "category": "respiratory",
    "categoryLabel": "Respiratory",
    "dispatch": "Breathlessness with increasing sleepiness",
    "title": "Breathlessness with increasing sleepiness",
    "ageGroup": "adult",
    "difficulty": "Advanced",
    "assessmentTargets": [
      "airway",
      "breathing",
      "lungs",
      "neuro",
      "history"
    ],
    "testTargets": [
      "gas"
    ],
    "sources": [
      {
        "label": "COPD Clinical Care Standard: oxygen and ventilatory support",
        "url": "https://www.safetyandquality.gov.au/standards/clinical-care-standards/chronic-obstructive-pulmonary-disease-clinical-care-standard"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "An exacerbation increases airflow resistance and respiratory load on a patient with limited reserve. Acute carbon dioxide retention and acidemia contribute to fatigue and impaired alertness.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c9",
    "dx": "Opioid-associated respiratory depression",
    "patient": "36-year-old adult",
    "name": "Taylor Reed",
    "chief": "Difficult to wake",
    "arrival": "Lies slumped on the stretcher with very slow, shallow breaths.",
    "report": "A companion found the patient unusually difficult to wake. Exposure history is initially incomplete.",
    "history": "A companion later reports possible opioid exposure. No known seizure, diabetes, or recent injury.",
    "exam": {
      "airway": "Snoring upper-airway sounds with limited response; airway positioning is needed.",
      "breathing": "Spontaneous breaths are shallow and infrequent, about five per minute.",
      "lungs": "Breath sounds are clear but faint with the small breaths.",
      "circulation": "A definite central pulse is present; radial pulse is palpable.",
      "neuro": "Opens eyes briefly to stimulation, then drifts back. Pupils are small and reactive.",
      "skin": "Skin cool; no major trauma, rash, or external bleeding.",
      "chest": "Symmetric chest movement without focal injury."
    },
    "audio": "clear",
    "vitals": {
      "hr": 68,
      "sbp": 106,
      "dbp": 64,
      "rr": 5,
      "spo2": 80,
      "temp": 36.4
    },
    "stability": 56,
    "decline": 0.09,
    "ecg": "normal",
    "xray": "normal",
    "labs": {
      "glucose": 104,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 26,
      "bun": 16,
      "cr": 1.0,
      "wbc": 8.5,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 2.3,
      "ph": 7.22,
      "pco2": 66,
      "ketones": 0.2
    },
    "benefits": {
      "position": [
        5,
        0,
        0,
        1,
        2,
        "Airway positioning reduces snoring, but spontaneous breathing remains inadequate."
      ],
      "oxygen": [
        3,
        0,
        0,
        0,
        5,
        "Saturation improves somewhat; the slow shallow ventilation is still inadequate."
      ],
      "oxygen_nrb": [
        4,
        0,
        0,
        0,
        7,
        "Oxygenation improves, but ventilation and responsiveness remain impaired."
      ],
      "bvm": [
        27,
        4,
        2,
        7,
        12,
        "Effective assisted breaths produce chest rise and improve oxygenation while the cause is addressed."
      ],
      "naloxone": [
        31,
        12,
        2,
        7,
        10,
        "After the modeled antagonist response, spontaneous breaths become deeper and more frequent. Reassess rather than assuming full recovery."
      ],
      "suction": [
        2,
        0,
        0,
        0,
        1,
        "Secretions are cleared; respiratory support remains necessary."
      ],
      "consult": [
        6,
        0,
        0,
        0,
        0,
        "An observation and escalation plan is arranged."
      ],
      "icu": [
        6,
        0,
        0,
        0,
        0,
        "Critical-care review is arranged for ongoing respiratory risk."
      ]
    },
    "harms": {
      "midazolam": [
        -18,
        -3,
        -7,
        -2,
        -5,
        "An additional sedative worsens already inadequate breathing."
      ],
      "morphine": [
        -20,
        -4,
        -7,
        -2,
        -5,
        "Additional opioid exposure worsens respiratory depression."
      ],
      "fentanyl": [
        -20,
        -4,
        -7,
        -2,
        -5,
        "Additional opioid exposure worsens respiratory depression."
      ],
      "cpap": [
        -7,
        0,
        -3,
        0,
        0,
        "This poorly responsive patient cannot reliably protect the airway or cooperate with the mask."
      ],
      "bipap": [
        -7,
        0,
        -3,
        0,
        0,
        "Unprotected airway and poor responsiveness make this noninvasive approach unsuitable. Assist ventilation and reassess."
      ]
    },
    "goals": [
      "ventilate",
      "naloxone",
      "consult"
    ],
    "key": "Recognize inadequate ventilation, support breathing, and reassess the response to an opioid antagonist.",
    "teaching": [
      "A patient with a pulse and inadequate breathing needs effective ventilatory support.",
      "Do not delay breathing support while giving or waiting for an opioid antagonist.",
      "Successful restoration of spontaneous breathing can satisfy the ventilation objective; unnecessary post-recovery bagging is not required.",
      "Persistent or recurrent respiratory depression warrants further support and evaluation."
    ],
    "risk": "Treating oxygen saturation or the suspected exposure while leaving inadequate breathing unaddressed.",
    "goalOptions": {
      "ventilate": [
        "bvm",
        "naloxone"
      ],
      "naloxone": [
        "naloxone"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "ventilate"
    ],
    "responseFindings": {
      "position": {
        "airway": "Airway sounds are clearer after repositioning; protective reflexes remain uncertain."
      },
      "bvm": {
        "breathing": "Assisted ventilation provides visible chest rise; spontaneous breaths are still slow when assistance pauses.",
        "lungs": "Breath sounds are audible bilaterally during effective assisted breaths."
      },
      "naloxone": {
        "airway": "The patient is arousable, clearing secretions, and answering short questions.",
        "breathing": "Spontaneous breaths are now deeper and about 12 per minute; verify that the improvement persists.",
        "neuro": "More responsive and following simple commands; continued observation is required."
      }
    },
    "responseVitals": {
      "bvm": {
        "rr": 12,
        "spo2": 93
      },
      "naloxone": {
        "rr": 12,
        "spo2": 94
      }
    },
    "labChanges": {
      "bvm": {
        "ph": 7.32,
        "pco2": 50
      },
      "naloxone": {
        "ph": 7.35,
        "pco2": 47
      }
    },
    "escalation": {
      "time": 65,
      "need": "ventilate",
      "message": "Shallow breaths become less frequent and the patient is harder to arouse.",
      "effects": {
        "rr": -1,
        "spo2": -5,
        "reserve": -10
      }
    },
    "category": "toxicology",
    "categoryLabel": "Toxicology",
    "dispatch": "An adult who is difficult to wake",
    "title": "An adult who is difficult to wake",
    "ageGroup": "adult",
    "difficulty": "Foundational",
    "assessmentTargets": [
      "airway",
      "breathing",
      "circulation",
      "neuro"
    ],
    "testTargets": [
      "glucose"
    ],
    "sources": [
      {
        "label": "AHA 2025: special circumstances of resuscitation",
        "url": "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation/"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Opioid-associated depression of respiratory drive reduces alveolar ventilation. Oxygen, ventilation, responsiveness, and reversal of the exposure are related but distinct observations.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "reassessmentTargets": []
  },
  {
    "id": "c10",
    "dx": "Anaphylaxis with respiratory and circulatory compromise",
    "patient": "24-year-old woman",
    "name": "Casey Patel",
    "chief": "Breathlessness and feeling faint",
    "arrival": "Arrives distressed after a meal, with a hoarse voice and widespread itching.",
    "report": "Symptoms began rapidly after eating. A companion reports progressive lip swelling and near-collapse.",
    "history": "Known food allergy. No epinephrine has been administered before arrival.",
    "exam": {
      "airway": "Hoarse voice and lip swelling; still able to speak short phrases.",
      "breathing": "Tachypnea with increased effort.",
      "lungs": "Diffuse wheeze with reduced air entry.",
      "circulation": "Rapid weak pulse, hypotension, and delayed capillary refill.",
      "neuro": "Anxious and light-headed; answers appropriately.",
      "skin": "Generalized urticaria, flushing, and lip swelling.",
      "chest": "No focal injury or unilateral chest findings."
    },
    "audio": "wheeze",
    "vitals": {
      "hr": 132,
      "sbp": 78,
      "dbp": 44,
      "rr": 30,
      "spo2": 88,
      "temp": 36.9
    },
    "stability": 54,
    "decline": 0.085,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 128,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 19,
      "bun": 16,
      "cr": 1.0,
      "wbc": 12.8,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 4.1,
      "ph": 7.31,
      "pco2": 39,
      "ketones": 0.2
    },
    "benefits": {
      "epi_im": [
        35,
        3,
        25,
        -5,
        5,
        "IM epinephrine improves perfusion and breathing. Reassess promptly for persistent or recurrent compromise."
      ],
      "oxygen": [
        6,
        0,
        0,
        0,
        6,
        "Oxygenation improves while the systemic reaction is addressed."
      ],
      "fluids": [
        12,
        -4,
        14,
        0,
        0,
        "An indicated fluid bolus improves perfusion; it does not replace epinephrine."
      ],
      "fluid_challenge": [
        8,
        -3,
        9,
        0,
        0,
        "A reassessed bolus provides circulatory support."
      ],
      "albuterol": [
        5,
        2,
        0,
        -2,
        1,
        "Bronchodilation helps lower-airway symptoms but does not address the full reaction."
      ],
      "duoneb": [
        5,
        2,
        0,
        -2,
        1,
        "Lower-airway symptoms ease slightly; the systemic emergency remains."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "Senior resuscitation support and observation are arranged."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "Critical-care support is mobilized."
      ],
      "advanced_airway": [
        6,
        0,
        0,
        0,
        0,
        "Airway expertise is requested for potentially progressive swelling."
      ],
      "hydrocortisone": [
        0,
        0,
        0,
        0,
        0,
        "This does not promptly reverse the airway or circulation problem; epinephrine remains central."
      ]
    },
    "harms": {
      "nitro": [
        -14,
        0,
        -16,
        0,
        0,
        "Vasodilation worsens the current hypotension."
      ],
      "furosemide": [
        -10,
        3,
        -10,
        0,
        0,
        "Volume removal worsens perfusion in this reaction."
      ],
      "midazolam": [
        -10,
        0,
        -6,
        -3,
        -2,
        "Sedation reduces reserve while airway swelling and shock remain untreated."
      ]
    },
    "goals": [
      "epi_im",
      "consult"
    ],
    "key": "Treat the systemic airway, breathing, and circulation emergency; repeatedly assess the epinephrine response.",
    "teaching": [
      "Anaphylaxis may occur without skin findings; assess airway, breathing, circulation, and exposure history together.",
      "IM epinephrine is the principal immediate medication in this scenario.",
      "Bronchodilators and other adjuncts do not replace treatment of the systemic reaction."
    ],
    "risk": "Treating wheeze or rash alone while shock and upper-airway swelling progress.",
    "goalOptions": {
      "epi_im": [
        "epi_im"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "epi_im"
    ],
    "responseFindings": {
      "epi_im": {
        "airway": "Voice is less hoarse; swelling is not fully resolved. Continue airway surveillance.",
        "breathing": "Work of breathing has improved.",
        "lungs": "Air entry is better, with residual wheeze.",
        "circulation": "Peripheral pulses are easier to palpate; reassess blood pressure and perfusion.",
        "neuro": "Less light-headed and communicating more comfortably."
      }
    },
    "escalation": {
      "time": 65,
      "need": "epi_im",
      "message": "Voice becomes more muffled and peripheral pulses weaken.",
      "effects": {
        "sbp": -10,
        "spo2": -4,
        "reserve": -9
      }
    },
    "category": "allergy",
    "categoryLabel": "Allergy",
    "dispatch": "Rapid symptoms after a meal",
    "title": "Rapid symptoms after a meal",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "airway",
      "breathing",
      "circulation",
      "skin",
      "history"
    ],
    "testTargets": [],
    "sources": [
      {
        "label": "Resuscitation Council UK 2025: special circumstances",
        "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "A systemic allergic reaction produces vasodilation, vascular leakage, and airway or bronchial compromise. Treatment must address the systemic process rather than a single visible symptom.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "labChanges": {},
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c11",
    "dx": "Acute ischemic stroke, left hemispheric presentation",
    "patient": "66-year-old man",
    "name": "Jordan Wells",
    "chief": "Sudden speech difficulty and arm weakness",
    "arrival": "Family accompanies an awake patient who struggles to find words.",
    "report": "Last known well was 45 minutes before arrival, witnessed by his partner. Symptoms started abruptly.",
    "history": "Hypertension and atrial fibrillation. Partner is retrieving the medication list; anticoagulant use and last dose still need verification.",
    "exam": {
      "airway": "Airway patent; speech is abnormal but there are no obstructive sounds.",
      "breathing": "Spontaneous unlabored breathing.",
      "lungs": "Clear equal breath sounds.",
      "circulation": "Peripheral pulses are present; blood pressure is elevated.",
      "neuro": "Expressive language difficulty, right facial weakness, and right arm drift. Left limbs move normally.",
      "skin": "No trauma, rash, or diaphoresis.",
      "chest": "No chest pain or chest injury."
    },
    "audio": "clear",
    "vitals": {
      "hr": 94,
      "sbp": 176,
      "dbp": 98,
      "rr": 19,
      "spo2": 97,
      "temp": 36.8
    },
    "stability": 74,
    "decline": 0.022,
    "ecg": "normal",
    "xray": "normal",
    "labs": {
      "glucose": 113,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 24,
      "bun": 20,
      "cr": 1.1,
      "wbc": 8.5,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 120,
      "lactate": 1.4,
      "ph": 7.4,
      "pco2": 40,
      "ketones": 0.2
    },
    "benefits": {
      "stroke_alert": [
        17,
        0,
        0,
        0,
        0,
        "The stroke pathway is activated with onset and deficit information. Imaging and eligibility assessment are expedited."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "A stroke-capable clinician is engaged for time-sensitive assessment."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "A higher-acuity team is engaged; ensure a stroke-specific pathway is active."
      ],
      "iv": [
        2,
        0,
        0,
        0,
        0,
        "Vascular access is established without delaying evaluation."
      ],
      "oxygen": [
        0,
        0,
        0,
        0,
        0,
        "Oxygenation is currently adequate; no meaningful benefit is apparent from routine extra oxygen."
      ],
      "dextrose": [
        0,
        0,
        0,
        0,
        0,
        "Measured glucose is not low; additional glucose does not treat these focal findings."
      ]
    },
    "harms": {
      "nitro": [
        -8,
        0,
        -18,
        0,
        0,
        "Unselected blood-pressure reduction may impair perfusion and is not a substitute for a stroke-specific plan."
      ],
      "midazolam": [
        -8,
        0,
        -3,
        -3,
        -1,
        "Sedation obscures serial neurologic examination without treating the focal deficit."
      ]
    },
    "goals": [
      "stroke_alert",
      "consult"
    ],
    "key": "Recognize a time-sensitive focal neurologic syndrome, establish timing, check glucose, and activate definitive assessment.",
    "teaching": [
      "Stroke scales support recognition but do not establish ischemic versus hemorrhagic disease.",
      "Last-known-well, medication history, glucose, and serial deficits influence the subsequent pathway.",
      "Appropriate escalation can be successful while the focal deficit persists."
    ],
    "risk": "Delaying the stroke pathway while waiting for symptoms to resolve or for unrelated laboratory tests.",
    "ctHead": "No acute intracranial hemorrhage is identified. Early left hemispheric ischemic change may be subtle. Urgent stroke-specialist review and vascular imaging are needed to determine the next pathway; this scan alone does not establish reperfusion eligibility.",
    "goalOptions": {
      "stroke_alert": [
        "stroke_alert"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "stroke_alert"
    ],
    "escalation": {
      "time": 150,
      "need": "stroke_alert",
      "message": "Focal deficits persist and a time-sensitive stroke pathway has not been mobilized.",
      "effects": {
        "reserve": -6
      }
    },
    "category": "neurologic",
    "categoryLabel": "Neurologic",
    "dispatch": "Sudden speech and arm changes",
    "title": "Sudden speech and arm changes",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "neuro",
      "history",
      "airway"
    ],
    "testTargets": [
      "glucose",
      "ct_head"
    ],
    "sources": [
      {
        "label": "AHA/ASA 2026: early management of acute ischemic stroke",
        "url": "https://www.ahajournals.org/doi/10.1161/STR.0000000000000513"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Focal interruption of cerebral blood flow produces a lateralized neurologic deficit. Initial assessment identifies a stroke syndrome; imaging and expert review determine subtype and treatment eligibility.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {},
    "labChanges": {},
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c12",
    "dx": "Acute intracerebral hemorrhage",
    "patient": "72-year-old woman",
    "name": "Avery Shaw",
    "chief": "Sudden weakness, headache, and vomiting",
    "arrival": "Awake but confused, with nausea and new difficulty moving one side.",
    "report": "Abrupt onset 35 minutes before arrival. Family reports no fall or other trauma.",
    "history": "Long-standing hypertension. No reported anticoagulant use; the medication list is being verified.",
    "exam": {
      "airway": "Airway patent; nausea creates a need for repeated airway assessment.",
      "breathing": "Breathing is spontaneous without severe distress.",
      "lungs": "Clear bilateral breath sounds.",
      "circulation": "Elevated blood pressure with palpable peripheral pulses.",
      "neuro": "Left facial and arm weakness, dysarthria, and impaired attention. Follows simple commands.",
      "skin": "No external trauma or bleeding.",
      "chest": "No chest injury or focal chest tenderness."
    },
    "audio": "clear",
    "vitals": {
      "hr": 88,
      "sbp": 214,
      "dbp": 118,
      "rr": 22,
      "spo2": 97,
      "temp": 36.7
    },
    "stability": 69,
    "decline": 0.03,
    "ecg": "normal",
    "xray": "normal",
    "labs": {
      "glucose": 136,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 24,
      "bun": 19,
      "cr": 1.0,
      "wbc": 11.0,
      "hgb": 13.5,
      "troponin": 0.02,
      "bnp": 80,
      "lactate": 1.9,
      "ph": 7.4,
      "pco2": 40,
      "ketones": 0.2
    },
    "benefits": {
      "stroke_alert": [
        16,
        0,
        0,
        0,
        0,
        "The acute neurologic pathway is activated; urgent brain imaging will direct subtype-specific care."
      ],
      "consult": [
        10,
        0,
        0,
        0,
        0,
        "A specialist is engaged to coordinate imaging-directed care and close neurologic monitoring."
      ],
      "icu": [
        10,
        0,
        0,
        0,
        0,
        "A critical-care pathway is arranged for monitored neurologic care."
      ],
      "suction": [
        2,
        0,
        0,
        0,
        0,
        "Suction support is ready for vomiting; continue to assess airway protection."
      ],
      "ondansetron": [
        3,
        0,
        0,
        0,
        0,
        "Nausea improves; the focal neurologic problem persists."
      ],
      "iv": [
        2,
        0,
        0,
        0,
        0,
        "Vascular access is established for the monitored treatment pathway."
      ]
    },
    "harms": {
      "aspirin": [
        -9,
        0,
        0,
        0,
        0,
        "Antiplatelet treatment was not justified before excluding intracranial bleeding in this presentation."
      ],
      "heparin": [
        -15,
        0,
        0,
        0,
        0,
        "Anticoagulation without a verified indication creates substantial bleeding risk."
      ],
      "ticagrelor": [
        -10,
        0,
        0,
        0,
        0,
        "An antiplatelet drug is inappropriate without excluding bleeding and establishing an indication."
      ],
      "nitro": [
        -8,
        0,
        -18,
        0,
        0,
        "A generic vasodilator does not provide the required controlled, monitored neurologic blood-pressure plan."
      ]
    },
    "goals": [
      "stroke_alert",
      "consult"
    ],
    "key": "Treat this initially as an undifferentiated acute neurologic emergency; imaging directs the hemorrhage-specific pathway.",
    "teaching": [
      "Clinical examination alone cannot reliably separate hemorrhagic and ischemic stroke.",
      "Brain imaging and repeated neurologic assessment are central to this case.",
      "The appropriate endpoint is specialist-directed stabilization and handoff, not disappearance of the deficit."
    ],
    "risk": "Administering antithrombotic therapy before the stroke subtype and indication are established.",
    "ctHead": "Acute right basal ganglia intraparenchymal hemorrhage with surrounding edema. Urgent stroke/neurocritical assessment is required for monitored blood-pressure and intracranial-management decisions. No traumatic injury is identified.",
    "goalOptions": {
      "stroke_alert": [
        "stroke_alert"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "stroke_alert"
    ],
    "escalation": {
      "time": 150,
      "need": "stroke_alert",
      "message": "The patient remains confused with persistent unilateral weakness; urgent imaging coordination is still needed.",
      "effects": {
        "reserve": -6
      }
    },
    "category": "neurologic",
    "categoryLabel": "Neurologic",
    "dispatch": "Weakness with a sudden headache",
    "title": "Weakness with a sudden headache",
    "ageGroup": "adult",
    "difficulty": "Advanced",
    "assessmentTargets": [
      "neuro",
      "airway",
      "history"
    ],
    "testTargets": [
      "glucose",
      "ct_head"
    ],
    "sources": [
      {
        "label": "AHA/ASA: spontaneous intracerebral hemorrhage guideline",
        "url": "https://professional.heart.org/en/science-news/2022-guideline-for-the-management-of-patients-with-spontaneous-intracerebral-hemorrhage"
      },
      {
        "label": "AHA/ASA 2026: early management of acute ischemic stroke",
        "url": "https://www.ahajournals.org/doi/10.1161/STR.0000000000000513"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Bleeding within brain tissue causes focal injury and may increase local pressure. The initial presentation overlaps with ischemic stroke; imaging is required before subtype-specific decisions.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseFindings": {},
    "labChanges": {},
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c13",
    "dx": "Ongoing generalized convulsive status epilepticus",
    "patient": "34-year-old woman",
    "name": "Cameron Bell",
    "chief": "Continuous seizure activity",
    "arrival": "Generalized rhythmic convulsions continue on arrival.",
    "report": "Witnesses timed approximately six minutes of continuous activity before arrival, without recovery.",
    "history": "Known epilepsy. A family member reports missed antiseizure medication during a recent vomiting illness.",
    "exam": {
      "airway": "Secretions and limited airway protection during ongoing convulsions.",
      "breathing": "Irregular labored breathing during motor activity.",
      "lungs": "Air entry is present on both sides; assessment is limited by movement.",
      "circulation": "Rapid regular pulse; perfusion remains present.",
      "neuro": "Continuous generalized tonic-clonic activity with no return to baseline between episodes.",
      "skin": "Diaphoretic, no rash or major visible injury.",
      "chest": "No evident chest trauma."
    },
    "audio": "clear",
    "vitals": {
      "hr": 140,
      "sbp": 156,
      "dbp": 92,
      "rr": 30,
      "spo2": 89,
      "temp": 37.6
    },
    "stability": 56,
    "decline": 0.075,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 102,
      "na": 137,
      "k": 4.1,
      "cl": 103,
      "co2": 19,
      "bun": 16,
      "cr": 1.0,
      "wbc": 13.0,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 6.1,
      "ph": 7.25,
      "pco2": 44,
      "ketones": 0.2
    },
    "benefits": {
      "midazolam_im": [
        34,
        -23,
        -7,
        -12,
        3,
        "Convulsive activity stops after the modeled benzodiazepine response. Postictal airway and breathing reassessment is still needed."
      ],
      "midazolam": [
        34,
        -23,
        -7,
        -12,
        3,
        "The convulsions cease after treatment. The patient remains drowsy and needs respiratory monitoring."
      ],
      "oxygen": [
        5,
        0,
        0,
        0,
        6,
        "Supplemental oxygen addresses hypoxemia while seizure treatment proceeds."
      ],
      "bvm": [
        10,
        0,
        0,
        0,
        8,
        "Ventilatory assistance is provided when spontaneous breaths are inadequate; reassess chest movement."
      ],
      "suction": [
        3,
        0,
        0,
        0,
        1,
        "Secretions are cleared without forcing objects into the mouth."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "Senior support and a refractory-seizure plan are arranged."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "Critical-care support is engaged for persistent or recurrent seizure risk."
      ],
      "dextrose": [
        0,
        0,
        0,
        0,
        0,
        "Measured glucose is normal. Glucose administration does not address this ongoing seizure."
      ]
    },
    "harms": {
      "fentanyl": [
        -10,
        0,
        -5,
        -3,
        -2,
        "An opioid does not terminate this seizure and adds respiratory risk."
      ],
      "decompress": [
        -12,
        3,
        -5,
        0,
        0,
        "No clinical indication for an invasive chest procedure is present."
      ]
    },
    "goals": [
      "seizure_control",
      "consult"
    ],
    "key": "Recognize ongoing status, support respiration, treat the seizure, and reassess the post-treatment state.",
    "teaching": [
      "Use the witnessed seizure duration; the clock does not begin when the patient reaches the bay.",
      "Benzodiazepine treatment and airway/breathing support should proceed without avoidable delay.",
      "Persistent postictal or sedative-related drowsiness requires reassessment; it does not alone prove ongoing motor seizure."
    ],
    "risk": "Delaying indicated seizure treatment while waiting for vascular access when an appropriate nonvascular route is available.",
    "goalOptions": {
      "seizure_control": [
        "midazolam_im",
        "midazolam"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "seizure_control"
    ],
    "responseFindings": {
      "midazolam_im": {
        "airway": "Convulsions have stopped. The patient is drowsy; reassess airway protection and secretions.",
        "breathing": "Spontaneous breaths are now regular, but close surveillance for inadequate ventilation remains necessary.",
        "neuro": "No ongoing convulsive movement. Opens eyes to voice and localizes stimulation; not yet back to baseline.",
        "skin": "Diaphoresis is easing."
      },
      "midazolam": {
        "airway": "Convulsions have stopped. The patient is drowsy; reassess airway protection and secretions.",
        "breathing": "Spontaneous breaths are now regular, but close surveillance for inadequate ventilation remains necessary.",
        "neuro": "No ongoing convulsive movement. Opens eyes to voice and localizes stimulation; not yet back to baseline.",
        "skin": "Diaphoresis is easing."
      }
    },
    "responseVitals": {
      "midazolam_im": {
        "rr": 18
      },
      "midazolam": {
        "rr": 18
      }
    },
    "labChanges": {
      "midazolam_im": {
        "lactate": 3.9,
        "ph": 7.33,
        "pco2": 40
      },
      "midazolam": {
        "lactate": 3.9,
        "ph": 7.33,
        "pco2": 40
      }
    },
    "escalation": {
      "time": 65,
      "need": "seizure_control",
      "message": "Convulsions continue without recovery and respiratory effort is becoming less effective.",
      "effects": {
        "spo2": -4,
        "reserve": -9
      }
    },
    "category": "neurologic",
    "categoryLabel": "Neurologic",
    "dispatch": "Seizure activity that has not stopped",
    "title": "Seizure activity that has not stopped",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "airway",
      "breathing",
      "neuro",
      "history"
    ],
    "testTargets": [
      "glucose"
    ],
    "sources": [
      {
        "label": "NICE: status epilepticus and prolonged seizures",
        "url": "https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Sustained seizure activity increases metabolic demand while threatening ventilation and airway protection. After motor activity stops, the patient may remain impaired and needs a new respiratory and neurologic assessment.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "reassessmentTargets": []
  },
  {
    "id": "c14",
    "dx": "Diabetic ketoacidosis",
    "patient": "22-year-old man",
    "name": "Noah Grant",
    "chief": "Vomiting, thirst, and rapid breathing",
    "arrival": "Looks dehydrated and exhausted, with deep rapid breaths.",
    "report": "Two days of thirst, frequent urination, vomiting, and progressive weakness.",
    "history": "Type 1 diabetes. Insulin delivery was interrupted yesterday. No known kidney failure or heart failure.",
    "exam": {
      "airway": "Patent airway; dry mouth and clear speech between deep breaths.",
      "breathing": "Deep regular rapid breathing without wheeze or stridor.",
      "lungs": "Clear bilateral breath sounds.",
      "circulation": "Tachycardia, weak peripheral pulses, and dry mucous membranes.",
      "neuro": "Alert but fatigued, oriented, and following commands.",
      "skin": "Dry warm skin, reduced skin turgor, no rash.",
      "chest": "No chest pain or traumatic injury.",
      "abdomen": "Diffuse mild abdominal discomfort without focal guarding or rigidity."
    },
    "audio": "clear",
    "vitals": {
      "hr": 126,
      "sbp": 96,
      "dbp": 60,
      "rr": 32,
      "spo2": 98,
      "temp": 37.2
    },
    "stability": 65,
    "decline": 0.025,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 486,
      "na": 130,
      "k": 5.4,
      "cl": 96,
      "co2": 8,
      "bun": 40,
      "cr": 1.7,
      "wbc": 14.3,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 2.2,
      "ph": 7.14,
      "pco2": 24,
      "ketones": 5.8
    },
    "benefits": {
      "fluids": [
        18,
        -9,
        13,
        -2,
        0,
        "Initial isotonic fluid resuscitation improves perfusion. Continue reassessment and electrolyte-guided treatment."
      ],
      "fluid_challenge": [
        12,
        -6,
        9,
        -1,
        0,
        "The reassessed fluid bolus improves circulation; the metabolic acidosis persists."
      ],
      "dka_pathway": [
        22,
        -4,
        3,
        -3,
        0,
        "The verified DKA pathway begins after glucose and potassium review. Insulin and electrolyte monitoring continue; resolution is gradual."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "A monitored metabolic-care pathway is arranged."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "A higher-acuity team accepts ongoing metabolic resuscitation."
      ],
      "ondansetron": [
        3,
        0,
        0,
        0,
        0,
        "Nausea is eased; dehydration and ketoacidosis still require treatment."
      ],
      "insulin": [
        0,
        0,
        0,
        0,
        0,
        "The hyperkalemia module is not a complete DKA treatment plan. Use the verified metabolic pathway."
      ],
      "bicarbonate": [
        0,
        0,
        0,
        0,
        0,
        "Routine buffer treatment is not indicated by the authored findings; the underlying ketoacidosis needs its verified pathway."
      ]
    },
    "harms": {
      "insulin_regular": [
        -7,
        0,
        0,
        0,
        0,
        "Standalone insulin bypasses the linked fluid and potassium safety plan; use the verified DKA pathway."
      ],
      "midazolam": [
        -10,
        0,
        -4,
        -5,
        -2,
        "Suppressing compensatory breathing can worsen acidemia."
      ],
      "furosemide": [
        -10,
        3,
        -9,
        0,
        0,
        "Diuresis worsens volume depletion."
      ]
    },
    "goals": [
      "fluids",
      "dka_pathway",
      "consult"
    ],
    "key": "Recognize deep compensatory breathing, restore perfusion, and start monitored insulin/electrolyte care.",
    "teaching": [
      "Rapid deep breathing can reflect metabolic acidosis despite normal oxygen saturation and clear lungs.",
      "Initial serum potassium can be elevated despite total-body potassium depletion.",
      "DKA treatment requires a linked fluid, insulin, potassium, and monitoring plan; a single drug does not immediately cure it."
    ],
    "risk": "Suppressing compensatory ventilation or giving unmonitored insulin without potassium review.",
    "goalOptions": {
      "fluids": [
        "fluids",
        "fluid_challenge"
      ],
      "dka_pathway": [
        "dka_pathway"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "fluids",
      "dka_pathway"
    ],
    "actionRequirements": {
      "dka_pathway": {
        "tests": [
          "chem",
          "glucose"
        ],
        "goals": [
          "fluids"
        ],
        "message": "Review glucose and potassium results and begin appropriate fluid resuscitation before initiating the verified DKA pathway."
      }
    },
    "responseFindings": {
      "fluids": {
        "circulation": "Radial pulses and capillary refill improve, although dehydration remains.",
        "neuro": "The patient is more engaged but still fatigued."
      },
      "fluid_challenge": {
        "circulation": "There is a partial perfusion response to the initial reassessed bolus."
      },
      "dka_pathway": {
        "breathing": "Breaths remain deep, with a modest reduction in rate; metabolic correction is still ongoing.",
        "neuro": "Alert and more comfortable, but not yet metabolically recovered."
      }
    },
    "labChanges": {
      "fluids": {
        "bun": 30,
        "cr": 1.4
      },
      "dka_pathway": {
        "glucose": 380,
        "na": 133,
        "k": 4.3,
        "co2": 12,
        "ph": 7.23,
        "pco2": 28,
        "ketones": 4.0
      }
    },
    "escalation": {
      "time": 160,
      "need": "fluids",
      "message": "Volume depletion persists, with weaker peripheral pulses.",
      "effects": {
        "sbp": -8,
        "reserve": -6
      }
    },
    "category": "metabolic",
    "categoryLabel": "Metabolic",
    "dispatch": "Thirst, vomiting, and deep breathing",
    "title": "Thirst, vomiting, and deep breathing",
    "ageGroup": "adult",
    "difficulty": "Advanced",
    "assessmentTargets": [
      "breathing",
      "circulation",
      "neuro",
      "history"
    ],
    "testTargets": [
      "glucose",
      "chem",
      "gas",
      "ketones"
    ],
    "sources": [
      {
        "label": "ADA 2026: glycemic goals, hypoglycemia and hyperglycemic crises",
        "url": "https://diabetesjournals.org/care/article/49/Supplement_1/S132/163927/6-Glycemic-Goals-Hypoglycemia-and-Hyperglycemic"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Insulin deficiency drives ketone production and metabolic acidosis while osmotic losses cause dehydration. Deep breathing is compensatory; serum potassium does not directly describe total-body potassium stores.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c15",
    "dx": "Acute upper gastrointestinal hemorrhage with hypoperfusion",
    "patient": "69-year-old man",
    "name": "Devon Price",
    "chief": "Weakness, faintness, and dark vomit",
    "arrival": "Pale and clammy, with an emesis basin containing dark blood-stained material.",
    "report": "Several black stools since overnight, followed by vomiting and near-syncope.",
    "history": "Regular NSAID use for joint pain. No known varices or current anticoagulant use; medication history is being verified.",
    "exam": {
      "airway": "Patent airway while awake; ongoing nausea requires surveillance and suction availability.",
      "breathing": "Mild tachypnea without focal respiratory distress.",
      "lungs": "Clear bilateral breath sounds.",
      "circulation": "Rapid weak pulse, delayed capillary refill, and low blood pressure.",
      "neuro": "Alert but light-headed, with slow responses when sitting up.",
      "skin": "Pale and clammy; no external bleeding.",
      "chest": "No chest trauma or focal chest pain.",
      "abdomen": "Mild epigastric tenderness, no rigidity. Patient reports black tarry stools and dark bloody vomit."
    },
    "audio": "clear",
    "vitals": {
      "hr": 128,
      "sbp": 88,
      "dbp": 52,
      "rr": 26,
      "spo2": 96,
      "temp": 36.5
    },
    "stability": 59,
    "decline": 0.045,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 137,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 18,
      "bun": 52,
      "cr": 1.5,
      "wbc": 11.2,
      "hgb": 7.8,
      "troponin": 0.03,
      "bnp": 130,
      "lactate": 5.2,
      "ph": 7.3,
      "pco2": 37,
      "ketones": 0.2
    },
    "benefits": {
      "fluids": [
        13,
        -6,
        12,
        -1,
        0,
        "Initial resuscitation partially improves perfusion. Ongoing hemorrhage still needs blood-product and definitive-care assessment."
      ],
      "fluid_challenge": [
        10,
        -4,
        9,
        0,
        0,
        "A reassessed bolus supports circulation without establishing bleeding control."
      ],
      "blood": [
        20,
        0,
        0,
        0,
        0,
        "The blood-product pathway is mobilized. This request does not itself stop the bleeding or normalize blood pressure."
      ],
      "consult": [
        12,
        0,
        0,
        0,
        0,
        "Urgent gastrointestinal and resuscitation expertise is engaged for definitive bleeding control."
      ],
      "icu": [
        12,
        0,
        0,
        0,
        0,
        "Higher-acuity care and definitive bleeding control are being coordinated."
      ],
      "iv2": [
        3,
        0,
        0,
        0,
        0,
        "Additional vascular access is available."
      ],
      "suction": [
        3,
        0,
        0,
        0,
        0,
        "Suction support is available for emesis; continue airway surveillance."
      ],
      "ondansetron": [
        2,
        0,
        0,
        0,
        0,
        "Nausea improves; hemorrhage and perfusion still require attention."
      ]
    },
    "harms": {
      "aspirin": [
        -9,
        0,
        0,
        0,
        0,
        "Antiplatelet treatment adds bleeding risk without an established indication."
      ],
      "heparin": [
        -15,
        0,
        0,
        0,
        0,
        "Anticoagulation increases risk in the current active bleeding presentation."
      ],
      "nitro": [
        -12,
        0,
        -16,
        0,
        0,
        "Vasodilation worsens hypotension."
      ],
      "furosemide": [
        -10,
        3,
        -10,
        0,
        0,
        "Volume removal worsens circulatory compromise."
      ]
    },
    "goals": [
      "resuscitation",
      "blood",
      "consult"
    ],
    "key": "Recognize internal blood loss, support perfusion, and coordinate definitive hemostasis.",
    "teaching": [
      "Hemorrhagic shock may require action before all laboratory values return.",
      "A response to fluids is temporary support, not proof that bleeding has stopped.",
      "The correct endpoint is an appropriate resuscitation and definitive-care pathway, even if the patient remains ill."
    ],
    "risk": "Treating a transient pressure improvement as definitive control of ongoing blood loss.",
    "goalOptions": {
      "resuscitation": [
        "fluids",
        "fluid_challenge",
        "blood"
      ],
      "blood": [
        "blood"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "resuscitation",
      "blood"
    ],
    "responseFindings": {
      "fluids": {
        "circulation": "Peripheral pulses are stronger after initial support, but repeat perfusion checks remain necessary."
      },
      "fluid_challenge": {
        "circulation": "There is a partial pressure and pulse response; internal bleeding remains suspected."
      }
    },
    "escalation": {
      "time": 130,
      "need": "resuscitation",
      "message": "The patient becomes more light-headed and peripheral pulses weaken.",
      "effects": {
        "sbp": -9,
        "reserve": -7
      }
    },
    "category": "gastrointestinal",
    "categoryLabel": "Abdominal",
    "dispatch": "Dark vomit and near-collapse",
    "title": "Dark vomit and near-collapse",
    "ageGroup": "adult",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "airway",
      "circulation",
      "history",
      "abdomen"
    ],
    "testTargets": [
      "cbc"
    ],
    "sources": [
      {
        "label": "NICE: acute upper gastrointestinal bleeding",
        "url": "https://www.nice.org.uk/guidance/cg141/chapter/Recommendations"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Gastrointestinal blood loss reduces circulating volume and oxygen-carrying capacity. Temporary resuscitation improves circulation while definitive assessment and bleeding control are arranged.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "labChanges": {},
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c16",
    "dx": "Traumatic external hemorrhage with shock",
    "patient": "41-year-old woman",
    "name": "Skyler Reyes",
    "chief": "Heavy bleeding after an industrial injury",
    "arrival": "Arrives with a blood-soaked dressing over a deep thigh wound.",
    "report": "A piece of machinery caused a deep laceration. Bleeding has continued despite an inadequately applied dressing.",
    "history": "No known bleeding disorder or anticoagulant use. No loss of consciousness, chest trauma, or abdominal pain.",
    "exam": {
      "airway": "Patent airway; coherent but increasingly weak speech.",
      "breathing": "Rapid breathing without asymmetric chest movement.",
      "lungs": "Clear equal breath sounds.",
      "circulation": "Rapid weak pulses, delayed refill, and active major bleeding from the right thigh.",
      "neuro": "Awake, anxious, and light-headed; follows commands.",
      "skin": "Pale, cool, and clammy. Blood is saturating the thigh dressing.",
      "chest": "No chest bruising, pain, or asymmetry.",
      "limb": "Deep right-thigh wound with brisk ongoing bleeding. Distal perfusion is present but weak. No retained impaled object."
    },
    "audio": "clear",
    "vitals": {
      "hr": 138,
      "sbp": 82,
      "dbp": 48,
      "rr": 30,
      "spo2": 96,
      "temp": 36.1
    },
    "stability": 52,
    "decline": 0.075,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 127,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 18,
      "bun": 20,
      "cr": 1.1,
      "wbc": 14.0,
      "hgb": 12.6,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 4.8,
      "ph": 7.31,
      "pco2": 37,
      "ketones": 0.2
    },
    "benefits": {
      "hemorrhage_control": [
        35,
        -8,
        6,
        -3,
        0,
        "Effective assisted local bleeding control stops the visible flow. Reassess the dressing and perfusion."
      ],
      "tourniquet": [
        35,
        -8,
        6,
        -3,
        0,
        "The verified extremity-hemorrhage intervention stops the active bleeding. Document and reassess control."
      ],
      "fluids": [
        10,
        -4,
        10,
        -1,
        0,
        "Temporary circulatory support is provided; active bleeding still requires control."
      ],
      "fluid_challenge": [
        8,
        -3,
        7,
        0,
        0,
        "A reassessed bolus supports pressure while the bleeding source is addressed."
      ],
      "blood": [
        10,
        0,
        0,
        0,
        0,
        "A blood-product resuscitation pathway is mobilized."
      ],
      "trauma": [
        9,
        0,
        0,
        0,
        0,
        "The trauma team is engaged for definitive injury assessment."
      ],
      "consult": [
        9,
        0,
        0,
        0,
        0,
        "Urgent trauma-capable support is arranged."
      ],
      "icu": [
        6,
        0,
        0,
        0,
        0,
        "Higher-acuity support is requested."
      ],
      "iv2": [
        2,
        0,
        0,
        0,
        0,
        "Additional vascular access is available."
      ]
    },
    "harms": {
      "nitro": [
        -13,
        0,
        -15,
        0,
        0,
        "Vasodilation worsens blood-loss-related hypotension."
      ],
      "heparin": [
        -14,
        0,
        0,
        0,
        0,
        "Anticoagulation adds risk during uncontrolled traumatic bleeding."
      ],
      "furosemide": [
        -12,
        3,
        -12,
        0,
        0,
        "Volume removal worsens the shock state."
      ]
    },
    "goals": [
      "bleeding_control",
      "consult"
    ],
    "key": "Stop accessible major hemorrhage, reassess control, and coordinate definitive trauma care.",
    "teaching": [
      "Effective bleeding control must address the source; raising the blood pressure alone does not stop ongoing blood loss.",
      "An early hemoglobin value may not reflect the full severity of acute hemorrhage.",
      "After control, repeat perfusion and injury assessment while definitive care proceeds."
    ],
    "risk": "Continuing resuscitation tasks while obvious major external bleeding remains uncontrolled.",
    "goalOptions": {
      "bleeding_control": [
        "hemorrhage_control",
        "tourniquet"
      ],
      "consult": [
        "trauma",
        "consult"
      ]
    },
    "criticalGoals": [
      "bleeding_control"
    ],
    "responseFindings": {
      "hemorrhage_control": {
        "circulation": "Visible bleeding has stopped. Peripheral perfusion remains impaired and needs continued assessment.",
        "skin": "The treated dressing is no longer becoming saturated; skin remains pale and cool.",
        "limb": "The active external flow is controlled. Reassess the intervention, distal findings as appropriate, and any recurrent bleeding."
      },
      "tourniquet": {
        "circulation": "Visible bleeding has stopped. Peripheral perfusion remains impaired and needs continued assessment.",
        "skin": "The treated dressing is no longer becoming saturated; skin remains pale and cool.",
        "limb": "The active external flow is controlled. Reassess the intervention, distal findings as appropriate, and any recurrent bleeding."
      }
    },
    "escalation": {
      "time": 55,
      "need": "bleeding_control",
      "message": "Blood continues to saturate the dressing and the patient becomes more lethargic.",
      "effects": {
        "sbp": -10,
        "reserve": -10
      }
    },
    "category": "trauma",
    "categoryLabel": "Trauma",
    "dispatch": "An injury with ongoing heavy bleeding",
    "title": "An injury with ongoing heavy bleeding",
    "ageGroup": "adult",
    "difficulty": "Foundational",
    "assessmentTargets": [
      "circulation",
      "skin",
      "limb"
    ],
    "testTargets": [],
    "sources": [
      {
        "label": "NICE: major trauma, assessment and initial management",
        "url": "https://www.nice.org.uk/guidance/ng39/chapter/Recommendations"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Ongoing external blood loss reduces venous return and systemic oxygen delivery. Effective source control prevents further loss; it does not instantly replace lost blood volume.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "labChanges": {},
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c17",
    "dx": "Croup with stridor at rest",
    "patient": "3-year-old boy",
    "name": "Leo Morgan",
    "chief": "Noisy breathing and a barking cough",
    "arrival": "Sits on a caregiver’s lap, frightened by separation and breathing noisily.",
    "report": "Two days of a cold followed by a barking cough and worsening noisy breathing tonight.",
    "history": "Previously healthy, approximately 15 kg. No choking event, drooling, known allergen exposure, or prior airway disease.",
    "exam": {
      "airway": "Hoarse voice and inspiratory stridor at rest. Able to swallow; no drooling.",
      "breathing": "Suprasternal and intercostal retractions with rapid breathing.",
      "lungs": "Air entry is bilateral; upper-airway noise is transmitted. No expiratory wheeze.",
      "circulation": "Age-appropriate blood pressure, tachycardia, and palpable peripheral pulses.",
      "neuro": "Awake, interactive with caregiver, and frightened by procedures.",
      "skin": "No urticaria or facial swelling.",
      "chest": "Symmetric chest movement without trauma."
    },
    "audio": "stridor",
    "vitals": {
      "hr": 154,
      "sbp": 94,
      "dbp": 56,
      "rr": 40,
      "spo2": 91,
      "temp": 38.4
    },
    "stability": 58,
    "decline": 0.045,
    "ecg": "tachy",
    "xray": "normal",
    "labs": {
      "glucose": 98,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 23,
      "bun": 11,
      "cr": 0.3,
      "wbc": 10.9,
      "hgb": 11.6,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 1.5,
      "ph": 7.36,
      "pco2": 42,
      "ketones": 0.2
    },
    "benefits": {
      "position": [
        5,
        -4,
        0,
        -2,
        1,
        "The child remains comfortable with the caregiver, reducing agitation and work of breathing."
      ],
      "epi_neb": [
        27,
        3,
        0,
        -7,
        4,
        "Stridor and retractions improve after nebulized epinephrine. Observation remains necessary as the effect can wear off."
      ],
      "dexamethasone": [
        13,
        0,
        0,
        0,
        0,
        "Corticosteroid treatment is initiated; its anti-inflammatory benefit is delayed."
      ],
      "oxygen": [
        5,
        0,
        0,
        0,
        4,
        "Oxygen is provided with a tolerated delivery approach while minimizing agitation."
      ],
      "consult": [
        8,
        0,
        0,
        0,
        0,
        "Pediatric assessment and a post-treatment observation plan are arranged."
      ],
      "icu": [
        8,
        0,
        0,
        0,
        0,
        "Higher-acuity pediatric support is arranged if deterioration occurs."
      ],
      "advanced_airway": [
        6,
        0,
        0,
        0,
        0,
        "Experienced airway support is alerted while the child is kept calm."
      ],
      "albuterol": [
        0,
        2,
        0,
        0,
        0,
        "The principal obstruction is in the upper airway; this bronchodilator does not relieve the stridor."
      ]
    },
    "harms": {
      "midazolam": [
        -13,
        0,
        -4,
        -4,
        -3,
        "Sedation reduces respiratory reserve without treating the upper-airway narrowing."
      ],
      "decompress": [
        -14,
        3,
        -5,
        1,
        0,
        "There are no findings supporting an invasive chest procedure."
      ]
    },
    "goals": [
      "epi_neb",
      "dexamethasone",
      "consult"
    ],
    "key": "Recognize upper-airway obstruction, minimize agitation, treat it, and observe after initial improvement.",
    "teaching": [
      "Stridor and a barking cough direct attention to the upper airway rather than lower-airway bronchospasm.",
      "Nebulized epinephrine can improve symptoms before corticosteroids have taken effect.",
      "Initial improvement does not eliminate the need for observation and reassessment."
    ],
    "risk": "Repeatedly treating upper-airway stridor as lower-airway wheezing.",
    "goalOptions": {
      "epi_neb": [
        "epi_neb"
      ],
      "dexamethasone": [
        "dexamethasone"
      ],
      "consult": [
        "consult",
        "icu"
      ]
    },
    "criticalGoals": [
      "epi_neb"
    ],
    "responseFindings": {
      "epi_neb": {
        "airway": "Stridor is much quieter at rest; it returns mildly with crying.",
        "breathing": "Retractions are reduced and breathing is easier.",
        "neuro": "More comfortable and interactive with the caregiver."
      }
    },
    "escalation": {
      "time": 105,
      "need": "epi_neb",
      "message": "Stridor and retractions are becoming more pronounced while the child remains awake.",
      "effects": {
        "spo2": -3,
        "reserve": -7
      }
    },
    "category": "pediatric",
    "categoryLabel": "Pediatric",
    "dispatch": "A child with noisy breathing",
    "title": "A child with noisy breathing",
    "ageGroup": "pediatric",
    "difficulty": "Intermediate",
    "assessmentTargets": [
      "airway",
      "breathing",
      "lungs",
      "history"
    ],
    "testTargets": [],
    "sources": [
      {
        "label": "Canadian Paediatric Society: acute management of croup",
        "url": "https://cps.ca/en/documents/position/acute-management-of-croup"
      },
      {
        "label": "SNHD Emergency Medical Care Protocols and Procedure Manual",
        "url": "https://www.southernnevadahealthdistrict.org/programs/emergency-medical-services-trauma-system/regulations-manuals-protocols/"
      }
    ],
    "mechanism": "Inflammatory narrowing in the upper airway causes stridor and increased inspiratory effort. Agitation increases demand; early symptom relief and sustained observation are separate parts of care.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "labChanges": {},
    "responseVitals": {},
    "reassessmentTargets": []
  },
  {
    "id": "c18",
    "dx": "Stable isolated closed ankle fracture",
    "patient": "27-year-old woman",
    "name": "Alex Harper",
    "chief": "Ankle pain after a misstep",
    "arrival": "Sits comfortably except when the injured ankle is moved.",
    "report": "Twisted the left ankle stepping off a curb. No fall onto the head, syncope, or other injury.",
    "history": "Previously healthy. No analgesia yet. No reported acetaminophen allergy or liver disease.",
    "exam": {
      "airway": "Airway patent; normal speech.",
      "breathing": "Unlabored breathing.",
      "lungs": "Clear equal breath sounds.",
      "circulation": "Normal peripheral perfusion with palpable dorsalis pedis pulse on the injured side.",
      "neuro": "Alert and oriented. Toe movement and distal sensation are intact.",
      "skin": "Swelling and bruising around the left ankle; skin remains closed.",
      "chest": "No chest injury or pain.",
      "limb": "Tender swollen left ankle with mild deformity. Skin is intact; dorsalis pedis pulse, toe sensation, and gentle toe movement are preserved."
    },
    "audio": "clear",
    "vitals": {
      "hr": 94,
      "sbp": 132,
      "dbp": 78,
      "rr": 18,
      "spo2": 99,
      "temp": 36.8
    },
    "stability": 84,
    "decline": 0,
    "ecg": "normal",
    "xray": "normal",
    "labs": {
      "glucose": 104,
      "na": 139,
      "k": 4.1,
      "cl": 103,
      "co2": 24,
      "bun": 16,
      "cr": 1.0,
      "wbc": 8.5,
      "hgb": 13.5,
      "troponin": 0.01,
      "bnp": 45,
      "lactate": 1.4,
      "ph": 7.4,
      "pco2": 40,
      "ketones": 0.2
    },
    "benefits": {
      "acetaminophen": [
        7,
        -3,
        0,
        0,
        0,
        "Oral analgesia is provided after checking relevant contraindications. Reassess pain and function."
      ],
      "fentanyl": [
        7,
        -3,
        -2,
        0,
        0,
        "Titrated analgesia reduces pain; continue respiratory and perfusion surveillance."
      ],
      "morphine": [
        7,
        -3,
        -3,
        0,
        0,
        "Analgesia reduces pain; monitor for adverse effects."
      ],
      "ketamine": [
        7,
        0,
        0,
        0,
        0,
        "The verified analgesia module reduces pain; ongoing reassessment remains necessary."
      ],
      "splint": [
        9,
        -2,
        0,
        0,
        0,
        "The ankle is supported and immobilized. Repeat distal neurovascular assessment."
      ],
      "consult": [
        4,
        0,
        0,
        0,
        0,
        "Appropriate injury follow-up is coordinated."
      ],
      "iv": [
        0,
        0,
        0,
        0,
        0,
        "Vascular access is available if needed but is not required for this stable oral-analgesia pathway."
      ],
      "oxygen": [
        0,
        0,
        0,
        0,
        0,
        "The patient is not hypoxemic; routine oxygen offers no meaningful benefit."
      ],
      "fluids": [
        0,
        0,
        0,
        0,
        0,
        "No circulatory indication for a fluid bolus is apparent."
      ]
    },
    "harms": {
      "tourniquet": [
        -9,
        0,
        0,
        0,
        0,
        "There is no uncontrolled hemorrhage to justify restricting limb circulation."
      ],
      "decompress": [
        -14,
        3,
        -4,
        0,
        0,
        "No chest pathology supports an invasive thoracic intervention."
      ],
      "midazolam": [
        -7,
        0,
        -3,
        -2,
        -1,
        "Sedation is unnecessary for the current stable injury and adds avoidable risk."
      ]
    },
    "goals": [
      "splint",
      "analgesia"
    ],
    "key": "Assess the injury and distal function, provide proportionate pain relief, immobilize, and reassess.",
    "teaching": [
      "Some cases remain stable throughout and require careful, proportionate care.",
      "Check distal perfusion, sensation, and movement before and after immobilization.",
      "A stable painful injury does not automatically require IV medication, fluids, or resuscitation interventions."
    ],
    "risk": "Escalating to unnecessary resuscitation procedures or omitting a repeat distal examination.",
    "limbXray": "Left ankle radiographs show an isolated distal fibular fracture with maintained ankle alignment. No open injury is present. Immobilization, analgesia, and an appropriate orthopedic follow-up plan are needed.",
    "goalOptions": {
      "splint": [
        "splint"
      ],
      "analgesia": [
        "acetaminophen",
        "fentanyl",
        "morphine",
        "ketamine"
      ]
    },
    "criticalGoals": [],
    "responseFindings": {
      "splint": {
        "limb": "The ankle is immobilized and better supported. Distal pulse, toe sensation, and gentle toe movement remain intact.",
        "skin": "Skin remains intact beneath the support; no new pressure injury is evident.",
        "neuro": "Alert, with preserved distal toe sensation and movement."
      },
      "acetaminophen": {
        "limb": "Pain at rest is lower after the modeled analgesic response; focal ankle tenderness persists."
      },
      "fentanyl": {
        "limb": "Pain is reduced, but the injury remains tender. Distal pulse and sensation are unchanged."
      },
      "morphine": {
        "limb": "Pain is reduced; distal perfusion and sensation remain intact."
      },
      "ketamine": {
        "limb": "Pain is reduced while the limb remains injured. Repeat distal findings and observe for treatment effects."
      }
    },
    "reassessmentTargets": [
      "limb"
    ],
    "category": "injury",
    "categoryLabel": "Minor injury",
    "dispatch": "An ankle injury after a misstep",
    "title": "An ankle injury after a misstep",
    "ageGroup": "adult",
    "difficulty": "Foundational",
    "assessmentTargets": [
      "limb",
      "circulation",
      "neuro",
      "history"
    ],
    "testTargets": [
      "limb_xray"
    ],
    "sources": [
      {
        "label": "NICE: fractures, non-complex assessment and management",
        "url": "https://www.nice.org.uk/guidance/ng38/chapter/Recommendations"
      }
    ],
    "mechanism": "A localized closed fracture causes pain and swelling without systemic physiologic compromise in this encounter. Management emphasizes analgesia, support, and preserved distal function.",
    "careSetting": "Emergency department",
    "modelLimitations": "Fictional educational case. Changes in vital signs, laboratory values, and response timing are authored approximations; medication choices contain no real-world doses.",
    "labChanges": {},
    "responseVitals": {}
  }
];
