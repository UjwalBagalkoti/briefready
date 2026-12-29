import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('search qualifiers retain alternatives within a feature', () => {
  const r = analyze('Build a website with search by name and SKU.');
  assert.match(r.brief.features, /search by name and SKU/i);
});

test('mixed responsibility keeps the confirmed part', () => {
  const r = analyze('The client will provide the logo but not the photos.');
  assert.match(r.brief.responsibilities, /client will provide the logo/i);
  assert.doesNotMatch(r.brief.responsibilities, /photos/i);
  assert.ok(r.findings.some(f => f.status === 'Unclear' && /not the photos/i.test(f.quote)));
});

test('different phases do not create a false scope conflict', () => {
  const r = analyze('Include search in phase one. Search is optional in phase two.');
  assert.match(r.brief.features, /search in phase one/i);
  assert.ok(!r.findings.some(f => f.conflict));
  assert.ok(r.findings.some(f => f.phase === '2' && f.status === 'Unclear'));
  assert.ok(r.questions.some(q => /search.*phase 2/i.test(q.text)));
  assert.ok(!r.questions.some(q => /first release/i.test(q.text)));
});

test('alternative deadlines remain unconfirmed', () => {
  const r = analyze('The deadline is Friday or Monday.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.ok(r.findings.some(f => /Several dates/.test(f.note)));
});

test('file formats remain attached to their actions', () => {
  const r = analyze('Build a site with CSV export and PDF download.');
  assert.match(r.brief.features, /CSV export/i);
  assert.match(r.brief.features, /PDF download/i);
});

test('a uniquely referenced rejection removes the prior feature', () => {
  const r = analyze('Include search. The client decided against it.');
  assert.doesNotMatch(r.brief.features, /search/i);
  assert.match(r.brief.constraints, /Exclude search/i);
  assert.ok(r.findings.some(f => f.contextQuote && /Include search/i.test(f.contextQuote)));
});

test('ambiguous references do not silently select a feature', () => {
  const r = analyze('Include search and filtering. The client decided against it.');
  assert.equal(r.brief.features, 'To be confirmed');
  assert.match(r.questions[0].text, /Which feature/i);
});

test('calendar and appointment reminders are recognized', () => {
  const r = analyze('The website needs a calendar and appointment reminders.');
  assert.match(r.brief.features, /calendar/i);
  assert.match(r.brief.features, /appointment reminders/i);
});

test('budget and hosting exclusion are retained separately', () => {
  const r = analyze('Build a site for $2,000, excluding hosting.');
  assert.match(r.brief.constraints, /\$2,000/);
  assert.match(r.brief.constraints, /excluding hosting/i);
});
