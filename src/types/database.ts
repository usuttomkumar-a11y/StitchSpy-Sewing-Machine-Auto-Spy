import { ControlBoxBrand, ErrorCodeEntry } from './errors';
import { LocalizedText, MachineCategory, MachineModel } from './stitchspy';

export const DB_SCHEMA_VERSION = 1;
export const DB_STORAGE_KEY = 'stitchspy_db_v1';

export type MachineTemplateKind = 'lockstitch' | 'overlock' | 'flatlock';

export type DemandSource = 'timing' | 'errors';

export type RequestKind = 'machine' | 'error';

export type RequestStatus = 'pending' | 'published' | 'dismissed';

export interface ReleaseFeedItem {
  id: string;
  type: 'machine' | 'error' | 'seed';
  title: string;
  detail: string;
  version: number;
  createdAt: string;
}

export interface DemandLogEntry {
  query: string;
  source: DemandSource;
  count: number;
  lastSeenAt: string;
}

export interface ModelRequestItem {
  id: string;
  kind: RequestKind;
  brandOrModel: string;
  title: string;
  notes: string;
  photoName?: string;
  photoThumbDataUrl?: string;
  status: RequestStatus;
  createdAt: string;
}

export interface MechanicProgress {
  xp: number;
  visitedMachines: string[];
  unlockedErrors: string[];
  completedAssemblies: string[];
  quizBestScore: number;
  quizPassed: boolean;
  certificateId?: string;
  certificateName?: string;
  certificateDate?: string;
}

export interface AdminMachineDraft {
  brand: string;
  model: string;
  template: MachineTemplateKind;
  needleSystem: string;
  maxSpeedRpm: number;
  primaryMeasurementMm: string;
  tolerance: string;
  wrongTimingEffectBn: string;
  wrongTimingEffectEn: string;
  summaryBn?: string;
  summaryEn?: string;
}

export interface AdminErrorDraft {
  brandId: string;
  newBrandName?: string;
  newBrandModel?: string;
  code: string;
  severity: 'warning' | 'critical';
  titleBn: string;
  titleEn: string;
  rootCauseBn: string;
  rootCauseEn: string;
  safetyWarningBn: string;
  safetyWarningEn: string;
  fixStepBn: string;
  fixStepEn: string;
  resetSequenceBn: string;
  resetSequenceEn: string;
}

export interface DatabaseState {
  schemaVersion: number;
  version: number;
  customMachines: MachineModel[];
  customBrands: ControlBoxBrand[];
  customErrors: ErrorCodeEntry[];
  demandLog: DemandLogEntry[];
  requests: ModelRequestItem[];
  releaseFeed: ReleaseFeedItem[];
  progress: MechanicProgress;
}

export interface ExportSeedPayload {
  schemaVersion: number;
  exportedAt: string;
  version: number;
  customMachines: MachineModel[];
  customBrands: ControlBoxBrand[];
  customErrors: ErrorCodeEntry[];
  demandLog: DemandLogEntry[];
  requests: ModelRequestItem[];
}

export interface QuizQuestion {
  id: string;
  topic: LocalizedText;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface MechanicRankInfo {
  level: 1 | 2 | 3;
  title: LocalizedText;
  nextThresholdXp: number | null;
  progressPct: number;
}

export type MappedCategoryResult = {
  category: MachineCategory;
  typeLabel: LocalizedText;
};
