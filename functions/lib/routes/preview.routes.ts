import { Hono } from 'hono';
import type { AuthUser, Env } from '../types.ts';
import { hashPassword, setSessionCookie, signJwt } from '../auth.ts';
import { createUserWithProfile, findUserByEmail, upsertProfile } from '../repos/core.repo.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };
export const previewRoutes = new Hono<AppEnv>();

const PREVIEW_EMAIL = 'clara.preview@meuassistente.app';
const PREVIEW_NAME = 'Dra. Clara Ribeiro';

previewRoutes.post('/auth/preview-session', async (c) => {
  if (c.env.ALLOW_OPEN_PREVIEW === 'false') {
    return c.json({ error: 'Acesso aberto desativado' }, 403);
  }
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 16) {
    return c.json({ error: 'Auth not configured' }, 500);
  }

  let row = await findUserByEmail(c.env.DB, PREVIEW_EMAIL);
  if (!row) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const secretBytes = new Uint8Array(24);
    crypto.getRandomValues(secretBytes);
    const randomPass = Array.from(secretBytes, (b) => b.toString(16).padStart(2, '0')).join('');
    await createUserWithProfile(c.env.DB, {
      id,
      email: PREVIEW_EMAIL,
      passwordHash: await hashPassword(randomPass),
      name: PREVIEW_NAME,
      feedToken: crypto.randomUUID().replace(/-/g, ''),
      now,
    });
    await upsertProfile(
      c.env.DB,
      id,
      {
        full_name: PREVIEW_NAME,
        whatsapp: null,
        profile_type: 'professional',
        course: null,
        institution: null,
        profession: 'Harmonização Facial',
        council_sigla: null,
        council_uf: null,
        council_number: null,
        clinic_name: 'Clínica Dra. Clara Ribeiro',
        clinic_logo_key: null,
        gcal_ics_url: null,
      },
      now,
    );
    row = await findUserByEmail(c.env.DB, PREVIEW_EMAIL);
  }

  if (!row) {
    return c.json({ error: 'Falha ao iniciar sessão de demonstração' }, 500);
  }

  const user: AuthUser = {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    tokenVersion: row.token_version,
  };
  const token = await signJwt(user, c.env.JWT_SECRET);
  setSessionCookie(c, token);
  return c.json({ user });
});
