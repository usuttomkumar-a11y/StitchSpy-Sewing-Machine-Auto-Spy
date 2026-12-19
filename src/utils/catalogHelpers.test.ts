import test from 'node:test';
import assert from 'node:assert/strict';
import { MACHINES } from '../data/machines';
import {
  computePartTransform,
  filterParts,
  getAssemblyForMachine,
  getOrderedSteps,
} from './catalogHelpers';
import { SubAssemblyId } from '../types/catalog';

const SUB_IDS: SubAssemblyId[] = ['needle-bar', 'hook-looper', 'feed-dog'];

test('all 5 starter machines resolve all 3 sub-assemblies with unique part prefixes', () => {
  assert.equal(MACHINES.length, 5);
  for (const machine of MACHINES) {
    for (const subId of SUB_IDS) {
      const asm = getAssemblyForMachine(machine, subId);
      assert.equal(asm.id, subId);
      assert.equal(asm.machineCategory, machine.category);
      assert.ok(asm.parts.length >= 6, `${machine.id} ${subId} should have >=6 parts`);
      assert.ok(asm.tools.length >= 3, `${machine.id} ${subId} should list tools`);
    }
  }

  const jukiHook = getAssemblyForMachine(MACHINES[0], 'hook-looper');
  const jackHook = getAssemblyForMachine(MACHINES[2], 'hook-looper');
  assert.ok(jukiHook.parts[0].partNo.startsWith('JK-'));
  assert.ok(jackHook.parts[0].partNo.startsWith('JA4-'));
});

test('getOrderedSteps orders disassemble ascending and assemble in exact reverse', () => {
  const asm = getAssemblyForMachine(MACHINES[0], 'needle-bar');
  const dis = getOrderedSteps(asm.parts, 'disassemble');
  const ass = getOrderedSteps(asm.parts, 'assemble');

  assert.equal(dis.length, asm.parts.length);
  assert.equal(ass.length, asm.parts.length);

  for (let i = 1; i < dis.length; i++) {
    assert.ok(dis[i].removeOrder > dis[i - 1].removeOrder);
  }
  assert.deepEqual(
    ass.map((p) => p.id),
    [...dis].reverse().map((p) => p.id)
  );
});

test('filterParts matches part numbers, English/Bangla names, and category chips', () => {
  const asm = getAssemblyForMachine(MACHINES[0], 'hook-looper');
  const screws = filterParts(asm.parts, '', 'screw');
  assert.ok(screws.length >= 1);
  assert.ok(screws.every((p) => p.category === 'screw'));

  const byCode = filterParts(asm.parts, 'HSH-7.94', 'all');
  assert.equal(byCode.length, 1);
  assert.equal(byCode[0].id, 'rh-hook-body');

  const byBn = filterParts(asm.parts, 'ববিন', 'all');
  assert.equal(byBn.length, 1);
  assert.equal(byBn[0].id, 'rh-bobbin-case');
});

test('computePartTransform slides parts outward on disassemble and inward on assemble', () => {
  const asm = getAssemblyForMachine(MACHINES[0], 'needle-bar');
  const disOrder = getOrderedSteps(asm.parts, 'disassemble');
  const firstDis = disOrder[0];

  const disStep0 = computePartTransform(firstDis, 0, disOrder, 'disassemble', false);
  assert.equal(disStep0.isActive, true);
  assert.equal(disStep0.isExploded, true);
  assert.equal(disStep0.tx, firstDis.explodeDx);

  const secondDisAtStep0 = computePartTransform(disOrder[1], 0, disOrder, 'disassemble', false);
  assert.equal(secondDisAtStep0.isActive, false);
  assert.equal(secondDisAtStep0.isExploded, false);
  assert.equal(secondDisAtStep0.tx, 0);

  const assOrder = getOrderedSteps(asm.parts, 'assemble');
  const firstAss = assOrder[0];
  const assStep0 = computePartTransform(firstAss, 0, assOrder, 'assemble', false);
  assert.equal(assStep0.isActive, true);
  assert.equal(assStep0.isExploded, false);
  assert.equal(assStep0.tx, 0);

  const waitingAss = computePartTransform(assOrder[1], 0, assOrder, 'assemble', false);
  assert.equal(waitingAss.isExploded, true);
  assert.equal(waitingAss.tx, assOrder[1].explodeDx);
});
