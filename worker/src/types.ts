export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  KV: KVNamespace;
  ADMIN_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
  UPDATE_FEED_URLS?: string;
}

export interface SessionRecord {
  role: 'user' | 'admin';
  userId?: string;
  phone?: string;
  name?: string;
  createdAt: string;
}

export interface MachineRow {
  id: string;
  brand: string;
  model_no: string;
  category: 'Plain' | 'Overlock' | 'Flatlock';
  mechanism_template: string;
  diagram_svg_url: string | null;
  verification_status: 'needs_manual_check' | 'verified';
  source_ref: string | null;
  is_published: number;
  version: number;
  updated_at: string;
}

export interface TimingSpecRow {
  id: string;
  machine_id: string;
  hotspot_key: string;
  part_name_bn: string;
  part_name_en: string;
  measurement_mm: string;
  tolerance_mm: string;
  hotspot_x: number;
  hotspot_y: number;
  animation_template_key: string;
  instruction_bn: string;
  instruction_en: string;
  wrong_timing_effect_bn: string;
  wrong_timing_effect_en: string;
  sort_order: number;
}

export interface ControlBoardRow {
  id: string;
  brand: string;
  board_model: string;
  manual_url: string | null;
  is_published: number;
  updated_at: string;
}

export interface ErrorCodeRow {
  id: string;
  board_id: string;
  error_code: string;
  severity: 'warning' | 'critical';
  cause_bn: string;
  cause_en: string;
  safety_warning_bn: string;
  safety_warning_en: string;
  solution_steps_json: string;
  probe_points_json: string;
  components_json: string;
  fix_animation_key: string;
  reset_procedure_bn: string;
  reset_procedure_en: string;
  verification_status: 'needs_manual_check' | 'verified';
  is_published: number;
  updated_at: string;
}

export interface CatalogPartRow {
  id: string;
  machine_id: string;
  assembly_type: 'needle_bar' | 'hook_looper' | 'feed_dog';
  part_no: string;
  part_name_bn: string;
  part_name_en: string;
  qty: number;
  function_bn: string;
  function_en: string;
  step_order: number;
  tools_needed: string;
  torque_tip_bn: string;
  torque_tip_en: string;
  animation_key: string;
}

export interface ReleaseVersionRow {
  version: number;
  summary_bn: string;
  summary_en: string;
  entity_type: string;
  entity_id: string;
  published_at: string;
}

export interface UserRow {
  id: string;
  phone: string;
  name: string;
  pin_hash: string;
  role: 'user' | 'admin';
  xp_points: number;
  completed_items_json: string;
  created_at: string;
}

export interface ModelRequestRow {
  id: string;
  user_id: string | null;
  request_type: 'machine' | 'error_code' | 'catalog';
  requested_brand: string;
  requested_model: string;
  error_code: string | null;
  notes: string;
  image_r2_key: string | null;
  status: 'pending' | 'published' | 'dismissed';
  created_at: string;
}

export interface DraftUpdateRow {
  id: string;
  source_name: string;
  brand: string;
  candidate_model: string;
  source_url: string;
  payload_json: string;
  status: 'pending_review' | 'approved' | 'rejected';
  created_at: string;
}

export interface CertificateRow {
  id: string;
  user_id: string | null;
  mechanic_name: string;
  level: number;
  score: number;
  total: number;
  issued_at: string;
}

export const QUIZ_ANSWER_KEY: ReadonlyArray<{ id: string; correctIndex: number }> = [
  { id: 'q-hook-gap', correctIndex: 0 },
  { id: 'q-needle-rise', correctIndex: 1 },
  { id: 'q-e07', correctIndex: 1 },
  { id: 'q-ism-err02', correctIndex: 0 },
  { id: 'q-safety-lock', correctIndex: 1 },
];

export const BOOTSTRAP_CACHE_KEY = 'cache:bootstrap:v1';
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
export const USER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
