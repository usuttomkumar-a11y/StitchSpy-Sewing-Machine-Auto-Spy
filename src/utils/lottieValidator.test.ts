import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidLottieJson } from './lottieValidator';

const validLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 60,
  w: 400,
  h: 300,
  layers: [{ ty: 4, ip: 0, op: 60, ks: {} }],
};

test('accepts a structurally valid Lottie JSON', () => {
  assert.deepEqual(isValidLottieJson(validLottie), { ok: true });
});

test('rejects non-object payloads', () => {
  assert.equal(isValidLottieJson(null).ok, false);
  assert.equal(isValidLottieJson([1, 2]).ok, false);
  assert.equal(isValidLottieJson('{"v":"5.0"}').ok, false);
});

test('rejects missing version / bad framerate', () => {
  assert.equal(isValidLottieJson({ ...validLottie, v: undefined }).ok, false);
  assert.equal(isValidLottieJson({ ...validLottie, fr: 0 }).ok, false);
  assert.equal(isValidLottieJson({ ...validLottie, fr: '30' }).ok, false);
});

test('rejects empty layers and inverted frame range', () => {
  assert.equal(isValidLottieJson({ ...validLottie, layers: [] }).ok, false);
  assert.equal(isValidLottieJson({ ...validLottie, layers: undefined }).ok, false);
  assert.equal(isValidLottieJson({ ...validLottie, ip: 60, op: 0 }).ok, false);
});

test('rejects an error page or arbitrary JSON masquerading as Lottie', () => {
  assert.equal(isValidLottieJson({ error: 'not found', layers: 3 }).ok, false);
});
