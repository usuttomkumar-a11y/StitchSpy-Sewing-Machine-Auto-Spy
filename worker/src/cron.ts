import { generateId } from './auth';
import { Env } from './types';
import { isSafeExternalHttpsUrl } from './validation';

interface CandidateFeedItem {
  brand?: string;
  model?: string;
  sourceName?: string;
  sourceUrl?: string;
  summary?: string;
}

export interface CronRunResult {
  skipped: boolean;
  reason?: string;
  feedsChecked: number;
  draftsInserted: number;
}

function parseXmlCandidates(xml: string, fallbackSource: string): CandidateFeedItem[] {
  const items: CandidateFeedItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  for (const block of itemMatches.slice(0, 25)) {
    const title = /<title>([\s\S]*?)<\/title>/i.exec(block)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim() ?? '';
    const link = /<link>([\s\S]*?)<\/link>/i.exec(block)?.[1]?.trim() ?? fallbackSource;
    if (!title) continue;
    const words = title.split(/\s+/);
    const brand = words[0] ?? 'Unknown';
    const model = words.slice(1, 3).join(' ') || title.slice(0, 40);
    items.push({ brand, model, sourceName: fallbackSource, sourceUrl: link, summary: title });
  }
  return items;
}

export async function runAutoUpdateDiscovery(env: Env): Promise<CronRunResult> {
  const rawUrls = (env.UPDATE_FEED_URLS ?? '').trim();
  if (!rawUrls) {
    return {
      skipped: true,
      reason: 'UPDATE_FEED_URLS is empty (safe no-op).',
      feedsChecked: 0,
      draftsInserted: 0,
    };
  }

  const urls = rawUrls
    .split(',')
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && isSafeExternalHttpsUrl(u))
    .slice(0, 10);

  if (urls.length === 0) {
    return {
      skipped: true,
      reason: 'No valid HTTPS external feed URLs configured.',
      feedsChecked: 0,
      draftsInserted: 0,
    };
  }

  let draftsInserted = 0;
  for (const feedUrl of urls) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(feedUrl, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json, application/rss+xml, application/xml, text/xml' },
      });
      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
      const bodyText = await res.text();

      let candidates: CandidateFeedItem[] = [];
      if (contentType.includes('json') || bodyText.trim().startsWith('[') || bodyText.trim().startsWith('{')) {
        const parsed = JSON.parse(bodyText) as unknown;
        const arr = Array.isArray(parsed)
          ? parsed
          : Array.isArray((parsed as { items?: unknown[] }).items)
          ? (parsed as { items: unknown[] }).items
          : [];
        candidates = arr.slice(0, 25).map((entry) => {
          const obj = entry as Record<string, unknown>;
          return {
            brand: typeof obj.brand === 'string' ? obj.brand.trim() : 'Unknown',
            model: typeof obj.model === 'string' ? obj.model.trim() : String(obj.title ?? '').trim(),
            sourceName: typeof obj.source === 'string' ? obj.source.trim() : new URL(feedUrl).hostname,
            sourceUrl: typeof obj.url === 'string' && isSafeExternalHttpsUrl(obj.url) ? obj.url : feedUrl,
            summary: typeof obj.summary === 'string' ? obj.summary.slice(0, 500) : '',
          };
        });
      } else {
        candidates = parseXmlCandidates(bodyText, new URL(feedUrl).hostname);
      }

      for (const item of candidates) {
        const brand = (item.brand ?? '').trim().slice(0, 60);
        const model = (item.model ?? '').trim().slice(0, 80);
        if (!brand || !model) continue;

        const existingMachine = await env.DB.prepare(
          'SELECT id FROM machines WHERE LOWER(brand) = LOWER(?) AND LOWER(model_no) = LOWER(?) LIMIT 1'
        )
          .bind(brand, model)
          .first();
        if (existingMachine) continue;

        const existingDraft = await env.DB.prepare(
          'SELECT id FROM draft_updates WHERE LOWER(brand) = LOWER(?) AND LOWER(candidate_model) = LOWER(?) LIMIT 1'
        )
          .bind(brand, model)
          .first();
        if (existingDraft) continue;

        await env.DB.prepare(
          `INSERT INTO draft_updates (id, source_name, brand, candidate_model, source_url, payload_json, status)
           VALUES (?, ?, ?, ?, ?, ?, 'pending_review')`
        )
          .bind(
            generateId('drf'),
            (item.sourceName ?? new URL(feedUrl).hostname).slice(0, 80),
            brand,
            model,
            item.sourceUrl ?? feedUrl,
            JSON.stringify({ summary: item.summary ?? '', discoveredAt: new Date().toISOString() })
          )
          .run();
        draftsInserted++;
      }
    } catch {
      // Fail-closed: network or parse failure never crashes the worker or publishes data.
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    skipped: false,
    feedsChecked: urls.length,
    draftsInserted,
  };
}
