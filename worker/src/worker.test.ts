import { describe, expect, it } from 'vitest';
import { runAutoUpdateDiscovery } from './cron';
import { app } from './index';
import { Env } from './types';

function createMockKv(): KVNamespace {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  } as unknown as KVNamespace;
}

function createMockR2(): R2Bucket {
  const objects = new Map<string, { body: Uint8Array; contentType?: string }>();
  return {
    put: async (key: string, value: ArrayBuffer | Uint8Array, opts?: R2PutOptions) => {
      const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
      const ct =
        opts?.httpMetadata && !(opts.httpMetadata instanceof Headers)
          ? opts.httpMetadata.contentType
          : undefined;
      objects.set(key, { body: bytes, contentType: ct });
      return { key } as R2Object;
    },
    get: async (key: string) => {
      const found = objects.get(key);
      if (!found) return null;
      return {
        body: new Blob([found.body]).stream(),
        httpEtag: '"mock-etag"',
        httpMetadata: { contentType: found.contentType ?? 'application/octet-stream' },
      } as unknown as R2ObjectBody;
    },
  } as unknown as R2Bucket;
}

function createMockDb(): {
  db: D1Database;
  state: {
    machines: Array<Record<string, unknown>>;
    boards: Array<Record<string, unknown>>;
    errors: Array<Record<string, unknown>>;
    searchLogs: Array<Record<string, unknown>>;
    requests: Array<Record<string, unknown>>;
    quizAttempts: Array<Record<string, unknown>>;
    certificates: Array<Record<string, unknown>>;
    releases: Array<{ version: number; summary_bn: string; summary_en: string; entity_type: string; entity_id: string; published_at: string }>;
    drafts: Array<Record<string, unknown>>;
  };
} {
  const state = {
    machines: [
      {
        id: 'juki-ddl-8700',
        brand: 'JUKI',
        model_no: 'DDL-8700',
        category: 'Plain',
        mechanism_template: 'lockstitch',
        diagram_svg_url: null,
        verification_status: 'needs_manual_check',
        source_ref: 'seed',
        is_published: 1,
        version: 1,
        updated_at: '2026-01-01T00:00:00Z',
      },
    ] as Array<Record<string, unknown>>,
    boards: [
      {
        id: 'ho-hsing',
        brand: 'Ho Hsing',
        board_model: 'G60 / HVP-90',
        manual_url: null,
        is_published: 1,
        updated_at: '2026-01-01T00:00:00Z',
      },
    ] as Array<Record<string, unknown>>,
    errors: [
      {
        id: 'hh-e07',
        board_id: 'ho-hsing',
        error_code: 'E-07',
        severity: 'critical',
        cause_bn: 'মোটর লক',
        cause_en: 'Motor Lock',
        safety_warning_bn: '২ মিনিট অপেক্ষা করুন',
        safety_warning_en: 'Wait 2 minutes',
        solution_steps_json: '[]',
        probe_points_json: '{}',
        components_json: JSON.stringify({ aliases: ['E07', 'ERR07'] }),
        fix_animation_key: 'pcb-igbt',
        reset_procedure_bn: 'Reset',
        reset_procedure_en: 'Reset',
        verification_status: 'needs_manual_check',
        is_published: 1,
        updated_at: '2026-01-01T00:00:00Z',
      },
    ] as Array<Record<string, unknown>>,
    searchLogs: [] as Array<Record<string, unknown>>,
    requests: [] as Array<Record<string, unknown>>,
    users: [] as Array<Record<string, unknown>>,
    progressEvents: [] as Array<{ user_id: string; event_type: string; item_id: string; xp_awarded: number }>,
    catalogParts: [] as Array<Record<string, unknown>>,
    quizAttempts: [] as Array<Record<string, unknown>>,
    certificates: [] as Array<Record<string, unknown>>,
    releases: [
      {
        version: 1,
        summary_bn: 'Starter v1',
        summary_en: 'Starter v1',
        entity_type: 'seed',
        entity_id: 'starter-v1',
        published_at: '2026-01-01T00:00:00Z',
      },
    ],
    drafts: [] as Array<Record<string, unknown>>,
  };

  const makeStmt = (sql: string, params: unknown[] = []) => ({
    bind: (...next: unknown[]) => makeStmt(sql, next),
    first: async () => {
      if (/MAX\(version\)/i.test(sql)) {
        return { version: Math.max(...state.releases.map((r) => r.version)) };
      }
      if (/COUNT\(\*\).*FROM machines/i.test(sql)) return { cnt: state.machines.length };
      if (/COUNT\(\*\).*FROM control_boards/i.test(sql)) return { cnt: state.boards.length };
      if (/COUNT\(\*\).*FROM error_codes/i.test(sql)) return { cnt: state.errors.length };
      if (/COUNT\(\*\).*FROM catalog_parts/i.test(sql)) return { cnt: state.catalogParts.length };
      if (/COUNT\(\*\).*FROM model_requests/i.test(sql)) return { cnt: state.requests.length };
      if (/COUNT\(\*\).*FROM draft_updates/i.test(sql)) return { cnt: state.drafts.length };
      if (/FROM users WHERE phone = \?/i.test(sql)) {
        return state.users.find((u) => u.phone === params[0]) ?? null;
      }
      if (/FROM users WHERE id = \?/i.test(sql)) {
        return state.users.find((u) => u.id === params[0]) ?? null;
      }
      if (/FROM certificates WHERE id = \?/i.test(sql)) {
        return state.certificates.find((c) => c.id === params[0]) ?? null;
      }
      if (/FROM machines WHERE LOWER\(brand\)/i.test(sql)) {
        return (
          state.machines.find(
            (m) =>
              String(m.brand).toLowerCase() === String(params[0]).toLowerCase() &&
              String(m.model_no).toLowerCase() === String(params[1]).toLowerCase()
          ) ?? null
        );
      }
      if (/FROM draft_updates WHERE LOWER\(brand\)/i.test(sql)) {
        return (
          state.drafts.find(
            (d) =>
              String(d.brand).toLowerCase() === String(params[0]).toLowerCase() &&
              String(d.candidate_model).toLowerCase() === String(params[1]).toLowerCase()
          ) ?? null
        );
      }
      if (/FROM machines WHERE id = \?/i.test(sql)) {
        return state.machines.find((m) => m.id === params[0]) ?? null;
      }
      return null;
    },
    all: async () => {
      if (/FROM release_versions WHERE version > \?/i.test(sql)) {
        const since = Number(params[0] ?? 0);
        return { results: state.releases.filter((r) => r.version > since) };
      }
      if (/FROM release_versions/i.test(sql)) {
        return { results: [...state.releases].reverse() };
      }
      if (/FROM machines WHERE is_published = 1 AND version > \?/i.test(sql)) {
        const since = Number(params[0] ?? 0);
        return { results: state.machines.filter((m) => Number(m.version) > since) };
      }
      if (/FROM machines/i.test(sql)) {
        if (params.length > 0 && typeof params[0] === 'string' && params[0].includes('%')) {
          const term = params[0].replace(/%/g, '').toLowerCase();
          return {
            results: state.machines.filter(
              (m) =>
                String(m.brand).toLowerCase().includes(term) ||
                String(m.model_no).toLowerCase().includes(term)
            ),
          };
        }
        return { results: state.machines };
      }
      if (/FROM control_boards/i.test(sql)) return { results: state.boards };
      if (/FROM error_codes/i.test(sql)) {
        if (params[0]) {
          return { results: state.errors.filter((e) => e.board_id === params[0]) };
        }
        return { results: state.errors };
      }
      if (/FROM catalog_parts/i.test(sql)) return { results: state.catalogParts };
      if (/FROM search_logs/i.test(sql)) return { results: state.searchLogs };
      return { results: [] };
    },
    run: async () => {
      if (/INSERT INTO search_logs/i.test(sql)) {
        state.searchLogs.push({ module: params[0], query_text: params[1], result_count: params[2] });
      } else if (/INSERT INTO users/i.test(sql)) {
        state.users.push({
          id: params[0],
          phone: params[1],
          name: params[2],
          pin_hash: params[3],
          xp_points: 0,
          completed_items_json: '[]',
        });
      } else if (/UPDATE users SET xp_points/i.test(sql)) {
        const user = state.users.find((u) => u.id === params[2]);
        if (user) {
          user.xp_points = params[0];
          user.completed_items_json = params[1];
        }
      } else if (/INSERT INTO user_progress_events/i.test(sql)) {
        const exists = state.progressEvents.some(
          (p) => p.user_id === params[0] && p.event_type === params[1] && p.item_id === params[2]
        );
        if (!exists) {
          state.progressEvents.push({
            user_id: String(params[0]),
            event_type: String(params[1]),
            item_id: String(params[2]),
            xp_awarded: Number(params[3] ?? 0),
          });
          return { meta: { changes: 1, last_row_id: state.progressEvents.length } };
        }
        return { meta: { changes: 0, last_row_id: 0 } };
      } else if (/INSERT INTO model_requests/i.test(sql)) {
        state.requests.push({
          id: params[0],
          requested_brand: params[3],
          requested_model: params[4],
          image_r2_key: params[7],
        });
      } else if (/INSERT INTO quiz_attempts/i.test(sql)) {
        state.quizAttempts.push({ id: params[0], score: params[3], passed: params[5] });
      } else if (/INSERT INTO certificates/i.test(sql)) {
        state.certificates.push({
          id: params[0],
          user_id: params[1],
          mechanic_name: params[2],
          level: 1,
          score: params[3],
          total: params[4],
          issued_at: params[5],
        });
      } else if (/INSERT INTO draft_updates/i.test(sql)) {
        state.drafts.push({
          id: params[0],
          source_name: params[1],
          brand: params[2],
          candidate_model: params[3],
          source_url: params[4],
          payload_json: params[5],
          status: 'pending_review',
        });
      } else if (/INSERT INTO release_versions/i.test(sql)) {
        const nextVer = Math.max(...state.releases.map((r) => r.version)) + 1;
        state.releases.push({
          version: nextVer,
          summary_bn: String(params[0]),
          summary_en: String(params[1]),
          entity_type: String(params[2]),
          entity_id: String(params[3]),
          published_at: new Date().toISOString(),
        });
        return { meta: { last_row_id: nextVer } };
      } else if (/INSERT(?: OR REPLACE)? INTO machines/i.test(sql)) {
        const idx = state.machines.findIndex((m) => m.id === params[0]);
        const row = {
          id: params[0],
          brand: params[1],
          model_no: params[2],
          category: params[3],
          mechanism_template: params[4],
          diagram_svg_url: params[5],
          verification_status: params[6],
          source_ref: params[7],
          is_published: params[8],
          version: params[9],
          updated_at: new Date().toISOString(),
        };
        if (idx >= 0) state.machines[idx] = row;
        else state.machines.push(row);
      } else if (/INSERT(?: OR REPLACE)? INTO control_boards/i.test(sql)) {
        const idx = state.boards.findIndex((b) => b.id === params[0]);
        const row = {
          id: params[0],
          brand: params[1],
          board_model: params[2],
          manual_url: params[3],
          is_published: params[4],
          updated_at: new Date().toISOString(),
        };
        if (idx >= 0) state.boards[idx] = row;
        else state.boards.push(row);
      } else if (/INSERT(?: OR REPLACE)? INTO catalog_parts/i.test(sql)) {
        const idx = state.catalogParts.findIndex((p) => p.id === params[0]);
        const row = {
          id: params[0],
          machine_id: params[1],
          assembly_type: params[2],
          part_no: params[3],
          part_name_bn: params[4],
          part_name_en: params[5],
          qty: params[6],
          function_bn: params[7],
          function_en: params[8],
          step_order: params[9],
          tools_needed: params[10],
          torque_tip_bn: params[11],
          torque_tip_en: params[12],
          animation_key: params[13],
        };
        if (idx >= 0) state.catalogParts[idx] = row;
        else state.catalogParts.push(row);
      }
      return { meta: { changes: 1, last_row_id: 1 } };
    },
  });

  return {
    db: { prepare: (sql: string) => makeStmt(sql) } as unknown as D1Database,
    state,
  };
}

function makeEnv(adminKey = 'test-secret-admin-key-2026'): { env: Env; dbState: ReturnType<typeof createMockDb>['state'] } {
  const { db, state } = createMockDb();
  return {
    env: {
      DB: db,
      KV: createMockKv(),
      MEDIA: createMockR2(),
      ADMIN_API_KEY: adminKey,
      ALLOWED_ORIGINS: 'http://localhost:3000',
      UPDATE_FEED_URLS: '',
    },
    dbState: state,
  };
}

// Valid minimal 1x1 PNG bytes
const TINY_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
]);

describe('StitchSpy Worker API', () => {
  it('returns health, version, and caches bootstrap in KV', async () => {
    const { env } = makeEnv();
    const health = await app.request('/api/health', {}, env);
    expect(health.status).toBe(200);
    const hJson = (await health.json()) as { ok: boolean; version: number };
    expect(hJson.ok).toBe(true);
    expect(hJson.version).toBe(1);

    const b1 = await app.request('/api/bootstrap', {}, env);
    expect(b1.status).toBe(200);
    expect(b1.headers.get('X-StitchSpy-Cache')).toBe('MISS');

    const b2 = await app.request('/api/bootstrap', {}, env);
    expect(b2.headers.get('X-StitchSpy-Cache')).toBe('HIT');
  });

  it('searches machines and logs unmatched timing/error queries', async () => {
    const { env, dbState } = makeEnv();
    const found = await app.request('/api/machines/search?q=ddl', {}, env);
    expect(((await found.json()) as { count: number }).count).toBe(1);

    const miss = await app.request('/api/machines/search?q=KANSAI999', {}, env);
    expect(((await miss.json()) as { count: number }).count).toBe(0);
    expect(dbState.searchLogs.some((l) => l.query_text === 'KANSAI999')).toBe(true);

    const alias = await app.request('/api/boards/ho-hsing/errors/e07', {}, env);
    expect(alias.status).toBe(200);

    const errMiss = await app.request('/api/boards/ho-hsing/errors/E99', {}, env);
    expect(errMiss.status).toBe(404);
    expect(dbState.searchLogs.some((l) => String(l.query_text).includes('E99'))).toBe(true);
  });

  it('accepts valid PNG uploads on /api/requests and rejects SVG to prevent XSS', async () => {
    const { env } = makeEnv();

    const goodForm = new FormData();
    goodForm.append('request_type', 'machine');
    goodForm.append('requested_brand', 'SIRUBA');
    goodForm.append('requested_model', 'F007K');
    goodForm.append('photo', new File([TINY_PNG], 'plate.png', { type: 'image/png' }));
    const okRes = await app.request('/api/requests', { method: 'POST', body: goodForm }, env);
    expect(okRes.status).toBe(201);
    const okJson = (await okRes.json()) as { imageUrl: string };
    expect(okJson.imageUrl).toMatch(/^\/api\/media\/requests\//);

    const badForm = new FormData();
    badForm.append('request_type', 'machine');
    badForm.append('requested_brand', 'BAD');
    badForm.append('requested_model', 'XSS');
    badForm.append(
      'photo',
      new File(['<svg onload=alert(1)></svg>'], 'evil.svg', { type: 'image/svg+xml' })
    );
    const badRes = await app.request('/api/requests', { method: 'POST', body: badForm }, env);
    expect(badRes.status).toBe(400);
  });

  it('grades quiz server-side, issues certificate on >=4/5, and verifies via QR endpoint', async () => {
    const { env } = makeEnv();

    const failRes = await app.request(
      '/api/quiz/submit',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mechanicName: 'Rafi',
          answers: [{ questionId: 'q-hook-gap', selectedIndex: 3 }],
        }),
      },
      env
    );
    const failJson = (await failRes.json()) as { passed: boolean; certificate: unknown };
    expect(failJson.passed).toBe(false);
    expect(failJson.certificate).toBeNull();

    const passRes = await app.request(
      '/api/quiz/submit',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mechanicName: 'Kamrul Hasan',
          answers: [
            { questionId: 'q-hook-gap', selectedIndex: 0 },
            { questionId: 'q-needle-rise', selectedIndex: 1 },
            { questionId: 'q-e07', selectedIndex: 1 },
            { questionId: 'q-ism-err02', selectedIndex: 0 },
            { questionId: 'q-safety-lock', selectedIndex: 1 },
          ],
        }),
      },
      env
    );
    expect(passRes.status).toBe(200);
    const passJson = (await passRes.json()) as { score: number; passed: boolean; certificate: { id: string } };
    expect(passJson.score).toBe(5);
    expect(passJson.passed).toBe(true);
    expect(passJson.certificate.id).toMatch(/^SS-[0-9]{8}-[A-Z0-9]{6}$/);

    const verifyRes = await app.request(`/api/certificates/${passJson.certificate.id}`, {}, env);
    expect(verifyRes.status).toBe(200);
    expect(((await verifyRes.json()) as { valid: boolean }).valid).toBe(true);
  });

  it('rejects unauthenticated admin calls (401) and bumps version + delta on admin publish', async () => {
    const { env } = makeEnv('my-strong-secret-key-98765');

    const unauth = await app.request('/api/admin/overview', {}, env);
    expect(unauth.status).toBe(401);

    const badLogin = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: 'wrong-key-12345' }),
      },
      env
    );
    expect(badLogin.status).toBe(401);

    const goodLogin = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: 'my-strong-secret-key-98765' }),
      },
      env
    );
    expect(goodLogin.status).toBe(200);
    const { token } = (await goodLogin.json()) as { token: string };

    const pub = await app.request(
      '/api/admin/machines',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          brand: 'SIRUBA',
          model_no: 'F007K',
          category: 'Flatlock',
          mechanism_template: 'flatlock',
          verification_status: 'needs_manual_check',
          is_published: true,
        }),
      },
      env
    );
    expect(pub.status).toBe(201);
    const pubJson = (await pub.json()) as { version: number };
    expect(pubJson.version).toBe(2);

    const delta = await app.request('/api/updates/delta?since=1', {}, env);
    const deltaJson = (await delta.json()) as { changed: boolean; machines: Array<{ model_no: string }> };
    expect(deltaJson.changed).toBe(true);
    expect(deltaJson.machines.some((m) => m.model_no === 'F007K')).toBe(true);
  });

  it('skips cron discovery safely when UPDATE_FEED_URLS is blank', async () => {
    const { env } = makeEnv();
    const res = await runAutoUpdateDiscovery(env);
    expect(res.skipped).toBe(true);
    expect(res.draftsInserted).toBe(0);
  });

  it('rejects oversized (>2MB) and HTML uploads on /api/requests', async () => {
    const { env } = makeEnv();

    const htmlForm = new FormData();
    htmlForm.append('request_type', 'machine');
    htmlForm.append('requested_brand', 'EVIL');
    htmlForm.append('requested_model', 'HTML1');
    htmlForm.append('photo', new File(['<html><script>alert(1)</script></html>'], 'x.html', { type: 'text/html' }));
    const htmlRes = await app.request('/api/requests', { method: 'POST', body: htmlForm }, env);
    expect(htmlRes.status).toBe(400);

    const bigPng = new Uint8Array(2 * 1024 * 1024 + 128);
    bigPng.set(TINY_PNG, 0);
    const bigForm = new FormData();
    bigForm.append('request_type', 'machine');
    bigForm.append('requested_brand', 'BIG');
    bigForm.append('requested_model', 'FILE1');
    bigForm.append('photo', new File([bigPng], 'huge.png', { type: 'image/png' }));
    const bigRes = await app.request('/api/requests', { method: 'POST', body: bigForm }, env);
    expect(bigRes.status).toBe(400);
  });

  it('handles /api/auth/register, /api/auth/login, and deduplicated /api/progress/event XP awards', async () => {
    const { env } = makeEnv();
    const reg = await app.request(
      '/api/auth/register',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '01711223344', name: 'Sajjad', pin: '4829' }),
      },
      env
    );
    expect(reg.status).toBe(201);

    const login = await app.request(
      '/api/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '01711223344', pin: '4829' }),
      },
      env
    );
    expect(login.status).toBe(200);
    const { token } = (await login.json()) as { token: string };

    const ev1 = await app.request(
      '/api/progress/event',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ eventType: 'timing', itemId: 'juki-ddl-8700' }),
      },
      env
    );
    expect(ev1.status).toBe(200);
    const j1 = (await ev1.json()) as { awarded: number; xp_points: number };
    expect(j1.awarded).toBe(15);
    expect(j1.xp_points).toBe(15);

    const ev2 = await app.request(
      '/api/progress/event',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ eventType: 'timing', itemId: 'juki-ddl-8700' }),
      },
      env
    );
    const j2 = (await ev2.json()) as { awarded: number; xp_points: number };
    expect(j2.awarded).toBe(0);
    expect(j2.xp_points).toBe(15);
  });

  it('supports admin export/import roundtrip and invalidates KV bootstrap cache', async () => {
    const { env, dbState } = makeEnv('admin-export-secret-2026');
    // Prime KV cache first
    const warm = await app.request('/api/bootstrap', {}, env);
    expect(warm.headers.get('X-StitchSpy-Cache')).toBe('MISS');
    const hit = await app.request('/api/bootstrap', {}, env);
    expect(hit.headers.get('X-StitchSpy-Cache')).toBe('HIT');

    const login = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: 'admin-export-secret-2026' }),
      },
      env
    );
    const { token } = (await login.json()) as { token: string };

    const exported = await app.request('/api/admin/export', {
      headers: { Authorization: `Bearer ${token}` },
    }, env);
    expect(exported.status).toBe(200);
    const expJson = (await exported.json()) as { machines: Array<Record<string, unknown>> };
    expect(expJson.machines.length).toBe(1);

    const imp = await app.request(
      '/api/admin/import',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          machines: [
            {
              id: 'yamato-vg2700',
              brand: 'YAMATO',
              model_no: 'VG2700',
              category: 'Flatlock',
              mechanism_template: 'flatlock',
              verification_status: 'needs_manual_check',
              is_published: true,
            },
          ],
          boards: [],
          errors: [],
          catalog: [],
        }),
      },
      env
    );
    expect(imp.status).toBe(200);
    expect(dbState.machines.some((m) => m.id === 'yamato-vg2700')).toBe(true);

    // KV cache must be invalidated after import
    const afterImp = await app.request('/api/bootstrap', {}, env);
    expect(afterImp.headers.get('X-StitchSpy-Cache')).toBe('MISS');
  });

  it('blocks R2 path traversal attempts with 400', async () => {
    const { env } = makeEnv();
    const res1 = await app.request('/api/media/..%2Fsecret.txt', {}, env);
    expect(res1.status).toBe(400);
    const res2 = await app.request('/api/media/requests/..%2F..%2Fetc%2Fpasswd', {}, env);
    expect(res2.status).toBe(400);
  });

  it('stages cron feed items into draft_updates as pending_review without auto-publishing to machines', async () => {
    const { env, dbState } = makeEnv();
    env.UPDATE_FEED_URLS = 'https://example.com/stitchspy-feed.json';
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          items: [
            {
              brand: 'KANSAI',
              model: 'DFB-1412P',
              source: 'example.com',
              url: 'https://example.com/kansai-dfb-1412p',
              summary: 'New chainstitch spec bulletin',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    try {
      const result = await runAutoUpdateDiscovery(env);
      expect(result.skipped).toBe(false);
      expect(result.draftsInserted).toBe(1);
      expect(dbState.drafts.length).toBe(1);
      expect(dbState.drafts[0].status).toBe('pending_review');
      expect(dbState.machines.some((m) => m.brand === 'KANSAI')).toBe(false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
