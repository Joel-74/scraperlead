import { randomUUID } from 'node:crypto';
import { eq, desc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { discoveredUrlsTable } from '../db/schema.js';
import { importLead, ValidationError } from '../leads/repository.js';

export type DiscoveryInput = {
  query?: unknown;
  seedUrls?: unknown;
};

export type DiscoveryBatchSummary = {
  id: string;
  query: string;
  source: 'manual';
  status: 'processed';
  discoveredCount: number;
  createdLeads: number;
  createdAt: string;
  updatedAt: string;
};

export type DiscoveredUrlSummary = {
  id: string;
  query: string;
  url: string;
  domain: string;
  title: string;
  snippet: string;
  score: number;
  status: string;
  leadId?: string;
  createdAt: string;
};

function normalizeDomain(url: URL) {
  return url.hostname.trim().toLowerCase();
}

function scoreFromDomain(domain: string) {
  return Math.max(55, Math.min(95, 100 - Math.min(domain.length, 45)));
}

function buildFallbackUrls(query: string) {
  const slug = query
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    .slice(0, 40) || 'lead';

  return [
    `https://${slug}.example.com`,
    `https://contacto-${slug}.example.org`,
    `https://www.${slug}-partners.example.net`,
  ];
}

function normalizeDiscoveryInput(input: DiscoveryInput) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ValidationError('payload must be a JSON object');
  }

  const query = typeof input.query === 'string' ? input.query.trim() : '';
  if (!query) {
    throw new ValidationError('query is required');
  }

  const seedUrls =
    Array.isArray(input.seedUrls) && input.seedUrls.every((item) => typeof item === 'string')
      ? input.seedUrls.map((item) => item.trim()).filter(Boolean)
      : [];

  return {
    query,
    urls: seedUrls.length > 0 ? seedUrls : buildFallbackUrls(query),
  };
}

function toDiscoveredUrlSummary(row: typeof discoveredUrlsTable.$inferSelect): DiscoveredUrlSummary {
  return {
    id: row.id,
    query: row.query,
    url: row.url,
    domain: row.domain,
    title: row.title,
    snippet: row.snippet,
    score: row.score,
    status: row.status,
    leadId: row.leadId ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function runDiscovery(input: DiscoveryInput): Promise<DiscoveryBatchSummary> {
  const normalized = normalizeDiscoveryInput(input);
  let createdLeads = 0;

  for (const rawUrl of normalized.urls) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      continue;
    }

    const domain = normalizeDomain(parsedUrl);
    const lead = await importLead({
      domain,
      mainUrl: parsedUrl.toString(),
      source: `discovery:${normalized.query}`,
      score: scoreFromDomain(domain),
    });

    createdLeads += 1;

    await db
      .insert(discoveredUrlsTable)
      .values({
        id: randomUUID(),
        query: normalized.query,
        url: parsedUrl.toString(),
        domain,
        title: `Resultado para ${domain}`,
        snippet: `Seed URL descubierta para la query "${normalized.query}"`,
        score: scoreFromDomain(domain),
        status: 'processed',
        leadId: lead.id,
      })
      .onConflictDoNothing({
        target: discoveredUrlsTable.url,
      });
  }

  const createdAt = new Date().toISOString();
  return {
    id: randomUUID(),
    query: normalized.query,
    source: 'manual',
    status: 'processed',
    discoveredCount: normalized.urls.length,
    createdLeads,
    createdAt,
    updatedAt: createdAt,
  };
}

export async function listDiscoveryBatches(): Promise<DiscoveryBatchSummary[]> {
  const rows = await db.select().from(discoveredUrlsTable).orderBy(desc(discoveredUrlsTable.createdAt));
  const grouped = new Map<string, DiscoveryBatchSummary>();

  for (const row of rows) {
    const current = grouped.get(row.query);
    if (!current) {
      grouped.set(row.query, {
        id: row.id,
        query: row.query,
        source: 'manual',
        status: 'processed',
        discoveredCount: 1,
        createdLeads: row.leadId ? 1 : 0,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.createdAt.toISOString(),
      });
      continue;
    }

    current.discoveredCount += 1;
    current.createdLeads += row.leadId ? 1 : 0;
  }

  return [...grouped.values()];
}

export async function listDiscoveredUrls(query?: string): Promise<DiscoveredUrlSummary[]> {
  const rows = await db
    .select()
    .from(discoveredUrlsTable)
    .where(query ? eq(discoveredUrlsTable.query, query) : undefined)
    .orderBy(desc(discoveredUrlsTable.createdAt));

  return rows.map(toDiscoveredUrlSummary);
}
