import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('independent clauses retain separate evidence and uncertainty', () => {
  const result = analyze('The client will provide the logo, but the deadline is undecided.');
  assert.match(result.brief.responsibilities, /client will provide/);
  assert.equal(result.brief.deadline, 'To be confirmed');
  assert.ok(result.findings.some(f => f.field === 'deadline' && f.status === 'Unclear'));
  for (const f of result.findings.filter(f => f.quote)) {
    assert.equal(result.source.slice(f.start, f.end), f.quote);
  }
});

test('a deadline label without a date is not a confirmed timeline', () => {
  const result = analyze('The deadline still needs discussion.');
  assert.equal(result.brief.deadline, 'To be confirmed');
  assert.ok(result.findings.some(f => f.field === 'deadline' && f.status === 'Unclear'));
});

test('explicit date and duration remain available', () => {
  assert.match(analyze('Launch date is 2027-03-15.').brief.deadline, /2027-03-15/);
  assert.match(analyze('Deliver within 3 weeks.').brief.deadline, /3 weeks/);
});

test('unclear wording does not also create a missing finding for the same field', () => {
  const result = analyze('We need it ASAP.');
  const findings = result.findings.filter(f => f.field === 'deadline' && f.label !== 'Vague wording');
  assert.ok(findings.some(f => f.status === 'Unclear'));
  assert.ok(!findings.some(f => f.status === 'Missing'));
});

test('questions prioritize scope and include relevant excerpts', () => {
  const result = analyze('Maybe build an app. Delivery should be soon.');
  assert.match(result.questions[0].text, /deliverables/);
  assert.ok(result.questions.some(q => q.text.includes('Maybe build an app')));
});

test('qualitative wording does not erase an explicit date or feature', () => {
  const result = analyze('Build a modern website with search by Friday.');
  assert.match(result.brief.deadline, /Friday/);
  assert.match(result.brief.features, /search/);
  assert.ok(result.findings.some(f => f.label === 'Vague wording' && f.status === 'Unclear'));
});
