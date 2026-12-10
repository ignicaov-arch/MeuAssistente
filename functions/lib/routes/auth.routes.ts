import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthUser, Env } from '../types.ts';
import {
  clearSessionCookie, hashPassword, requireAuth, setSessionCookie, signJwt, verifyPassword,
} from '../auth.ts';
import {
  bumpTokenVersion, createUserWithProfile, findUserByEmail, findUserById, getProfile, upsertProfile,
} from '../repos/core.repo.ts';
import {
  assertGoogleCalendarUrl, detectSafeImageMime, getClientIp, parseJsonBody, rateLimitKv,
} from '../security.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };
const authRoutes = new Hono<AppEnv>();

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(180),
  password: z.string().min(8).max(128),
}).strict();

const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(1).max(128),
}).strict();

const changePassSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
}).strict();

const profileSchema = z.object({
  fullName: z.string().max(120).nullable().optional(),
  whatsapp: z.string().max(40).nullable().optional(),
  profileType: z.string().max(40).optional(),
  course: z.string().max(120).nullable().optional(),
  institution: z.string().max(120).nullable().optional(),
  profession: z.string().max(80).nullable().optional(),
  councilSigla: z.string().max(20).nullable().optional(),
  councilUf: z.string().max(10).nullable().optional(),
  councilNumber: z.string().max(40).nullable().optional(),
  clinicName: z.string().max(120).nullable().optional(),
  gcalIcsUrl: z.string().max(500).nullable().optional(),
}).strict();

authRoutes.post('/auth/register', async (c) => {
  const rl = await rateLimitKv(c.env.KV, `rl:reg:${getClientIp(c)}`, 10, 900);
  if (!rl.allowed) return c.json({ error: 'Muitas tentativas. Aguarde.' }, 429);
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 16) return c.json({ error: 'Auth not configured' }, 500);
  const p = await parseJsonBody(c, registerSchema);
  if (!p.ok) return p.response;
  const normEmail = p.data.email.trim().toLowerCase();
  if (await findUserByEmail(c.env.DB, normEmail)) return c.json({ error: 'E-mail já cadastrado' }, 409);

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await createUserWithProfile(c.env.DB, {
    id, email: normEmail, passwordHash: await hashPassword(p.data.password),
    name: p.data.name.trim(), feedToken: crypto.randomUUID().replace(/-/g, ''), now,
  });
  const user: AuthUser = { id, email: normEmail, name: p.data.name.trim(), role: 'member', tokenVersion: 1 };
  setSessionCookie(c, await signJwt(user, c.env.JWT_SECRET));
  return c.json({ user }, 201);
});

authRoutes.post('/auth/login', async (c) => {
  const rl = await rateLimitKv(c.env.KV, `rl:login:${getClientIp(c)}`, 10, 900);
  if (!rl.allowed) return c.json({ error: 'Muitas tentativas. Aguarde.' }, 429);
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 16) return c.json({ error: 'Auth not configured' }, 500);
  const p = await parseJsonBody(c, loginSchema);
  if (!p.ok) return p.response;
  const row = await findUserByEmail(c.env.DB, p.data.email.trim().toLowerCase());
  if (!row || !(await verifyPassword(p.data.password, row.password_hash))) {
    return c.json({ error: 'Credenciais inválidas' }, 401);
  }
  const user: AuthUser = { id: row.id, email: row.email, name: row.name, role: row.role, tokenVersion: row.token_version };
  setSessionCookie(c, await signJwt(user, c.env.JWT_SECRET));
  return c.json({ user });
});

authRoutes.post('/auth/logout', (c) => {
  clearSessionCookie(c);
  return c.json({ ok: true });
});

authRoutes.get('/auth/me', requireAuth, (c) => c.json({ user: c.get('user') }));

authRoutes.post('/auth/change-password', requireAuth, async (c) => {
  const p = await parseJsonBody(c, changePassSchema);
  if (!p.ok) return p.response;
  const user = c.get('user');
  const row = await findUserById(c.env.DB, user.id);
  if (!row || !(await verifyPassword(p.data.currentPassword, row.password_hash))) {
    return c.json({ error: 'Senha atual incorreta' }, 400);
  }
  await c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(await hashPassword(p.data.newPassword), user.id).run();
  await bumpTokenVersion(c.env.DB, user.id);
  return c.json({ ok: true });
});

authRoutes.get('/profile', requireAuth, async (c) => {
  const profile = await getProfile(c.env.DB, c.get('user').id);
  if (!profile) return c.json({ error: 'Not found' }, 404);
  return c.json({ profile });
});

authRoutes.put('/profile', requireAuth, async (c) => {
  const p = await parseJsonBody(c, profileSchema);
  if (!p.ok) return p.response;
  const uid = c.get('user').id;
  const cur = await getProfile(c.env.DB, uid);
  if (!cur) return c.json({ error: 'Not found' }, 404);
  let gcalUrl = p.data.gcalIcsUrl !== undefined ? p.data.gcalIcsUrl : cur.gcal_ics_url;
  if (typeof gcalUrl === 'string' && gcalUrl.trim()) {
    try { gcalUrl = assertGoogleCalendarUrl(gcalUrl).toString(); } catch (e) { return c.json({ error: (e as Error).message }, 400); }
  }
  await upsertProfile(c.env.DB, uid, {
    full_name: p.data.fullName !== undefined ? p.data.fullName : cur.full_name,
    whatsapp: p.data.whatsapp !== undefined ? p.data.whatsapp : cur.whatsapp,
    profile_type: p.data.profileType ?? cur.profile_type,
    course: p.data.course !== undefined ? p.data.course : cur.course,
    institution: p.data.institution !== undefined ? p.data.institution : cur.institution,
    profession: p.data.profession !== undefined ? p.data.profession : cur.profession,
    council_sigla: p.data.councilSigla !== undefined ? p.data.councilSigla : cur.council_sigla,
    council_uf: p.data.councilUf !== undefined ? p.data.councilUf : cur.council_uf,
    council_number: p.data.councilNumber !== undefined ? p.data.councilNumber : cur.council_number,
    clinic_name: p.data.clinicName !== undefined ? p.data.clinicName : cur.clinic_name,
    clinic_logo_key: cur.clinic_logo_key,
    gcal_ics_url: gcalUrl ?? null,
  }, new Date().toISOString());
  return c.json({ ok: true });
});

authRoutes.post('/profile/logo', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const form = await c.req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return c.json({ error: 'Arquivo ausente' }, 400);
  if (file.size > 512 * 1024) return c.json({ error: 'Logo excede 512KB' }, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectSafeImageMime(bytes);
  if (!mime) return c.json({ error: 'Formato inválido (JPG, PNG ou WebP)' }, 400);
  const key = `logo:${uid}:${crypto.randomUUID()}`;
  if (c.env.STORAGE) await c.env.STORAGE.put(key, bytes, { httpMetadata: { contentType: mime } });
  else await c.env.KV.put(key, bytes.buffer, { metadata: { mime } });
  await c.env.DB.prepare('UPDATE profiles SET clinic_logo_key = ?, updated_at = ? WHERE user_id = ?')
    .bind(key, new Date().toISOString(), uid).run();
  return c.json({ logoKey: key, mime });
});

authRoutes.get('/profile/logo/:key', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const key = decodeURIComponent(c.req.param('key'));
  if (!key.startsWith(`logo:${uid}:`)) return c.json({ error: 'Not found' }, 404);
  if (c.env.STORAGE) {
    const obj = await c.env.STORAGE.get(key);
    if (!obj) return c.json({ error: 'Not found' }, 404);
    return new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType ?? 'image/png', 'X-Content-Type-Options': 'nosniff' } });
  }
  const { value, metadata } = await c.env.KV.getWithMetadata<{ mime?: string }>(key, 'arrayBuffer');
  if (!value) return c.json({ error: 'Not found' }, 404);
  return new Response(value, { headers: { 'Content-Type': metadata?.mime ?? 'image/png', 'X-Content-Type-Options': 'nosniff' } });
});

authRoutes.get('/profile/export', requireAuth, async (c) => {
  const uid = c.get('user').id;
  const [profile, patients, appointments, cashFlow, vials, anamneses, forms, leads] = await Promise.all([
    getProfile(c.env.DB, uid),
    c.env.DB.prepare('SELECT * FROM patients WHERE user_id = ?').bind(uid).all(),
    c.env.DB.prepare('SELECT * FROM appointments WHERE user_id = ?').bind(uid).all(),
    c.env.DB.prepare('SELECT * FROM cash_flow_entries WHERE user_id = ?').bind(uid).all(),
    c.env.DB.prepare('SELECT * FROM open_vials WHERE user_id = ?').bind(uid).all(),
    c.env.DB.prepare('SELECT * FROM anamneses WHERE user_id = ?').bind(uid).all(),
    c.env.DB.prepare('SELECT * FROM lead_forms WHERE user_id = ?').bind(uid).all(),
    c.env.DB.prepare('SELECT * FROM lead_submissions WHERE owner_user_id = ?').bind(uid).all(),
  ]);
  return c.json({ exportedAt: new Date().toISOString(), profile, patients: patients.results, appointments: appointments.results, cashFlowEntries: cashFlow.results, openVials: vials.results, anamneses: anamneses.results, leadForms: forms.results, leads: leads.results });
});

authRoutes.delete('/profile/account', requireAuth, async (c) => {
  const res = await c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(c.get('user').id).run();
  if (!res.meta.changes) return c.json({ error: 'Not found' }, 404);
  clearSessionCookie(c);
  return c.json({ deleted: true });
});

export { authRoutes };
