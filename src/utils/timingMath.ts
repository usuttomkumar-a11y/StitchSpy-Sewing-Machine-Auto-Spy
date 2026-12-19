import {
  HotspotId,
  MachineCategory,
  MachineModel,
  SimulationKinematics,
  TimingDeviationMode,
} from '../types/stitchspy';

/** Normalizes any angle in degrees into [0, 360). */
export function normalizeAngle(angleDeg: number): number {
  const mod = angleDeg % 360;
  return mod < 0 ? mod + 360 : mod;
}

/**
 * Checks whether `angleDeg` lies inside a circular window `[start, end]`
 * (supports wrap-around windows such as `[345, 25]`).
 */
export function isAngleInWindow(angleDeg: number, window: [number, number]): boolean {
  const a = normalizeAngle(angleDeg);
  const start = normalizeAngle(window[0]);
  const end = normalizeAngle(window[1]);
  if (start <= end) {
    return a >= start && a <= end;
  }
  return a >= start || a <= end;
}

/** Returns signed millimeter deviation offset for Early / Optimal / Late. */
export function getDeviationOffsetMm(mode: TimingDeviationMode): number {
  if (mode === 'early') return -0.5;
  if (mode === 'late') return 0.5;
  return 0;
}

/** Determines crank stroke phase from normalized angle. */
export function getCrankPhase(angleDeg: number): SimulationKinematics['phase'] {
  const a = normalizeAngle(angleDeg);
  if (a >= 345 || a < 18) return 'tdc';
  if (a >= 18 && a < 162) return 'downstroke';
  if (a >= 162 && a < 194) return 'bdc';
  if (a >= 194 && a < 240) return 'catching';
  return 'upstroke';
}

/**
 * Computes deterministic mechanical kinematics for the SVG simulation player
 * at any crank angle (0–360°), hotspot, machine category, and deviation mode.
 */
export function computeSimulationState(
  rawAngleDeg: number,
  timingWindow: [number, number],
  category: MachineCategory,
  deviationMode: TimingDeviationMode,
  activeHotspot: HotspotId
): SimulationKinematics {
  const angleDeg = normalizeAngle(rawAngleDeg);
  const rad = (angleDeg * Math.PI) / 180;
  const deviationOffsetMm = getDeviationOffsetMm(deviationMode);

  // Needle stroke: 0 at TDC (0°), +1 at BDC (180°)
  const strokeNorm = (1 - Math.cos(rad)) / 2;
  // Scale mechanical deviation visually (12px per 0.5mm for clarity in zoomed cutaway)
  const deviationPx = deviationOffsetMm * 24;
  // On needle-bar & take-up focus, apply offset to vertical needle bar travel
  const needleDevY = activeHotspot === 'needle-bar' ? -deviationPx * 0.7 : 0;
  const needleOffsetY = strokeNorm * 78 + needleDevY;

  // Hook rotates at 2:1 for lockstitch; loopers oscillate at 1:1 for overlock
  const hookAngleDeg = category === 'lockstitch' ? normalizeAngle(angleDeg * 2 - 42) : angleDeg;

  // Overlock looper swing: right (+26) near BDC/downstroke, left (-34) when ascending past scarf
  const looperSwingX = Math.sin(rad - 0.85) * 32 + (deviationMode === 'early' ? -6 : deviationMode === 'late' ? 6 : 0);

  // Thread loop forms right after BDC as needle starts ascending (185°–260°)
  let loopExpansion = 0;
  if (angleDeg >= 180 && angleDeg <= 285) {
    const t = (angleDeg - 180) / 105;
    loopExpansion = Math.sin(t * Math.PI);
  }

  // Feed dog elliptical path (peaks above throat plate between 290° and 65°)
  const feedOffsetX = Math.cos(rad + Math.PI * 0.15) * 18;
  const feedLiftRaw = Math.sin(rad - Math.PI * 0.8);
  const feedDevY = activeHotspot === 'feed-dog' ? -deviationOffsetMm * 14 : 0;
  const feedOffsetY = -Math.max(-0.5, feedLiftRaw) * 12 + feedDevY;

  // Thread take-up lever oscillates smoothly across 0°–360°
  const takeUpAngleDeg = Math.cos(rad + 0.35) * -28;

  const inTimingWindow = isAngleInWindow(angleDeg, timingWindow);

  // Base nominal gap is 0.08 mm; deviation shifts live display realistically
  const baseGap = activeHotspot === 'needle-bar' ? 2.4 : activeHotspot === 'feed-dog' ? 0.8 : 0.08;
  const liveGapMm = Number(Math.max(0, baseGap + deviationOffsetMm).toFixed(2));

  const screwArrowOpacity = inTimingWindow ? 1 : 0.32;

  return {
    angleDeg,
    phase: getCrankPhase(angleDeg),
    needleOffsetY,
    hookAngleDeg,
    looperSwingX,
    loopExpansion,
    feedOffsetX,
    feedOffsetY,
    takeUpAngleDeg,
    inTimingWindow,
    deviationOffsetMm,
    liveGapMm,
    screwArrowOpacity,
  };
}

/** Filters machine models with fast case-insensitive fuzzy matching. */
export function searchMachines(machines: MachineModel[], query: string): MachineModel[] {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return machines;

  const tokens = cleaned.split(/\s+/).filter(Boolean);

  return machines.filter((m) => {
    const haystack = [
      m.brand,
      m.model,
      m.fullName,
      m.category,
      m.typeLabel.bn,
      m.typeLabel.en,
      m.needleSystem,
      ...m.searchKeywords,
    ]
      .join(' ')
      .toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });
}

/** Formats crank angle with leading zero for tabular alignment. */
export function formatAngle(angleDeg: number): string {
  return `${Math.round(normalizeAngle(angleDeg)).toString().padStart(3, '0')}°`;
}
