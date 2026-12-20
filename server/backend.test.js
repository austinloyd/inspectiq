import assert from 'node:assert/strict';
import test from 'node:test';
import Defect from './Defect.js';
import Inspection from './Inspection.js';
import PCB from './PCB.js';
import User from './User.js';
import { csvCell, dateFilter } from './reports.js';

test('CSV cells quote delimiters and double quotes', () => {
  assert.equal(csvCell('PCB, "A"'), '"PCB, ""A"""');
});

test('CSV cells neutralize formulas after leading whitespace and control characters', () => {
  assert.equal(csvCell('=1+1'), '"\'=1+1"');
  assert.equal(csvCell('\n=1+1'), '"\'\n=1+1"');
  assert.equal(csvCell('\t@SUM(A1:A2)'), '"\'\t@SUM(A1:A2)"');
});

test('date filters accept valid calendar dates and reject invalid dates', () => {
  assert.equal(dateFilter('2026-12-21', 'from').toISOString(), '2026-12-21T00:00:00.000Z');
  assert.throws(() => dateFilter('2026-02-30', 'from'), /not a valid date/);
  assert.throws(() => dateFilter('not-a-date', 'to'), /YYYY-MM-DD/);
});

test('user password and role fields have secure schema defaults', () => {
  assert.equal(User.schema.path('password').options.select, false);
  assert.deepEqual(User.schema.path('role').enumValues, ['inspector', 'supervisor', 'admin']);
});

test('inspection and defect schemas enforce classification and severity values', () => {
  assert.deepEqual(Inspection.schema.path('result').enumValues, ['pending', 'OK', 'NG']);
  assert.deepEqual(Defect.schema.path('severity').enumValues, ['low', 'medium', 'high', 'critical']);
  assert.equal(PCB.schema.path('serialNumber').options.unique, true);
});
