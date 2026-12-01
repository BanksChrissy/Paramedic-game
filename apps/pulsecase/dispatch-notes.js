/* Pre-arrival wording for reports that otherwise contain bedside measurements,
 * rhythm interpretation, examined findings, or arrival-relative narration.
 * These notes only restate information already authored in the case's dispatch,
 * chief complaint, and incoming report. The clinical case records are unchanged.
 * Clean reports use their original wording through PulseDispatch.notesFor(). */
(function () {
  'use strict';
  const notes = {
    c1: {
      report: 'Severe breathlessness is reported at home. Family describes several nights of needing extra pillows.'
    },
    c11: {
      report: 'A partner witnessed an abrupt change in speech and arm strength.'
    },
    c12: {
      report: 'Family reports abrupt weakness with headache and vomiting. No fall or other trauma is reported.'
    },
    c13: {
      report: 'Witnesses estimate approximately six minutes of continuous seizure activity without recovery.'
    },
    c16: {
      report: 'Machinery caused a deep laceration. Heavy bleeding has continued despite an applied dressing.'
    },
    med02: {
      report: 'Breathing has deteriorated rapidly over approximately twenty minutes.'
    },
    med07: {
      report: 'Vomiting occurred during procedural sedation about an hour earlier. Cough and breathlessness are now reported.'
    },
    med13: {
      report: 'A severe abdominal infection was treated yesterday. Breathing has become more difficult during the illness.'
    },
    med19: {
      report: 'A rapid heartbeat began about ten minutes ago and is associated with near-fainting.'
    },
    med20: {
      report: 'Near-fainting occurred while standing. A very slow pulse is reported.'
    },
    med21: {
      report: 'A brief collapse was followed by persistent profound weakness.'
    },
    med23: {
      report: 'A fast, regular heartbeat has persisted since this morning.'
    },
    med24: {
      report: 'Recurrent faintness is associated with an irregular heartbeat. Symptoms are continuing.'
    },
    med30: {
      report: 'Severe headache is accompanied by blurred vision and increasing confusion.'
    },
    med36: {
      report: 'A witnessed generalized shaking episode lasted approximately two minutes and has stopped. The patient is now drowsy.'
    },
    med55: {
      headline: 'Vomiting and weakness',
      complaint: 'Vomiting and weakness',
      report: 'Vomiting during a gastrointestinal illness has prevented the patient from retaining usual steroid doses.'
    },
    mix07: {
      complaint: 'Sudden severe abdominal pain with vomiting',
      report: 'Severe abdominal pain began abruptly about one hour ago and is associated with repeated vomiting.'
    },
    mix23: {
      report: 'A restrained driver reports increasing abdominal pain and near-fainting after a side-impact collision.'
    },
    mix31: {
      headline: 'Penetrating chest injury with collapse'
    },
    mix36: {
      complaint: 'Neck pain and limb weakness after a fall'
    },
    mix44: {
      report: 'A small neck wound is associated with increasing swelling and a changing voice.'
    },
    mix58: {
      complaint: 'Dizziness and vomiting after a possible medication error'
    },
    mix64: {
      headline: 'Collapse after rescue from a building fire'
    },
    sp27: {
      headline: 'A newborn has feeding and breathing difficulties',
      report: 'Poor feeding, fast breathing, and gray color have developed over several hours.'
    },
    res02: {
      headline: 'Collapse after a racing heartbeat',
      complaint: 'Collapse after palpitations and dizziness'
    },
    res03: {
      report: 'Progressively worsening breathlessness was followed by unresponsiveness.'
    },
    res05: {
      headline: 'Pulse returned; patient remains unresponsive',
      complaint: 'Unresponsive after a reported return of circulation'
    }
  };
  for (const value of Object.values(notes)) Object.freeze(value);
  window.PULSE_DISPATCH_NOTES = Object.freeze(notes);
})();
