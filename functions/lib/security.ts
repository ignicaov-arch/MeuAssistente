import type { Context } from 'hono';
import type { z } from 'zod';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
}

export async function rateLimitKv(
  kv: KVNamespace | undefined,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  if (!kv) return { allowed: true, remaining: limit };
  const currentRaw = await kv.get(key);
  const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
  const count = Number.isFinite(current) ? current : 0;
  if (count >= limit) return { allowed: false, remaining: 0 };
  await kv.put(key, String(count + 1), { expirationTtl: windowSeconds });
  return { allowed: true, remaining: Math.max(0, limit - count - 1) };
}

export function getClientIp(c: Context): string {
  return (
    c.req.header('CF-Connecting-IP') ??
    c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

export function assertGoogleCalendarUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('URL do Google Calendar inválida');
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'calendar.google.com') {
    throw new Error('Apenas URLs https://calendar.google.com/... são permitidas');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Credenciais na URL não são permitidas');
  }
  return parsed;
}

export type SafeImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export function detectSafeImageMime(bytes: Uint8Array): SafeImageMime | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  const isRiff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  const isWebp = bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  if (isRiff && isWebp) return 'image/webp';
  return null;
}

export function safeCsvError(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const flat = raw.replace(/[\r\n]+/g, ' ').trim();
  const guarded = /^[=+\-@\t]/.test(flat) ? `'${flat}` : flat;
  return `"${guarded.replace(/"/g, '""')}"`;
}

export async function parseJsonBody<T>(
  c: Context,
  schema: z.ZodType<T>,
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    return { ok: false, response: c.json({ error: 'JSON inválido' }, 400) };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: c.json({ error: 'Dados inválidos', details: parsed.error.flatten() }, 400),
    };
  }
  return { ok: true, data: parsed.data };
}
