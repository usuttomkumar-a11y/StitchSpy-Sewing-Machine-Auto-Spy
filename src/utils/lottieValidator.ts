/**
 * Minimal safe-schema validation for untrusted Lottie JSON assets before they
 * are handed to lottie-web. Rejects anything that is not a structurally sound
 * animation description so the UI can fail over to the built-in SVG stage.
 */
export interface LottieValidationResult {
  ok: boolean;
  reason?: string;
}

export function isValidLottieJson(value: unknown): LottieValidationResult {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, reason: 'not-an-object' };
  }
  const anim = value as Record<string, unknown>;

  // Bodymovin/Lottie exports always carry a format version string like "5.7.4".
  if (typeof anim.v !== 'string' || !/^\d+\.\d+/.test(anim.v)) {
    return { ok: false, reason: 'missing-version' };
  }

  const fr = anim.fr;
  if (typeof fr !== 'number' || !Number.isFinite(fr) || fr <= 0) {
    return { ok: false, reason: 'invalid-framerate' };
  }

  if (!Array.isArray(anim.layers) || anim.layers.length === 0) {
    return { ok: false, reason: 'missing-layers' };
  }

  const ip = anim.ip;
  const op = anim.op;
  if (typeof ip !== 'number' || typeof op !== 'number' || op <= ip) {
    return { ok: false, reason: 'invalid-frame-range' };
  }

  return { ok: true };
}
