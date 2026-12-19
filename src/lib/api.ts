/**
 * Typed HTTP client for StitchSpy Cloudflare Worker API.
 * Session tokens are held strictly in memory (never localStorage/sessionStorage).
 */

const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

// Allow explicit Worker URL in production or relative /api proxy in local dev.
export const API_BASE_URL = rawBase;
export const HAS_EXPLICIT_API_URL = rawBase.length > 0;

let userSessionToken: string | null = null;
let adminSessionToken: string | null = null;

export function setUserToken(token: string | null): void {
  userSessionToken = token;
}

export function getUserToken(): string | null {
  return userSessionToken;
}

export function setAdminToken(token: string | null): void {
  adminSessionToken = token;
}

export function getAdminToken(): string | null {
  return adminSessionToken;
}

export interface ApiError {
  status: number;
  message: string;
}

async function requestJson<T>(
  path: string,
  options: RequestInit & {
    auth?: 'user' | 'admin' | 'none';
    timeoutMs?: number;
  } = {}
): Promise<T> {
  const { auth = 'none', timeoutMs = 6000, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const reqHeaders = new Headers(headers);
  if (!(rest.body instanceof FormData) && !reqHeaders.has('Content-Type') && rest.body) {
    reqHeaders.set('Content-Type', 'application/json');
  }
  const token = auth === 'admin' ? adminSessionToken : auth === 'user' ? userSessionToken : null;
  if (token) {
    reqHeaders.set('Authorization', `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: reqHeaders,
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw { status: res.status, message: 'Non-JSON API response' } as ApiError;
    }
    const data = (await res.json()) as T & { error?: string };
    if (!res.ok) {
      throw {
        status: res.status,
        message: typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`,
      } as ApiError;
    }
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}

export interface RemoteReleaseItem {
  version: number;
  summary_bn: string;
  summary_en: string;
  entity_type: string;
  entity_id: string;
  published_at: string;
}

export interface RemoteMachineRow {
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

export interface RemoteBoardRow {
  id: string;
  brand: string;
  board_model: string;
  manual_url: string | null;
  is_published: number;
  updated_at: string;
}

export interface RemoteErrorRow {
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

export interface RemoteCatalogPartRow {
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

export interface BootstrapPayload {
  version: number;
  machines: RemoteMachineRow[];
  timingSpecs: Array<Record<string, unknown>>;
  boards: RemoteBoardRow[];
  errors: RemoteErrorRow[];
  catalogParts: RemoteCatalogPartRow[];
  feed: RemoteReleaseItem[];
}

export interface DeltaPayload extends BootstrapPayload {
  since: number;
  changed: boolean;
}

export interface RemoteUser {
  id: string;
  phone: string;
  name: string;
  xp_points: number;
  completed_items: string[];
}

export interface RemoteCertificate {
  id: string;
  mechanic_name: string;
  level: number;
  score: number;
  total: number;
  issued_at: string;
}

export interface AdminOverviewPayload {
  counts: {
    machines: number;
    boards: number;
    errors: number;
    catalogParts: number;
    pendingRequests: number;
    pendingDrafts: number;
  };
  version: number;
  missingDemand: Array<{
    module: string;
    query_text: string;
    hits: number;
    last_seen_at: string;
  }>;
}

export interface RemoteAdminRequest {
  id: string;
  request_type: 'machine' | 'error_code' | 'catalog';
  requested_brand: string;
  requested_model: string;
  error_code: string | null;
  notes: string;
  image_r2_key: string | null;
  imageUrl: string | null;
  status: 'pending' | 'published' | 'dismissed';
  created_at: string;
}

export interface RemoteDraftUpdate {
  id: string;
  source_name: string;
  brand: string;
  candidate_model: string;
  source_url: string;
  payload_json: string;
  status: 'pending_review' | 'approved' | 'rejected';
  created_at: string;
}

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/api/')) return `${API_BASE_URL}${url}`;
  return url;
}

export const apiClient = {
  getVersion: () =>
    requestJson<{ version: number; feed: RemoteReleaseItem[] }>('/api/updates/version'),

  getBootstrap: () => requestJson<BootstrapPayload>('/api/bootstrap'),

  getDelta: (since: number) =>
    requestJson<DeltaPayload>(`/api/updates/delta?since=${encodeURIComponent(String(since))}`),

  searchMachines: (q: string) =>
    requestJson<{ query: string; count: number; machines: RemoteMachineRow[] }>(
      `/api/machines/search?q=${encodeURIComponent(q)}`
    ),

  lookupErrorCode: (boardId: string, code: string) =>
    requestJson<{ errorCode: RemoteErrorRow }>(
      `/api/boards/${encodeURIComponent(boardId)}/errors/${encodeURIComponent(code)}`
    ),

  submitRequestForm: (formData: FormData) =>
    requestJson<{ ok: boolean; id: string; imageUrl: string | null; status: string }>(
      '/api/requests',
      { method: 'POST', body: formData, auth: userSessionToken ? 'user' : 'none', timeoutMs: 12000 }
    ),

  registerUser: (payload: { phone: string; name: string; pin: string }) =>
    requestJson<{ ok: boolean; token: string; user: RemoteUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginUser: (payload: { phone: string; pin: string }) =>
    requestJson<{ ok: boolean; token: string; user: RemoteUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logoutUser: () =>
    requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST', auth: 'user' }),

  sendProgressEvent: (eventType: 'timing' | 'error' | 'assembly', itemId: string) =>
    requestJson<{ ok: boolean; awarded: number; xp_points: number; completed_items: string[] }>(
      '/api/progress/event',
      { method: 'POST', auth: 'user', body: JSON.stringify({ eventType, itemId }) }
    ),

  submitQuiz: (mechanicName: string, answers: Array<{ questionId: string; selectedIndex: number }>) =>
    requestJson<{
      ok: boolean;
      attemptId: string;
      score: number;
      total: number;
      passed: boolean;
      certificate: RemoteCertificate | null;
    }>('/api/quiz/submit', {
      method: 'POST',
      auth: userSessionToken ? 'user' : 'none',
      body: JSON.stringify({ mechanicName, answers }),
    }),

  verifyCertificate: (certId: string) =>
    requestJson<{ valid: boolean; certificate: RemoteCertificate }>(
      `/api/certificates/${encodeURIComponent(certId)}`
    ),

  adminLogin: (apiKey: string) =>
    requestJson<{ ok: boolean; token: string; expiresInSeconds: number }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ apiKey }),
    }),

  adminLogout: () =>
    requestJson<{ ok: boolean }>('/api/admin/logout', { method: 'POST', auth: 'admin' }),

  getAdminOverview: () =>
    requestJson<AdminOverviewPayload>('/api/admin/overview', { auth: 'admin' }),

  publishAdminMachine: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; id: string; version: number }>('/api/admin/machines', {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify(payload),
    }),

  publishAdminBoard: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; id: string; version: number }>('/api/admin/boards', {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify(payload),
    }),

  publishAdminError: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; id: string; version: number }>('/api/admin/errors', {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify(payload),
    }),

  publishAdminCatalogPart: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; id: string; version: number }>('/api/admin/catalog', {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify(payload),
    }),

  uploadAdminMedia: (file: File, folder = 'animations') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    return requestJson<{ ok: boolean; key: string; url: string; contentType: string; size: number }>(
      '/api/admin/media',
      { method: 'POST', auth: 'admin', body: fd, timeoutMs: 25000 }
    );
  },

  getAdminRequests: () =>
    requestJson<{ requests: RemoteAdminRequest[] }>('/api/admin/requests', { auth: 'admin' }),

  patchAdminRequest: (id: string, status: 'pending' | 'published' | 'dismissed') =>
    requestJson<{ ok: boolean; id: string; status: string }>(
      `/api/admin/requests/${encodeURIComponent(id)}`,
      { method: 'PATCH', auth: 'admin', body: JSON.stringify({ status }) }
    ),

  getAdminDrafts: () =>
    requestJson<{ drafts: RemoteDraftUpdate[] }>('/api/admin/drafts', { auth: 'admin' }),

  patchAdminDraft: (id: string, status: 'pending_review' | 'approved' | 'rejected') =>
    requestJson<{ ok: boolean; id: string; status: string }>(
      `/api/admin/drafts/${encodeURIComponent(id)}`,
      { method: 'PATCH', auth: 'admin', body: JSON.stringify({ status }) }
    ),

  exportAdminSeed: () =>
    requestJson<Record<string, unknown>>('/api/admin/export', { auth: 'admin' }),

  importAdminSeed: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; version: number }>('/api/admin/import', {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify(payload),
    }),
};
