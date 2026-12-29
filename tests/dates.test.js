import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../engine.js';

test('ISO and written dates refer to the same day', () => {
  const r = analyze('The deadline is May 12, 2027. The deadline is 2027-05-12.');
  assert.ok(!r.findings.some(f => f.conflict));
  assert.match(r.brief.deadline, /2027-05-12/);
  assert.equal(r.findings.filter(f => f.field === 'deadline' && f.status === 'Confirmed').length, 1);
});

test('day-first and month-first dates normalize together', () => {
  const r = analyze('The launch date is 12 May 2027. The launch date is May 12, 2027.');
  assert.ok(!r.findings.some(f => f.conflict));
});

test('an incomplete date yields to a compatible complete date', () => {
  const r = analyze('The launch date is May 12. The launch date is May 12, 2027.');
  assert.match(r.brief.deadline, /May 12, 2027/);
  assert.equal(r.findings.filter(f => f.field === 'deadline' && f.status === 'Confirmed').length, 1);
  assert.ok(!r.findings.some(f => f.conflict));
});

test('an explicit date correction supersedes the earlier date', () => {
  const r = analyze('The launch date is May 12, 2027. Actually, the launch date is May 19, 2027.');
  assert.match(r.brief.deadline, /May 19, 2027/);
  assert.doesNotMatch(r.brief.deadline, /May 12/);
  assert.ok(!r.findings.some(f => f.conflict));
});

test('a moved deadline replaces the original without changing launch date', () => {
  const r = analyze('The deadline is Friday. The launch date is Monday. The deadline is now Tuesday.');
  assert.match(r.brief.deadline, /Tuesday/);
  assert.match(r.brief.deadline, /Monday/);
  assert.doesNotMatch(r.brief.deadline, /Friday/);
});

test('different complete dates still require clarification', () => {
  const r = analyze('The deadline is 2027-05-12. The deadline is May 19, 2027.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.ok(r.findings.some(f => f.conflict));
});

test('month and year precision is retained', () => {
  const r = analyze('The launch date is May 2027. The launch date is May 2028.');
  assert.equal(r.brief.deadline, 'To be confirmed');
});

test('impossible calendar dates are not confirmed', () => {
  for (const date of ['2027-02-31', '2027-00-12', 'February 29, 2027', 'April 31, 2027']) {
    const r = analyze('The deadline is ' + date + '.');
    assert.equal(r.brief.deadline, 'To be confirmed', date);
    assert.match(r.questions[0].text, /intended calendar date/i);
  }
  assert.match(analyze('The deadline is February 29, 2028.').brief.deadline, /February 29, 2028/);
});

test('update prefixes supersede the previous deadline', () => {
  const r = analyze('The deadline is May 12, 2027. Update: the deadline is May 19, 2027.');
  assert.match(r.brief.deadline, /May 19, 2027/);
  assert.doesNotMatch(r.brief.deadline, /May 12/);
  assert.ok(!r.findings.some(f => f.conflict));
});

test('an invalid correction does not leave the old date confirmed', () => {
  const r = analyze('The deadline is May 12, 2027. Update: the deadline is 2027-02-31.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.ok(r.findings.some(f => f.superseded));
});

test('incomparable date descriptions require a full date', () => {
  const r = analyze('The deadline is May. The deadline is Friday.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.match(r.questions[0].text, /full date/i);
});

test('a weekday inconsistent with a full date is invalid', () => {
  const r = analyze('The deadline is Friday, May 12, 2027.');
  assert.equal(r.brief.deadline, 'To be confirmed');
  assert.ok(r.findings.some(f => f.invalidDate));
});
