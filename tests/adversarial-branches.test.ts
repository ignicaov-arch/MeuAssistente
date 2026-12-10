import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../functions/lib/app';
import { createTestEnv } from './d1-test-adapter';
import type { Env } from '../functions/lib/types';

let ctx: { env: Env; close: () => void };

function extractCookie(res: Response): string {
  return (res.headers.get('set-cookie') || '').split(';')[0] || '';
}

describe('Adversarial Branches: 400, 401, 404, 415, 429 & HEAD', () => {
  beforeEach(() => { ctx = createTestEnv(); });
  afterEach(() => { ctx.close(); });

  it('validates HEAD /health, invalid JSON/Zod 400s, 404s, SVG rejection, and login 429 rate limit', async () => {
    const headHealth = await app.fetch(new Request('https://app.test/api/health', { method: 'HEAD' }), ctx.env);
    expect(headHealth.status).toBe(200);

    const reg = await app.fetch(new Request('https://app.test/api/auth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'adv@test.br', password: 'StrongPassword123', name: 'Dra Adv' }),
    }), ctx.env);
    const cookie = extractCookie(reg);
    const jh = { 'content-type': 'application/json', cookie };

    // Invalid JSON body -> 400
    expect((await app.fetch(new Request('https://app.test/api/patients', {
      method: 'POST', headers: jh, body: '{bad-json',
    }), ctx.env)).status).toBe(400);

    // 400 validation errors across route modules
    const badCalls: Array<[string, string, unknown]> = [
      ['POST', '/api/appointments', { patientName: '' }],
      ['PUT', '/api/pricing/card-fees', { fees: [{ installments: 99, feeBps: 100 }] }],
      ['PUT', '/api/cash-flow/goal', { monthKey: 'bad', goalCents: -1 }],
      ['POST', '/api/toxina/vials', { brand: '' }],
      ['POST', '/api/toxina/anamneses', { patientName: '' }],
      ['POST', '/api/toxina/maps', { patientName: '' }],
      ['POST', '/api/ticket-combos', { mainProcedure: '' }],
      ['POST', '/api/trusted-links', { url: 'not-a-url' }],
      ['POST', '/api/support/tickets', { subject: '' }],
      ['POST', '/api/lead-forms', { slug: 'BAD SLUG!' }],
    ];
    for (const [method, path, body] of badCalls) {
      const r = await app.fetch(new Request(`https://app.test${path}`, {
        method, headers: jh, body: JSON.stringify(body),
      }), ctx.env);
      expect(r.status).toBe(400);
    }
    expect((await app.fetch(new Request('https://app.test/api/public/forms/missing/submit', {
      method: 'POST', headers: jh, body: JSON.stringify({ lgpdConsent: false }),
    }), ctx.env)).status).toBe(404);

    // 404s on missing IDs
    const notFoundCalls: Array<[string, string, unknown?]> = [
      ['PUT', '/api/patients/missing', { name: 'Ana', phone: '31999990000' }],
      ['DELETE', '/api/appointments/missing'],
      ['POST', '/api/appointments/missing/confirm', { paymentMethod: 'Pix' }],
      ['DELETE', '/api/pricing/fixed-costs/missing'],
      ['DELETE', '/api/pricing/procedures/missing'],
      ['DELETE', '/api/cash-flow/entries/missing'],
      ['PATCH', '/api/toxina/vials/missing', { status: 'discarded' }],
      ['DELETE', '/api/toxina/vials/missing'],
      ['DELETE', '/api/toxina/anamneses/missing'],
      ['DELETE', '/api/toxina/maps/missing'],
      ['DELETE', '/api/ticket-combos/missing'],
      ['PUT', '/api/trusted-links/missing', { isBroken: true }],
      ['DELETE', '/api/trusted-links/missing'],
      ['PATCH', '/api/support/tickets/missing', { status: 'resolved' }],
      ['PATCH', '/api/leads/missing', { funnelStage: 'contato' }],
    ];
    for (const [method, path, body] of notFoundCalls) {
      const r = await app.fetch(new Request(`https://app.test${path}`, {
        method,
        headers: body ? jh : { cookie },
        body: body ? JSON.stringify(body) : undefined,
      }), ctx.env);
      expect(r.status).toBe(404);
    }

    // SVG upload rejected vs PNG upload accepted
    const svgForm = new FormData();
    svgForm.append('file', new File(['<svg></svg>'], 'evil.svg', { type: 'image/svg+xml' }));
    const svgRes = await app.fetch(new Request('https://app.test/api/profile/logo', {
      method: 'POST', headers: { cookie }, body: svgForm,
    }), ctx.env);
    expect(svgRes.status).toBe(400);

    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const pngForm = new FormData();
    pngForm.append('file', new File([pngBytes], 'logo.png', { type: 'image/png' }));
    const pngRes = await app.fetch(new Request('https://app.test/api/profile/logo', {
      method: 'POST', headers: { cookie }, body: pngForm,
    }), ctx.env);
    expect(pngRes.status).toBe(200);
    const { logoKey } = (await pngRes.json()) as { logoKey: string };
    const getLogo = await app.fetch(new Request(`https://app.test/api/profile/logo/${encodeURIComponent(logoKey)}`, {
      headers: { cookie },
    }), ctx.env);
    expect(getLogo.status).toBe(200);

    // Rate limit 429 on /api/auth/login after repeated failures
    let got429 = false;
    for (let i = 0; i < 12; i++) {
      const lr = await app.fetch(new Request('https://app.test/api/auth/login', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'adv@test.br', password: 'WrongPassword123' }),
      }), ctx.env);
      if (lr.status === 429) { got429 = true; break; }
    }
    expect(got429).toBe(true);

    // Additional auth, leads stage filter, and toxina delete branches
    expect((await app.fetch(new Request('https://app.test/api/auth/register', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'adv@test.br', password: 'StrongPassword123', name: 'Dup' }),
    }), ctx.env)).status).toBe(409);
    expect((await app.fetch(new Request('https://app.test/api/auth/change-password', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ currentPassword: 'WrongPassword', newPassword: 'NewStrongPassword456' }),
    }), ctx.env)).status).toBe(400);
    expect((await app.fetch(new Request('https://app.test/api/profile/logo/logo:other:1', { headers: { cookie } }), ctx.env)).status).toBe(404);
    expect((await app.fetch(new Request('https://app.test/api/leads?stage=novo', { headers: { cookie } }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/toxina/fridge-logs?fridgeId=none', { headers: { cookie } }), ctx.env)).status).toBe(200);
  });
});
