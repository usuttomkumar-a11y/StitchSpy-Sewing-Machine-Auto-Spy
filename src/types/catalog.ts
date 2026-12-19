import { LocalizedText, MachineCategory } from './stitchspy';

export type SubAssemblyId = 'needle-bar' | 'hook-looper' | 'feed-dog';

export type AssemblyMode = 'disassemble' | 'assemble';

export type PartCategory = 'screw' | 'washer' | 'spring' | 'bushing' | 'core' | 'plate';

export type PartShapeKind =
  | 'screw'
  | 'washer'
  | 'spring'
  | 'bushing'
  | 'needle-bar'
  | 'clamp'
  | 'hook'
  | 'looper'
  | 'bobbin-case'
  | 'feed-dog'
  | 'plate'
  | 'shaft'
  | 'holder';

export interface ExplodedPart {
  id: string;
  partNo: string;
  category: PartCategory;
  shape: PartShapeKind;
  nameEn: string;
  nameBn: string;
  qty: number;
  functionText: LocalizedText;
  /** Assembled anchor coordinate in SVG viewBox (0 0 680 420) */
  baseX: number;
  baseY: number;
  /** Displacement vector when fully disassembled / exploded */
  explodeDx: number;
  explodeDy: number;
  /** Callout label position in SVG viewBox */
  labelX: number;
  labelY: number;
  /** Shape box dimensions */
  width: number;
  height: number;
  /** 1-based removal order for Disassemble (Assemble reverses automatically) */
  removeOrder: number;
  toolRequired: string;
  disassembleInstruction: LocalizedText;
  assembleInstruction: LocalizedText;
  safetyTip?: LocalizedText;
  verificationStatus?: 'needs_manual_check' | 'verified';
  animationUrl?: string;
}

export interface SubAssemblyTemplate {
  id: SubAssemblyId;
  machineCategory: MachineCategory;
  code: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  overview: LocalizedText;
  tools: string[];
  parts: ExplodedPart[];
}

export interface PartMotionState {
  tx: number;
  ty: number;
  x: number;
  y: number;
  isActive: boolean;
  /** True when the part is currently separated/out of its assembled seat */
  isExploded: boolean;
  opacity: number;
  /** Normalized outward/inward vector for directional arrow rendering */
  arrowDx: number;
  arrowDy: number;
}
