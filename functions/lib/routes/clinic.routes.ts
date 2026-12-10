import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthUser, Env } from '../types.ts';
import { requireAuth } from '../auth.ts';
import { buildIcsFeed, parseIcsEvents } from '../ics.ts';
import * as repo from '../repos/core.repo.ts';
import { assertGoogleCalendarUrl, parseJsonBody } from '../security.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };
const clinicRoutes = new Hono<AppEnv>();

const patientSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(40),
  birthDate: z.string().max(20).nullable().optional(),
  email: z.string().email().max(180).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
}).strict();

const apptSchema = z.object({
  patientId: z.string().max(64).nullable().optional(),
  patientName: z.string().min(1).max(120),
  patientPhone: z.string().max(40).nullable().optional(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}$/),
  procedureName: z.string().min(1).max(160),
  amountCents: z.number().int().min(0).max(100_000_000),
  notes: z.string().max(2000).nullable().optional(),
}).strict();

const confirmSchema = z.object({ paymentMethod: z.string().min(1).max(60).optional() }).strict();
const fixedCostSchema = z.object({ name: z.string().min(1).max(120), amountCents: z.number().int().min(0) }).strict();
const cardFeeSchema = z.object({
  fees: z.array(z.object({ installments: z.number().int().min(1).max(24), feeBps: z.number().int().min(0).max(5000) }).strict()).max(24),
}).strict();
const savedProcSchema = z.object({
  name: z.string().min(1).max(140),
  durationMin: z.number().int().min(5).max(600),
  hoursPerDay: z.number().positive().max(24),
  daysPerMonth: z.number().int().min(1).max(31),
  occupancyPct: z.number().min(1).max(100),
  profitMarginPct: z.number().min(0).max(1000),
  materialsJson: z.string().max(50_000),
  totalCostCents: z.number().int().min(0),
  suggestedPriceCents: z.number().int().min(0),
}).strict();
const cashGoalSchema = z.object({ monthKey: z.string().regex(/^\d{4}-\d{2}$/), goalCents: z.number().int().min(0) }).strict();
const cashEntrySchema = z.object({
  entryType: z.enum(['income', 'expense']),
  description: z.string().min(1).max(200),
  category: z.string().min(1).max(80),
  paymentMethod: z.string().min(1).max(60).optional(),
  amountCents: z.number().int().min(1),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
}).strict();

clinicRoutes.get('/patients', requireAuth, async (c) => c.json({ patients: await repo.listPatients(c.env.DB, c.get('user').id) }));

clinicRoutes.post('/patients', requireAuth, async (c) => {
  const p = await parseJsonBody(c, patientSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createPatient(c.env.DB, c.get('user').id, {
    id, name: p.data.name, phone: p.data.phone, birthDate: p.data.birthDate ?? null,
    email: p.data.email ?? null, notes: p.data.notes ?? null, now: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});

clinicRoutes.put('/patients/:id', requireAuth, async (c) => {
  const p = await parseJsonBody(c, patientSchema);
  if (!p.ok) return p.response;
  const ok = await repo.updatePatient(c.env.DB, c.get('user').id, c.req.param('id'), {
    name: p.data.name, phone: p.data.phone, birthDate: p.data.birthDate ?? null,
    email: p.data.email ?? null, notes: p.data.notes ?? null,
  });
  return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
});

clinicRoutes.delete('/patients/:id', requireAuth, async (c) =>
  (await repo.deletePatient(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

clinicRoutes.get('/appointments', requireAuth, async (c) => c.json({ appointments: await repo.listAppointments(c.env.DB, c.get('user').id) }));

clinicRoutes.post('/appointments', requireAuth, async (c) => {
  const p = await parseJsonBody(c, apptSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createAppointment(c.env.DB, c.get('user').id, {
    id, patient_id: p.data.patientId ?? null, patient_name: p.data.patientName,
    patient_phone: p.data.patientPhone ?? null, appointment_date: p.data.appointmentDate,
    appointment_time: p.data.appointmentTime, procedure_name: p.data.procedureName,
    amount_cents: p.data.amountCents, notes: p.data.notes ?? null, created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});

clinicRoutes.post('/appointments/:id/confirm', requireAuth, async (c) => {
  const p = await parseJsonBody(c, confirmSchema);
  if (!p.ok) return p.response;
  const res = await repo.confirmAppointmentAtomic(c.env.DB, c.get('user').id, c.req.param('id'), p.data.paymentMethod ?? 'Pix', new Date().toISOString());
  return res.ok ? c.json(res) : c.json({ error: 'Not found' }, 404);
});

clinicRoutes.delete('/appointments/:id', requireAuth, async (c) =>
  (await repo.deleteAppointment(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

clinicRoutes.get('/calendar/google-mirror', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const profile = await repo.getProfile(c.env.DB, uid);
  if (!profile?.gcal_ics_url) return c.json({ events: [] });
  let safeUrl: URL;
  try { safeUrl = assertGoogleCalendarUrl(profile.gcal_ics_url); } catch (e) { return c.json({ error: (e as Error).message }, 400); }
  const cached = await c.env.KV.get(`ics:${uid}`);
  if (cached) return c.json({ events: JSON.parse(cached), cached: true });
  const resp = await fetch(safeUrl.toString(), { redirect: 'error', signal: AbortSignal.timeout(8000) });
  if (!resp.ok) return c.json({ error: 'Falha ao buscar Google Agenda' }, 502);
  const events = parseIcsEvents(await resp.text());
  await c.env.KV.put(`ics:${uid}`, JSON.stringify(events), { expirationTtl: 300 });
  return c.json({ events });
});

clinicRoutes.get('/calendar/feed/:token', async (c) => {
  const profile = await repo.getProfileByFeedToken(c.env.DB, c.req.param('token').replace(/\.ics$/i, ''));
  if (!profile) return c.json({ error: 'Not found' }, 404);
  const appts = await repo.listAppointments(c.env.DB, profile.user_id);
  const ics = buildIcsFeed(profile.clinic_name || profile.full_name || 'MeuAssistente', appts
    .filter((a) => a.status !== 'cancelled')
    .map((a) => ({ id: a.id, title: a.procedure_name, patientName: a.patient_name, date: a.appointment_date, time: a.appointment_time, notes: a.notes })));
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
});

clinicRoutes.get('/pricing/fixed-costs', requireAuth, async (c) => c.json({ fixedCosts: await repo.listFixedCosts(c.env.DB, c.get('user').id) }));
clinicRoutes.post('/pricing/fixed-costs', requireAuth, async (c) => {
  const p = await parseJsonBody(c, fixedCostSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createFixedCost(c.env.DB, c.get('user').id, id, p.data.name, p.data.amountCents, new Date().toISOString());
  return c.json({ id, ...p.data }, 201);
});
clinicRoutes.delete('/pricing/fixed-costs/:id', requireAuth, async (c) =>
  (await repo.deleteFixedCost(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

clinicRoutes.get('/pricing/card-fees', requireAuth, async (c) => c.json({ cardFees: await repo.listCardFees(c.env.DB, c.get('user').id) }));
clinicRoutes.put('/pricing/card-fees', requireAuth, async (c) => {
  const p = await parseJsonBody(c, cardFeeSchema);
  if (!p.ok) return p.response;
  const now = new Date().toISOString();
  for (const f of p.data.fees) await repo.upsertCardFee(c.env.DB, c.get('user').id, crypto.randomUUID(), f.installments, f.feeBps, now);
  return c.json({ ok: true });
});

clinicRoutes.get('/pricing/procedures', requireAuth, async (c) => c.json({ procedures: await repo.listSavedProcedures(c.env.DB, c.get('user').id) }));
clinicRoutes.post('/pricing/procedures', requireAuth, async (c) => {
  const p = await parseJsonBody(c, savedProcSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createSavedProcedure(c.env.DB, c.get('user').id, {
    id, name: p.data.name, duration_min: p.data.durationMin, hours_per_day: p.data.hoursPerDay,
    days_per_month: p.data.daysPerMonth, occupancy_pct: p.data.occupancyPct, profit_margin_pct: p.data.profitMarginPct,
    materials_json: p.data.materialsJson, total_cost_cents: p.data.totalCostCents,
    suggested_price_cents: p.data.suggestedPriceCents, created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});
clinicRoutes.delete('/pricing/procedures/:id', requireAuth, async (c) =>
  (await repo.deleteSavedProcedure(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

clinicRoutes.get('/cash-flow', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const monthKey = c.req.query('month') ?? new Date().toISOString().slice(0, 7);
  const [goalCents, entries] = await Promise.all([repo.getMonthlyGoal(c.env.DB, uid, monthKey), repo.listCashFlowEntries(c.env.DB, uid, monthKey)]);
  return c.json({ monthKey, goalCents, entries });
});
clinicRoutes.put('/cash-flow/goal', requireAuth, async (c) => {
  const p = await parseJsonBody(c, cashGoalSchema);
  if (!p.ok) return p.response;
  await repo.upsertMonthlyGoal(c.env.DB, c.get('user').id, p.data.monthKey, p.data.goalCents);
  return c.json({ ok: true });
});
clinicRoutes.post('/cash-flow/entries', requireAuth, async (c) => {
  const p = await parseJsonBody(c, cashEntrySchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createCashFlowEntry(c.env.DB, c.get('user').id, {
    id, entry_type: p.data.entryType, description: p.data.description, category: p.data.category,
    payment_method: p.data.paymentMethod ?? 'Pix', amount_cents: p.data.amountCents,
    entry_date: p.data.entryDate, appointment_id: null, created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});
clinicRoutes.delete('/cash-flow/entries/:id', requireAuth, async (c) =>
  (await repo.deleteCashFlowEntry(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

export { clinicRoutes };
