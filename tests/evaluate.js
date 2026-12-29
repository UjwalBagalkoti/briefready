import { analyze } from '../engine.js';
import { cases } from './review-cases.js';
import { challengeCases } from './challenge-cases.js';

const names = { C: 'Confirmed', U: 'Unclear', M: 'Missing' };
const priority = ['Confirmed', 'Unclear', 'Missing'];
function evaluate(rows) {
const results = rows.map(([field, expected, text]) => {
  const findings = analyze(text).findings.filter(f => f.field === field && f.label !== 'Vague wording');
  const actual = priority.find(status => findings.some(f => f.status === status)) || 'Missing';
  return { field, expected: names[expected], actual, text, correct: actual === names[expected] };
});
const fields = [...new Set(results.map(r => r.field))];
return {
  description: 'Synthetic, manually labeled, single-field classification evaluation. Not a real-user accuracy estimate.',
  total: results.length,
  correct: results.filter(r => r.correct).length,
  accuracy: Number((100 * results.filter(r => r.correct).length / results.length).toFixed(1)),
  byField: Object.fromEntries(fields.map(field => {
    const rows = results.filter(r => r.field === field);
    return [field, { correct: rows.filter(r => r.correct).length, total: rows.length }];
  })),
  errors: results.filter(r => !r.correct)
};
}
console.log(JSON.stringify({ labeledSuite: evaluate(cases), challengeSuite: evaluate(challengeCases) }, null, 2));
