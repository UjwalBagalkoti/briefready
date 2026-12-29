import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('a narrower exclusion prevents a combined search criterion from being confirmed', () => {
  const r = analyze('Include search by name and SKU. Exclude search by SKU.');
  assert.ok(!r.checklist.some(c => /SKU/i.test(c.text)));
  assert.ok(r.findings.some(f => f.conflict));
  assert.match(r.brief.constraints, /exclude search by SKU/i);
});

test('removing an unfamiliar feature clears its clarification question', () => {
  const r = analyze('Include a wishlist. Actually, remove the wishlist.');
  assert.ok(!r.questions.some(q => /what should.*wishlist/i.test(q.text)));
  assert.ok(!r.checklist.some(c => /wishlist/i.test(c.text)));
  assert.match(r.brief.constraints, /exclude wishlist/i);
});

test('a rejected unfamiliar feature does not retain an open question', () => {
  const r = analyze('Include a wishlist. The client decided against it.');
  assert.ok(!r.questions.some(q => /what should.*wishlist/i.test(q.text)));
  assert.match(r.brief.constraints, /exclude wishlist/i);
});

test('hosting included in a budget is not a feature', () => {
  const r = analyze('The budget is €2,000 including hosting.');
  assert.ok(!r.findings.some(f => f.field === 'features' && f.value === 'hosting'));
  assert.ok(!r.questions.some(q => /what should.*hosting/i.test(q.text)));
  assert.match(r.brief.constraints, /hosting/i);
});

test('feature modifiers survive in the checklist', () => {
  const r = analyze('Include an appointment calendar and automatic reminders.');
  assert.ok(r.checklist.some(c => /appointment calendar/i.test(c.text)));
  assert.ok(r.checklist.some(c => /automatic reminders/i.test(c.text)));
});

test('separate responsibilities remain readable in the draft', () => {
  const r = analyze('The client will provide photos, but the designer must write the copy.');
  assert.match(r.brief.responsibilities, /photos\. The designer must write the copy/i);
});

test('launch and delivery dates are kept as separate statements', () => {
  const r = analyze('The launch date is Friday. The deadline is Monday.');
  assert.ok(!r.findings.some(f => f.conflict));
  assert.match(r.brief.deadline, /Friday.*Monday/i);
});

test('conflicting launch dates request the right clarification', () => {
  const r = analyze('The launch date is Friday. The launch date is Monday.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.match(r.questions[0].text, /different launch dates/i);
});
