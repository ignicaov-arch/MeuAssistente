import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthUser, Env } from '../types.ts';
import { requireAuth } from '../auth.ts';
import * as repo from '../repos/leads.repo.ts';
import { getClientIp, parseJsonBody, rateLimitKv } from '../security.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };
const leadsRoutes = new Hono<AppEnv>();

const leadFormSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(3).max(80),
  title: z.string().min(2).max(140),
  description: z.string().max(500).optional(),
  schemaJson: z.string().max(50_000).optional(),
  active: z.boolean().optional(),
}).strict();

const leadPatchSchema = z.object({
  funnelStage: z.enum(['novo', 'contato', 'agendado', 'convertido', 'arquivado']),
}).strict();

const publicSubmitSchema = z.object({
  leadName: z.string().min(2).max(120),
  whatsapp: z.string().min(8).max(40),
  stateUf: z.string().min(2).max(40),
  profession: z.string().min(2).max(80),
  mainDifficulty: z.string().min(2).max(160),
  desiredOffer: z.string().min(2).max(160),
  answers: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])),
  lgpdConsent: z.literal(true),
}).strict();

leadsRoutes.get('/lead-forms', requireAuth, async (c) => c.json({ forms: await repo.listLeadForms(c.env.DB, c.get('user').id) }));

leadsRoutes.post('/lead-forms', requireAuth, async (c) => {
  const p = await parseJsonBody(c, leadFormSchema);
  if (!p.ok) return p.response;
  if (await repo.getLeadFormBySlug(c.env.DB, p.data.slug)) return c.json({ error: 'Slug já está em uso' }, 409);
  const id = crypto.randomUUID();
  await repo.createLeadForm(c.env.DB, c.get('user').id, {
    id, slug: p.data.slug, title: p.data.title, description: p.data.description ?? '',
    schema_json: p.data.schemaJson ?? '[]', active: p.data.active === false ? 0 : 1, created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});

leadsRoutes.get('/leads', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const stage = c.req.query('stage');
  const [leads, analytics] = await Promise.all([
    repo.listLeadSubmissions(c.env.DB, uid, stage),
    repo.getLeadAnalytics(c.env.DB, uid),
  ]);
  return c.json({ leads, analytics });
});

leadsRoutes.patch('/leads/:id', requireAuth, async (c) => {
  const p = await parseJsonBody(c, leadPatchSchema);
  if (!p.ok) return p.response;
  const ok = await repo.updateLeadFunnelStage(c.env.DB, c.get('user').id, c.req.param('id'), p.data.funnelStage, new Date().toISOString());
  return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
});

leadsRoutes.get('/public/forms/:slug', async (c) => {
  const form = await repo.getLeadFormBySlug(c.env.DB, c.req.param('slug'));
  if (!form) return c.json({ error: 'Not found' }, 404);
  return c.json({ form: { id: form.id, slug: form.slug, title: form.title, description: form.description, schemaJson: form.schema_json } });
});

leadsRoutes.post('/public/forms/:slug/submit', async (c) => {
  const slug = c.req.param('slug');
  const rl = await rateLimitKv(c.env.KV, `rl:lead:${getClientIp(c)}:${slug}`, 10, 900);
  if (!rl.allowed) return c.json({ error: 'Muitas submissões. Aguarde alguns minutos.' }, 429);

  const form = await repo.getLeadFormBySlug(c.env.DB, slug);
  if (!form) return c.json({ error: 'Not found' }, 404);

  const p = await parseJsonBody(c, publicSubmitSchema);
  if (!p.ok) return p.response;
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  await repo.createLeadSubmission(c.env.DB, {
    id, form_id: form.id, owner_user_id: form.user_id, lead_name: p.data.leadName,
    whatsapp: p.data.whatsapp, state_uf: p.data.stateUf, profession: p.data.profession,
    main_difficulty: p.data.mainDifficulty, desired_offer: p.data.desiredOffer,
    funnel_stage: 'novo', answers_json: JSON.stringify(p.data.answers), lgpd_consent_at: now, created_at: now,
  });
  return c.json({ ok: true, id }, 201);
});

export { leadsRoutes };
