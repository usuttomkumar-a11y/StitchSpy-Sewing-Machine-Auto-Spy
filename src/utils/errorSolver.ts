import { ControlBoxBrandId, ErrorCodeEntry } from '../types/errors';

/** Strips spaces/hyphens and uppercases for forgiving 7-segment code lookup (e.g., "e 07" -> "E07"). */
export function normalizeErrorCode(input: string): string {
  return input.trim().toUpperCase().replace(/[\s\-_]+/g, '');
}

/** Returns all error entries for a selected brand. */
export function filterErrorCodesByBrand(
  entries: ErrorCodeEntry[],
  brandId: ControlBoxBrandId
): ErrorCodeEntry[] {
  return entries.filter((item) => item.brandId === brandId);
}

/** Finds exact or alias match within a brand first, falling back to cross-brand exact match. */
export function findErrorCodeMatch(
  entries: ErrorCodeEntry[],
  brandId: ControlBoxBrandId,
  rawQuery: string
): ErrorCodeEntry | null {
  const norm = normalizeErrorCode(rawQuery);
  if (!norm) return null;

  const brandEntries = filterErrorCodesByBrand(entries, brandId);
  const direct = brandEntries.find(
    (entry) =>
      normalizeErrorCode(entry.code) === norm ||
      entry.aliases.some((alias) => normalizeErrorCode(alias) === norm)
  );
  if (direct) return direct;

  return (
    entries.find(
      (entry) =>
        normalizeErrorCode(entry.code) === norm ||
        entry.aliases.some((alias) => normalizeErrorCode(alias) === norm)
    ) ?? null
  );
}

/** Determines whether the mandatory 5-second safety lock can be unlocked. */
export function isSafetyUnlockReady(
  secondsRemaining: number,
  checks: [boolean, boolean, boolean]
): boolean {
  return secondsRemaining <= 0 && checks.every(Boolean);
}
