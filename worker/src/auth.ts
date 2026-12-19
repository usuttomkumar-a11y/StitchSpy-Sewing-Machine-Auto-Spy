import { Env, SessionRecord } from './types';

const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function generateOpaqueToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function generateId(prefix: string): string {
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  return `${prefix}-${rand}`;
}

export function constantTimeEqual(a: string, b: string): boolean {
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    const x = i < aBytes.length ? aBytes[i] : 0;
    const y = i < bBytes.length ? bBytes[i] : 0;
    diff |= x ^ y;
  }
  return diff === 0;
}

export async function hashPin(pin: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const iterations = 100_000;
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations,
    },
    keyMaterial,
    256
  );
  return `pbkdf2$${iterations}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10_000) return false;
  const salt = fromHex(parts[2]);
  const expectedHex = parts[3];

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations,
    },
    keyMaterial,
    256
  );
  const derivedHex = toHex(new Uint8Array(bits));
  return constantTimeEqual(derivedHex, expectedHex);
}

export function extractBearerToken(headerValue: string | undefined): string | null {
  if (!headerValue) return null;
  const match = /^Bearer\s+([A-Za-z0-9\-_]{16,256})$/.exec(headerValue.trim());
  return match ? match[1] : null;
}

export async function createSession(
  kv: KVNamespace,
  record: SessionRecord,
  ttlSeconds: number
): Promise<string> {
  const token = generateOpaqueToken(32);
  const key = `sess:${record.role}:${token}`;
  await kv.put(key, JSON.stringify(record), { expirationTtl: ttlSeconds });
  return token;
}

export async function getSession(
  kv: KVNamespace,
  role: 'user' | 'admin',
  token: string | null
): Promise<SessionRecord | null> {
  if (!token) return null;
  const raw = await kv.get(`sess:${role}:${token}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionRecord;
    return parsed && parsed.role === role ? parsed : null;
  } catch {
    return null;
  }
}

export async function revokeSession(
  kv: KVNamespace,
  role: 'user' | 'admin',
  token: string | null
): Promise<void> {
  if (!token) return;
  await kv.delete(`sess:${role}:${token}`);
}

export async function checkRateLimit(
  env: Env,
  bucket: string,
  clientIp: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const safeIp = clientIp.replace(/[^a-zA-Z0-9.:_-]/g, '').slice(0, 64) || 'unknown';
  const windowSlot = Math.floor(Date.now() / (windowSeconds * 1000));
  const key = `rl:${bucket}:${safeIp}:${windowSlot}`;
  const currentRaw = await env.KV.get(key);
  const current = currentRaw ? Number(currentRaw) || 0 : 0;
  if (current >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }
  await env.KV.put(key, String(current + 1), { expirationTtl: windowSeconds + 15 });
  return { allowed: true, remaining: Math.max(0, maxRequests - current - 1) };
}

export function generateCertificateCode(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (const b of bytes) {
    suffix += alphabet[b % alphabet.length];
  }
  return `SS-${y}${m}${d}-${suffix}`;
}
