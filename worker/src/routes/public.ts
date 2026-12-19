import { Hono } from 'hono';
import {
  checkRateLimit,
  createSession,
  extractBearerToken,
  generateCertificateCode,
  generateId,
  getSession,
  hashPin,
  revokeSession,
  verifyPin,
} from '../auth';
import {
  BOOTSTRAP_CACHE_KEY,
  CatalogPartRow,
  CertificateRow,
  ControlBoardRow,
  Env,
  ErrorCodeRow,
  MachineRow,
  QUIZ_ANSWER_KEY,
  ReleaseVersionRow,
  TimingSpecRow,
  USER_SESSION_TTL_SECONDS,
  UserRow,
} from '../types';
import {
  loginSchema,
  progressEventSchema,
  quizSubmitSchema,
  registerSchema,
  requestCreateJsonSchema,
  validateRequestImage,
} from '../validation';

export const publicRoutes = new Hono<{ Bindings: Env }>();

function getClientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local'
  );
}

async function getLatestVersion(db: D1Database): Promise<number> {
  const row = await db
    .prepare('SELECT COALESCE(MAX(version), 1) AS version FROM release_versions')
    .first<{ version: number }>();
  return row?.version ?? 1;
}

publicRoutes.get('/health', async (c) => {
  try {
    const version = await getLatestVersion(c.env.DB);
    return c.json({
      ok: true,
      service: 'stitchspy-api',
      dbConnected: true,
      version,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return c.json({ ok: false, service: 'stitchspy-api', dbConnected: false }, 500);
  }
});

publicRoutes.get('/updates/version', async (c) => {
  const version = await getLatestVersion(c.env.DB);
  const feed = await c.env.DB.prepare(
    'SELECT version, summary_bn, summary_en, entity_type, entity_id, published_at FROM release_versions ORDER BY version DESC LIMIT 20'
  ).all<ReleaseVersionRow>();
  return c.json({ version, feed: feed.results ?? [] });
});

publicRoutes.get('/updates/delta', async (c) => {
  const sinceRaw = Number(c.req.query('since') ?? '0');
  const since = Number.isFinite(sinceRaw) && sinceRaw >= 0 ? Math.floor(sinceRaw) : 0;
  const currentVersion = await getLatestVersion(c.env.DB);

  const machines = await c.env.DB.prepare(
    'SELECT * FROM machines WHERE is_published = 1 AND version > ? ORDER BY version ASC'
  )
    .bind(since)
    .all<MachineRow>();

  const machineIds = (machines.results ?? []).map((m) => m.id);
  let timingSpecs: TimingSpecRow[] = [];
  let catalogParts: CatalogPartRow[] = [];
  if (machineIds.length > 0) {
    const placeholders = machineIds.map(() => '?').join(',');
    const specsRes = await c.env.DB.prepare(
      `SELECT * FROM timing_specs WHERE machine_id IN (${placeholders}) ORDER BY sort_order ASC`
    )
      .bind(...machineIds)
      .all<TimingSpecRow>();
    timingSpecs = specsRes.results ?? [];
    const catRes = await c.env.DB.prepare(
      `SELECT * FROM catalog_parts WHERE machine_id IN (${placeholders}) ORDER BY step_order ASC`
    )
      .bind(...machineIds)
      .all<CatalogPartRow>();
    catalogParts = catRes.results ?? [];
  }

  const boards = await c.env.DB.prepare(
    'SELECT * FROM control_boards WHERE is_published = 1 ORDER BY brand ASC'
  ).all<ControlBoardRow>();
  const errors = await c.env.DB.prepare(
    'SELECT * FROM error_codes WHERE is_published = 1 ORDER BY board_id ASC, error_code ASC'
  ).all<ErrorCodeRow>();
  const feed = await c.env.DB.prepare(
    'SELECT version, summary_bn, summary_en, entity_type, entity_id, published_at FROM release_versions WHERE version > ? ORDER BY version DESC LIMIT 20'
  )
    .bind(since)
    .all<ReleaseVersionRow>();

  return c.json({
    since,
    version: currentVersion,
    changed: currentVersion > since,
    machines: machines.results ?? [],
    timingSpecs,
    boards: boards.results ?? [],
    errors: errors.results ?? [],
    catalogParts,
    feed: feed.results ?? [],
  });
});

publicRoutes.get('/bootstrap', async (c) => {
  const cached = await c.env.KV.get(BOOTSTRAP_CACHE_KEY);
  if (cached) {
    return new Response(cached, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-StitchSpy-Cache': 'HIT',
      },
    });
  }

  const version = await getLatestVersion(c.env.DB);
  const [machines, timingSpecs, boards, errors, catalogParts, feed] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM machines WHERE is_published = 1 ORDER BY brand ASC, model_no ASC').all<MachineRow>(),
    c.env.DB.prepare('SELECT * FROM timing_specs ORDER BY machine_id ASC, sort_order ASC').all<TimingSpecRow>(),
    c.env.DB.prepare('SELECT * FROM control_boards WHERE is_published = 1 ORDER BY brand ASC').all<ControlBoardRow>(),
    c.env.DB.prepare('SELECT * FROM error_codes WHERE is_published = 1 ORDER BY board_id ASC, error_code ASC').all<ErrorCodeRow>(),
    c.env.DB.prepare('SELECT * FROM catalog_parts ORDER BY machine_id ASC, assembly_type ASC, step_order ASC').all<CatalogPartRow>(),
    c.env.DB.prepare('SELECT version, summary_bn, summary_en, entity_type, entity_id, published_at FROM release_versions ORDER BY version DESC LIMIT 20').all<ReleaseVersionRow>(),
  ]);

  const payload = JSON.stringify({
    version,
    machines: machines.results ?? [],
    timingSpecs: timingSpecs.results ?? [],
    boards: boards.results ?? [],
    errors: errors.results ?? [],
    catalogParts: catalogParts.results ?? [],
    feed: feed.results ?? [],
  });

  await c.env.KV.put(BOOTSTRAP_CACHE_KEY, payload, { expirationTtl: 60 });

  return new Response(payload, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-StitchSpy-Cache': 'MISS',
    },
  });
});

publicRoutes.get('/machines/search', async (c) => {
  const q = (c.req.query('q') ?? '').trim().slice(0, 80);
  let results: MachineRow[];

  if (!q) {
    const all = await c.env.DB.prepare(
      'SELECT * FROM machines WHERE is_published = 1 ORDER BY brand ASC, model_no ASC LIMIT 50'
    ).all<MachineRow>();
    results = all.results ?? [];
  } else {
    const pattern = `%${q}%`;
    const matched = await c.env.DB.prepare(
      `SELECT * FROM machines
       WHERE is_published = 1
         AND (LOWER(brand) LIKE LOWER(?) OR LOWER(model_no) LIKE LOWER(?) OR LOWER(category) LIKE LOWER(?))
       ORDER BY brand ASC, model_no ASC LIMIT 30`
    )
      .bind(pattern, pattern, pattern)
      .all<MachineRow>();
    results = matched.results ?? [];

    if (q.length >= 2 && results.length === 0) {
      await c.env.DB.prepare(
        'INSERT INTO search_logs (module, query_text, result_count) VALUES (?, ?, ?)'
      )
        .bind('timing', q.toUpperCase(), 0)
        .run();
    }
  }

  return c.json({ query: q, count: results.length, machines: results });
});

publicRoutes.get('/machines/:id/timing', async (c) => {
  const id = c.req.param('id').trim();
  const machine = await c.env.DB.prepare(
    'SELECT * FROM machines WHERE id = ? AND is_published = 1 LIMIT 1'
  )
    .bind(id)
    .first<MachineRow>();

  if (!machine) {
    return c.json({ error: 'Machine not found.' }, 404);
  }

  const specs = await c.env.DB.prepare(
    'SELECT * FROM timing_specs WHERE machine_id = ? ORDER BY sort_order ASC'
  )
    .bind(id)
    .all<TimingSpecRow>();

  return c.json({ machine, timingSpecs: specs.results ?? [] });
});

publicRoutes.get('/boards', async (c) => {
  const boards = await c.env.DB.prepare(
    'SELECT * FROM control_boards WHERE is_published = 1 ORDER BY brand ASC'
  ).all<ControlBoardRow>();
  return c.json({ boards: boards.results ?? [] });
});

publicRoutes.get('/boards/:boardId/errors', async (c) => {
  const boardId = c.req.param('boardId').trim();
  const errors = await c.env.DB.prepare(
    'SELECT * FROM error_codes WHERE board_id = ? AND is_published = 1 ORDER BY error_code ASC'
  )
    .bind(boardId)
    .all<ErrorCodeRow>();
  return c.json({ boardId, errors: errors.results ?? [] });
});

publicRoutes.get('/boards/:boardId/errors/:code', async (c) => {
  const boardId = c.req.param('boardId').trim();
  const rawCode = decodeURIComponent(c.req.param('code')).trim().slice(0, 32);
  const normalized = rawCode.toUpperCase().replace(/[^A-Z0-9]/g, '');

  const allForBoard = await c.env.DB.prepare(
    'SELECT * FROM error_codes WHERE board_id = ? AND is_published = 1'
  )
    .bind(boardId)
    .all<ErrorCodeRow>();

  const rows = allForBoard.results ?? [];
  const found = rows.find((row) => {
    const codeNorm = row.error_code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (codeNorm === normalized) return true;
    try {
      const comp = JSON.parse(row.components_json) as { aliases?: string[] };
      return (comp.aliases ?? []).some(
        (a) => a.toUpperCase().replace(/[^A-Z0-9]/g, '') === normalized
      );
    } catch {
      return false;
    }
  });

  if (!found) {
    if (rawCode.length >= 2) {
      await c.env.DB.prepare(
        'INSERT INTO search_logs (module, query_text, result_count) VALUES (?, ?, ?)'
      )
        .bind('error', `${boardId.toUpperCase()} ${rawCode.toUpperCase()}`, 0)
        .run();
    }
    return c.json({ error: 'Error code not found for this board.' }, 404);
  }

  return c.json({ errorCode: found });
});

publicRoutes.get('/machines/:id/catalog', async (c) => {
  const id = c.req.param('id').trim();
  const assembly = c.req.query('assembly')?.trim();

  if (assembly && !['needle_bar', 'hook_looper', 'feed_dog'].includes(assembly)) {
    return c.json({ error: 'Invalid assembly filter.' }, 400);
  }

  const stmt = assembly
    ? c.env.DB.prepare(
        'SELECT * FROM catalog_parts WHERE machine_id = ? AND assembly_type = ? ORDER BY step_order ASC'
      ).bind(id, assembly)
    : c.env.DB.prepare(
        'SELECT * FROM catalog_parts WHERE machine_id = ? ORDER BY assembly_type ASC, step_order ASC'
      ).bind(id);

  const parts = await stmt.all<CatalogPartRow>();
  return c.json({ machineId: id, assembly: assembly ?? 'all', parts: parts.results ?? [] });
});

publicRoutes.post('/requests', async (c) => {
  const limit = await checkRateLimit(c.env, 'requests', getClientIp(c.req.raw), 10, 600);
  if (!limit.allowed) {
    return c.json({ error: 'Too many requests. Please wait a few minutes.' }, 429);
  }

  const userToken = extractBearerToken(c.req.header('Authorization'));
  const userSession = await getSession(c.env.KV, 'user', userToken);
  const contentType = (c.req.header('content-type') ?? '').toLowerCase();

  let requestType: 'machine' | 'error_code' | 'catalog' = 'machine';
  let brand = '';
  let model = '';
  let errorCode: string | null = null;
  let notes = '';
  let imageR2Key: string | null = null;

  if (contentType.includes('multipart/form-data')) {
    const form = await c.req.formData();
    const parsed = requestCreateJsonSchema.safeParse({
      request_type: String(form.get('request_type') ?? 'machine'),
      requested_brand: String(form.get('requested_brand') ?? ''),
      requested_model: String(form.get('requested_model') ?? ''),
      error_code: form.get('error_code') ? String(form.get('error_code')) : null,
      notes: String(form.get('notes') ?? ''),
    });
    if (!parsed.success) {
      return c.json({ error: 'Invalid request fields.', details: parsed.error.flatten() }, 400);
    }
    requestType = parsed.data.request_type;
    brand = parsed.data.requested_brand;
    model = parsed.data.requested_model;
    errorCode = parsed.data.error_code ?? null;
    notes = parsed.data.notes;

    const photo = form.get('photo');
    if (photo && typeof photo !== 'string') {
      const file = photo as File;
      const bytes = new Uint8Array(await file.arrayBuffer());
      const check = validateRequestImage(file.type || '', bytes);
      if (!check.ok) {
        return c.json({ error: check.error }, 400);
      }
      imageR2Key = `requests/${generateId('img')}.${check.ext}`;
      await c.env.MEDIA.put(imageR2Key, bytes, {
        httpMetadata: { contentType: check.mime },
      });
    }
  } else {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json({ error: 'Invalid JSON body.' }, 400);
    }
    const parsed = requestCreateJsonSchema.safeParse(rawBody);
    if (!parsed.success) {
      return c.json({ error: 'Invalid request fields.', details: parsed.error.flatten() }, 400);
    }
    requestType = parsed.data.request_type;
    brand = parsed.data.requested_brand;
    model = parsed.data.requested_model;
    errorCode = parsed.data.error_code ?? null;
    notes = parsed.data.notes;
  }

  const id = generateId('req');
  await c.env.DB.prepare(
    `INSERT INTO model_requests (id, user_id, request_type, requested_brand, requested_model, error_code, notes, image_r2_key, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
  )
    .bind(id, userSession?.userId ?? null, requestType, brand, model, errorCode, notes, imageR2Key)
    .run();

  return c.json(
    {
      ok: true,
      id,
      imageUrl: imageR2Key ? `/api/media/${imageR2Key}` : null,
      status: 'pending',
    },
    201
  );
});

publicRoutes.post('/auth/register', async (c) => {
  const limit = await checkRateLimit(c.env, 'auth', getClientIp(c.req.raw), 10, 600);
  if (!limit.allowed) {
    return c.json({ error: 'Too many authentication attempts. Try again later.' }, 429);
  }

  const parsed = registerSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid registration data.', details: parsed.error.flatten() }, 400);
  }

  const phone = parsed.data.phone.replace(/[\s\-]/g, '');
  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE phone = ? LIMIT 1')
    .bind(phone)
    .first();
  if (existing) {
    return c.json({ error: 'An account with this phone number already exists.' }, 409);
  }

  const userId = generateId('usr');
  const pinHash = await hashPin(parsed.data.pin);
  await c.env.DB.prepare(
    `INSERT INTO users (id, phone, name, pin_hash, role, xp_points, completed_items_json)
     VALUES (?, ?, ?, ?, 'user', 0, '[]')`
  )
    .bind(userId, phone, parsed.data.name, pinHash)
    .run();

  const token = await createSession(
    c.env.KV,
    { role: 'user', userId, phone, name: parsed.data.name, createdAt: new Date().toISOString() },
    USER_SESSION_TTL_SECONDS
  );

  return c.json({
    ok: true,
    token,
    user: { id: userId, phone, name: parsed.data.name, xp_points: 0, completed_items: [] },
  }, 201);
});

publicRoutes.post('/auth/login', async (c) => {
  const limit = await checkRateLimit(c.env, 'auth', getClientIp(c.req.raw), 12, 600);
  if (!limit.allowed) {
    return c.json({ error: 'Too many login attempts. Try again later.' }, 429);
  }

  const parsed = loginSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid phone or PIN format.' }, 400);
  }

  const phone = parsed.data.phone.replace(/[\s\-]/g, '');
  const user = await c.env.DB.prepare('SELECT * FROM users WHERE phone = ? LIMIT 1')
    .bind(phone)
    .first<UserRow>();

  if (!user || !(await verifyPin(parsed.data.pin, user.pin_hash))) {
    return c.json({ error: 'Invalid phone number or PIN.' }, 401);
  }

  const token = await createSession(
    c.env.KV,
    { role: 'user', userId: user.id, phone: user.phone, name: user.name, createdAt: new Date().toISOString() },
    USER_SESSION_TTL_SECONDS
  );

  let completedItems: string[] = [];
  try {
    completedItems = JSON.parse(user.completed_items_json) as string[];
  } catch {
    completedItems = [];
  }

  return c.json({
    ok: true,
    token,
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      xp_points: user.xp_points,
      completed_items: completedItems,
    },
  });
});

publicRoutes.post('/auth/logout', async (c) => {
  const token = extractBearerToken(c.req.header('Authorization'));
  await revokeSession(c.env.KV, 'user', token);
  return c.json({ ok: true });
});

publicRoutes.get('/progress', async (c) => {
  const token = extractBearerToken(c.req.header('Authorization'));
  const session = await getSession(c.env.KV, 'user', token);
  if (!session?.userId) {
    return c.json({ error: 'Authentication required.' }, 401);
  }

  const user = await c.env.DB.prepare(
    'SELECT id, phone, name, xp_points, completed_items_json FROM users WHERE id = ? LIMIT 1'
  )
    .bind(session.userId)
    .first<Pick<UserRow, 'id' | 'phone' | 'name' | 'xp_points' | 'completed_items_json'>>();

  if (!user) {
    return c.json({ error: 'User not found.' }, 404);
  }

  let completedItems: string[] = [];
  try {
    completedItems = JSON.parse(user.completed_items_json) as string[];
  } catch {
    completedItems = [];
  }

  return c.json({
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      xp_points: user.xp_points,
      completed_items: completedItems,
    },
  });
});

publicRoutes.post('/progress/event', async (c) => {
  const token = extractBearerToken(c.req.header('Authorization'));
  const session = await getSession(c.env.KV, 'user', token);
  if (!session?.userId) {
    return c.json({ error: 'Authentication required.' }, 401);
  }

  const parsed = progressEventSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid progress event.' }, 400);
  }

  const user = await c.env.DB.prepare(
    'SELECT xp_points, completed_items_json FROM users WHERE id = ? LIMIT 1'
  )
    .bind(session.userId)
    .first<Pick<UserRow, 'xp_points' | 'completed_items_json'>>();
  if (!user) {
    return c.json({ error: 'User not found.' }, 404);
  }

  let items: string[] = [];
  try {
    const parsedItems = JSON.parse(user.completed_items_json);
    if (Array.isArray(parsedItems)) items = parsedItems.map(String);
  } catch {
    items = [];
  }

  const eventKey = `${parsed.data.eventType}:${parsed.data.itemId}`;
  const xpMap: Record<'timing' | 'error' | 'assembly', number> = {
    timing: 15,
    error: 25,
    assembly: 30,
  };

  let xp = user.xp_points;
  let awarded = 0;
  if (!items.includes(eventKey) && items.length < 500) {
    items.push(eventKey);
    awarded = xpMap[parsed.data.eventType];
    xp = Math.min(50000, xp + awarded);
    await c.env.DB.prepare(
      'UPDATE users SET xp_points = ?, completed_items_json = ? WHERE id = ?'
    )
      .bind(xp, JSON.stringify(items), session.userId)
      .run();
  }

  return c.json({ ok: true, awarded, xp_points: xp, completed_items: items });
});

publicRoutes.post('/quiz/submit', async (c) => {
  const limit = await checkRateLimit(c.env, 'quiz', getClientIp(c.req.raw), 20, 600);
  if (!limit.allowed) {
    return c.json({ error: 'Too many quiz submissions. Please wait briefly.' }, 429);
  }

  const parsed = quizSubmitSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid quiz answers payload.' }, 400);
  }

  const answerMap = new Map(parsed.data.answers.map((a) => [a.questionId, a.selectedIndex]));
  let score = 0;
  for (const q of QUIZ_ANSWER_KEY) {
    if (answerMap.get(q.id) === q.correctIndex) {
      score++;
    }
  }
  const total = QUIZ_ANSWER_KEY.length;
  const passed = score >= 4;

  const userToken = extractBearerToken(c.req.header('Authorization'));
  const userSession = await getSession(c.env.KV, 'user', userToken);
  const attemptId = generateId('qza');

  await c.env.DB.prepare(
    `INSERT INTO quiz_attempts (id, user_id, guest_name, score, total, passed)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(attemptId, userSession?.userId ?? null, parsed.data.mechanicName, score, total, passed ? 1 : 0)
    .run();

  let certificate: CertificateRow | null = null;
  if (passed) {
    const certId = generateCertificateCode();
    const issuedAt = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO certificates (id, user_id, mechanic_name, level, score, total, issued_at)
       VALUES (?, ?, ?, 1, ?, ?, ?)`
    )
      .bind(certId, userSession?.userId ?? null, parsed.data.mechanicName, score, total, issuedAt)
      .run();

    certificate = {
      id: certId,
      user_id: userSession?.userId ?? null,
      mechanic_name: parsed.data.mechanicName,
      level: 1,
      score,
      total,
      issued_at: issuedAt,
    };

    if (userSession?.userId) {
      await c.env.DB.prepare(
        'UPDATE users SET xp_points = MIN(50000, xp_points + 100) WHERE id = ?'
      )
        .bind(userSession.userId)
        .run();
    }
  }

  return c.json({
    ok: true,
    attemptId,
    score,
    total,
    passed,
    certificate,
  });
});

publicRoutes.get('/certificates/:certId', async (c) => {
  const certId = c.req.param('certId').trim().toUpperCase();
  if (!/^SS-[0-9]{8}-[A-Z0-9]{6}$/.test(certId)) {
    return c.json({ error: 'Invalid certificate ID format.' }, 400);
  }

  const cert = await c.env.DB.prepare(
    'SELECT id, mechanic_name, level, score, total, issued_at FROM certificates WHERE id = ? LIMIT 1'
  )
    .bind(certId)
    .first<Omit<CertificateRow, 'user_id'>>();

  if (!cert) {
    return c.json({ error: 'Certificate not found.' }, 404);
  }

  return c.json({ valid: true, certificate: cert });
});
