import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('different days in the same month are conflicting launch dates', () => {
  const r = analyze('The launch date is May 12, 2027. The launch date is May 19, 2027.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.match(r.questions[0].text, /different launch dates/i);
});

test('different years on the same date remain distinct', () => {
  const r = analyze('The deadline is May 12, 2027. The deadline is May 12, 2028.');
  assert.equal(r.brief.deadline, 'To be confirmed');
});

test('an explicitly restored feature supersedes its removal', () => {
  const r = analyze('Include search. Remove search. Include search again.');
  assert.match(r.brief.features, /search/i);
  assert.doesNotMatch(r.brief.constraints, /remove search/i);
});

test('an unfamiliar restored feature has no stale exclusion or question', () => {
  const r = analyze('Include a wishlist. Remove the wishlist. Include the wishlist again.');
  assert.equal(r.brief.constraints, 'To be confirmed');
  assert.ok(r.questions.some(q => /wishlist/i.test(q.text)));
  assert.ok(!r.questions.some(q => /wishlist again/i.test(q.text)));
});

test('conditional responsibilities remain unconfirmed', () => {
  const r = analyze('The client will provide copy unless the designer needs to write it.');
  assert.equal(r.brief.responsibilities, 'To be confirmed');
  assert.equal(r.brief.content, 'To be confirmed');
});

test('conditional feature requests remain out of the checklist', () => {
  const r = analyze('Include search if the budget allows.');
  assert.ok(!r.checklist.some(c => /search/i.test(c.text)));
});

test('hosting budget ownership needs clarification', () => {
  const r = analyze('Budget is €2,000 including hosting, but the client pays for hosting.');
  assert.equal(r.brief.constraints, 'To be confirmed');
  assert.match(r.questions[0].text, /budget include hosting paid for by the client/i);
});

test('unfamiliar exclusions do not generate feature questions', () => {
  const r = analyze('Do not include a wishlist or inventory management.');
  assert.match(r.brief.constraints, /exclude wishlist/i);
  assert.match(r.brief.constraints, /exclude inventory management/i);
  assert.ok(!r.questions.some(q => /what should.*(?:wishlist|inventory management)/i.test(q.text)));
});

test('accessibility requirements are constraints, not deliverables', () => {
  const r = analyze('The site must support screen readers and keyboard navigation.');
  assert.equal(r.brief.deliverables, 'To be confirmed');
  assert.match(r.brief.constraints, /screen readers and keyboard navigation/i);
  assert.equal(r.checklist.length, 0);
});
