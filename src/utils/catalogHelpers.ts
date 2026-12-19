import { SUB_ASSEMBLY_TEMPLATES } from '../data/catalogAssemblies';
import {
  AssemblyMode,
  ExplodedPart,
  PartCategory,
  PartMotionState,
  SubAssemblyId,
  SubAssemblyTemplate,
} from '../types/catalog';
import { MachineModel } from '../types/stitchspy';

const MACHINE_PART_PREFIX: Record<string, string> = {
  'juki-ddl-8700': 'JK-',
  'juki-mo-6714s': 'MO-',
  'jack-a4': 'JA4-',
  'brother-s-7100a': 'BR-',
  'pegasus-m700': 'PG-',
};

/** Returns the matching sub-assembly template adapted with model-specific part number prefixes. */
export function getAssemblyForMachine(
  machine: MachineModel,
  subAssemblyId: SubAssemblyId
): SubAssemblyTemplate {
  const base =
    SUB_ASSEMBLY_TEMPLATES.find(
      (tpl) =>
        tpl.id === subAssemblyId && tpl.machineCategory === machine.category
    ) ?? SUB_ASSEMBLY_TEMPLATES[0];

  const prefix = MACHINE_PART_PREFIX[machine.id] ?? '';
  return {
    ...base,
    parts: base.parts.map((part) => ({
      ...part,
      partNo: prefix ? `${prefix}${part.partNo}` : part.partNo,
    })),
  };
}

/** Returns parts ordered strictly by removeOrder ascending (disassemble) or reversed (assemble). */
export function getOrderedSteps(
  parts: ExplodedPart[],
  mode: AssemblyMode
): ExplodedPart[] {
  const sorted = [...parts].sort((a, b) => a.removeOrder - b.removeOrder);
  return mode === 'disassemble' ? sorted : sorted.reverse();
}

/** Lightweight search/filter across part numbers, English/Bangla names, and part category chips. */
export function filterParts(
  parts: ExplodedPart[],
  query: string,
  category: PartCategory | 'all'
): ExplodedPart[] {
  const norm = query.trim().toLowerCase();
  return parts.filter((part) => {
    const matchCategory = category === 'all' || part.category === category;
    if (!matchCategory) return false;
    if (!norm) return true;
    return (
      part.partNo.toLowerCase().includes(norm) ||
      part.nameEn.toLowerCase().includes(norm) ||
      part.nameBn.toLowerCase().includes(norm) ||
      part.toolRequired.toLowerCase().includes(norm)
    );
  });
}

/** Computes animated translation and directional arrow vectors for each part in the SVG view. */
export function computePartTransform(
  part: ExplodedPart,
  activeStepIndex: number,
  orderedParts: ExplodedPart[],
  mode: AssemblyMode,
  explodedOverview: boolean
): PartMotionState {
  const idx = orderedParts.findIndex((p) => p.id === part.id);
  const isActive = idx === activeStepIndex;

  let isExploded = false;
  if (explodedOverview) {
    isExploded = true;
  } else if (mode === 'disassemble') {
    // Active part slides outward; already-removed parts stay exploded; future parts sit assembled
    isExploded = idx !== -1 && idx <= activeStepIndex;
  } else {
    // Assemble mode: future parts wait exploded; active and previously installed parts slide inward
    isExploded = idx !== -1 && idx > activeStepIndex;
  }

  const tx = isExploded ? part.explodeDx : 0;
  const ty = isExploded ? part.explodeDy : 0;

  const mag = Math.hypot(part.explodeDx, part.explodeDy) || 1;
  // Arrow points outward for disassemble, inward for assemble
  const dirSign = mode === 'disassemble' ? 1 : -1;
  const arrowDx = (part.explodeDx / mag) * dirSign;
  const arrowDy = (part.explodeDy / mag) * dirSign;

  return {
    tx,
    ty,
    x: part.baseX + tx,
    y: part.baseY + ty,
    isActive,
    isExploded,
    opacity: isActive ? 1 : isExploded ? 0.88 : 0.96,
    arrowDx,
    arrowDy,
  };
}
