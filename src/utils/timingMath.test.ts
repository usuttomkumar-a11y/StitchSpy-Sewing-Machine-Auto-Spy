import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSimulationState,
  formatAngle,
  getCrankPhase,
  isAngleInWindow,
  normalizeAngle,
  searchMachines,
} from './timingMath';
import { MACHINES } from '../data/machines';

test('normalizeAngle wraps negative and overflow angles into [0, 360)', () => {
  assert.equal(normalizeAngle(0), 0);
  assert.equal(normalizeAngle(360), 0);
  assert.equal(normalizeAngle(450), 90);
  assert.equal(normalizeAngle(-30), 330);
});

test('isAngleInWindow handles standard and wrap-around timing windows', () => {
  assert.equal(isAngleInWindow(210, [195, 225]), true);
  assert.equal(isAngleInWindow(180, [195, 225]), false);
  // wrap-around TDC window
  assert.equal(isAngleInWindow(350, [345, 25]), true);
  assert.equal(isAngleInWindow(10, [345, 25]), true);
  assert.equal(isAngleInWindow(180, [345, 25]), false);
});

test('getCrankPhase returns accurate mechanical phase labels', () => {
  assert.equal(getCrankPhase(0), 'tdc');
  assert.equal(getCrankPhase(90), 'downstroke');
  assert.equal(getCrankPhase(180), 'bdc');
  assert.equal(getCrankPhase(210), 'catching');
  assert.equal(getCrankPhase(300), 'upstroke');
});

test('computeSimulationState reflects optimal vs ±0.5mm wrong timing', () => {
  const optimal = computeSimulationState(210, [198, 224], 'lockstitch', 'optimal', 'hook-looper');
  const early = computeSimulationState(210, [198, 224], 'lockstitch', 'early', 'hook-looper');
  const late = computeSimulationState(210, [198, 224], 'lockstitch', 'late', 'hook-looper');

  assert.equal(optimal.inTimingWindow, true);
  assert.equal(optimal.liveGapMm, 0.08);
  assert.equal(early.liveGapMm, 0);
  assert.equal(late.liveGapMm, 0.58);
  assert.ok(optimal.loopExpansion > 0.5, 'Thread loop should expand during catching phase');
});

test('searchMachines matches all 5 required starter models by brand, model, and category', () => {
  assert.equal(MACHINES.length, 5);
  assert.equal(searchMachines(MACHINES, '').length, 5);
  assert.equal(searchMachines(MACHINES, 'DDL-8700')[0]?.id, 'juki-ddl-8700');
  assert.equal(searchMachines(MACHINES, 'MO-6714S')[0]?.id, 'juki-mo-6714s');
  assert.equal(searchMachines(MACHINES, 'A4')[0]?.id, 'jack-a4');
  assert.equal(searchMachines(MACHINES, 'S-7100A')[0]?.id, 'brother-s7100a');
  assert.equal(searchMachines(MACHINES, 'M700')[0]?.id, 'pegasus-m700');
  assert.equal(searchMachines(MACHINES, 'overlock').length, 2);
  assert.equal(searchMachines(MACHINES, 'nonexistent-model').length, 0);
});

test('formatAngle pads angles consistently for tabular display', () => {
  assert.equal(formatAngle(5), '005°');
  assert.equal(formatAngle(90), '090°');
  assert.equal(formatAngle(210), '210°');
});
