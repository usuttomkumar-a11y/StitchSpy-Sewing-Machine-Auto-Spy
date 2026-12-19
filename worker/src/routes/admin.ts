import { Hono } from 'hono';
import {
  checkRateLimit,
  constantTimeEqual,
  createSession,
  extractBearerToken,
  generateId,
  getSession,
  revokeSession,
} from '../auth';
import {
  ADMIN_SESSION_TTL_SECONDS,
  BOOTSTRAP_CACHE_KEY,
  CatalogPartRow,
  ControlBoardRow,
  DraftUpdateRow,
  Env,
  ErrorCodeRow,
  MachineRow,
  ModelRequestRow,
  TimingSpecRow,
} from '../types';
import {
  adminBoardSchema,
  adminCatalogPartSchema,
  adminDraftPatchSchema,
  adminErrorSchema,
  adminImportSchema,
  adminLoginSchema,
  adminMachineSchema,
  adminRequestPatchSchema,
  slugify,
  validateAdminMedia,
} from '../validation';

export const adminRoutes = new Hono<{ Bindings: Env }>();

function getClientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local'
  );
}

async function bumpReleaseVersion(
  db: D1Database,
  kv: KVNamespace,
  summaryBn: string,
  summaryEn: string,
  entityType: string,
  entityId: string
): Promise<number> {
  const inserted = await db
    .prepare(
      'INSERT INTO release_versions (summary_bn, summary_en, entity_type, entity_id) VALUES (?, ?, ?, ?)'
    )
    .bind(summaryBn, summaryEn, entityType, entityId)
    .run();
  await kv.delete(BOOTSTRAP_CACHE_KEY);
  const rowId = inserted.meta?.last_row_id;
  if (typeof rowId === 'number' && rowId > 0) return rowId;
  const maxRow = await db
    .prepare('SELECT COALESCE(MAX(version), 1) AS version FROM release_versions')
    .first<{ version: number }>();
  return maxRow?.version ?? 1;
}

// Public admin login exchanging Worker Secret ADMIN_API_KEY for short-lived KV session token
adminRoutes.post('/login', async (c) => {
  const limit = await checkRateLimit(c.env, 'admin-login', getClientIp(c.req.raw), 8, 600);
  if (!limit.allowed) {
    return c.json({ error: 'Too many admin login attempts. Please wait.' }, 429);
  }

  const configuredKey = (c.env.ADMIN_API_KEY ?? '').trim();
  if (!configuredKey) {
    return c.json(
      { error: 'Admin secret is not configured on this Worker yet. Run wrangler secret put ADMIN_API_KEY.' },
      503
    );
  }

  const parsed = adminLoginSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid admin key format.' }, 400);
  }

  if (!constantTimeEqual(parsed.data.apiKey, configuredKey)) {
    return c.json({ error: 'Invalid admin credentials.' }, 401);
  }

  const token = await createSession(
    c.env.KV,
    { role: 'admin', name: 'StitchSpy Admin', createdAt: new Date().toISOString() },
    ADMIN_SESSION_TTL_SECONDS
  );

  return c.json({
    ok: true,
    token,
    expiresInSeconds: ADMIN_SESSION_TTL_SECONDS,
  });
});

// Protect EVERY route below this middleware with KV-verified Admin session token
adminRoutes.use('*', async (c, next) => {
  if (c.req.path.endsWith('/login')) {
    return next();
  }
  const token = extractBearerToken(c.req.header('Authorization'));
  const session = await getSession(c.env.KV, 'admin', token);
  if (!session) {
    return c.json({ error: 'Unauthorized: valid Admin session token required.' }, 401);
  }
  return next();
});

adminRoutes.post('/logout', async (c) => {
  const token = extractBearerToken(c.req.header('Authorization'));
  await revokeSession(c.env.KV, 'admin', token);
  return c.json({ ok: true });
});

adminRoutes.get('/overview', async (c) => {
  const [
    machinesCount,
    boardsCount,
    errorsCount,
    partsCount,
    pendingReqCount,
    pendingDraftCount,
    latestVer,
    topDemand,
  ] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM machines').first<{ cnt: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM control_boards').first<{ cnt: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM error_codes').first<{ cnt: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM catalog_parts').first<{ cnt: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS cnt FROM model_requests WHERE status = 'pending'").first<{ cnt: number }>(),
    c.env.DB.prepare("SELECT COUNT(*) AS cnt FROM draft_updates WHERE status = 'pending_review'").first<{ cnt: number }>(),
    c.env.DB.prepare('SELECT COALESCE(MAX(version), 1) AS version FROM release_versions').first<{ version: number }>(),
    c.env.DB.prepare(
      `SELECT module, query_text, COUNT(*) AS hits, MAX(created_at) AS last_seen_at
       FROM search_logs
       WHERE result_count = 0
       GROUP BY module, query_text
       ORDER BY hits DESC, last_seen_at DESC
       LIMIT 20`
    ).all<{ module: string; query_text: string; hits: number; last_seen_at: string }>(),
  ]);

  return c.json({
    counts: {
      machines: machinesCount?.cnt ?? 0,
      boards: boardsCount?.cnt ?? 0,
      errors: errorsCount?.cnt ?? 0,
      catalogParts: partsCount?.cnt ?? 0,
      pendingRequests: pendingReqCount?.cnt ?? 0,
      pendingDrafts: pendingDraftCount?.cnt ?? 0,
    },
    version: latestVer?.version ?? 1,
    missingDemand: topDemand.results ?? [],
  });
});

adminRoutes.post('/machines', async (c) => {
  const parsed = adminMachineSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid machine payload.', details: parsed.error.flatten() }, 400);
  }
  const d = parsed.data;
  const machineId = d.id ?? slugify(`${d.brand}-${d.model_no}`);
  const nextVersion = await bumpReleaseVersion(
    c.env.DB,
    c.env.KV,
    `মেশিন আপডেট: ${d.brand} ${d.model_no}`,
    `Published ${d.brand} ${d.model_no}`,
    'machine',
    machineId
  );

  await c.env.DB.prepare(
    `INSERT INTO machines (id, brand, model_no, category, mechanism_template, diagram_svg_url, verification_status, source_ref, is_published, version, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       brand = excluded.brand,
       model_no = excluded.model_no,
       category = excluded.category,
       mechanism_template = excluded.mechanism_template,
       diagram_svg_url = excluded.diagram_svg_url,
       verification_status = excluded.verification_status,
       source_ref = excluded.source_ref,
       is_published = excluded.is_published,
       version = excluded.version,
       updated_at = datetime('now')`
  )
    .bind(
      machineId,
      d.brand,
      d.model_no,
      d.category,
      d.mechanism_template,
      d.diagram_svg_url ?? null,
      d.verification_status,
      d.source_ref ?? null,
      d.is_published ? 1 : 0,
      nextVersion
    )
    .run();

  if (d.timing_specs && d.timing_specs.length > 0) {
    for (const spec of d.timing_specs) {
      await c.env.DB.prepare(
        `INSERT INTO timing_specs (id, machine_id, hotspot_key, part_name_bn, part_name_en, measurement_mm, tolerance_mm, hotspot_x, hotspot_y, animation_template_key, instruction_bn, instruction_en, wrong_timing_effect_bn, wrong_timing_effect_en, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(machine_id, hotspot_key) DO UPDATE SET
           part_name_bn = excluded.part_name_bn,
           part_name_en = excluded.part_name_en,
           measurement_mm = excluded.measurement_mm,
           tolerance_mm = excluded.tolerance_mm,
           hotspot_x = excluded.hotspot_x,
           hotspot_y = excluded.hotspot_y,
           animation_template_key = excluded.animation_template_key,
           instruction_bn = excluded.instruction_bn,
           instruction_en = excluded.instruction_en,
           wrong_timing_effect_bn = excluded.wrong_timing_effect_bn,
           wrong_timing_effect_en = excluded.wrong_timing_effect_en,
           sort_order = excluded.sort_order`
      )
        .bind(
          `${machineId}--${spec.hotspot_key}`,
          machineId,
          spec.hotspot_key,
          spec.part_name_bn,
          spec.part_name_en,
          spec.measurement_mm,
          spec.tolerance_mm,
          spec.hotspot_x,
          spec.hotspot_y,
          spec.animation_template_key,
          spec.instruction_bn,
          spec.instruction_en,
          spec.wrong_timing_effect_bn,
          spec.wrong_timing_effect_en,
          spec.sort_order
        )
        .run();
    }
  }

  return c.json({ ok: true, id: machineId, version: nextVersion }, 201);
});

adminRoutes.post('/boards', async (c) => {
  const parsed = adminBoardSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid control board payload.', details: parsed.error.flatten() }, 400);
  }
  const d = parsed.data;
  const boardId = d.id ?? slugify(d.brand);

  await c.env.DB.prepare(
    `INSERT INTO control_boards (id, brand, board_model, manual_url, is_published, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       brand = excluded.brand,
       board_model = excluded.board_model,
       manual_url = excluded.manual_url,
       is_published = excluded.is_published,
       updated_at = datetime('now')`
  )
    .bind(boardId, d.brand, d.board_model, d.manual_url ?? null, d.is_published ? 1 : 0)
    .run();

  const nextVersion = await bumpReleaseVersion(
    c.env.DB,
    c.env.KV,
    `কন্ট্রোল বোর্ড আপডেট: ${d.brand} ${d.board_model}`,
    `Updated board ${d.brand} ${d.board_model}`,
    'board',
    boardId
  );

  return c.json({ ok: true, id: boardId, version: nextVersion }, 201);
});

adminRoutes.post('/errors', async (c) => {
  const parsed = adminErrorSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid error code payload.', details: parsed.error.flatten() }, 400);
  }
  const d = parsed.data;
  const errorId = d.id ?? slugify(`${d.board_id}-${d.error_code}`);

  let componentsJson = d.components_json;
  try {
    const obj = JSON.parse(d.components_json || '{}') as Record<string, unknown>;
    if (d.title_bn || d.title_en) {
      obj.title = {
        bn: d.title_bn ?? d.error_code,
        en: d.title_en ?? d.error_code,
      };
    }
    componentsJson = JSON.stringify(obj);
  } catch {
    componentsJson = JSON.stringify({
      title: { bn: d.title_bn ?? d.error_code, en: d.title_en ?? d.error_code },
    });
  }

  await c.env.DB.prepare(
    `INSERT INTO error_codes (id, board_id, error_code, severity, cause_bn, cause_en, safety_warning_bn, safety_warning_en, solution_steps_json, probe_points_json, components_json, fix_animation_key, reset_procedure_bn, reset_procedure_en, verification_status, is_published, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(board_id, error_code) DO UPDATE SET
       severity = excluded.severity,
       cause_bn = excluded.cause_bn,
       cause_en = excluded.cause_en,
       safety_warning_bn = excluded.safety_warning_bn,
       safety_warning_en = excluded.safety_warning_en,
       solution_steps_json = excluded.solution_steps_json,
       probe_points_json = excluded.probe_points_json,
       components_json = excluded.components_json,
       fix_animation_key = excluded.fix_animation_key,
       reset_procedure_bn = excluded.reset_procedure_bn,
       reset_procedure_en = excluded.reset_procedure_en,
       verification_status = excluded.verification_status,
       is_published = excluded.is_published,
       updated_at = datetime('now')`
  )
    .bind(
      errorId,
      d.board_id,
      d.error_code.toUpperCase(),
      d.severity,
      d.cause_bn,
      d.cause_en,
      d.safety_warning_bn,
      d.safety_warning_en,
      d.solution_steps_json,
      d.probe_points_json,
      componentsJson,
      d.fix_animation_key,
      d.reset_procedure_bn,
      d.reset_procedure_en,
      d.verification_status,
      d.is_published ? 1 : 0
    )
    .run();

  const nextVersion = await bumpReleaseVersion(
    c.env.DB,
    c.env.KV,
    `এরর কোড আপডেট: ${d.board_id} ${d.error_code.toUpperCase()}`,
    `Published error ${d.board_id} ${d.error_code.toUpperCase()}`,
    'error',
    errorId
  );

  return c.json({ ok: true, id: errorId, version: nextVersion }, 201);
});

adminRoutes.post('/catalog', async (c) => {
  const parsed = adminCatalogPartSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid catalog part payload.', details: parsed.error.flatten() }, 400);
  }
  const d = parsed.data;
  const partId = d.id ?? `${d.machine_id}--${d.assembly_type}--${slugify(d.part_no)}`;

  await c.env.DB.prepare(
    `INSERT INTO catalog_parts (id, machine_id, assembly_type, part_no, part_name_bn, part_name_en, qty, function_bn, function_en, step_order, tools_needed, torque_tip_bn, torque_tip_en, animation_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       part_no = excluded.part_no,
       part_name_bn = excluded.part_name_bn,
       part_name_en = excluded.part_name_en,
       qty = excluded.qty,
       function_bn = excluded.function_bn,
       function_en = excluded.function_en,
       step_order = excluded.step_order,
       tools_needed = excluded.tools_needed,
       torque_tip_bn = excluded.torque_tip_bn,
       torque_tip_en = excluded.torque_tip_en,
       animation_key = excluded.animation_key`
  )
    .bind(
      partId,
      d.machine_id,
      d.assembly_type,
      d.part_no,
      d.part_name_bn,
      d.part_name_en,
      d.qty,
      d.function_bn,
      d.function_en,
      d.step_order,
      d.tools_needed,
      d.torque_tip_bn,
      d.torque_tip_en,
      d.animation_key
    )
    .run();

  const nextVersion = await bumpReleaseVersion(
    c.env.DB,
    c.env.KV,
    `ক্যাটালগ পার্টস আপডেট: ${d.part_no}`,
    `Updated part ${d.part_no}`,
    'catalog',
    partId
  );

  return c.json({ ok: true, id: partId, version: nextVersion }, 201);
});

adminRoutes.post('/media', async (c) => {
  const form = await c.req.formData().catch(() => null);
  const fileEntry = form?.get('file');
  if (!fileEntry || typeof fileEntry === 'string') {
    return c.json({ error: 'Missing media file field.' }, 400);
  }
  const file = fileEntry as File;
  const folder = slugify(String(form?.get('folder') ?? 'animations'));
  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = validateAdminMedia(file.type || '', bytes);
  if (!check.ok) {
    return c.json({ error: check.error }, 400);
  }

  const key = `${folder}/${generateId('med')}.${check.ext}`;
  await c.env.MEDIA.put(key, bytes, {
    httpMetadata: { contentType: check.mime },
  });

  return c.json({
    ok: true,
    key,
    url: `/api/media/${key}`,
    contentType: check.mime,
    size: bytes.byteLength,
  }, 201);
});

adminRoutes.get('/requests', async (c) => {
  const rows = await c.env.DB.prepare(
    'SELECT * FROM model_requests ORDER BY created_at DESC LIMIT 100'
  ).all<ModelRequestRow>();
  const requests = (rows.results ?? []).map((r) => ({
    ...r,
    imageUrl: r.image_r2_key ? `/api/media/${r.image_r2_key}` : null,
  }));
  return c.json({ requests });
});

adminRoutes.patch('/requests/:id', async (c) => {
  const id = c.req.param('id').trim();
  const parsed = adminRequestPatchSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid status update.' }, 400);
  }
  await c.env.DB.prepare('UPDATE model_requests SET status = ? WHERE id = ?')
    .bind(parsed.data.status, id)
    .run();
  return c.json({ ok: true, id, status: parsed.data.status });
});

adminRoutes.get('/drafts', async (c) => {
  const rows = await c.env.DB.prepare(
    'SELECT * FROM draft_updates ORDER BY created_at DESC LIMIT 100'
  ).all<DraftUpdateRow>();
  return c.json({ drafts: rows.results ?? [] });
});

adminRoutes.patch('/drafts/:id', async (c) => {
  const id = c.req.param('id').trim();
  const parsed = adminDraftPatchSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid draft status.' }, 400);
  }
  await c.env.DB.prepare('UPDATE draft_updates SET status = ? WHERE id = ?')
    .bind(parsed.data.status, id)
    .run();
  return c.json({ ok: true, id, status: parsed.data.status });
});

adminRoutes.get('/export', async (c) => {
  const [machines, timingSpecs, boards, errors, catalogParts] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM machines ORDER BY brand ASC, model_no ASC').all<MachineRow>(),
    c.env.DB.prepare('SELECT * FROM timing_specs ORDER BY machine_id ASC, sort_order ASC').all<TimingSpecRow>(),
    c.env.DB.prepare('SELECT * FROM control_boards ORDER BY brand ASC').all<ControlBoardRow>(),
    c.env.DB.prepare('SELECT * FROM error_codes ORDER BY board_id ASC, error_code ASC').all<ErrorCodeRow>(),
    c.env.DB.prepare('SELECT * FROM catalog_parts ORDER BY machine_id ASC, step_order ASC').all<CatalogPartRow>(),
  ]);

  return c.json({
    exportedAt: new Date().toISOString(),
    machines: machines.results ?? [],
    timingSpecs: timingSpecs.results ?? [],
    boards: boards.results ?? [],
    errors: errors.results ?? [],
    catalogParts: catalogParts.results ?? [],
  });
});

adminRoutes.post('/import', async (c) => {
  const parsed = adminImportSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid seed import JSON.', details: parsed.error.flatten() }, 400);
  }
  const { machines, boards, errors, catalog } = parsed.data;
  const nextVersion = await bumpReleaseVersion(
    c.env.DB,
    c.env.KV,
    `সিড ইমপোর্ট: ${machines.length} মেশিন, ${errors.length} এরর`,
    `Seed import: ${machines.length} machines, ${errors.length} errors`,
    'seed',
    `import-${Date.now().toString(36)}`
  );

  for (const m of machines) {
    const id = m.id ?? slugify(`${m.brand}-${m.model_no}`);
    await c.env.DB.prepare(
      `INSERT OR REPLACE INTO machines (id, brand, model_no, category, mechanism_template, diagram_svg_url, verification_status, source_ref, is_published, version, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        id,
        m.brand,
        m.model_no,
        m.category,
        m.mechanism_template,
        m.diagram_svg_url ?? null,
        m.verification_status,
        m.source_ref ?? null,
        m.is_published ? 1 : 0,
        nextVersion
      )
      .run();
  }

  for (const b of boards) {
    const id = b.id ?? slugify(b.brand);
    await c.env.DB.prepare(
      `INSERT OR REPLACE INTO control_boards (id, brand, board_model, manual_url, is_published, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(id, b.brand, b.board_model, b.manual_url ?? null, b.is_published ? 1 : 0)
      .run();
  }

  for (const e of errors) {
    const id = e.id ?? slugify(`${e.board_id}-${e.error_code}`);
    await c.env.DB.prepare(
      `INSERT OR REPLACE INTO error_codes (id, board_id, error_code, severity, cause_bn, cause_en, safety_warning_bn, safety_warning_en, solution_steps_json, probe_points_json, components_json, fix_animation_key, reset_procedure_bn, reset_procedure_en, verification_status, is_published, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        id,
        e.board_id,
        e.error_code.toUpperCase(),
        e.severity,
        e.cause_bn,
        e.cause_en,
        e.safety_warning_bn,
        e.safety_warning_en,
        e.solution_steps_json,
        e.probe_points_json,
        e.components_json,
        e.fix_animation_key,
        e.reset_procedure_bn,
        e.reset_procedure_en,
        e.verification_status,
        e.is_published ? 1 : 0
      )
      .run();
  }

  for (const p of catalog) {
    const id = p.id ?? `${p.machine_id}--${p.assembly_type}--${slugify(p.part_no)}`;
    await c.env.DB.prepare(
      `INSERT OR REPLACE INTO catalog_parts (id, machine_id, assembly_type, part_no, part_name_bn, part_name_en, qty, function_bn, function_en, step_order, tools_needed, torque_tip_bn, torque_tip_en, animation_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        p.machine_id,
        p.assembly_type,
        p.part_no,
        p.part_name_bn,
        p.part_name_en,
        p.qty,
        p.function_bn,
        p.function_en,
        p.step_order,
        p.tools_needed,
        p.torque_tip_bn,
        p.torque_tip_en,
        p.animation_key
      )
      .run();
  }

  return c.json({
    ok: true,
    version: nextVersion,
    imported: {
      machines: machines.length,
      boards: boards.length,
      errors: errors.length,
      catalog: catalog.length,
    },
  });
});
