import type {
  AppointmentRow, CardFeeRow, CashFlowEntryRow, FixedCostRow,
  PatientRow, ProfileRow, SavedProcedureRow, UserRow,
} from '../types';

export async function findUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  return db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<UserRow>();
}

export async function findUserById(db: D1Database, id: string): Promise<UserRow | null> {
  return db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<UserRow>();
}

export async function createUserWithProfile(
  db: D1Database,
  input: { id: string; email: string; passwordHash: string; name: string; feedToken: string; now: string },
): Promise<void> {
  await db.batch([
    db.prepare('INSERT INTO users (id, email, password_hash, name, role, token_version, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)')
      .bind(input.id, input.email, input.passwordHash, input.name, 'member', input.now),
    db.prepare('INSERT INTO profiles (user_id, full_name, calendar_feed_token, updated_at) VALUES (?, ?, ?, ?)')
      .bind(input.id, input.name, input.feedToken, input.now),
  ]);
}

export async function bumpTokenVersion(db: D1Database, userId: string): Promise<void> {
  await db.prepare('UPDATE users SET token_version = token_version + 1 WHERE id = ?').bind(userId).run();
}

export async function getProfile(db: D1Database, userId: string): Promise<ProfileRow | null> {
  return db.prepare('SELECT * FROM profiles WHERE user_id = ?').bind(userId).first<ProfileRow>();
}

export async function getProfileByFeedToken(db: D1Database, token: string): Promise<ProfileRow | null> {
  return db.prepare('SELECT * FROM profiles WHERE calendar_feed_token = ?').bind(token).first<ProfileRow>();
}

export async function upsertProfile(
  db: D1Database, userId: string, d: Omit<ProfileRow, 'user_id' | 'calendar_feed_token' | 'updated_at'>, now: string,
): Promise<void> {
  await db.prepare(
    `UPDATE profiles SET full_name = ?, whatsapp = ?, profile_type = ?, course = ?, institution = ?,
     profession = ?, council_sigla = ?, council_uf = ?, council_number = ?, clinic_name = ?,
     clinic_logo_key = ?, gcal_ics_url = ?, updated_at = ? WHERE user_id = ?`,
  ).bind(d.full_name, d.whatsapp, d.profile_type, d.course, d.institution, d.profession,
    d.council_sigla, d.council_uf, d.council_number, d.clinic_name, d.clinic_logo_key, d.gcal_ics_url, now, userId).run();
}

export async function listPatients(db: D1Database, userId: string): Promise<PatientRow[]> {
  return (await db.prepare('SELECT * FROM patients WHERE user_id = ? ORDER BY name ASC').bind(userId).all<PatientRow>()).results;
}

export async function createPatient(
  db: D1Database, userId: string,
  d: { id: string; name: string; phone: string; birthDate: string | null; email: string | null; notes: string | null; now: string },
): Promise<void> {
  await db.prepare('INSERT INTO patients (id, user_id, name, phone, birth_date, email, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(d.id, userId, d.name, d.phone, d.birthDate, d.email, d.notes, d.now).run();
}

export async function updatePatient(
  db: D1Database, userId: string, id: string,
  d: { name: string; phone: string; birthDate: string | null; email: string | null; notes: string | null },
): Promise<boolean> {
  const r = await db.prepare('UPDATE patients SET name = ?, phone = ?, birth_date = ?, email = ?, notes = ? WHERE id = ? AND user_id = ?')
    .bind(d.name, d.phone, d.birthDate, d.email, d.notes, id, userId).run();
  return (r.meta.changes ?? 0) > 0;
}

export async function deletePatient(db: D1Database, userId: string, id: string): Promise<boolean> {
  return ((await db.prepare('DELETE FROM patients WHERE id = ? AND user_id = ?').bind(id, userId).run()).meta.changes ?? 0) > 0;
}

export async function listAppointments(db: D1Database, userId: string): Promise<AppointmentRow[]> {
  return (await db.prepare('SELECT * FROM appointments WHERE user_id = ? ORDER BY appointment_date ASC, appointment_time ASC')
    .bind(userId).all<AppointmentRow>()).results;
}

export async function createAppointment(
  db: D1Database, userId: string, d: Omit<AppointmentRow, 'user_id' | 'status' | 'cash_flow_entry_id'>,
): Promise<void> {
  await db.prepare(
    `INSERT INTO appointments (id, user_id, patient_id, patient_name, patient_phone, appointment_date,
     appointment_time, procedure_name, amount_cents, notes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`,
  ).bind(d.id, userId, d.patient_id, d.patient_name, d.patient_phone,
    d.appointment_date, d.appointment_time, d.procedure_name, d.amount_cents, d.notes, d.created_at).run();
}

export async function confirmAppointmentAtomic(
  db: D1Database, userId: string, apptId: string, paymentMethod: string, now: string,
): Promise<{ ok: boolean; cashFlowEntryId?: string }> {
  const appt = await db.prepare('SELECT * FROM appointments WHERE id = ? AND user_id = ?').bind(apptId, userId).first<AppointmentRow>();
  if (!appt) return { ok: false };
  if (appt.status === 'confirmed' && appt.cash_flow_entry_id) return { ok: true, cashFlowEntryId: appt.cash_flow_entry_id };
  const entryId = crypto.randomUUID();
  const entryDesc = [appt.procedure_name, appt.patient_name].join(' - ');
  await db.batch([
    db.prepare("UPDATE appointments SET status = 'confirmed', cash_flow_entry_id = ? WHERE id = ? AND user_id = ? AND status != 'confirmed'")
      .bind(entryId, apptId, userId),
    db.prepare(
      `INSERT INTO cash_flow_entries (id, user_id, entry_type, description, category, payment_method, amount_cents, entry_date, appointment_id, created_at)
       VALUES (?, ?, 'income', ?, 'Procedimento', ?, ?, ?, ?, ?)`,
    ).bind(entryId, userId, entryDesc, paymentMethod, appt.amount_cents, appt.appointment_date, apptId, now),
  ]);
  return { ok: true, cashFlowEntryId: entryId };
}

export async function deleteAppointment(db: D1Database, userId: string, id: string): Promise<boolean> {
  return ((await db.prepare('DELETE FROM appointments WHERE id = ? AND user_id = ?').bind(id, userId).run()).meta.changes ?? 0) > 0;
}

export async function listFixedCosts(db: D1Database, userId: string): Promise<FixedCostRow[]> {
  return (await db.prepare('SELECT * FROM fixed_costs WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<FixedCostRow>()).results;
}

export async function createFixedCost(db: D1Database, userId: string, id: string, name: string, amountCents: number, now: string): Promise<void> {
  await db.prepare('INSERT INTO fixed_costs (id, user_id, name, amount_cents, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, userId, name, amountCents, now).run();
}

export async function deleteFixedCost(db: D1Database, userId: string, id: string): Promise<boolean> {
  return ((await db.prepare('DELETE FROM fixed_costs WHERE id = ? AND user_id = ?').bind(id, userId).run()).meta.changes ?? 0) > 0;
}

export async function listCardFees(db: D1Database, userId: string): Promise<CardFeeRow[]> {
  return (await db.prepare('SELECT * FROM card_fees WHERE user_id = ? ORDER BY installments ASC').bind(userId).all<CardFeeRow>()).results;
}

export async function upsertCardFee(db: D1Database, userId: string, id: string, installments: number, feeBps: number, now: string): Promise<void> {
  const existing = await db.prepare('SELECT id FROM card_fees WHERE user_id = ? AND installments = ?').bind(userId, installments).first<{ id: string }>();
  if (existing) {
    await db.prepare('UPDATE card_fees SET fee_bps = ? WHERE id = ? AND user_id = ?').bind(feeBps, existing.id, userId).run();
    return;
  }
  await db.prepare('INSERT INTO card_fees (id, user_id, installments, fee_bps, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, userId, installments, feeBps, now).run();
}

export async function listSavedProcedures(db: D1Database, userId: string): Promise<SavedProcedureRow[]> {
  return (await db.prepare('SELECT * FROM saved_procedures WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<SavedProcedureRow>()).results;
}

export async function createSavedProcedure(db: D1Database, userId: string, d: Omit<SavedProcedureRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO saved_procedures (id, user_id, name, duration_min, hours_per_day, days_per_month, occupancy_pct,
     profit_margin_pct, materials_json, total_cost_cents, suggested_price_cents, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(d.id, userId, d.name, d.duration_min, d.hours_per_day, d.days_per_month, d.occupancy_pct, d.profit_margin_pct, d.materials_json, d.total_cost_cents, d.suggested_price_cents, d.created_at).run();
}

export async function deleteSavedProcedure(db: D1Database, userId: string, id: string): Promise<boolean> {
  return ((await db.prepare('DELETE FROM saved_procedures WHERE id = ? AND user_id = ?').bind(id, userId).run()).meta.changes ?? 0) > 0;
}

export async function getMonthlyGoal(db: D1Database, userId: string, monthKey: string): Promise<number> {
  const row = await db.prepare('SELECT goal_cents FROM monthly_goals WHERE user_id = ? AND month_key = ?').bind(userId, monthKey).first<{ goal_cents: number }>();
  return row?.goal_cents ?? 0;
}

export async function upsertMonthlyGoal(db: D1Database, userId: string, monthKey: string, goalCents: number): Promise<void> {
  await db.prepare('INSERT INTO monthly_goals (user_id, month_key, goal_cents) VALUES (?, ?, ?) ON CONFLICT(user_id, month_key) DO UPDATE SET goal_cents = excluded.goal_cents')
    .bind(userId, monthKey, goalCents).run();
}

export async function listCashFlowEntries(db: D1Database, userId: string, monthKey?: string): Promise<CashFlowEntryRow[]> {
  if (monthKey) {
    const prefix = `${monthKey}%`;
    return (await db.prepare('SELECT * FROM cash_flow_entries WHERE user_id = ? AND entry_date LIKE ? ORDER BY entry_date DESC, created_at DESC')
      .bind(userId, prefix).all<CashFlowEntryRow>()).results;
  }
  return (await db.prepare('SELECT * FROM cash_flow_entries WHERE user_id = ? ORDER BY entry_date DESC, created_at DESC').bind(userId).all<CashFlowEntryRow>()).results;
}

export async function createCashFlowEntry(db: D1Database, userId: string, d: Omit<CashFlowEntryRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO cash_flow_entries (id, user_id, entry_type, description, category, payment_method, amount_cents, entry_date, appointment_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(d.id, userId, d.entry_type, d.description, d.category, d.payment_method, d.amount_cents, d.entry_date, d.appointment_id, d.created_at).run();
}

export async function deleteCashFlowEntry(db: D1Database, userId: string, id: string): Promise<boolean> {
  return ((await db.prepare('DELETE FROM cash_flow_entries WHERE id = ? AND user_id = ?').bind(id, userId).run()).meta.changes ?? 0) > 0;
}
