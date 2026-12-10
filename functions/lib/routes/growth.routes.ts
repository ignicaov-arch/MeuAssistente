import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthUser, Env } from '../types.ts';
import { requireAuth } from '../auth.ts';
import * as repo from '../repos/growth.repo.ts';
import { parseJsonBody, rateLimitKv } from '../security.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };
const growthRoutes = new Hono<AppEnv>();

const comboSchema = z.object({
  mainProcedure: z.string().min(1).max(120),
  patientProfile: z.string().min(1).max(120),
  goal: z.string().min(1).max(120),
  resultJson: z.string().min(2).max(10_000),
}).strict();

const aiRefineSchema = z.object({
  procedure: z.string().min(1).max(120),
  profile: z.string().min(1).max(120),
  objective: z.string().min(1).max(120),
  draftText: z.string().min(1).max(2000),
}).strict();

const linkSchema = z.object({
  category: z.string().min(1).max(80),
  title: z.string().min(2).max(160),
  badge: z.string().max(40).optional(),
  url: z.string().url().max(500),
  notes: z.string().max(500).nullable().optional(),
}).strict();

const linkPutSchema = z.object({
  isBroken: z.boolean().optional(),
  url: z.string().url().max(500).optional(),
}).strict();

const ticketSchema = z.object({
  category: z.string().max(80).optional(),
  subject: z.string().min(2).max(160),
  description: z.string().min(2).max(2000),
  priority: z.enum(['low', 'normal', 'high']).optional(),
  trustedLinkId: z.string().max(64).nullable().optional(),
}).strict();

const ticketPatchSchema = z.object({
  status: z.enum(['open', 'in_progress', 'resolved']),
  updatedLinkUrl: z.string().url().max(500).optional(),
}).strict();

const ticketMsgSchema = z.object({
  body: z.string().min(1).max(2000),
  senderRole: z.enum(['user', 'support']).optional(),
}).strict();

growthRoutes.get('/ticket-combos', requireAuth, async (c) => c.json({ combos: await repo.listTicketCombos(c.env.DB, c.get('user').id) }));
growthRoutes.post('/ticket-combos', requireAuth, async (c) => {
  const p = await parseJsonBody(c, comboSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createTicketCombo(c.env.DB, c.get('user').id, {
    id, main_procedure: p.data.mainProcedure, patient_profile: p.data.patientProfile,
    goal: p.data.goal, result_json: p.data.resultJson, created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});
growthRoutes.delete('/ticket-combos/:id', requireAuth, async (c) =>
  (await repo.deleteTicketCombo(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

growthRoutes.post('/ai/refine', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const rl = await rateLimitKv(c.env.KV, `rl:ai:${uid}`, 20, 3600);
  if (!rl.allowed) return c.json({ error: 'Limite horário de IA atingido' }, 429);
  const cap = await rateLimitKv(c.env.KV, `ai_cap:${uid}:${new Date().toISOString().slice(0, 10)}`, 50, 86400);
  if (!cap.allowed) return c.json({ error: 'Cota diária de IA atingida' }, 429);

  const p = await parseJsonBody(c, aiRefineSchema);
  if (!p.ok) return p.response;
  const fallback = `Oferta para ${p.data.profile}: ${p.data.procedure} com foco em ${p.data.objective}. ${p.data.draftText}`;
  if (!c.env.AI) return c.json({ refinedText: fallback, source: 'fallback' });

  try {
    const res = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [
        { role: 'system', content: 'Especialista em vendas éticas para estética no Brasil. Refine a oferta em português natural.' },
        { role: 'user', content: `Procedimento: ${p.data.procedure}\nPerfil: ${p.data.profile}\nObjetivo: ${p.data.objective}\nRascunho: ${p.data.draftText}` },
      ],
    }) as { response?: string };
    return c.json({ refinedText: res.response?.trim() || fallback, source: 'workers-ai' });
  } catch {
    return c.json({ refinedText: fallback, source: 'fallback' });
  }
});

growthRoutes.get('/trusted-links', requireAuth, async (c) => {
  const uid = c.get('user').id;
  await repo.seedDefaultTrustedLinks(c.env.DB, uid, new Date().toISOString());
  return c.json({ links: await repo.listTrustedLinks(c.env.DB, uid) });
});
growthRoutes.post('/trusted-links', requireAuth, async (c) => {
  const p = await parseJsonBody(c, linkSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createTrustedLink(c.env.DB, c.get('user').id, {
    id, category: p.data.category, title: p.data.title, badge: p.data.badge ?? 'Indicado',
    url: p.data.url, notes: p.data.notes ?? null, updated_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});
growthRoutes.put('/trusted-links/:id', requireAuth, async (c) => {
  const p = await parseJsonBody(c, linkPutSchema);
  if (!p.ok) return p.response;
  const uid = c.get('user').id;
  const id = c.req.param('id');
  const now = new Date().toISOString();
  if (p.data.url) {
    const r = await c.env.DB.prepare('UPDATE trusted_links SET url = ?, is_broken = 0, updated_at = ? WHERE id = ? AND user_id = ?')
      .bind(p.data.url, now, id, uid).run();
    return (r.meta.changes ?? 0) > 0 ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
  }
  const ok = await repo.updateTrustedLinkBroken(c.env.DB, uid, id, p.data.isBroken ? 1 : 0, now);
  return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
});
growthRoutes.delete('/trusted-links/:id', requireAuth, async (c) =>
  (await repo.deleteTrustedLink(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

growthRoutes.get('/support/tickets', requireAuth, async (c) => c.json({ tickets: await repo.listSupportTickets(c.env.DB, c.get('user').id) }));
growthRoutes.post('/support/tickets', requireAuth, async (c) => {
  const p = await parseJsonBody(c, ticketSchema);
  if (!p.ok) return p.response;
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  await repo.createSupportTicket(c.env.DB, c.get('user').id, {
    id, category: p.data.category ?? 'geral', subject: p.data.subject, description: p.data.description,
    priority: p.data.priority ?? 'normal', status: 'open', trusted_link_id: p.data.trustedLinkId ?? null,
    created_at: now, updated_at: now,
  });
  return c.json({ id }, 201);
});
growthRoutes.patch('/support/tickets/:id', requireAuth, async (c) => {
  const p = await parseJsonBody(c, ticketPatchSchema);
  if (!p.ok) return p.response;
  const uid = c.get('user').id;
  const id = c.req.param('id');
  const now = new Date().toISOString();
  const ok = await repo.updateSupportTicketStatus(c.env.DB, uid, id, p.data.status, now);
  if (!ok) return c.json({ error: 'Not found' }, 404);
  if (p.data.updatedLinkUrl) {
    const t = await c.env.DB.prepare('SELECT trusted_link_id FROM support_tickets WHERE id = ? AND user_id = ?').bind(id, uid).first<{ trusted_link_id: string | null }>();
    if (t?.trusted_link_id) {
      await c.env.DB.prepare('UPDATE trusted_links SET url = ?, is_broken = 0, updated_at = ? WHERE id = ? AND user_id = ?')
        .bind(p.data.updatedLinkUrl, now, t.trusted_link_id, uid).run();
    }
  }
  return c.json({ ok: true });
});
growthRoutes.post('/support/tickets/:id/messages', requireAuth, async (c) => {
  const p = await parseJsonBody(c, ticketMsgSchema);
  if (!p.ok) return p.response;
  const ok = await repo.addSupportMessage(c.env.DB, c.get('user').id, {
    id: crypto.randomUUID(), ticket_id: c.req.param('id'), sender_role: p.data.senderRole ?? 'user',
    body: p.data.body, created_at: new Date().toISOString(),
  });
  return ok ? c.json({ ok: true }, 201) : c.json({ error: 'Not found' }, 404);
});

export { growthRoutes };
