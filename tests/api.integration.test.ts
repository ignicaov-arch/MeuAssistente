import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../functions/lib/app';
import { createTestEnv } from './d1-test-adapter';
import type { Env } from '../functions/lib/types';

let ctx: { env: Env; close: () => void };

function extractCookie(res: Response): string {
  const raw = res.headers.get('set-cookie') || '';
  return raw.split(';')[0] || '';
}

async function registerUser(email: string, name: string) {
  const req = new Request('https://app.test/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: 'StrongPassword123', name }),
  });
  const res = await app.fetch(req, ctx.env);
  return { res, cookie: extractCookie(res), body: (await res.json()) as { user?: { id: string } } };
}

describe('API Integration & Zero-Trust Request Specs (Real D1 SQLite)', () => {
  beforeEach(() => {
    ctx = createTestEnv();
  });

  afterEach(() => {
    ctx.close();
  });

  it('rejects unauthenticated access (401) and extra Mass Assignment fields (400)', async () => {
    const unauth = await app.fetch(new Request('https://app.test/api/patients'), ctx.env);
    expect(unauth.status).toBe(401);

    const { res: regRes, cookie } = await registerUser('ana@clinica.test', 'Dra Ana');
    expect(regRes.status).toBe(201);
    expect(cookie).toContain('__Host-session=');

    const badPatient = await app.fetch(
      new Request('https://app.test/api/patients', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie },
        body: JSON.stringify({ name: 'Maria', phone: '31999990000', role: 'admin' }),
      }),
      ctx.env,
    );
    expect(badPatient.status).toBe(400);
  });

  it('enforces multi-tenant IDOR isolation returning 404 for another user resource', async () => {
    const userA = await registerUser('a@clinica.test', 'Dra A');
    const userB = await registerUser('b@clinica.test', 'Dra B');

    const createRes = await app.fetch(
      new Request('https://app.test/api/patients', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userA.cookie },
        body: JSON.stringify({ name: 'Paciente A', phone: '31988887777' }),
      }),
      ctx.env,
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { id: string };

    const crossDelete = await app.fetch(
      new Request(`https://app.test/api/patients/${created.id}`, {
        method: 'DELETE',
        headers: { cookie: userB.cookie },
      }),
      ctx.env,
    );
    expect(crossDelete.status).toBe(404);
  });

  it('confirms appointment atomically into cash flow without duplicating on repeat', async () => {
    const user = await registerUser('agenda@clinica.test', 'Dra Agenda');
    const apptRes = await app.fetch(
      new Request('https://app.test/api/appointments', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: user.cookie },
        body: JSON.stringify({
          patientName: 'Julia',
          patientPhone: '31999991111',
          appointmentDate: '2026-12-15',
          appointmentTime: '10:00',
          procedureName: 'Botox Full Face',
          amountCents: 120000,
        }),
      }),
      ctx.env,
    );
    expect(apptRes.status).toBe(201);
    const appt = (await apptRes.json()) as { id: string };

    const c1 = await app.fetch(
      new Request(`https://app.test/api/appointments/${appt.id}/confirm`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: user.cookie },
        body: JSON.stringify({ paymentMethod: 'Pix' }),
      }),
      ctx.env,
    );
    const c2 = await app.fetch(
      new Request(`https://app.test/api/appointments/${appt.id}/confirm`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: user.cookie },
        body: JSON.stringify({ paymentMethod: 'Pix' }),
      }),
      ctx.env,
    );
    expect(c1.status).toBe(200);
    expect(c2.status).toBe(200);

    const cashRes = await app.fetch(
      new Request('https://app.test/api/cash-flow?month=2026-12', {
        headers: { cookie: user.cookie },
      }),
      ctx.env,
    );
    const cash = (await cashRes.json()) as {
      entries: Array<{ amount_cents: number }>;
      goalCents: number;
    };
    expect(cash.entries).toHaveLength(1);
    expect(cash.entries[0].amount_cents).toBe(120000);
  });

  it('handles public lead form submission with LGPD opt-in, broken link ticket, and LGPD export', async () => {
    const user = await registerUser('growth@clinica.test', 'Dra Growth');

    const formRes = await app.fetch(
      new Request('https://app.test/api/lead-forms', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: user.cookie },
        body: JSON.stringify({
          slug: 'diagnostico-teste',
          title: 'Me conta',
          description: 'Pesquisa',
          schemaJson: '[{"id":"q1"}]',
        }),
      }),
      ctx.env,
    );
    expect(formRes.status).toBe(201);

    const submitRes = await app.fetch(
      new Request('https://app.test/api/public/forms/diagnostico-teste/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          leadName: 'Camila',
          whatsapp: '31999992222',
          stateUf: 'Minas Gerais (MG)',
          profession: 'Biomedicina',
          mainDifficulty: 'A parte técnica',
          desiredOffer: 'Curso de técnica em toxina botulínica, por R$ 197',
          answers: { q1: 'ok' },
          lgpdConsent: true,
        }),
      }),
      ctx.env,
    );
    expect(submitRes.status).toBe(201);

    const leadsRes = await app.fetch(
      new Request('https://app.test/api/leads', { headers: { cookie: user.cookie } }),
      ctx.env,
    );
    const leads = (await leadsRes.json()) as { analytics: { total: number } };
    expect(leads.analytics.total).toBe(1);

    const linksRes = await app.fetch(
      new Request('https://app.test/api/trusted-links', { headers: { cookie: user.cookie } }),
      ctx.env,
    );
    const linksBody = (await linksRes.json()) as { links: Array<{ id: string }> };
    expect(linksBody.links.length).toBe(10);

    const ticketRes = await app.fetch(
      new Request('https://app.test/api/support/tickets', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: user.cookie },
        body: JSON.stringify({
          category: 'link_quebrado',
          subject: 'Link Shopee fora do ar',
          description: 'Solicitar link atualizado',
          priority: 'high',
          trustedLinkId: linksBody.links[0].id,
        }),
      }),
      ctx.env,
    );
    expect(ticketRes.status).toBe(201);

    const exportRes = await app.fetch(
      new Request('https://app.test/api/profile/export', { headers: { cookie: user.cookie } }),
      ctx.env,
    );
    expect(exportRes.status).toBe(200);
  });

  it('creates an open-preview session when enabled and blocks when disabled', async () => {
    const previewRes = await app.fetch(
      new Request('https://app.test/api/auth/preview-session', { method: 'POST' }),
      ctx.env,
    );
    expect(previewRes.status).toBe(200);
    const cookie = previewRes.headers.get('set-cookie')?.split(';')[0] ?? '';
    expect(cookie).toContain('__Host-session=');

    const meRes = await app.fetch(
      new Request('https://app.test/api/auth/me', { headers: { cookie } }),
      ctx.env,
    );
    expect(meRes.status).toBe(200);
    const me = (await meRes.json()) as { user: { name: string } };
    expect(me.user.name).toBe('Dra. Clara Ribeiro');

    const blockedRes = await app.fetch(
      new Request('https://app.test/api/auth/preview-session', { method: 'POST' }),
      { ...ctx.env, ALLOW_OPEN_PREVIEW: 'false' },
    );
    expect(blockedRes.status).toBe(403);
  });
});
