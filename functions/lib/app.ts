import { Hono } from 'hono';
import type { AuthUser, Env } from './types.ts';
import { authRoutes } from './routes/auth.routes.ts';
import { clinicRoutes } from './routes/clinic.routes.ts';
import { toxinaRoutes } from './routes/toxina.routes.ts';
import { growthRoutes } from './routes/growth.routes.ts';
import { leadsRoutes } from './routes/leads.routes.ts';
import { previewRoutes } from './routes/preview.routes.ts';

type AppEnv = { Bindings: Env; Variables: { user: AuthUser } };

export const app = new Hono<AppEnv>().basePath('/api');

app.use('*', async (c, next) => {
  await next();
  if (!c.res.headers.has('Cache-Control')) {
    c.res.headers.set('Cache-Control', 'private, no-store');
  }
  c.res.headers.set('X-Content-Type-Options', 'nosniff');
  c.res.headers.set('X-Frame-Options', 'DENY');
});

app.on(['GET', 'HEAD'], '/health', async (c) => {
  try {
    await c.env.DB.prepare('SELECT 1 AS ok').first();
    if (c.req.method === 'HEAD') return c.body(null, 200);
    return c.json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() }, 200);
  } catch {
    if (c.req.method === 'HEAD') return c.body(null, 503);
    return c.json({ status: 'error', db: 'disconnected' }, 503);
  }
});

app.route('/', authRoutes);
app.route('/', clinicRoutes);
app.route('/', toxinaRoutes);
app.route('/', growthRoutes);
app.route('/', leadsRoutes);
app.route('/', previewRoutes);

app.notFound((c) => c.json({ error: 'Endpoint não encontrado' }, 404));

app.onError((_err, c) => {
  return c.json({ error: 'Erro interno do servidor' }, 500);
});

export default app;
