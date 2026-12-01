const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const caseFiles = ['cases.js', 'case-authoring.js', 'cases-medical.js', 'cases-injury-toxicology.js', 'cases-special-populations.js', 'cases-resuscitation.js'];
function loadCases(context) {
  for (const file of caseFiles) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  return context.window.PULSE_CASES;
}
module.exports = { caseFiles, loadCases };
