import { z } from 'zod';

export const registerSchema = z.object({
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,20}$/, 'Enter a valid phone number'),
  name: z.string().trim().min(2).max(80),
  pin: z.string().trim().regex(/^\d{4,12}$/, 'PIN must be 4-12 digits'),
});

export const loginSchema = z.object({
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,20}$/),
  pin: z.string().trim().min(4).max(32),
});

export const adminLoginSchema = z.object({
  apiKey: z.string().trim().min(8).max(256),
});

export const quizSubmitSchema = z.object({
  mechanicName: z.string().trim().min(1).max(80).default('Junior Mechanic'),
  answers: z.array(
    z.object({
      questionId: z.string().trim().min(1).max(64),
      selectedIndex: z.number().int().min(0).max(10),
    })
  ).min(1).max(20),
});

export const progressEventSchema = z.object({
  eventType: z.enum(['timing', 'error', 'assembly']),
  itemId: z.string().trim().min(1).max(120),
});

export const requestCreateJsonSchema = z.object({
  request_type: z.enum(['machine', 'error_code', 'catalog']).default('machine'),
  requested_brand: z.string().trim().min(1).max(80),
  requested_model: z.string().trim().min(1).max(100),
  error_code: z.string().trim().max(32).optional().nullable(),
  notes: z.string().trim().max(1000).default(''),
});

export const timingSpecInputSchema = z.object({
  hotspot_key: z.enum(['needle-bar', 'hook-looper', 'feed-dog', 'take-up']),
  part_name_bn: z.string().trim().min(1).max(120),
  part_name_en: z.string().trim().min(1).max(120),
  measurement_mm: z.string().trim().min(1).max(60),
  tolerance_mm: z.string().trim().min(1).max(40).default('±0.05 mm'),
  hotspot_x: z.number().min(0).max(100).default(50),
  hotspot_y: z.number().min(0).max(100).default(50),
  animation_template_key: z.string().trim().max(80).default('lockstitch-hook-looper'),
  instruction_bn: z.string().trim().max(1200).default(''),
  instruction_en: z.string().trim().max(1200).default(''),
  wrong_timing_effect_bn: z.string().trim().max(600).default(''),
  wrong_timing_effect_en: z.string().trim().max(600).default(''),
  sort_order: z.number().int().min(0).max(100).default(1),
});

export const adminMachineSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  brand: z.string().trim().min(1).max(60),
  model_no: z.string().trim().min(1).max(80),
  category: z.enum(['Plain', 'Overlock', 'Flatlock']),
  mechanism_template: z.enum(['lockstitch', 'overlock', 'flatlock']).default('lockstitch'),
  diagram_svg_url: z.string().trim().max(500).optional().nullable(),
  verification_status: z.enum(['needs_manual_check', 'verified']).default('needs_manual_check'),
  source_ref: z.string().trim().max(240).optional().nullable(),
  is_published: z.boolean().default(true),
  timing_specs: z.array(timingSpecInputSchema).max(10).optional(),
});

export const adminBoardSchema = z.object({
  id: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/).optional(),
  brand: z.string().trim().min(1).max(60),
  board_model: z.string().trim().min(1).max(80),
  manual_url: z.string().trim().max(500).optional().nullable(),
  is_published: z.boolean().default(true),
});

export const adminErrorSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  board_id: z.string().trim().min(1).max(60),
  error_code: z.string().trim().min(1).max(24),
  severity: z.enum(['warning', 'critical']).default('warning'),
  title_bn: z.string().trim().max(120).optional(),
  title_en: z.string().trim().max(120).optional(),
  cause_bn: z.string().trim().min(1).max(600),
  cause_en: z.string().trim().min(1).max(600),
  safety_warning_bn: z.string().trim().max(400).default('মেইন পাওয়ার বন্ধ করুন, প্লাগ খুলুন এবং ক্যাপাসিটর ডিসচার্জের জন্য ২ মিনিট অপেক্ষা করুন।'),
  safety_warning_en: z.string().trim().max(400).default('Turn off main power, unplug cable, and wait 2 minutes for capacitor discharge.'),
  solution_steps_json: z.string().max(4000).default('[]'),
  probe_points_json: z.string().max(2000).default('{}'),
  components_json: z.string().max(3000).default('{}'),
  fix_animation_key: z.string().trim().max(80).default('pcb-sensor'),
  reset_procedure_bn: z.string().trim().max(800).default(''),
  reset_procedure_en: z.string().trim().max(800).default(''),
  verification_status: z.enum(['needs_manual_check', 'verified']).default('needs_manual_check'),
  is_published: z.boolean().default(true),
});

export const adminCatalogPartSchema = z.object({
  id: z.string().trim().min(2).max(120).optional(),
  machine_id: z.string().trim().min(1).max(80),
  assembly_type: z.enum(['needle_bar', 'hook_looper', 'feed_dog']),
  part_no: z.string().trim().min(1).max(60),
  part_name_bn: z.string().trim().min(1).max(120),
  part_name_en: z.string().trim().min(1).max(120),
  qty: z.number().int().min(1).max(100).default(1),
  function_bn: z.string().trim().max(500).default(''),
  function_en: z.string().trim().max(500).default(''),
  step_order: z.number().int().min(1).max(100).default(1),
  tools_needed: z.string().trim().max(200).default(''),
  torque_tip_bn: z.string().trim().max(300).default(''),
  torque_tip_en: z.string().trim().max(300).default(''),
  animation_key: z.string().trim().max(80).default(''),
});

export const adminRequestPatchSchema = z.object({
  status: z.enum(['pending', 'published', 'dismissed']),
});

export const adminDraftPatchSchema = z.object({
  status: z.enum(['pending_review', 'approved', 'rejected']),
});

export const adminImportSchema = z.object({
  machines: z.array(adminMachineSchema).max(200).default([]),
  boards: z.array(adminBoardSchema).max(100).default([]),
  errors: z.array(adminErrorSchema).max(500).default([]),
  catalog: z.array(adminCatalogPartSchema).max(1000).default([]),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'item';
}

export function isSafeMediaKey(key: string): boolean {
  if (!key || key.length > 200) return false;
  if (key.startsWith('/') || key.includes('..') || key.includes('\\') || key.includes('\0')) {
    return false;
  }
  return /^[a-zA-Z0-9][a-zA-Z0-9/_\-.]*$/.test(key);
}

const REQUEST_RASTER_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

const ADMIN_MEDIA_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['video/webm', 'webm'],
  ['application/json', 'json'],
]);

function matchesRasterMagicBytes(mime: string, bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  if (mime === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mime === 'image/webp') {
    const riff =
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    return riff && webp;
  }
  return false;
}

export function validateRequestImage(
  contentType: string,
  bytes: Uint8Array
): { ok: true; ext: string; mime: string } | { ok: false; error: string } {
  const mime = contentType.split(';')[0].trim().toLowerCase();
  const ext = REQUEST_RASTER_TYPES.get(mime);
  if (!ext) {
    return { ok: false, error: 'Only JPEG, PNG, or WebP raster images are allowed.' };
  }
  if (bytes.byteLength > 2 * 1024 * 1024) {
    return { ok: false, error: 'Image must be 2 MB or smaller.' };
  }
  if (!matchesRasterMagicBytes(mime, bytes)) {
    return { ok: false, error: 'Uploaded file signature does not match image type.' };
  }
  return { ok: true, ext, mime };
}

export function validateAdminMedia(
  contentType: string,
  bytes: Uint8Array
): { ok: true; ext: string; mime: string } | { ok: false; error: string } {
  const mime = contentType.split(';')[0].trim().toLowerCase();
  const ext = ADMIN_MEDIA_TYPES.get(mime);
  if (!ext) {
    return { ok: false, error: 'Allowed types: JPEG, PNG, WebP, WebM, or Lottie JSON.' };
  }
  if (bytes.byteLength > 15 * 1024 * 1024) {
    return { ok: false, error: 'Media file must be 15 MB or smaller.' };
  }
  if (mime.startsWith('image/') && !matchesRasterMagicBytes(mime, bytes)) {
    return { ok: false, error: 'Image file signature does not match MIME type.' };
  }
  if (mime === 'application/json') {
    try {
      const text = new TextDecoder().decode(bytes);
      JSON.parse(text);
    } catch {
      return { ok: false, error: 'Invalid JSON file.' };
    }
  }
  return { ok: true, ext, mime };
}

export function isSafeExternalHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host === '169.254.169.254' ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
