import type { LeadSubmissionRow } from '../types';

export interface LeadFormRow {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  description: string;
  schema_json: string;
  active: number;
  created_at: string;
}

export interface ConsentLogRow {
  id: string;
  user_id: string;
  subject_ref: string;
  policy_version: string;
  categories_json: string;
  consented_at: string;
}

export interface AuditLogRow {
  id: string;
  user_id: string;
  action: string;
  resource: string;
  created_at: string;
}

export interface LeadAnalyticsResult {
  total: number;
  byStage: Array<{ key: string; count: number }>;
  byState: Array<{ key: string; count: number }>;
  byOffer: Array<{ key: string; count: number }>;
}

export async function listLeadForms(db: D1Database, userId: string): Promise<LeadFormRow[]> {
  const { results } = await db.prepare('SELECT * FROM lead_forms WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<LeadFormRow>();
  return results;
}

export async function getLeadFormBySlug(db: D1Database, slug: string): Promise<LeadFormRow | null> {
  return db.prepare('SELECT * FROM lead_forms WHERE slug = ? AND active = 1').bind(slug).first<LeadFormRow>();
}

export async function createLeadForm(db: D1Database, userId: string, d: Omit<LeadFormRow, 'user_id'>): Promise<void> {
  await db.prepare(
    'INSERT INTO lead_forms (id, user_id, slug, title, description, schema_json, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(d.id, userId, d.slug, d.title, d.description, d.schema_json, d.active, d.created_at).run();
}

export async function toggleLeadFormActive(db: D1Database, userId: string, id: string, active: number): Promise<boolean> {
  const res = await db.prepare('UPDATE lead_forms SET active = ? WHERE id = ? AND user_id = ?').bind(active, id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function deleteLeadForm(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM lead_forms WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listLeadSubmissions(db: D1Database, ownerUserId: string, funnelStage?: string): Promise<LeadSubmissionRow[]> {
  if (funnelStage) {
    const { results } = await db.prepare(
      'SELECT * FROM lead_submissions WHERE owner_user_id = ? AND funnel_stage = ? ORDER BY created_at DESC',
    ).bind(ownerUserId, funnelStage).all<LeadSubmissionRow>();
    return results;
  }
  const { results } = await db.prepare('SELECT * FROM lead_submissions WHERE owner_user_id = ? ORDER BY created_at DESC')
    .bind(ownerUserId).all<LeadSubmissionRow>();
  return results;
}

export async function createLeadSubmission(db: D1Database, d: Omit<LeadSubmissionRow, 'first_contact_at'>): Promise<void> {
  await db.prepare(
    `INSERT INTO lead_submissions (id, form_id, owner_user_id, lead_name, whatsapp, state_uf, profession,
     main_difficulty, desired_offer, funnel_stage, answers_json, lgpd_consent_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    d.id, d.form_id, d.owner_user_id, d.lead_name, d.whatsapp, d.state_uf, d.profession,
    d.main_difficulty, d.desired_offer, d.funnel_stage, d.answers_json, d.lgpd_consent_at, d.created_at,
  ).run();
}

export async function updateLeadFunnelStage(
  db: D1Database, ownerUserId: string, id: string, stage: string, now: string,
): Promise<boolean> {
  const contactAt = stage === 'novo' ? null : now;
  const res = await db.prepare(
    `UPDATE lead_submissions SET funnel_stage = ?,
     first_contact_at = CASE WHEN ? IS NOT NULL THEN COALESCE(first_contact_at, ?) ELSE first_contact_at END
     WHERE id = ? AND owner_user_id = ?`,
  ).bind(stage, contactAt, contactAt, id, ownerUserId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function getLeadAnalytics(db: D1Database, ownerUserId: string): Promise<LeadAnalyticsResult> {
  const [totalRow, stageRes, stateRes, offerRes] = await Promise.all([
    db.prepare('SELECT COUNT(*) as total FROM lead_submissions WHERE owner_user_id = ?').bind(ownerUserId).first<{ total: number }>(),
    db.prepare('SELECT funnel_stage as key, COUNT(*) as count FROM lead_submissions WHERE owner_user_id = ? GROUP BY funnel_stage')
      .bind(ownerUserId).all<{ key: string; count: number }>(),
    db.prepare('SELECT state_uf as key, COUNT(*) as count FROM lead_submissions WHERE owner_user_id = ? GROUP BY state_uf ORDER BY count DESC LIMIT 10')
      .bind(ownerUserId).all<{ key: string; count: number }>(),
    db.prepare('SELECT desired_offer as key, COUNT(*) as count FROM lead_submissions WHERE owner_user_id = ? GROUP BY desired_offer ORDER BY count DESC LIMIT 10')
      .bind(ownerUserId).all<{ key: string; count: number }>(),
  ]);
  return {
    total: totalRow?.total ?? 0,
    byStage: stageRes.results,
    byState: stateRes.results,
    byOffer: offerRes.results,
  };
}

export async function listConsentLogs(db: D1Database, userId: string): Promise<ConsentLogRow[]> {
  const { results } = await db.prepare('SELECT * FROM consent_logs WHERE user_id = ? ORDER BY consented_at DESC LIMIT 100')
    .bind(userId).all<ConsentLogRow>();
  return results;
}

export async function createConsentLog(db: D1Database, userId: string, d: Omit<ConsentLogRow, 'user_id'>): Promise<void> {
  await db.prepare('INSERT INTO consent_logs (id, user_id, subject_ref, policy_version, categories_json, consented_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(d.id, userId, d.subject_ref, d.policy_version, d.categories_json, d.consented_at).run();
}

export async function listAuditLogs(db: D1Database, userId: string): Promise<AuditLogRow[]> {
  const { results } = await db.prepare('SELECT * FROM audit_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 100')
    .bind(userId).all<AuditLogRow>();
  return results;
}

export async function createAuditLog(db: D1Database, userId: string, d: Omit<AuditLogRow, 'user_id'>): Promise<void> {
  await db.prepare('INSERT INTO audit_logs (id, user_id, action, resource, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(d.id, userId, d.action, d.resource, d.created_at).run();
}
