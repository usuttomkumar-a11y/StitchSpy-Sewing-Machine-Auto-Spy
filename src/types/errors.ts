import { LocalizedText } from './stitchspy';

export type ControlBoxBrandId =
  | 'ho-hsing'
  | 'ism'
  | 'jack'
  | 'juki'
  | 'qixing'
  | 'brother'
  | (string & {});

export type PcbConnectorId = 'CN-PWR' | 'CN-MTR' | 'CN-ENC' | 'CN-PED' | 'CN-SW';

export type PcbComponentId =
  | 'fuse'
  | 'igbt'
  | 'capacitor'
  | 'rectifier'
  | 'sensor'
  | 'mcu';

export interface ControlBoxBrand {
  id: ControlBoxBrandId;
  name: string;
  modelLabel: string;
  shortName: string;
  panelKeys: string[];
}

export interface MultimeterProbeSpec {
  mode: 'DC V' | 'AC V' | 'Ω / Continuity' | 'Diode';
  expectedReading: string;
  redPointLabel: LocalizedText;
  blackPointLabel: LocalizedText;
  /** SVG coordinates inside viewBox 0 0 640 380 */
  redXY: [number, number];
  blackXY: [number, number];
  passNote: LocalizedText;
}

export interface ResetStep {
  keyCap?: string;
  action: LocalizedText;
  displayAfter?: string;
}

export interface ErrorCodeEntry {
  id: string;
  brandId: ControlBoxBrandId;
  code: string;
  aliases: string[];
  severity: 'warning' | 'critical';
  title: LocalizedText;
  rootCauseBn: string;
  rootCauseEn: string;
  unplugConnector: PcbConnectorId;
  unplugInstruction: LocalizedText;
  inspectComponent: PcbComponentId;
  componentName: LocalizedText;
  componentCheck: LocalizedText;
  multimeter: MultimeterProbeSpec;
  resetSequenceTitle: LocalizedText;
  resetSteps: ResetStep[];
  verificationStatus?: 'needs_manual_check' | 'verified';
  animationUrl?: string;
}
