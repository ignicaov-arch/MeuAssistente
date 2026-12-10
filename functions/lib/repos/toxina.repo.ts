import type {
  AnamnesisRow, ApplicationMapRow, ClinicProcedureRow,
  FridgeDeviceRow, FridgeLogRow, OpenVialRow,
} from '../types';

export async function listOpenVials(db: D1Database, userId: string): Promise<OpenVialRow[]> {
  const { results } = await db.prepare('SELECT * FROM open_vials WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<OpenVialRow>();
  return results;
}

export async function createOpenVial(db: D1Database, userId: string, d: Omit<OpenVialRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO open_vials (id, user_id, brand, vial_units, standard_units, remaining_units, dilution_mode,
     saline_ml, batch_code, expiry_label, opened_at, expires_at, usage_json, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    d.id, userId, d.brand, d.vial_units, d.standard_units, d.remaining_units, d.dilution_mode,
    d.saline_ml, d.batch_code, d.expiry_label, d.opened_at, d.expires_at, d.usage_json, d.status, d.created_at,
  ).run();
}

export async function recordVialUsage(
  db: D1Database, userId: string, id: string, unitsUsed: number, usageEntryJson: string,
): Promise<{ ok: boolean; remainingUnits?: number }> {
  const vial = await db.prepare('SELECT remaining_units, usage_json FROM open_vials WHERE id = ? AND user_id = ? AND status = ?')
    .bind(id, userId, 'active').first<{ remaining_units: number; usage_json: string }>();
  if (!vial || unitsUsed <= 0 || vial.remaining_units < unitsUsed) return { ok: false };
  const nextRemaining = Math.max(0, Number((vial.remaining_units - unitsUsed).toFixed(2)));
  const nextStatus = nextRemaining <= 0 ? 'finished' : 'active';
  const list = JSON.parse(vial.usage_json || '[]') as unknown[];
  list.push(JSON.parse(usageEntryJson));
  await db.prepare('UPDATE open_vials SET remaining_units = ?, usage_json = ?, status = ? WHERE id = ? AND user_id = ?')
    .bind(nextRemaining, JSON.stringify(list), nextStatus, id, userId).run();
  return { ok: true, remainingUnits: nextRemaining };
}

export async function updateVialStatus(db: D1Database, userId: string, id: string, status: string): Promise<boolean> {
  const res = await db.prepare('UPDATE open_vials SET status = ? WHERE id = ? AND user_id = ?').bind(status, id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function deleteOpenVial(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM open_vials WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listFridgeDevices(db: D1Database, userId: string): Promise<FridgeDeviceRow[]> {
  const { results } = await db.prepare('SELECT * FROM fridge_devices WHERE user_id = ? ORDER BY created_at ASC').bind(userId).all<FridgeDeviceRow>();
  return results;
}

export async function createFridgeDevice(db: D1Database, userId: string, d: Omit<FridgeDeviceRow, 'user_id'>): Promise<void> {
  await db.prepare('INSERT INTO fridge_devices (id, user_id, name, thermometer_type, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(d.id, userId, d.name, d.thermometer_type, d.created_at).run();
}

export async function deleteFridgeDevice(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM fridge_devices WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listFridgeLogs(db: D1Database, userId: string, fridgeId?: string): Promise<FridgeLogRow[]> {
  if (fridgeId) {
    const { results } = await db.prepare('SELECT * FROM fridge_logs WHERE user_id = ? AND fridge_id = ? ORDER BY recorded_at DESC LIMIT 100')
      .bind(userId, fridgeId).all<FridgeLogRow>();
    return results;
  }
  const { results } = await db.prepare('SELECT * FROM fridge_logs WHERE user_id = ? ORDER BY recorded_at DESC LIMIT 100')
    .bind(userId).all<FridgeLogRow>();
  return results;
}

export async function createFridgeLog(db: D1Database, userId: string, d: Omit<FridgeLogRow, 'user_id'>): Promise<boolean> {
  const device = await db.prepare('SELECT id FROM fridge_devices WHERE id = ? AND user_id = ?').bind(d.fridge_id, userId).first<{ id: string }>();
  if (!device) return false;
  await db.prepare(
    `INSERT INTO fridge_logs (id, user_id, fridge_id, temp_current, temp_min, temp_max, alert_flag, notes, recorded_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(d.id, userId, d.fridge_id, d.temp_current, d.temp_min, d.temp_max, d.alert_flag, d.notes, d.recorded_at).run();
  return true;
}

export async function listAnamneses(db: D1Database, userId: string): Promise<AnamnesisRow[]> {
  const { results } = await db.prepare('SELECT * FROM anamneses WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<AnamnesisRow>();
  return results;
}

export async function createAnamnesis(db: D1Database, userId: string, d: Omit<AnamnesisRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO anamneses (id, user_id, patient_id, patient_name, payload_json, alerts_json, opportunities_json, image_social_authorized, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(d.id, userId, d.patient_id, d.patient_name, d.payload_json, d.alerts_json, d.opportunities_json, d.image_social_authorized, d.created_at).run();
}

export async function deleteAnamnesis(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM anamneses WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listApplicationMaps(db: D1Database, userId: string): Promise<ApplicationMapRow[]> {
  const { results } = await db.prepare('SELECT * FROM application_maps WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<ApplicationMapRow>();
  return results;
}

export async function createApplicationMap(db: D1Database, userId: string, d: Omit<ApplicationMapRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO application_maps (id, user_id, patient_id, patient_name, syringe_type, dilution_mode, total_units, points_json, brand, batch_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(d.id, userId, d.patient_id, d.patient_name, d.syringe_type, d.dilution_mode, d.total_units, d.points_json, d.brand, d.batch_code, d.created_at).run();
}

export async function deleteApplicationMap(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM application_maps WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listClinicProcedures(db: D1Database, userId: string): Promise<ClinicProcedureRow[]> {
  const { results } = await db.prepare('SELECT * FROM clinic_procedures WHERE user_id = ? ORDER BY category ASC, name ASC').bind(userId).all<ClinicProcedureRow>();
  return results;
}

export async function upsertClinicProcedure(db: D1Database, userId: string, d: Omit<ClinicProcedureRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO clinic_procedures (id, user_id, category, name, enabled, price_cents, is_custom)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET category = excluded.category, name = excluded.name, enabled = excluded.enabled, price_cents = excluded.price_cents
     WHERE clinic_procedures.user_id = excluded.user_id`,
  ).bind(d.id, userId, d.category, d.name, d.enabled, d.price_cents, d.is_custom).run();
}

export async function deleteClinicProcedure(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM clinic_procedures WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}
