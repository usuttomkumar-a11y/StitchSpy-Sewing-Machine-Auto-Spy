import { Hono } from 'hono';
import { Env } from '../types';
import { isSafeMediaKey } from '../validation';

export const mediaRoutes = new Hono<{ Bindings: Env }>();

mediaRoutes.get('/*', async (c) => {
  const rawPath = c.req.path.replace(/^\/api\/media\//, '');
  let key: string;
  try {
    key = decodeURIComponent(rawPath);
  } catch {
    return c.json({ error: 'Invalid media key encoding.' }, 400);
  }

  if (!isSafeMediaKey(key)) {
    return c.json({ error: 'Invalid media key.' }, 400);
  }

  const object = await c.env.MEDIA.get(key);
  if (!object) {
    return c.json({ error: 'Media asset not found.' }, 404);
  }

  const headers = new Headers();
  const contentType = object.httpMetadata?.contentType ?? 'application/octet-stream';
  headers.set('Content-Type', contentType);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
  if (object.httpEtag) {
    headers.set('ETag', object.httpEtag);
  }

  return new Response(object.body, { status: 200, headers });
});
