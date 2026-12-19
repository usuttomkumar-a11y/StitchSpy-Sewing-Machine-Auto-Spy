import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterErrorCodesByBrand,
  findErrorCodeMatch,
  isSafetyUnlockReady,
  normalizeErrorCode,
} from './errorSolver';
import { CONTROL_BOX_BRANDS, ERROR_CODES } from '../data/errorCodes';

test('ERROR_CODES ships at least 15 realistic error codes across required brands', () => {
  assert.ok(ERROR_CODES.length >= 15, `Expected >= 15 error codes, got ${ERROR_CODES.length}`);
  assert.equal(CONTROL_BOX_BRANDS.length, 6);
  assert.ok(filterErrorCodesByBrand(ERROR_CODES, 'ho-hsing').length >= 4);
  assert.ok(filterErrorCodesByBrand(ERROR_CODES, 'ism').length >= 3);
  assert.ok(filterErrorCodesByBrand(ERROR_CODES, 'jack').length >= 3);
  assert.ok(filterErrorCodesByBrand(ERROR_CODES, 'juki').length >= 3);
});

test('normalizeErrorCode handles hyphens, spaces, and lowercase input', () => {
  assert.equal(normalizeErrorCode('e-07'), 'E07');
  assert.equal(normalizeErrorCode(' err 02 '), 'ERR02');
  assert.equal(normalizeErrorCode('E001'), 'E001');
});

test('findErrorCodeMatch resolves brand-scoped codes and aliases accurately', () => {
  const hh = findErrorCodeMatch(ERROR_CODES, 'ho-hsing', 'e07');
  assert.equal(hh?.id, 'hh-e07');

  const ism = findErrorCodeMatch(ERROR_CODES, 'ism', 'Err-02');
  assert.equal(ism?.id, 'ism-err02');

  const jack = findErrorCodeMatch(ERROR_CODES, 'jack', 'e-15');
  assert.equal(jack?.id, 'jack-e15');

  const juki = findErrorCodeMatch(ERROR_CODES, 'juki', 'E001');
  assert.equal(juki?.id, 'juki-e01');

  assert.equal(findErrorCodeMatch(ERROR_CODES, 'juki', 'E999'), null);
});

test('isSafetyUnlockReady requires countdown 0 AND all 3 boxes checked', () => {
  assert.equal(isSafetyUnlockReady(5, [true, true, true]), false);
  assert.equal(isSafetyUnlockReady(1, [true, true, true]), false);
  assert.equal(isSafetyUnlockReady(0, [true, true, false]), false);
  assert.equal(isSafetyUnlockReady(0, [false, false, false]), false);
  assert.equal(isSafetyUnlockReady(0, [true, true, true]), true);
});
