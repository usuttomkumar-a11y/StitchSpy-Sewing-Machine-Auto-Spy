export type Language = 'bn' | 'en';

export type TabId = 'timing' | 'errors' | 'catalog' | 'learn';

export type MachineCategory = 'lockstitch' | 'overlock';

export type HotspotId = 'needle-bar' | 'hook-looper' | 'feed-dog' | 'take-up';

export type TimingDeviationMode = 'early' | 'optimal' | 'late';

export type LocalizedText = {
  bn: string;
  en: string;
};

export interface WrongTimingCase {
  deviationMm: string;
  severity: 'optimal' | 'warning' | 'critical';
  headline: LocalizedText;
  symptoms: LocalizedText[];
  mechanicalCause: LocalizedText;
  quickFix: LocalizedText;
}

export interface TimingHotspot {
  id: HotspotId;
  code: string;
  label: LocalizedText;
  shortLabel: LocalizedText;
  /** Percentage coordinate (0–100) within the SVG viewBox (0 0 640 400) */
  x: number;
  y: number;
  primaryMeasurement: string;
  measurementName: LocalizedText;
  secondaryMeasurement: {
    label: LocalizedText;
    value: string;
  };
  tolerance: string;
  feelerGauge: string;
  screwLocation: LocalizedText;
  screwDirection: LocalizedText;
  timingWindowDeg: [number, number];
  optimalAngleDeg: number;
  animationUrl?: string;
  steps: LocalizedText[];
  wrongTiming: Record<TimingDeviationMode, WrongTimingCase>;
}

export interface MachineModel {
  id: string;
  brand: string;
  model: string;
  fullName: string;
  category: MachineCategory;
  typeLabel: LocalizedText;
  needleSystem: string;
  maxSpeedRpm: number;
  stitchLengthMm: string;
  driveType: LocalizedText;
  summary: LocalizedText;
  searchKeywords: string[];
  verificationStatus?: 'needs_manual_check' | 'verified';
  animationUrl?: string;
  hotspots: Record<HotspotId, TimingHotspot>;
}

export interface SimulationKinematics {
  /** Normalized crank angle in [0, 360) */
  angleDeg: number;
  /** Phase label key */
  phase: 'tdc' | 'downstroke' | 'bdc' | 'catching' | 'upstroke';
  /** Vertical needle bar offset in SVG px (0 = TDC, +max = BDC) */
  needleOffsetY: number;
  /** Effective hook/looper rotation or oscillation value */
  hookAngleDeg: number;
  /** Looper horizontal swing (for overlock machines) */
  looperSwingX: number;
  /** Thread loop bulge size (0..1) */
  loopExpansion: number;
  /** Feed dog horizontal & vertical elliptical offsets in SVG px */
  feedOffsetX: number;
  feedOffsetY: number;
  /** Thread take-up lever angle offset in degrees */
  takeUpAngleDeg: number;
  /** True when inside the target timing / feeler-gauge measurement window */
  inTimingWindow: boolean;
  /** Visual clearance offset in mm introduced by wrong-timing mode (-0.5, 0, +0.5) */
  deviationOffsetMm: number;
  /** Computed live hook/needle gap in mm for display */
  liveGapMm: number;
  /** Visual screw arrow intensity (0..1) */
  screwArrowOpacity: number;
}
