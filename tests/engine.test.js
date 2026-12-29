import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, derive, exportText } from '../engine.js';

test('empty input has no fabricated findings', () => {
  assert.equal(analyze('  ').findings.length, 0);
});

test('vague descriptions remain unresolved and retain the original evidence', () => {
  const result = analyze('Build a modern website quickly.');
  assert.ok(result.findings.some(f => f.status === 'Unclear' && f.quote.includes('modern')));
  assert.match(result.brief.deliverables, /website/);
  assert.doesNotMatch(result.brief.deliverables, /modern|quickly/);
  assert.equal(result.brief.deadline, 'To be confirmed');
  assert.ok(result.questions.some(q => q.text.includes('measurable')));
});

test('explicit details populate the brief and checklist', () => {
  const result = analyze('Build a website. Include a booking form. The client will provide photos. Delivery is due by Friday.');
  assert.match(result.brief.deliverables, /website/);
  assert.match(result.brief.features, /booking/);
  assert.match(result.brief.responsibilities, /client will/);
  assert.match(result.brief.deadline, /Friday/);
  assert.ok(result.checklist.length >= 2);
});

test('tentative and negative statements are not silently confirmed', () => {
  const result = analyze('Maybe include checkout. Do not include login.');
  assert.equal(result.brief.features, 'To be confirmed');
  assert.ok(result.findings.some(f => f.status === 'Unclear'));
});

test('each quoted finding points to the exact source span', () => {
  const result = analyze('Build a website. Include search; the client will provide images.');
  for (const f of result.findings.filter(f => f.quote)) {
    assert.equal(result.source.slice(f.start, f.end), f.quote);
  }
});

test('questions and export reflect reviewed edits', () => {
  const result = analyze('Build a website.');
  result.brief.deadline = 'To be confirmed by client';
  result.checklist[0].done = true;
  const text = exportText(result);
  assert.match(text, /\[x\]/);
  assert.match(text, /To be confirmed by client/);
  assert.match(text, /Client questions/);
});

test('derived output excludes unconfirmed findings', () => {
  const result = derive([
    { field: 'features', status: 'Unclear', quote: 'Maybe include search' },
    { field: 'deliverables', status: 'Confirmed', value: 'website', quote: 'Build a website' }
  ]);
  assert.equal(result.brief.features, 'To be confirmed');
  assert.equal(result.brief.deliverables, 'website');
  assert.equal(result.checklist.length, 1);
});
