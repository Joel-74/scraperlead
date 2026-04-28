import { eq } from 'drizzle-orm';
import type { LeadProfileSummary } from '@scraperlead/types';
import { db } from '../db/client.js';
import { leadProfileTable } from '../db/schema.js';
import { appendActivity } from '../lead-detail/repository.js';
import { getLeadById, updateLeadStatus, ValidationError } from '../leads/repository.js';

function toLeadProfileSummary(row: typeof leadProfileTable.$inferSelect): LeadProfileSummary {
  return {
    leadId: row.leadId,
    summary: row.summary,
    niche: row.niche,
    language: row.language,
    tone: row.tone,
    suggestedPitch: row.suggestedPitch,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getLeadProfile(leadId: string): Promise<LeadProfileSummary | undefined> {
  const rows = await db.select().from(leadProfileTable).where(eq(leadProfileTable.leadId, leadId)).limit(1);
  return rows[0] ? toLeadProfileSummary(rows[0]) : undefined;
}

export async function persistLeadProfile(input: {
  leadId: string;
  summary: string;
  niche: string;
  language: string;
  tone: string;
  suggestedPitch: string;
}) {
  const lead = await getLeadById(input.leadId);
  if (!lead) {
    throw new ValidationError('Lead not found');
  }

  const rows = await db
    .insert(leadProfileTable)
    .values({
      ...input,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: leadProfileTable.leadId,
      set: {
        summary: input.summary,
        niche: input.niche,
        language: input.language,
        tone: input.tone,
        suggestedPitch: input.suggestedPitch,
        updatedAt: new Date(),
      },
    })
    .returning();

  if (lead.status !== 'ENRICHED' && lead.status !== 'READY_TO_SEND' && lead.status !== 'EMAIL_SENT') {
    await updateLeadStatus(input.leadId, 'ENRICHED');
  }

  await appendActivity(input.leadId, 'enrich', `Perfil enriquecido con niche "${input.niche}" y tono "${input.tone}"`);

  return toLeadProfileSummary(rows[0]);
}
