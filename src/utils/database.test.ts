import test from 'node:test';
import assert from 'node:assert/strict';
import {
  StorageLike,
  awardXp,
  buildQrPatternMatrix,
  createInitialDatabaseState,
  exportSeedJson,
  getAllBrands,
  getAllErrorCodes,
  getAllMachines,
  getMechanicRank,
  importSeedJson,
  loadDatabaseState,
  mergeRemoteBootstrapIntoState,
  publishErrorCode,
  publishMachine,
  recordMissingDemand,
  recordQuizResult,
  resetDatabaseState,
  saveDatabaseState,
  submitModelRequest,
  updateRequestStatus,
} from '../data/database';
import { searchMachines } from './timingMath';
import { findErrorCodeMatch } from './errorSolver';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('database persists state across save/load and resets safely', () => {
  const mem = createMemoryStorage();
  const initial = createInitialDatabaseState();
  assert.equal(initial.version, 1);

  const updated = publishMachine(initial, {
    brand: 'SINGER',
    model: '191D',
    template: 'lockstitch',
    needleSystem: 'DB×1',
    maxSpeedRpm: 4500,
    primaryMeasurementMm: '2.2 mm',
    tolerance: '±0.05 mm',
    wrongTimingEffectBn: 'স্কিপ স্টিচ',
    wrongTimingEffectEn: 'Skip stitch',
  });
  assert.equal(updated.version, 2);
  assert.equal(saveDatabaseState(updated, mem), true);

  const loaded = loadDatabaseState(mem);
  assert.equal(loaded.version, 2);
  assert.equal(loaded.customMachines.length, 1);
  assert.equal(loaded.customMachines[0].fullName, 'SINGER 191D');

  const reset = resetDatabaseState(mem);
  assert.equal(reset.version, 1);
  assert.equal(loadDatabaseState(mem).customMachines.length, 0);
});

test('publishing a custom machine makes it immediately searchable in Module 1', () => {
  let state = createInitialDatabaseState();
  state = publishMachine(state, {
    brand: 'SIRUBA',
    model: 'F007K',
    template: 'flatlock',
    needleSystem: 'UY×128GAS',
    maxSpeedRpm: 6000,
    primaryMeasurementMm: '0.10 mm',
    tolerance: '±0.03 mm',
    wrongTimingEffectBn: 'চেইন স্কিপ',
    wrongTimingEffectEn: 'Chain skip',
  });

  const all = getAllMachines(state);
  const found = searchMachines(all, 'SIRUBA F007K');
  assert.equal(found.length, 1);
  assert.equal(found[0].category, 'overlock');
  assert.equal(found[0].hotspots['hook-looper'].primaryMeasurement, '0.10 mm');
});

test('publishing a custom error code with new brand makes it immediately discoverable in Module 2', () => {
  let state = createInitialDatabaseState();
  state = publishErrorCode(state, {
    brandId: 'new',
    newBrandName: 'Zoje',
    newBrandModel: 'ZJ-A6000',
    code: 'E-28',
    severity: 'critical',
    titleBn: 'থ্রেড ওয়াইপার এরর',
    titleEn: 'Thread Wiper Fault',
    rootCauseBn: 'ওয়াইপার সেন্সর জ্যাম থাকায় এরর উঠেছে।',
    rootCauseEn: 'Jammed wiper sensor triggered E-28.',
    safetyWarningBn: 'প্লাগ খুলে ২ মিনিট অপেক্ষা করুন।',
    safetyWarningEn: 'Unplug and wait 2 minutes.',
    fixStepBn: 'সেন্সর পরিষ্কার করুন।',
    fixStepEn: 'Clean sensor eye.',
    resetSequenceBn: 'SET ৩ সেকেন্ড চাপুন।',
    resetSequenceEn: 'Hold SET for 3 seconds.',
  });

  const brands = getAllBrands(state);
  const errors = getAllErrorCodes(state);
  assert.ok(brands.some((b) => b.name === 'Zoje'));

  const match = findErrorCodeMatch(errors, 'zoje', 'e28');
  assert.ok(match);
  assert.equal(match?.code, 'E-28');
  assert.equal(match?.title.en, 'Thread Wiper Fault');
});

test('missing demand log aggregates unmatched searches and sorts by count', () => {
  let state = createInitialDatabaseState();
  state = recordMissingDemand(state, 'Kansai DFB', 'timing');
  state = recordMissingDemand(state, 'kansai dfb', 'timing');
  state = recordMissingDemand(state, 'E-99', 'errors');

  assert.equal(state.demandLog[0].query, 'Kansai DFB');
  assert.equal(state.demandLog[0].count, 2);
  assert.equal(state.demandLog.length, 2);
});

test('model requests can be submitted and marked published or dismissed', () => {
  let state = createInitialDatabaseState();
  state = submitModelRequest(state, {
    kind: 'machine',
    brandOrModel: 'YAMATO VG2700',
    title: 'Flatlock timing',
    notes: 'Need looper clearance spec',
  });
  assert.equal(state.requests.length, 1);
  assert.equal(state.requests[0].status, 'pending');

  state = updateRequestStatus(state, state.requests[0].id, 'published');
  assert.equal(state.requests[0].status, 'published');
});

test('XP progression, quiz pass (>=4/5), certificate ID, and offline QR matrix work deterministically', () => {
  let state = createInitialDatabaseState();
  state = awardXp(state, 'timing', 'juki-ddl-8700');
  state = awardXp(state, 'timing', 'juki-ddl-8700'); // duplicate ignored
  state = awardXp(state, 'error', 'hh-e07');
  state = awardXp(state, 'assembly', 'juki-ddl-8700:hook-looper:disassemble');
  assert.equal(state.progress.xp, 70);
  assert.equal(getMechanicRank(state.progress.xp, false).level, 1);

  state = recordQuizResult(state, 3, 5, 'Rahim');
  assert.equal(state.progress.quizPassed, false);
  assert.equal(state.progress.certificateId, undefined);

  state = recordQuizResult(state, 4, 5, 'Rahim');
  assert.equal(state.progress.quizPassed, true);
  assert.ok(state.progress.certificateId?.startsWith('STSP-L1-'));
  assert.equal(getMechanicRank(state.progress.xp, state.progress.quizPassed).level, 3);

  const m1 = buildQrPatternMatrix(state.progress.certificateId!);
  const m2 = buildQrPatternMatrix(state.progress.certificateId!);
  assert.deepEqual(m1, m2);
  assert.equal(m1.length, 13);
});

test('exportSeedJson and importSeedJson round-trip custom machines and error codes', () => {
  let src = createInitialDatabaseState();
  src = publishMachine(src, {
    brand: 'TYPICAL',
    model: 'GC6150M',
    template: 'lockstitch',
    needleSystem: 'DB×1',
    maxSpeedRpm: 5000,
    primaryMeasurementMm: '2.3 mm',
    tolerance: '±0.05 mm',
    wrongTimingEffectBn: 'সুতা কাটা',
    wrongTimingEffectEn: 'Thread cut',
  });
  const json = exportSeedJson(src);

  const dst = createInitialDatabaseState();
  const res = importSeedJson(dst, json);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.importedCount, 1);
    assert.equal(res.state.customMachines[0].fullName, 'TYPICAL GC6150M');
  }

  const bad = importSeedJson(dst, '{not-json');
  assert.equal(bad.ok, false);
});

test('mergeRemoteBootstrapIntoState hydrates new D1 machines, boards, errors, and feed without losing XP', () => {
  const initial = awardXp(createInitialDatabaseState(), 'timing', 'juki-ddl-8700');
  const merged = mergeRemoteBootstrapIntoState(initial, {
    version: 3,
    machines: [
      {
        id: 'juki-ddl-8700',
        brand: 'JUKI',
        model_no: 'DDL-8700',
        category: 'Plain',
        mechanism_template: 'lockstitch',
        diagram_svg_url: null,
        verification_status: 'verified',
        is_published: 1,
      },
      {
        id: 'siruba-f007k',
        brand: 'SIRUBA',
        model_no: 'F007K',
        category: 'Flatlock',
        mechanism_template: 'flatlock',
        diagram_svg_url: '/api/media/diagrams/f007k.webm',
        verification_status: 'needs_manual_check',
        is_published: 1,
      },
    ],
    boards: [
      { id: 'zoje', brand: 'Zoje', board_model: 'ZJ-A6000', is_published: 1 },
    ],
    errors: [
      {
        id: 'zoje-e28',
        board_id: 'zoje',
        error_code: 'E-28',
        severity: 'critical',
        cause_bn: 'ওয়াইপার এরর',
        cause_en: 'Wiper fault',
        safety_warning_bn: 'প্লাগ খুলুন',
        safety_warning_en: 'Unplug power',
        components_json: JSON.stringify({ title: { bn: 'ওয়াইপার সেন্সর', en: 'Wiper Sensor' } }),
        reset_procedure_bn: 'SET চাপুন',
        reset_procedure_en: 'Hold SET',
        verification_status: 'needs_manual_check',
        is_published: 1,
      },
    ],
    feed: [
      {
        version: 3,
        summary_bn: 'SIRUBA F007K যোগ হয়েছে',
        summary_en: 'Added SIRUBA F007K',
        entity_type: 'machine',
        published_at: '2026-12-19T00:00:00Z',
      },
    ],
  });

  assert.equal(merged.version, 3);
  assert.equal(merged.progress.xp, initial.progress.xp);
  assert.equal(merged.customMachines.length, 1);
  assert.equal(merged.customMachines[0].fullName, 'SIRUBA F007K');
  assert.equal(merged.customMachines[0].animationUrl, '/api/media/diagrams/f007k.webm');
  assert.equal(merged.customMachines[0].verificationStatus, 'needs_manual_check');
  assert.equal(merged.customBrands.some((b) => b.id === 'zoje'), true);
  assert.equal(merged.customErrors.some((e) => e.code === 'E-28'), true);
  assert.equal(merged.releaseFeed[0].version, 3);
});

