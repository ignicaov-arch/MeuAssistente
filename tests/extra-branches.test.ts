import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../functions/lib/app';
import { buildIcsFeed, parseIcsEvents } from '../functions/lib/ics';
import { detectSafeImageMime } from '../functions/lib/security';
import { getBrandConfig, getStandardYield } from '../src/domain/toxina-calc';
import { escapeCsvCell } from '../src/domain/csv-safe';
import { generateTicketCombo } from '../src/domain/ticket-combos';
import { createTestEnv } from './d1-test-adapter';
import type { Env } from '../functions/lib/types';

let ctx: { env: Env; close: () => void };

function extractCookie(res: Response): string {
  return (res.headers.get('set-cookie') || '').split(';')[0] || '';
}

describe('Remaining Branch Coverage (Security, ICS, Toxina, Leads)', () => {
  beforeEach(() => { ctx = createTestEnv(); });
  afterEach(() => { ctx.close(); });

  it('covers JPEG/WebP magic bytes, all-day ICS, toxina deletes, and lead form 409/400', async () => {
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(detectSafeImageMime(jpg)).toBe('image/jpeg');
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    expect(detectSafeImageMime(webp)).toBe('image/webp');
    expect(detectSafeImageMime(new Uint8Array([1, 2]))).toBeNull();

    const ics = buildIcsFeed('', [{ id: '2', date: '2026-12-25', patientName: 'Ana', location: 'Sala 1' }]);
    expect(parseIcsEvents(ics)).toHaveLength(1);

    const reg = await app.fetch(new Request('https://app.test/api/auth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'br@test.br', password: 'StrongPassword123', name: 'Dra Br' }),
    }), ctx.env);
    const cookie = extractCookie(reg);
    const jh = { 'content-type': 'application/json', cookie };

    const anam = (await (await app.fetch(new Request('https://app.test/api/toxina/anamneses', {
      method: 'POST', headers: jh, body: JSON.stringify({ patientName: 'Ana', payloadJson: '{}', alertsJson: '[]', opportunitiesJson: '[]' }),
    }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/toxina/anamneses/${anam.id}`, { method: 'DELETE', headers: { cookie } }), ctx.env)).status).toBe(200);

    const map = (await (await app.fetch(new Request('https://app.test/api/toxina/maps', {
      method: 'POST', headers: jh, body: JSON.stringify({ patientName: 'Ana', syringeType: '0.5mL', dilutionMode: 'seca', totalUnits: 10, pointsJson: '[]' }),
    }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/toxina/maps/${map.id}`, { method: 'DELETE', headers: { cookie } }), ctx.env)).status).toBe(200);

    const proc = (await (await app.fetch(new Request('https://app.test/api/toxina/procedures', {
      method: 'POST', headers: jh, body: JSON.stringify({ category: 'Pele', name: 'Skinbooster', priceCents: 50000 }),
    }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/toxina/procedures/${proc.id}`, {
      method: 'PUT', headers: jh, body: JSON.stringify({ category: 'Pele', name: 'Skinbooster', enabled: true, priceCents: 55000 }),
    }), ctx.env)).status).toBe(200);

    await app.fetch(new Request('https://app.test/api/lead-forms', {
      method: 'POST', headers: jh, body: JSON.stringify({ slug: 'slug-1', title: 'T1' }),
    }), ctx.env);
    expect((await app.fetch(new Request('https://app.test/api/lead-forms', {
      method: 'POST', headers: jh, body: JSON.stringify({ slug: 'slug-1', title: 'T1' }),
    }), ctx.env)).status).toBe(409);
    expect((await app.fetch(new Request('https://app.test/api/public/forms/slug-1/submit', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lgpdConsent: false }),
    }), ctx.env)).status).toBe(400);

    expect((await app.fetch(new Request('https://app.test/api/auth/login', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'nope@test.br', password: 'StrongPassword123' }),
    }), ctx.env)).status).toBe(401);
    expect((await app.fetch(new Request('https://app.test/api/auth/login', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'br@test.br', password: 'WrongPassword123' }),
    }), ctx.env)).status).toBe(401);
    expect((await app.fetch(new Request('https://app.test/api/profile', {
      method: 'PUT', headers: jh, body: JSON.stringify({ whatsapp: '31999990000', profileType: 'estudante', course: 'Biomedicina', institution: 'UFMG' }),
    }), ctx.env)).status).toBe(200);
    const vial2 = (await (await app.fetch(new Request('https://app.test/api/toxina/vials', {
      method: 'POST', headers: jh, body: JSON.stringify({ brand: 'Xeomin', vialUnits: 100, standardUnits: 100, dilutionMode: 'molhada', salineMl: 2, openedAt: new Date().toISOString(), expiresAt: new Date().toISOString() }),
    }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/toxina/vials/${vial2.id}`, {
      method: 'PATCH', headers: jh, body: JSON.stringify({ status: 'discarded' }),
    }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/patients', {
      method: 'POST', headers: jh, body: JSON.stringify({ name: 'Min', phone: '31999991234' }),
    }), ctx.env)).status).toBe(201);
    expect((await app.fetch(new Request('https://app.test/api/auth/login', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'bad', password: '123' }),
    }), ctx.env)).status).toBe(400);

    expect(() => getBrandConfig('Invalid' as never)).toThrow();
    expect(getStandardYield('Botox', 100)).toBe(100);
    expect(escapeCsvCell('normal')).toBe('"normal"');
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell(null as never)).toBe('""');
    expect(generateTicketCombo('Outro', 'Outro', 'Outro').complementary.length).toBeGreaterThan(0);
    expect((await app.fetch(new Request('https://app.test/api/calendar/google-mirror', { headers: { cookie } }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/cash-flow', { headers: { cookie } }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/auth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'bad', password: '123', name: '' }),
    }), ctx.env)).status).toBe(400);
    expect((await app.fetch(new Request('https://app.test/api/calendar/feed/nonexistent.ics'), ctx.env)).status).toBe(404);
    expect((await app.fetch(new Request('https://app.test/api/ai/refine', {
      method: 'POST', headers: jh, body: JSON.stringify({}),
    }), ctx.env)).status).toBe(400);
  });
});
