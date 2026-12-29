import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('unfamiliar features are retained for review without being confirmed', () => {
  const r = analyze('We need a website with a wishlist and inventory management.');
  assert.match(r.brief.deliverables, /website/i);
  assert.doesNotMatch(r.brief.deliverables, /wishlist/i);
  assert.deepEqual(r.findings.filter(f => f.label === 'Unrecognized feature').map(f => f.value), ['wishlist', 'inventory management']);
  assert.ok(!r.checklist.some(c => /wishlist/i.test(c.text)));
  assert.ok(r.questions.some(q => /wishlist/i.test(q.text)));
});

test('a mixed list does not confirm an unfamiliar item as part of a known feature', () => {
  const r = analyze('Include search and a wishlist.');
  assert.equal(r.brief.features, 'search');
  assert.ok(r.findings.some(f => f.value === 'wishlist' && f.status === 'Unclear'));
});

test('different search criteria do not conflict', () => {
  const r = analyze('Include search by name. Do not include search by SKU.');
  assert.match(r.brief.features, /search by name/i);
  assert.ok(!r.findings.some(f => f.conflict));
  assert.match(r.brief.constraints, /search by SKU/i);
});

test('matching search criteria still conflict', () => {
  const r = analyze('Include search by name. Do not include search by name.');
  assert.ok(r.findings.some(f => f.conflict));
  assert.doesNotMatch(r.brief.features, /search by name/i);
});

test('a conjunction inside a search qualifier is preserved', () => {
  const r = analyze('Build a website with search by name and SKU.');
  assert.match(r.brief.features, /search by name and SKU/i);
  assert.ok(!r.findings.some(f => f.label === 'Unrecognized feature'));
});

test('approval dependencies are captured as responsibilities', () => {
  const r = analyze('The client must approve the design before development starts.');
  assert.match(r.brief.responsibilities, /approve the design before development/i);
});

test('currency amounts in words and symbols are captured', () => {
  for (const amount of ['5000 euros', '€2,000', '£900', '₹5000', '1200 GBP']) {
    const r = analyze('The limit is ' + amount + '.');
    assert.ok(r.brief.constraints.includes(amount), amount);
  }
  assert.match(analyze('5000 euros for this project.').brief.constraints, /5000 euros/i);
});

test('explicit exclusions do not generate a generic feature question', () => {
  const r = analyze('Include search by name. Do not include search by SKU.');
  assert.ok(!r.questions.some(q => /Which features are required/i.test(q.text)));
});
