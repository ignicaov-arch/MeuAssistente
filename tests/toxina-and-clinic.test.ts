import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../functions/lib/app';
import { buildIcsFeed, parseIcsEvents } from '../functions/lib/ics';
import { assertGoogleCalendarUrl, detectSafeImageMime } from '../functions/lib/security';
import { createTestEnv } from './d1-test-adapter';
import type { Env } from '../functions/lib/types';

let ctx: { env: Env; close: () => void };

function extractCookie(res: Response): string {
  return (res.headers.get('set-cookie') || '').split(';')[0] || '';
}

async function setupAuthedUser() {
  const res = await app.fetch(
    new Request('https://app.test/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'clinica@test.br', password: 'StrongPassword123', name: 'Equipe Unik' }),
    }),
    ctx.env,
  );
  return extractCookie(res);
}

describe('Toxina, Pricing, ICS, Profile & Security Coverage', () => {
  beforeEach(() => { ctx = createTestEnv(); });
  afterEach(() => { ctx.close(); });

  it('exercises health, auth login/me/password, profile, SSRF guard, and ICS feed', async () => {
    const h = await app.fetch(new Request('https://app.test/api/health'), ctx.env);
    expect(h.status).toBe(200);

    const cookie = await setupAuthedUser();
    const me = await app.fetch(new Request('https://app.test/api/auth/me', { headers: { cookie } }), ctx.env);
    expect(me.status).toBe(200);

    const login = await app.fetch(
      new Request('https://app.test/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'clinica@test.br', password: 'StrongPassword123' }),
      }),
      ctx.env,
    );
    expect(login.status).toBe(200);

    expect(() => assertGoogleCalendarUrl('http://127.0.0.1/x.ics')).toThrow();
    expect(assertGoogleCalendarUrl('https://calendar.google.com/calendar/ical/test/basic.ics').hostname).toBe('calendar.google.com');

    const svgBytes = new Uint8Array([0x3c, 0x73, 0x76, 0x67]);
    expect(detectSafeImageMime(svgBytes)).toBeNull();
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    expect(detectSafeImageMime(pngBytes)).toBe('image/png');

    const ics = buildIcsFeed('Clinica Teste', [{
      id: '1', date: '2026-12-20', time: '14:30', title: 'Botox - Maria',
      patientName: 'Maria', notes: 'Retorno',
    }]);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(parseIcsEvents(ics)).toHaveLength(1);

    const profRes = await app.fetch(
      new Request('https://app.test/api/profile', { headers: { cookie } }),
      ctx.env,
    );
    const prof = (await profRes.json()) as { profile: { calendar_feed_token: string } };
    const feedRes = await app.fetch(
      new Request(`https://app.test/api/calendar/feed/${prof.profile.calendar_feed_token}.ics`),
      ctx.env,
    );
    expect(feedRes.status).toBe(200);
  });

  it('exercises toxina vials, fridges, anamneses, maps, procedures, pricing, and cash flow', async () => {
    const cookie = await setupAuthedUser();
    const jh = { 'content-type': 'application/json', cookie };

    const nowIso = new Date().toISOString();
    const expIso = new Date(Date.now() + 86_400_000).toISOString();
    const vialRes = await app.fetch(new Request('https://app.test/api/toxina/vials', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ brand: 'Botox', vialUnits: 100, standardUnits: 100, dilutionMode: 'seca', salineMl: 1, batchCode: 'L1', expiryLabel: '12/2027', openedAt: nowIso, expiresAt: expIso }),
    }), ctx.env);
    expect(vialRes.status).toBe(201);
    const vial = (await vialRes.json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/toxina/vials/${vial.id}`, {
      method: 'PATCH', headers: jh, body: JSON.stringify({ unitsUsed: 20, patientName: 'Ana' }),
    }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request(`https://app.test/api/toxina/vials/${vial.id}`, { method: 'DELETE', headers: { cookie } }), ctx.env)).status).toBe(200);

    const fridgeRes = await app.fetch(new Request('https://app.test/api/toxina/fridges', {
      method: 'POST', headers: jh, body: JSON.stringify({ name: 'Geladeira 1', thermometerType: 'Digital' }),
    }), ctx.env);
    const fridge = (await fridgeRes.json()) as { id: string };
    expect((await app.fetch(new Request('https://app.test/api/toxina/fridge-logs', {
      method: 'POST', headers: jh, body: JSON.stringify({ fridgeId: fridge.id, tempCurrent: 9.5, tempMin: 4, tempMax: 10 }),
    }), ctx.env)).status).toBe(201);

    expect((await app.fetch(new Request('https://app.test/api/toxina/anamneses', {
      method: 'POST', headers: jh, body: JSON.stringify({ patientName: 'Ana', payloadJson: '{}', alertsJson: '[]', opportunitiesJson: '[]', imageSocialAuthorized: true }),
    }), ctx.env)).status).toBe(201);
    expect((await app.fetch(new Request('https://app.test/api/toxina/maps', {
      method: 'POST', headers: jh, body: JSON.stringify({ patientName: 'Ana', syringeType: '0.5mL', dilutionMode: 'seca', totalUnits: 20, pointsJson: '[]' }),
    }), ctx.env)).status).toBe(201);
    expect((await app.fetch(new Request('https://app.test/api/toxina/procedures', {
      method: 'POST', headers: jh, body: JSON.stringify({ category: 'Pele', name: 'Peeling', priceCents: 35000 }),
    }), ctx.env)).status).toBe(201);

    expect((await app.fetch(new Request('https://app.test/api/pricing/fixed-costs', {
      method: 'POST', headers: jh, body: JSON.stringify({ name: 'Aluguel', amountCents: 150000 }),
    }), ctx.env)).status).toBe(201);
    expect((await app.fetch(new Request('https://app.test/api/pricing/card-fees', {
      method: 'PUT', headers: jh, body: JSON.stringify({ fees: [{ installments: 1, feeBps: 300 }] }),
    }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/cash-flow/goal', {
      method: 'PUT', headers: jh, body: JSON.stringify({ monthKey: '2026-12', goalCents: 1500000 }),
    }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/cash-flow/entries', {
      method: 'POST', headers: jh, body: JSON.stringify({ entryType: 'expense', description: 'Insumos', category: 'Material', amountCents: 25000, entryDate: '2026-12-10' }),
    }), ctx.env)).status).toBe(201);
  });
});
