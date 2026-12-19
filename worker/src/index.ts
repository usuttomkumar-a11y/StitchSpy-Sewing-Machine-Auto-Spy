import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { runAutoUpdateDiscovery } from './cron';
import { adminRoutes } from './routes/admin';
import { mediaRoutes } from './routes/media';
import { publicRoutes } from './routes/public';
import { Env } from './types';

export const app = new Hono<{ Bindings: Env }>();

// Strict security response headers
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

// Origin-allowlisted CORS (no wildcard on authenticated APIs)
app.use(
  '/api/*',
  cors({
    origin: (requestOrigin, c) => {
      if (!requestOrigin) return '';
      const raw = c.env.ALLOWED_ORIGINS ?? 'http://localhost:3000,http://127.0.0.1:3000';
      const allowlist = raw
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      return allowlist.includes(requestOrigin) ? requestOrigin : '';
    },
    allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

app.route('/api/media', mediaRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api', publicRoutes);

app.notFound((c) => c.json({ error: 'Endpoint not found.' }, 404));

app.onError((_err, c) => {
  return c.json({ error: 'Internal server error.' }, 500);
});

export default {
  fetch: app.fetch,
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(runAutoUpdateDiscovery(env));
  },
};
