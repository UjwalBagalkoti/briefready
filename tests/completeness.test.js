import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('multiple features and their qualifiers survive vague wording', () => {
  const result = analyze('Build a modern website with search by name and filtering by price.');
  assert.match(result.brief.features, /search by name/i);
  assert.match(result.brief.features, /filtering by price/i);
  assert.ok(result.checklist.some(item => /search by name/i.test(item.text)));
  assert.ok(result.checklist.some(item => /filtering by price/i.test(item.text)));
});

test('contradictory feature instructions require a client decision', () => {
  const result = analyze('Include search. Do not include search.');
  assert.equal(result.brief.features, 'To be confirmed');
  assert.ok(result.findings.some(f => f.conflict));
  assert.match(result.questions[0].text, /included or excluded/);
  assert.ok(!result.checklist.some(item => /search/i.test(item.text)));
});

test('an explicit exclusion stays out of the deliverables checklist', () => {
  const result = analyze('Do not include search. Include filtering.');
  assert.match(result.brief.constraints, /Do not include search/);
  assert.match(result.brief.features, /filtering/);
  assert.doesNotMatch(result.brief.features, /search/);
});

test('a comma separates an exclusion from a positive instruction', () => {
  const result = analyze('Exclude search, include filtering.');
  assert.match(result.brief.constraints, /Exclude search/);
  assert.match(result.brief.features, /filtering/);
  assert.doesNotMatch(result.brief.features, /search/);
});

test('evidence offsets remain exact for each extracted feature', () => {
  const result = analyze('Build a modern site with search by name and filtering by price.');
  for (const finding of result.findings.filter(f => f.quote)) {
    assert.equal(result.source.slice(finding.start, finding.end), finding.quote);
  }
});

test('conflicting project deadlines are not silently confirmed', () => {
  const result = analyze('The deadline is Friday. The deadline is Monday.');
  assert.equal(result.brief.deadline, 'To be confirmed');
  assert.match(result.questions[0].text, /different project deadlines/);
});

test('generic feature headings do not become deliverables', () => {
  const result = analyze('Features: search and filtering.');
  assert.doesNotMatch(result.brief.features, /Features:/);
  assert.match(result.brief.features, /search/);
  assert.match(result.brief.features, /filtering/);
});
