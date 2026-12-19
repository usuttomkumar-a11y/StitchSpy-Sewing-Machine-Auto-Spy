import { MACHINES } from './machines';
import { CONTROL_BOX_BRANDS, ERROR_CODES } from './errorCodes';
import {
  AdminErrorDraft,
  AdminMachineDraft,
  DB_SCHEMA_VERSION,
  DB_STORAGE_KEY,
  DatabaseState,
  DemandSource,
  ExportSeedPayload,
  MachineTemplateKind,
  MappedCategoryResult,
  MechanicRankInfo,
  ModelRequestItem,
  RequestStatus,
} from '../types/database';
import { ControlBoxBrand, ControlBoxBrandId, ErrorCodeEntry } from '../types/errors';
import { MachineModel } from '../types/stitchspy';

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export const XP_REWARDS = {
  timing: 15,
  error: 25,
  assembly: 30,
  quizPass: 100,
} as const;

export const QUIZ_PASS_SCORE = 4;

export function createInitialDatabaseState(): DatabaseState {
  return {
    schemaVersion: DB_SCHEMA_VERSION,
    version: 1,
    customMachines: [],
    customBrands: [],
    customErrors: [],
    demandLog: [],
    requests: [],
    releaseFeed: [
      {
        id: 'seed-v1',
        type: 'seed',
        title: 'Starter Database v1.0',
        detail: `${MACHINES.length} machines · ${ERROR_CODES.length} error codes · 3 sub-assemblies each`,
        version: 1,
        createdAt: new Date().toISOString(),
      },
    ],
    progress: {
      xp: 0,
      visitedMachines: [],
      unlockedErrors: [],
      completedAssemblies: [],
      quizBestScore: 0,
      quizPassed: false,
    },
  };
}

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadDatabaseState(storage?: StorageLike | null): DatabaseState {
  const target = storage === undefined ? getBrowserStorage() : storage;
  if (!target) return createInitialDatabaseState();

  try {
    const raw = target.getItem(DB_STORAGE_KEY);
    if (!raw) return createInitialDatabaseState();
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    if (!parsed || parsed.schemaVersion !== DB_SCHEMA_VERSION) {
      return createInitialDatabaseState();
    }
    const base = createInitialDatabaseState();
    return {
      schemaVersion: DB_SCHEMA_VERSION,
      version: typeof parsed.version === 'number' && parsed.version >= 1 ? parsed.version : 1,
      customMachines: Array.isArray(parsed.customMachines) ? parsed.customMachines : [],
      customBrands: Array.isArray(parsed.customBrands) ? parsed.customBrands : [],
      customErrors: Array.isArray(parsed.customErrors) ? parsed.customErrors : [],
      demandLog: Array.isArray(parsed.demandLog) ? parsed.demandLog : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
      releaseFeed:
        Array.isArray(parsed.releaseFeed) && parsed.releaseFeed.length > 0
          ? parsed.releaseFeed
          : base.releaseFeed,
      progress: {
        ...base.progress,
        ...(parsed.progress ?? {}),
        visitedMachines: Array.isArray(parsed.progress?.visitedMachines)
          ? parsed.progress.visitedMachines
          : [],
        unlockedErrors: Array.isArray(parsed.progress?.unlockedErrors)
          ? parsed.progress.unlockedErrors
          : [],
        completedAssemblies: Array.isArray(parsed.progress?.completedAssemblies)
          ? parsed.progress.completedAssemblies
          : [],
      },
    };
  } catch {
    return createInitialDatabaseState();
  }
}

export function saveDatabaseState(
  state: DatabaseState,
  storage?: StorageLike | null
): boolean {
  const target = storage === undefined ? getBrowserStorage() : storage;
  if (!target) return false;
  try {
    target.setItem(DB_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    // Quota fallback: strip photo thumbnails from requests and retry once
    try {
      const trimmed: DatabaseState = {
        ...state,
        requests: state.requests.map((r) => ({ ...r, photoThumbDataUrl: undefined })),
      };
      target.setItem(DB_STORAGE_KEY, JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }
}

export function resetDatabaseState(storage?: StorageLike | null): DatabaseState {
  const target = storage === undefined ? getBrowserStorage() : storage;
  if (target) {
    try {
      target.removeItem(DB_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }
  return createInitialDatabaseState();
}

export function mapTemplateToCategory(template: MachineTemplateKind): MappedCategoryResult {
  if (template === 'overlock') {
    return {
      category: 'overlock',
      typeLabel: {
        bn: 'ওভারলক (Overlock)',
        en: 'Overlock Machine',
      },
    };
  }
  if (template === 'flatlock') {
    return {
      category: 'overlock',
      typeLabel: {
        bn: 'ফ্ল্যাটলক / ইন্টারলক (Flatlock)',
        en: 'Flatlock / Coverstitch (Overlock Template)',
      },
    };
  }
  return {
    category: 'lockstitch',
    typeLabel: {
      bn: 'প্লেইন / লকস্টিচ (Plain / Lockstitch)',
      en: 'Plain / Lockstitch',
    },
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom';
}

/** Builds a complete, crash-safe MachineModel reusing an existing mechanism template. */
export function buildCustomMachineModel(draft: AdminMachineDraft): MachineModel {
  const cleanBrand = draft.brand.trim().toUpperCase();
  const cleanModel = draft.model.trim().toUpperCase();
  const fullName = `${cleanBrand} ${cleanModel}`;
  const mapped = mapTemplateToCategory(draft.template);
  const templateBase =
    MACHINES.find((m) => m.category === mapped.category) ?? MACHINES[0];

  const primaryMm = draft.primaryMeasurementMm.trim() || '2.4 mm';
  const tol = draft.tolerance.trim() || '±0.05 mm';
  const effectBn =
    draft.wrongTimingEffectBn.trim() || 'স্কিপ স্টিচ, সুতা কাটা বা নিডেল ভাঙার ঝুঁকি।';
  const effectEn =
    draft.wrongTimingEffectEn.trim() || 'Skip stitch, thread cut, or needle break risk.';

  const id = `custom-${slugify(fullName)}-${Date.now().toString(36).slice(-4)}`;

  const cloneHotspot = (key: keyof MachineModel['hotspots']) => {
    const src = templateBase.hotspots[key];
    return {
      ...src,
      primaryMeasurement: key === 'hook-looper' ? primaryMm : src.primaryMeasurement,
      tolerance: key === 'hook-looper' ? tol : src.tolerance,
      wrongTiming: {
        early: {
          ...src.wrongTiming.early,
          headline:
            key === 'hook-looper'
              ? { bn: effectBn, en: effectEn }
              : src.wrongTiming.early.headline,
        },
        optimal: src.wrongTiming.optimal,
        late: {
          ...src.wrongTiming.late,
          headline:
            key === 'hook-looper'
              ? { bn: effectBn, en: effectEn }
              : src.wrongTiming.late.headline,
        },
      },
    };
  };

  return {
    id,
    brand: cleanBrand,
    model: cleanModel,
    fullName,
    category: mapped.category,
    typeLabel: mapped.typeLabel,
    needleSystem: draft.needleSystem.trim() || templateBase.needleSystem,
    maxSpeedRpm: Number.isFinite(draft.maxSpeedRpm) && draft.maxSpeedRpm > 0 ? draft.maxSpeedRpm : 5000,
    stitchLengthMm: templateBase.stitchLengthMm,
    driveType: {
      bn: 'অ্যাডমিন লাইভ আপডেট মডেল',
      en: 'Custom Published Model',
    },
    summary: {
      bn: draft.summaryBn?.trim() || `${fullName} — লাইভ অ্যাডমিন প্যানেল থেকে যুক্ত (${mapped.typeLabel.bn})।`,
      en: draft.summaryEn?.trim() || `${fullName} — published live via Admin Mode (${mapped.typeLabel.en}).`,
    },
    searchKeywords: [
      cleanBrand.toLowerCase(),
      cleanModel.toLowerCase(),
      draft.template,
      mapped.category,
      'custom',
    ],
    hotspots: {
      'needle-bar': cloneHotspot('needle-bar'),
      'hook-looper': cloneHotspot('hook-looper'),
      'feed-dog': cloneHotspot('feed-dog'),
      'take-up': cloneHotspot('take-up'),
    },
  };
}

/** Builds a valid ErrorCodeEntry (and optional new ControlBoxBrand) for live Module 2 updates. */
export function buildCustomErrorEntry(
  draft: AdminErrorDraft,
  existingBrands: ControlBoxBrand[]
): { entry: ErrorCodeEntry; newBrand?: ControlBoxBrand } {
  let brandId = draft.brandId.trim();
  let newBrand: ControlBoxBrand | undefined;

  if (draft.newBrandName && draft.newBrandName.trim()) {
    const cleanName = draft.newBrandName.trim();
    const generatedId = slugify(cleanName) as ControlBoxBrandId;
    const exists = existingBrands.find((b) => b.id === generatedId);
    brandId = exists ? exists.id : generatedId;
    if (!exists) {
      newBrand = {
        id: generatedId,
        name: cleanName,
        modelLabel: draft.newBrandModel?.trim() || 'Control Box',
        shortName: cleanName,
        panelKeys: ['P', 'S', '▲', '▼'],
      };
    }
  }

  const code = draft.code.trim().toUpperCase();
  const compact = code.replace(/[\s\-_]+/g, '');
  const id = `custom-err-${slugify(brandId)}-${slugify(code)}-${Date.now().toString(36).slice(-4)}`;

  const entry: ErrorCodeEntry = {
    id,
    brandId: brandId as ControlBoxBrandId,
    code,
    aliases: Array.from(new Set([code, compact])),
    severity: draft.severity,
    title: {
      bn: draft.titleBn.trim() || `${code} এরর`,
      en: draft.titleEn.trim() || `${code} Fault`,
    },
    rootCauseBn: draft.rootCauseBn.trim(),
    rootCauseEn: draft.rootCauseEn.trim() || draft.rootCauseBn.trim(),
    unplugConnector: 'CN-MTR',
    unplugInstruction: {
      bn: draft.safetyWarningBn.trim() || 'পাওয়ার বন্ধ ও ক্যাপাসিটর ডিসচার্জ নিশ্চিত করে কানেক্টর খুলুন।',
      en: draft.safetyWarningEn.trim() || 'Power off and discharge capacitors before unplugging connector.',
    },
    inspectComponent: 'igbt',
    componentName: {
      bn: 'মোটর ড্রাইভ / সেন্সর লাইন',
      en: 'Drive Stage / Sensor Line',
    },
    componentCheck: {
      bn: draft.fixStepBn.trim(),
      en: draft.fixStepEn.trim() || draft.fixStepBn.trim(),
    },
    multimeter: {
      mode: 'Ω / Continuity',
      expectedReading: '1.8–4.5 Ω',
      redPointLabel: { bn: 'পজিটিভ টেস্ট পিন', en: 'Positive Test Pin' },
      blackPointLabel: { bn: 'গ্রাউন্ড / কমন পিন', en: 'Ground / Common Pin' },
      redXY: [370, 224],
      blackXY: [414, 224],
      passNote: {
        bn: draft.safetyWarningBn.trim() || 'পাওয়ার অফ রেখে টেস্ট করুন।',
        en: draft.safetyWarningEn.trim() || 'Test with mains disconnected.',
      },
    },
    resetSequenceTitle: {
      bn: `${code} রিসেট গাইড`,
      en: `${code} Reset Sequence`,
    },
    resetSteps: [
      {
        keyCap: 'OFF',
        action: {
          bn: 'সমস্যা সমাধান করে পাওয়ার ৩০ সেকেন্ড বন্ধ রাখুন।',
          en: 'Fix root cause and power OFF for 30 seconds.',
        },
      },
      {
        keyCap: 'SET',
        action: {
          bn: draft.resetSequenceBn.trim() || 'পাওয়ার অন করে P/SET বাটন ৩ সেকেন্ড চেপে রিসেট করুন।',
          en: draft.resetSequenceEn.trim() || 'Power ON and hold P/SET for 3 seconds to reset.',
        },
        displayAfter: '000',
      },
    ],
  };

  return { entry, newBrand };
}

export function getAllMachines(state: DatabaseState): MachineModel[] {
  return [...MACHINES, ...state.customMachines];
}

export function getAllBrands(state: DatabaseState): ControlBoxBrand[] {
  return [...CONTROL_BOX_BRANDS, ...state.customBrands];
}

export function getAllErrorCodes(state: DatabaseState): ErrorCodeEntry[] {
  return [...ERROR_CODES, ...state.customErrors];
}

export function publishMachine(state: DatabaseState, draft: AdminMachineDraft): DatabaseState {
  const machine = buildCustomMachineModel(draft);
  const nextVersion = state.version + 1;
  return {
    ...state,
    version: nextVersion,
    customMachines: [machine, ...state.customMachines],
    releaseFeed: [
      {
        id: `rel-${nextVersion}-${Date.now().toString(36)}`,
        type: 'machine' as const,
        title: `Added ${machine.fullName}`,
        detail: `${machine.typeLabel.en} · ${machine.hotspots['hook-looper'].primaryMeasurement}`,
        version: nextVersion,
        createdAt: new Date().toISOString(),
      },
      ...state.releaseFeed,
    ].slice(0, 20),
  };
}

export function publishErrorCode(state: DatabaseState, draft: AdminErrorDraft): DatabaseState {
  const { entry, newBrand } = buildCustomErrorEntry(draft, getAllBrands(state));
  const nextVersion = state.version + 1;
  const brandLabel = newBrand?.name ?? getAllBrands(state).find((b) => b.id === entry.brandId)?.name ?? entry.brandId;
  return {
    ...state,
    version: nextVersion,
    customBrands: newBrand ? [...state.customBrands, newBrand] : state.customBrands,
    customErrors: [entry, ...state.customErrors],
    releaseFeed: [
      {
        id: `rel-${nextVersion}-${Date.now().toString(36)}`,
        type: 'error' as const,
        title: `Added ${brandLabel} ${entry.code}`,
        detail: entry.title.en,
        version: nextVersion,
        createdAt: new Date().toISOString(),
      },
      ...state.releaseFeed,
    ].slice(0, 20),
  };
}

export function recordMissingDemand(
  state: DatabaseState,
  rawQuery: string,
  source: DemandSource
): DatabaseState {
  const clean = rawQuery.trim();
  if (clean.length < 2) return state;
  const key = clean.toLowerCase();
  const now = new Date().toISOString();
  const existingIdx = state.demandLog.findIndex(
    (d) => d.source === source && d.query.toLowerCase() === key
  );

  let nextLog;
  if (existingIdx >= 0) {
    nextLog = state.demandLog.map((item, i) =>
      i === existingIdx ? { ...item, count: item.count + 1, lastSeenAt: now } : item
    );
  } else {
    nextLog = [{ query: clean, source, count: 1, lastSeenAt: now }, ...state.demandLog];
  }

  return {
    ...state,
    demandLog: nextLog.sort((a, b) => b.count - a.count).slice(0, 30),
  };
}

export function submitModelRequest(
  state: DatabaseState,
  input: Omit<ModelRequestItem, 'id' | 'status' | 'createdAt'>
): DatabaseState {
  const item: ModelRequestItem = {
    ...input,
    id: `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  return {
    ...state,
    requests: [item, ...state.requests].slice(0, 50),
  };
}

export function updateRequestStatus(
  state: DatabaseState,
  requestId: string,
  status: RequestStatus
): DatabaseState {
  return {
    ...state,
    requests: state.requests.map((r) => (r.id === requestId ? { ...r, status } : r)),
  };
}

export function awardXp(
  state: DatabaseState,
  action: 'timing' | 'error' | 'assembly',
  refId: string
): DatabaseState {
  const p = state.progress;
  if (action === 'timing') {
    if (p.visitedMachines.includes(refId)) return state;
    return {
      ...state,
      progress: {
        ...p,
        xp: p.xp + XP_REWARDS.timing,
        visitedMachines: [...p.visitedMachines, refId],
      },
    };
  }
  if (action === 'error') {
    if (p.unlockedErrors.includes(refId)) return state;
    return {
      ...state,
      progress: {
        ...p,
        xp: p.xp + XP_REWARDS.error,
        unlockedErrors: [...p.unlockedErrors, refId],
      },
    };
  }
  if (p.completedAssemblies.includes(refId)) return state;
  return {
    ...state,
    progress: {
      ...p,
      xp: p.xp + XP_REWARDS.assembly,
      completedAssemblies: [...p.completedAssemblies, refId],
    },
  };
}

export function generateCertificateId(
  name: string,
  score: number,
  dateIso: string
): string {
  const seed = `${name.trim().toLowerCase()}|${score}|${dateIso.slice(0, 10)}|stitchspy`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
  const year = dateIso.slice(0, 4) || '2026';
  return `STSP-L1-${code}-${year}`;
}

export function recordQuizResult(
  state: DatabaseState,
  score: number,
  total: number,
  mechanicName?: string
): DatabaseState {
  const p = state.progress;
  const passed = score >= QUIZ_PASS_SCORE && total >= QUIZ_PASS_SCORE;
  const best = Math.max(p.quizBestScore, score);
  const alreadyPassed = p.quizPassed;
  const today = new Date().toISOString();
  const finalName = mechanicName?.trim() || p.certificateName || 'Factory Mechanic';

  return {
    ...state,
    progress: {
      ...p,
      xp: passed && !alreadyPassed ? p.xp + XP_REWARDS.quizPass : p.xp,
      quizBestScore: best,
      quizPassed: alreadyPassed || passed,
      certificateName: finalName,
      certificateDate: passed ? p.certificateDate || today : p.certificateDate,
      certificateId: passed
        ? p.certificateId || generateCertificateId(finalName, best, today)
        : p.certificateId,
    },
  };
}

export function getMechanicRank(xp: number, quizPassed: boolean): MechanicRankInfo {
  if (quizPassed || xp >= 180) {
    return {
      level: 3,
      title: {
        bn: 'জুনিয়র মেকানিক লেভেল ১',
        en: 'Junior Mechanic Level 1',
      },
      nextThresholdXp: null,
      progressPct: 100,
    };
  }
  if (xp >= 80) {
    return {
      level: 2,
      title: {
        bn: 'শিক্ষানবিশ (Apprentice)',
        en: 'Apprentice Technician',
      },
      nextThresholdXp: 180,
      progressPct: Math.min(100, Math.round(((xp - 80) / 100) * 100)),
    };
  }
  return {
    level: 1,
    title: {
      bn: 'হেল্পার (Helper)',
      en: 'Shop-Floor Helper',
    },
    nextThresholdXp: 80,
    progressPct: Math.min(100, Math.round((xp / 80) * 100)),
  };
}

export function exportSeedJson(state: DatabaseState): string {
  const payload: ExportSeedPayload = {
    schemaVersion: DB_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    version: state.version,
    customMachines: state.customMachines,
    customBrands: state.customBrands,
    customErrors: state.customErrors,
    demandLog: state.demandLog,
    requests: state.requests,
  };
  return JSON.stringify(payload, null, 2);
}

export function importSeedJson(
  current: DatabaseState,
  rawJson: string
): { ok: true; state: DatabaseState; importedCount: number } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<ExportSeedPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON object.' };
    }
    const machines = Array.isArray(parsed.customMachines) ? parsed.customMachines : [];
    const brands = Array.isArray(parsed.customBrands) ? parsed.customBrands : [];
    const errors = Array.isArray(parsed.customErrors) ? parsed.customErrors : [];
    const requests = Array.isArray(parsed.requests) ? parsed.requests : [];
    const demand = Array.isArray(parsed.demandLog) ? parsed.demandLog : [];

    const nextVersion = current.version + 1;
    const dedupeById = <T extends { id: string }>(arr: T[]) => {
      const map = new Map<string, T>();
      for (const item of arr) {
        if (item && typeof item.id === 'string') map.set(item.id, item);
      }
      return Array.from(map.values());
    };

    const mergedMachines = dedupeById([...machines, ...current.customMachines]);
    const mergedBrands = dedupeById([...brands, ...current.customBrands]);
    const mergedErrors = dedupeById([...errors, ...current.customErrors]);
    const mergedRequests = dedupeById([...requests, ...current.requests]);

    return {
      ok: true,
      importedCount: machines.length + errors.length + requests.length,
      state: {
        ...current,
        version: nextVersion,
        customMachines: mergedMachines,
        customBrands: mergedBrands,
        customErrors: mergedErrors,
        requests: mergedRequests,
        demandLog: demand.length > 0 ? demand : current.demandLog,
        releaseFeed: [
          {
            id: `rel-imp-${Date.now().toString(36)}`,
            type: 'seed' as const,
            title: `Imported Seed Pack (${machines.length} models, ${errors.length} errors)`,
            detail: `Database bumped to v${nextVersion}.0`,
            version: nextVersion,
            createdAt: new Date().toISOString(),
          },
          ...current.releaseFeed,
        ].slice(0, 20),
      },
    };
  } catch {
    return { ok: false, error: 'Failed to parse JSON file.' };
  }
}

/** Deterministic offline QR-like verification matrix (13×13 modules) with 3 finder squares. */
export function buildQrPatternMatrix(seed: string, size = 13): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextBit = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return (hash & 1) === 1;
  };

  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const edge = r === 0 || r === 3 || c === 0 || c === 3;
        const inner = r >= 1 && r <= 2 && c >= 1 && c <= 2;
        if (r0 + r < size && c0 + c < size) {
          matrix[r0 + r][c0 + c] = edge || (inner && r === 1 && c === 1) || (inner && r === 2 && c === 2);
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 4);
  drawFinder(size - 4, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTL = r < 4 && c < 4;
      const inTR = r < 4 && c >= size - 4;
      const inBL = r >= size - 4 && c < 4;
      if (!inTL && !inTR && !inBL) {
        matrix[r][c] = nextBit();
      }
    }
  }
  return matrix;
}

export interface RemoteBootstrapLike {
  version: number;
  machines: Array<{
    id: string;
    brand: string;
    model_no: string;
    category: 'Plain' | 'Overlock' | 'Flatlock';
    mechanism_template: string;
    diagram_svg_url: string | null;
    verification_status: 'needs_manual_check' | 'verified';
    is_published: number;
  }>;
  boards: Array<{
    id: string;
    brand: string;
    board_model: string;
    is_published: number;
  }>;
  errors: Array<{
    id: string;
    board_id: string;
    error_code: string;
    severity: 'warning' | 'critical';
    cause_bn: string;
    cause_en: string;
    safety_warning_bn: string;
    safety_warning_en: string;
    components_json: string;
    reset_procedure_bn: string;
    reset_procedure_en: string;
    verification_status: 'needs_manual_check' | 'verified';
    is_published: number;
  }>;
  feed: Array<{
    version: number;
    summary_bn: string;
    summary_en: string;
    entity_type: string;
    published_at: string;
  }>;
}

/**
 * Merges D1 bootstrap/delta rows into DatabaseState without clobbering starter items
 * or losing local mechanic XP/progress.
 */
export function mergeRemoteBootstrapIntoState(
  prev: DatabaseState,
  payload: RemoteBootstrapLike
): DatabaseState {
  const starterMachineIds = new Set(MACHINES.map((m) => m.id));
  const starterBrandIds = new Set(CONTROL_BOX_BRANDS.map((b) => b.id));
  const starterErrorIds = new Set(ERROR_CODES.map((e) => e.id));

  const existingCustomMachines = new Map(prev.customMachines.map((m) => [m.id, m]));
  for (const rm of payload.machines) {
    if (!rm.is_published || starterMachineIds.has(rm.id)) continue;
    const templateKind: MachineTemplateKind =
      rm.category === 'Overlock'
        ? 'overlock'
        : rm.category === 'Flatlock'
        ? 'flatlock'
        : 'lockstitch';
    const built = buildCustomMachineModel({
      brand: rm.brand,
      model: rm.model_no,
      template: templateKind,
      needleSystem: rm.category === 'Overlock' ? 'DC×27' : 'DB×1',
      maxSpeedRpm: rm.category === 'Overlock' ? 6000 : 5000,
      primaryMeasurementMm: rm.category === 'Overlock' ? '3.0 mm' : '0.05–0.10 mm',
      tolerance: '±0.05 mm',
      wrongTimingEffectBn: 'স্কিপ স্টিচ ও সুতা কাটার ঝুঁকি',
      wrongTimingEffectEn: 'Skip stitch & thread break risk',
    });
    existingCustomMachines.set(rm.id, {
      ...built,
      id: rm.id,
      verificationStatus: rm.verification_status,
      animationUrl: rm.diagram_svg_url ?? undefined,
    });
  }

  const existingCustomBrands = new Map(prev.customBrands.map((b) => [b.id, b]));
  for (const rb of payload.boards) {
    if (!rb.is_published || starterBrandIds.has(rb.id)) continue;
    existingCustomBrands.set(rb.id, {
      id: rb.id as ControlBoxBrandId,
      name: rb.brand,
      modelLabel: rb.board_model,
      shortName: rb.brand,
      panelKeys: ['P', 'S', '▲', '▼'],
    });
  }

  const existingCustomErrors = new Map(prev.customErrors.map((e) => [e.id, e]));
  const allBrands = [
    ...CONTROL_BOX_BRANDS,
    ...Array.from(existingCustomBrands.values()),
  ];
  for (const re of payload.errors) {
    if (!re.is_published || starterErrorIds.has(re.id)) continue;
    let titleBn = `${re.error_code} এরর`;
    let titleEn = `${re.error_code} Fault`;
    try {
      const comp = JSON.parse(re.components_json || '{}') as {
        title?: { bn?: string; en?: string };
      };
      if (comp.title?.bn) titleBn = comp.title.bn;
      if (comp.title?.en) titleEn = comp.title.en;
    } catch {
      // Keep default titles when components_json is plain metadata
    }
    const { entry } = buildCustomErrorEntry(
      {
        brandId: re.board_id,
        code: re.error_code,
        severity: re.severity,
        titleBn,
        titleEn,
        rootCauseBn: re.cause_bn,
        rootCauseEn: re.cause_en,
        safetyWarningBn: re.safety_warning_bn,
        safetyWarningEn: re.safety_warning_en,
        fixStepBn: re.cause_bn,
        fixStepEn: re.cause_en,
        resetSequenceBn: re.reset_procedure_bn,
        resetSequenceEn: re.reset_procedure_en,
      },
      allBrands
    );
    existingCustomErrors.set(re.id, {
      ...entry,
      id: re.id,
      verificationStatus: re.verification_status,
    });
  }

  const mappedFeed = payload.feed.map((f) => ({
    id: `rel-cloud-${f.version}`,
    type:
      f.entity_type === 'machine'
        ? ('machine' as const)
        : f.entity_type === 'error'
        ? ('error' as const)
        : ('seed' as const),
    title: f.summary_en,
    detail: f.summary_bn,
    version: f.version,
    createdAt: f.published_at,
  }));

  return {
    ...prev,
    version: Math.max(prev.version, payload.version),
    customMachines: Array.from(existingCustomMachines.values()),
    customBrands: Array.from(existingCustomBrands.values()),
    customErrors: Array.from(existingCustomErrors.values()),
    releaseFeed: mappedFeed.length > 0 ? mappedFeed : prev.releaseFeed,
  };
}

