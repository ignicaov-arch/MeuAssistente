import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../functions/lib/app';
import { evaluateAnamneseAlerts } from '../src/domain/anamnese-alerts';
import { generateTicketCombo } from '../src/domain/ticket-combos';
import { calculatePricing, simulateInstallment } from '../src/domain/pricing-calc';
import { createTestEnv } from './d1-test-adapter';
import type { Env } from '../functions/lib/types';

let ctx: { env: Env; close: () => void };

function extractCookie(res: Response): string {
  return (res.headers.get('set-cookie') || '').split(';')[0] || '';
}

describe('Growth, Profile Lifecycle & Domain Branch Coverage', () => {
  beforeEach(() => { ctx = createTestEnv(); });
  afterEach(() => { ctx.close(); });

  it('exercises ticket combos, AI refine fallback, support threads, lead stage, and profile lifecycle', async () => {
    const reg = await app.fetch(new Request('https://app.test/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'full@test.br', password: 'StrongPassword123', name: 'Dra Full' }),
    }), ctx.env);
    const cookie = extractCookie(reg);
    const jh = { 'content-type': 'application/json', cookie };

    // Profile update + password change + logo upload (PNG) + logout
    expect((await app.fetch(new Request('https://app.test/api/profile', {
      method: 'PUT', headers: jh,
      body: JSON.stringify({ fullName: 'Dra Full', profileType: 'profissional', clinicName: 'Studio', councilSigla: 'CRBM', councilUf: 'MG', councilNumber: '1234' }),
    }), ctx.env)).status).toBe(200);

    expect((await app.fetch(new Request('https://app.test/api/auth/change-password', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ currentPassword: 'StrongPassword123', newPassword: 'NewStrongPassword456' }),
    }), ctx.env)).status).toBe(200);

    // Ticket combos + AI refine
    const comboRes = await app.fetch(new Request('https://app.test/api/ticket-combos', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ mainProcedure: 'Botox', patientProfile: 'Primeira vez', goal: 'Rejuvenescimento', resultJson: '{}' }),
    }), ctx.env);
    expect(comboRes.status).toBe(201);
    const combo = (await comboRes.json()) as { id: string };
    expect((await app.fetch(new Request('https://app.test/api/ticket-combos', { headers: { cookie } }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request(`https://app.test/api/ticket-combos/${combo.id}`, { method: 'DELETE', headers: { cookie } }), ctx.env)).status).toBe(200);

    const aiRes = await app.fetch(new Request('https://app.test/api/ai/refine', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ procedure: 'Botox', profile: 'VIP', objective: 'Rejuvenescimento', draftText: 'Oferta especial' }),
    }), ctx.env);
    expect(aiRes.status).toBe(200);

    // Trusted link + Support ticket + message + resolve
    const linksRes = await app.fetch(new Request('https://app.test/api/trusted-links', { headers: { cookie } }), ctx.env);
    const { links } = (await linksRes.json()) as { links: Array<{ id: string }> };
    const tRes = await app.fetch(new Request('https://app.test/api/support/tickets', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ category: 'link_quebrado', subject: 'Quebrado', description: 'Atualizar', priority: 'normal', trustedLinkId: links[0].id }),
    }), ctx.env);
    const ticket = (await tRes.json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/support/tickets/${ticket.id}/messages`, {
      method: 'POST', headers: jh, body: JSON.stringify({ body: 'Segue novo link' }),
    }), ctx.env)).status).toBe(201);
    expect((await app.fetch(new Request(`https://app.test/api/support/tickets/${ticket.id}`, {
      method: 'PATCH', headers: jh, body: JSON.stringify({ status: 'resolved', updatedLinkUrl: 'https://s.shopee.com.br/novo' }),
    }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request('https://app.test/api/support/tickets', { headers: { cookie } }), ctx.env)).status).toBe(200);

    // Lead form GET + public GET + PATCH stage
    await app.fetch(new Request('https://app.test/api/lead-forms', {
      method: 'POST', headers: jh,
      body: JSON.stringify({ slug: 'form-cov', title: 'Form', description: 'Desc', schemaJson: '[]' }),
    }), ctx.env);
    expect((await app.fetch(new Request('https://app.test/api/public/forms/form-cov'), ctx.env)).status).toBe(200);
    const sub = await app.fetch(new Request('https://app.test/api/public/forms/form-cov/submit', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        leadName: 'Bia', whatsapp: '31999990000', stateUf: 'SP', profession: 'Odontologia',
        mainDifficulty: 'Vendas', desiredOffer: 'Mentoria', answers: {}, lgpdConsent: true,
      }),
    }), ctx.env);
    const subJson = (await sub.json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/leads/${subJson.id}`, {
      method: 'PATCH', headers: jh, body: JSON.stringify({ funnelStage: 'contato' }),
    }), ctx.env)).status).toBe(200);

    // Toxina GET lists + Pricing GET/DELETE + Patients GET/PUT + CashFlow DELETE
    for (const p of ['/api/toxina/vials', '/api/toxina/fridges', '/api/toxina/anamneses', '/api/toxina/maps', '/api/toxina/procedures', '/api/pricing/fixed-costs', '/api/pricing/card-fees', '/api/pricing/procedures', '/api/patients', '/api/appointments', '/api/lead-forms']) {
      expect((await app.fetch(new Request(`https://app.test${p}`, { headers: { cookie } }), ctx.env)).status).toBe(200);
    }

    // Account delete + logout
    expect((await app.fetch(new Request('https://app.test/api/auth/logout', { method: 'POST', headers: { cookie } }), ctx.env)).status).toBe(200);
    // Re-login with new password and exercise remaining CRUD + 400/404 branches
    const relog = await app.fetch(new Request('https://app.test/api/auth/login', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'full@test.br', password: 'NewStrongPassword456' }),
    }), ctx.env);
    expect(relog.status).toBe(200);
    const c2 = extractCookie(relog);
    const j2 = { 'content-type': 'application/json', cookie: c2 };

    const pRes = await app.fetch(new Request('https://app.test/api/patients', { method: 'POST', headers: j2, body: JSON.stringify({ name: 'Lu', phone: '31999998888' }) }), ctx.env);
    const { id: pid } = (await pRes.json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/patients/${pid}`, { method: 'PUT', headers: j2, body: JSON.stringify({ name: 'Luiza', phone: '31999998888' }) }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request(`https://app.test/api/patients/${pid}`, { method: 'DELETE', headers: { cookie: c2 } }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request(`https://app.test/api/patients/${pid}`, { method: 'DELETE', headers: { cookie: c2 } }), ctx.env)).status).toBe(404);

    const fc = (await (await app.fetch(new Request('https://app.test/api/pricing/fixed-costs', { method: 'POST', headers: j2, body: JSON.stringify({ name: 'Luz', amountCents: 20000 }) }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/pricing/fixed-costs/${fc.id}`, { method: 'DELETE', headers: { cookie: c2 } }), ctx.env)).status).toBe(200);
    const sp = (await (await app.fetch(new Request('https://app.test/api/pricing/procedures', { method: 'POST', headers: j2, body: JSON.stringify({ name: 'Limpeza', durationMin: 60, hoursPerDay: 8, daysPerMonth: 22, occupancyPct: 60, profitMarginPct: 50, materialsJson: '[]', totalCostCents: 5000, suggestedPriceCents: 7500 }) }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/pricing/procedures/${sp.id}`, { method: 'DELETE', headers: { cookie: c2 } }), ctx.env)).status).toBe(200);

    const tl = (await (await app.fetch(new Request('https://app.test/api/trusted-links', { method: 'POST', headers: j2, body: JSON.stringify({ category: 'Embalagens', title: 'Caixa', url: 'https://s.shopee.com.br/abc' }) }), ctx.env)).json()) as { id: string };
    expect((await app.fetch(new Request(`https://app.test/api/trusted-links/${tl.id}`, { method: 'PUT', headers: j2, body: JSON.stringify({ isBroken: true }) }), ctx.env)).status).toBe(200);
    expect((await app.fetch(new Request(`https://app.test/api/trusted-links/${tl.id}`, { method: 'DELETE', headers: { cookie: c2 } }), ctx.env)).status).toBe(200);

    expect((await app.fetch(new Request('https://app.test/api/toxina/procedures', { method: 'PUT', headers: j2, body: JSON.stringify({ id: 'missing', enabled: true, priceCents: 1000 }) }), ctx.env)).status).toBe(404);
    expect((await app.fetch(new Request('https://app.test/api/profile/account', { method: 'DELETE', headers: { cookie: c2 } }), ctx.env)).status).toBe(200);
  });

  it('covers domain branches for empty alerts, zero capacity pricing, and body/hair combos', () => {
    const clean = evaluateAnamneseAlerts({ complaints: ['queda de cabelo', 'papada', 'mancha'] });
    expect(clean.redAlerts).toHaveLength(0);
    expect(clean.opportunities.length).toBeGreaterThanOrEqual(3);

    const zeroCap = calculatePricing({
      hoursPerDay: 0, durationMin: 0, daysPerMonth: 0, occupancyPct: 0,
      totalFixedCosts: 500, materials: [{ name: 'X', boxPrice: 10, boxQty: 0, unitsUsed: 1 }], profitMarginPct: 0,
    });
    expect(zeroCap.fixedCostPerProc).toBe(0);
    expect(simulateInstallment(100, 1, 0).cardPrice).toBe(100);

    expect(generateTicketCombo('Criolipólise', 'Cliente fitness', 'Emagrecimento').homeCareKit.length).toBeGreaterThan(0);
  });
});
