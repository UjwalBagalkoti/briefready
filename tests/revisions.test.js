import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('a later removal supersedes earlier inclusion without leaking into deliverables', () => {
  const result = analyze('Build a website with search. Actually, remove search from the first release.');
  assert.doesNotMatch(result.brief.deliverables, /search/i);
  assert.equal(result.brief.features, 'To be confirmed');
  assert.match(result.brief.constraints, /remove search/i);
  assert.ok(result.findings.some(f => f.superseded));
  assert.ok(!result.checklist.some(item => /search/i.test(item.text)));
});

test('a later explicit inclusion can supersede an exclusion', () => {
  const result = analyze('Do not include search. Actually, include search.');
  assert.match(result.brief.features, /search/i);
  assert.equal(result.brief.constraints, 'To be confirmed');
  assert.ok(result.findings.some(f => f.superseded));
});

test('confirmed and tentative clauses retain separate evidence', () => {
  const result = analyze('The client will provide the logo but might provide photos.');
  assert.match(result.brief.responsibilities, /client will provide the logo/i);
  assert.doesNotMatch(result.brief.responsibilities, /might/i);
  assert.match(result.brief.content, /logo/i);
  assert.ok(result.findings.some(f => f.status === 'Unclear' && /might provide photos/i.test(f.quote)));
});

test('optional and required versions of a feature need clarification', () => {
  const result = analyze('Search is optional. Include search.');
  assert.equal(result.brief.features, 'To be confirmed');
  assert.match(result.questions[0].text, /required.*optional/i);
  assert.ok(!result.checklist.some(item => /search/i.test(item.text)));
});

test('client copy is recognized as content', () => {
  const result = analyze('The client will supply the copy.');
  assert.match(result.brief.content, /copy/i);
  assert.match(result.brief.responsibilities, /client will supply/i);
});

test('mixed inclusion and exclusion clauses remain separate', () => {
  const result = analyze('Include search, not filtering.');
  assert.match(result.brief.features, /search/i);
  assert.doesNotMatch(result.brief.features, /filtering/i);
  assert.match(result.brief.constraints, /not filtering/i);
});

test('revision evidence offsets match the original text', () => {
  const result = analyze('Build a website with search. Actually, remove search from the first release.');
  for (const finding of result.findings.filter(f => f.quote)) {
    assert.equal(result.source.slice(finding.start, finding.end), finding.quote);
  }
});

test('replacement instructions remove the old feature and keep the new one', () => {
  const result = analyze('Include search. Replace search with filtering.');
  assert.doesNotMatch(result.brief.features, /search/i);
  assert.match(result.brief.features, /filtering/i);
  assert.match(result.brief.constraints, /replace search/i);
});

test('instead-of clauses preserve the replacement', () => {
  const result = analyze('Instead of search, use filtering.');
  assert.doesNotMatch(result.brief.features, /search/i);
  assert.match(result.brief.features, /filtering/i);
});

test('a user action to remove history is not a scope correction', () => {
  const result = analyze('Users can remove search history.');
  assert.match(result.brief.features, /search history/i);
  assert.doesNotMatch(result.brief.constraints, /remove search/i);
});
