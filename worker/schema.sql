PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  xp_points INTEGER NOT NULL DEFAULT 0,
  completed_items_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS machines (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  model_no TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('Plain', 'Overlock', 'Flatlock')),
  mechanism_template TEXT NOT NULL DEFAULT 'lockstitch',
  diagram_svg_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'needs_manual_check' CHECK (verification_status IN ('needs_manual_check', 'verified')),
  source_ref TEXT,
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS timing_specs (
  id TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL,
  hotspot_key TEXT NOT NULL,
  part_name_bn TEXT NOT NULL,
  part_name_en TEXT NOT NULL,
  measurement_mm TEXT NOT NULL,
  tolerance_mm TEXT NOT NULL,
  hotspot_x REAL NOT NULL,
  hotspot_y REAL NOT NULL,
  animation_template_key TEXT NOT NULL,
  instruction_bn TEXT NOT NULL,
  instruction_en TEXT NOT NULL,
  wrong_timing_effect_bn TEXT NOT NULL,
  wrong_timing_effect_en TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
  UNIQUE (machine_id, hotspot_key)
);

CREATE TABLE IF NOT EXISTS control_boards (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  board_model TEXT NOT NULL UNIQUE,
  manual_url TEXT,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS error_codes (
  id TEXT PRIMARY KEY,
  board_id TEXT NOT NULL,
  error_code TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('warning', 'critical')),
  cause_bn TEXT NOT NULL,
  cause_en TEXT NOT NULL,
  safety_warning_bn TEXT NOT NULL,
  safety_warning_en TEXT NOT NULL,
  solution_steps_json TEXT NOT NULL DEFAULT '[]',
  probe_points_json TEXT NOT NULL DEFAULT '{}',
  components_json TEXT NOT NULL DEFAULT '{}',
  fix_animation_key TEXT NOT NULL,
  reset_procedure_bn TEXT NOT NULL,
  reset_procedure_en TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'needs_manual_check' CHECK (verification_status IN ('needs_manual_check', 'verified')),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (board_id) REFERENCES control_boards(id) ON DELETE CASCADE,
  UNIQUE (board_id, error_code)
);

CREATE TABLE IF NOT EXISTS catalog_parts (
  id TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL,
  assembly_type TEXT NOT NULL CHECK (assembly_type IN ('needle_bar', 'hook_looper', 'feed_dog')),
  part_no TEXT NOT NULL,
  part_name_bn TEXT NOT NULL,
  part_name_en TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  function_bn TEXT NOT NULL,
  function_en TEXT NOT NULL,
  step_order INTEGER NOT NULL DEFAULT 1,
  tools_needed TEXT NOT NULL DEFAULT '',
  torque_tip_bn TEXT NOT NULL DEFAULT '',
  torque_tip_en TEXT NOT NULL DEFAULT '',
  animation_key TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS model_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  request_type TEXT NOT NULL CHECK (request_type IN ('machine', 'error_code', 'catalog')),
  requested_brand TEXT NOT NULL,
  requested_model TEXT NOT NULL,
  error_code TEXT,
  notes TEXT NOT NULL DEFAULT '',
  image_r2_key TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'dismissed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS search_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  module TEXT NOT NULL CHECK (module IN ('timing', 'error')),
  query_text TEXT NOT NULL,
  result_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  guest_name TEXT,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  passed INTEGER NOT NULL CHECK (passed IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  mechanic_name TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  issued_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS release_versions (
  version INTEGER PRIMARY KEY AUTOINCREMENT,
  summary_bn TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  published_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS draft_updates (
  id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL,
  brand TEXT NOT NULL,
  candidate_model TEXT NOT NULL,
  source_url TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes for fast edge queries & analytics
CREATE INDEX IF NOT EXISTS idx_machines_published_version ON machines(is_published, version);
CREATE INDEX IF NOT EXISTS idx_machines_brand_model ON machines(brand, model_no);
CREATE INDEX IF NOT EXISTS idx_timing_specs_machine ON timing_specs(machine_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_error_codes_board_pub ON error_codes(board_id, is_published);
CREATE INDEX IF NOT EXISTS idx_catalog_parts_machine_asm ON catalog_parts(machine_id, assembly_type, step_order);
CREATE INDEX IF NOT EXISTS idx_model_requests_status ON model_requests(status, created_at);
CREATE INDEX IF NOT EXISTS idx_search_logs_module_query ON search_logs(module, query_text, result_count);
CREATE INDEX IF NOT EXISTS idx_draft_updates_status ON draft_updates(status, created_at);
CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates(user_id);
