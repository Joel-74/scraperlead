import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { queriesTable } from '../db/schema.js';
import { ValidationError } from '../leads/repository.js';

export type QueryInput = {
  niche: string;
  location?: string | null;
  keywords: string[];
  language?: string | null;
  intentSignal?: string | null;
};

export async function listQueries() {
  return await db.select().from(queriesTable).orderBy(queriesTable.createdAt);
}

export async function getQueryDetail(id: string) {
  const [queryItem] = await db.select().from(queriesTable).where(eq(queriesTable.id, id));
  if (!queryItem) throw new ValidationError('Query not found');
  return queryItem;
}

export async function createQuery(data: QueryInput) {
  if (!data.niche || !data.keywords || data.keywords.length === 0) {
    throw new ValidationError('niche and keywords are required');
  }
  const [newQuery] = await db.insert(queriesTable).values({
    niche: data.niche,
    location: data.location ?? null,
    keywords: data.keywords,
    language: data.language ?? null,
    intentSignal: data.intentSignal ?? null,
  }).returning();
  return newQuery;
}

export async function updateQuery(id: string, data: Partial<QueryInput>) {
  if (data.niche === '' || (data.keywords && data.keywords.length === 0)) {
    throw new ValidationError('niche and keywords cannot be explicitly empty');
  }
  const [updated] = await db.update(queriesTable).set({
    ...data,
    updatedAt: new Date()
  }).where(eq(queriesTable.id, id)).returning();
  
  if (!updated) throw new ValidationError('Query not found');
  return updated;
}

export async function deleteQuery(id: string) {
  const [deleted] = await db.delete(queriesTable).where(eq(queriesTable.id, id)).returning();
  if (!deleted) throw new ValidationError('Query not found');
  return deleted;
}
