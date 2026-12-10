import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthUser, Env } from '../types.ts';
import { requireAuth } from '../auth.ts';
import * as repo from '../repos/toxina.repo.ts';
import { parseJsonBody } from '../security.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };
const toxinaRoutes = new Hono<AppEnv>();

const vialSchema = z.object({
  brand: z.string().min(1).max(60),
  vialUnits: z.number().positive().max(2000),
  standardUnits: z.number().positive().max(2000),
  dilutionMode: z.string().min(1).max(40),
  salineMl: z.number().positive().max(20),
  batchCode: z.string().max(60).nullable().optional(),
  expiryLabel: z.string().max(40).nullable().optional(),
  openedAt: z.string().min(4).max(40),
  expiresAt: z.string().min(4).max(40),
}).strict();

const vialPatchSchema = z.object({
  unitsUsed: z.number().positive().max(500).optional(),
  patientName: z.string().max(120).optional(),
  status: z.enum(['active', 'finished', 'discarded']).optional(),
}).strict();

const fridgeSchema = z.object({
  name: z.string().min(1).max(100),
  thermometerType: z.string().min(1).max(60).optional(),
}).strict();

const fridgeLogSchema = z.object({
  fridgeId: z.string().min(1).max(64),
  tempCurrent: z.number().min(-30).max(40),
  tempMin: z.number().min(-30).max(40),
  tempMax: z.number().min(-30).max(40),
  notes: z.string().max(500).nullable().optional(),
}).strict();

const anamnesisSchema = z.object({
  patientId: z.string().max(64).nullable().optional(),
  patientName: z.string().min(1).max(120),
  payloadJson: z.string().min(2).max(50_000),
  alertsJson: z.string().max(20_000).optional(),
  opportunitiesJson: z.string().max(20_000).optional(),
  imageSocialAuthorized: z.boolean().optional(),
}).strict();

const mapSchema = z.object({
  patientId: z.string().max(64).nullable().optional(),
  patientName: z.string().min(1).max(120),
  syringeType: z.string().min(1).max(40),
  dilutionMode: z.string().min(1).max(40),
  totalUnits: z.number().min(0).max(2000),
  pointsJson: z.string().min(2).max(50_000),
  brand: z.string().max(60).nullable().optional(),
  batchCode: z.string().max(60).nullable().optional(),
}).strict();

const procSchema = z.object({
  id: z.string().max(64).optional(),
  category: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
  enabled: z.boolean().optional(),
  priceCents: z.number().int().min(0),
  isCustom: z.boolean().optional(),
}).strict();

toxinaRoutes.get('/toxina/vials', requireAuth, async (c) => c.json({ vials: await repo.listOpenVials(c.env.DB, c.get('user').id) }));
toxinaRoutes.post('/toxina/vials', requireAuth, async (c) => {
  const p = await parseJsonBody(c, vialSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createOpenVial(c.env.DB, c.get('user').id, {
    id, brand: p.data.brand, vial_units: p.data.vialUnits, standard_units: p.data.standardUnits,
    remaining_units: p.data.standardUnits, dilution_mode: p.data.dilutionMode, saline_ml: p.data.salineMl,
    batch_code: p.data.batchCode ?? null, expiry_label: p.data.expiryLabel ?? null,
    opened_at: p.data.openedAt, expires_at: p.data.expiresAt, usage_json: '[]', status: 'active',
    created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});
toxinaRoutes.patch('/toxina/vials/:id', requireAuth, async (c) => {
  const p = await parseJsonBody(c, vialPatchSchema);
  if (!p.ok) return p.response;
  const uid = c.get('user').id;
  const id = c.req.param('id');
  if (p.data.unitsUsed !== undefined) {
    const entry = JSON.stringify({ patientName: p.data.patientName ?? 'Paciente', units: p.data.unitsUsed, at: new Date().toISOString() });
    const res = await repo.recordVialUsage(c.env.DB, uid, id, p.data.unitsUsed, entry);
    return res.ok ? c.json(res) : c.json({ error: 'Not found' }, 404);
  }
  if (p.data.status) {
    const ok = await repo.updateVialStatus(c.env.DB, uid, id, p.data.status);
    return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
  }
  return c.json({ error: 'Nenhuma alteração informada' }, 400);
});
toxinaRoutes.delete('/toxina/vials/:id', requireAuth, async (c) =>
  (await repo.deleteOpenVial(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

toxinaRoutes.get('/toxina/fridges', requireAuth, async (c) => c.json({ fridges: await repo.listFridgeDevices(c.env.DB, c.get('user').id) }));
toxinaRoutes.post('/toxina/fridges', requireAuth, async (c) => {
  const p = await parseJsonBody(c, fridgeSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createFridgeDevice(c.env.DB, c.get('user').id, {
    id, name: p.data.name, thermometer_type: p.data.thermometerType ?? 'digital', created_at: new Date().toISOString(),
  });
  return c.json({ id, ...p.data }, 201);
});

toxinaRoutes.get('/toxina/fridge-logs', requireAuth, async (c) =>
  c.json({ logs: await repo.listFridgeLogs(c.env.DB, c.get('user').id, c.req.query('fridgeId')) }));
toxinaRoutes.post('/toxina/fridge-logs', requireAuth, async (c) => {
  const p = await parseJsonBody(c, fridgeLogSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  const alertFlag = p.data.tempCurrent < 2 || p.data.tempCurrent > 8 ? 1 : 0;
  const ok = await repo.createFridgeLog(c.env.DB, c.get('user').id, {
    id, fridge_id: p.data.fridgeId, temp_current: p.data.tempCurrent, temp_min: p.data.tempMin,
    temp_max: p.data.tempMax, alert_flag: alertFlag, notes: p.data.notes ?? null, recorded_at: new Date().toISOString(),
  });
  return ok ? c.json({ id, outOfRange: Boolean(alertFlag) }, 201) : c.json({ error: 'Not found' }, 404);
});

toxinaRoutes.get('/toxina/anamneses', requireAuth, async (c) => c.json({ anamneses: await repo.listAnamneses(c.env.DB, c.get('user').id) }));
toxinaRoutes.post('/toxina/anamneses', requireAuth, async (c) => {
  const p = await parseJsonBody(c, anamnesisSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createAnamnesis(c.env.DB, c.get('user').id, {
    id, patient_id: p.data.patientId ?? null, patient_name: p.data.patientName,
    payload_json: p.data.payloadJson, alerts_json: p.data.alertsJson ?? '[]',
    opportunities_json: p.data.opportunitiesJson ?? '[]',
    image_social_authorized: p.data.imageSocialAuthorized ? 1 : 0, created_at: new Date().toISOString(),
  });
  return c.json({ id }, 201);
});
toxinaRoutes.delete('/toxina/anamneses/:id', requireAuth, async (c) =>
  (await repo.deleteAnamnesis(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

toxinaRoutes.get('/toxina/maps', requireAuth, async (c) => c.json({ maps: await repo.listApplicationMaps(c.env.DB, c.get('user').id) }));
toxinaRoutes.post('/toxina/maps', requireAuth, async (c) => {
  const p = await parseJsonBody(c, mapSchema);
  if (!p.ok) return p.response;
  const id = crypto.randomUUID();
  await repo.createApplicationMap(c.env.DB, c.get('user').id, {
    id, patient_id: p.data.patientId ?? null, patient_name: p.data.patientName,
    syringe_type: p.data.syringeType, dilution_mode: p.data.dilutionMode, total_units: p.data.totalUnits,
    points_json: p.data.pointsJson, brand: p.data.brand ?? null, batch_code: p.data.batchCode ?? null,
    created_at: new Date().toISOString(),
  });
  return c.json({ id }, 201);
});
toxinaRoutes.delete('/toxina/maps/:id', requireAuth, async (c) =>
  (await repo.deleteApplicationMap(c.env.DB, c.get('user').id, c.req.param('id'))) ? c.json({ deleted: true }) : c.json({ error: 'Not found' }, 404));

toxinaRoutes.get('/toxina/procedures', requireAuth, async (c) => c.json({ procedures: await repo.listClinicProcedures(c.env.DB, c.get('user').id) }));
toxinaRoutes.post('/toxina/procedures', requireAuth, async (c) => {
  const p = await parseJsonBody(c, procSchema);
  if (!p.ok) return p.response;
  const id = p.data.id ?? crypto.randomUUID();
  await repo.upsertClinicProcedure(c.env.DB, c.get('user').id, {
    id, category: p.data.category, name: p.data.name, enabled: p.data.enabled === false ? 0 : 1,
    price_cents: p.data.priceCents, is_custom: p.data.isCustom ? 1 : 0,
  });
  return c.json({ id, ...p.data }, 201);
});
toxinaRoutes.put('/toxina/procedures/:id', requireAuth, async (c) => {
  const p = await parseJsonBody(c, procSchema);
  if (!p.ok) return p.response;
  const id = c.req.param('id');
  await repo.upsertClinicProcedure(c.env.DB, c.get('user').id, {
    id, category: p.data.category, name: p.data.name, enabled: p.data.enabled === false ? 0 : 1,
    price_cents: p.data.priceCents, is_custom: p.data.isCustom ? 1 : 0,
  });
  return c.json({ ok: true });
});

export { toxinaRoutes };
