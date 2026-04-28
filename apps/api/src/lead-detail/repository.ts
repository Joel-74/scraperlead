import { randomUUID } from 'node:crypto';
import { desc, eq } from 'drizzle-orm';
import type { LeadActivitySummary, LeadContactSummary, LeadDetail } from '@scraperlead/types';
import { db } from '../db/client.js';
import { activitiesTable, leadContactsTable } from '../db/schema.js';
import { getLeadProfile } from '../enrich/repository.js';
import { getLeadById, updateLeadStatus, ValidationError } from '../leads/repository.js';

function toLeadContactSummary(row: typeof leadContactsTable.$inferSelect): LeadContactSummary {
  return {
    id: row.id,
    leadId: row.leadId,
    type: row.type as LeadContactSummary['type'],
    value: row.value,
    label: row.label,
    isPrimary: row.isPrimary,
    evidenceUrl: row.evidenceUrl ?? undefined,
  };
}

function toLeadActivitySummary(row: typeof activitiesTable.$inferSelect): LeadActivitySummary {
  return {
    id: row.id,
    type: row.type as LeadActivitySummary['type'],
    message: row.message,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function appendActivity(leadId: string, type: LeadActivitySummary['type'], message: string) {
  await db.insert(activitiesTable).values({
    id: randomUUID(),
    leadId,
    type,
    message,
  });
}

export async function replaceLeadContacts(
  leadId: string,
  contacts: Array<Omit<LeadContactSummary, 'id' | 'leadId'>>,
) {
  await db.delete(leadContactsTable).where(eq(leadContactsTable.leadId, leadId));

  if (contacts.length === 0) {
    return;
  }

  await db.insert(leadContactsTable).values(
    contacts.map((contact) => ({
      id: randomUUID(),
      leadId,
      type: contact.type,
      value: contact.value,
      label: contact.label,
      isPrimary: contact.isPrimary,
      evidenceUrl: contact.evidenceUrl,
    })),
  );
}

export async function getLeadDetail(id: string): Promise<LeadDetail> {
  const lead = await getLeadById(id);
  if (!lead) {
    throw new ValidationError('Lead not found');
  }

  const [contactsRows, activityRows, profile] = await Promise.all([
    db.select().from(leadContactsTable).where(eq(leadContactsTable.leadId, id)).orderBy(desc(leadContactsTable.createdAt)),
    db.select().from(activitiesTable).where(eq(activitiesTable.leadId, id)).orderBy(desc(activitiesTable.createdAt)),
    getLeadProfile(id),
  ]);

  return {
    ...lead,
    companyName: lead.domain.replace(/\..+$/u, '').replace(/[-_]/gu, ' '),
    assignedTo: 'Sales Queue',
    contacts: contactsRows.map(toLeadContactSummary),
    activities: activityRows.map(toLeadActivitySummary),
    summary:
      profile?.summary ??
      (contactsRows.length > 0
        ? `Lead con ${contactsRows.length} contacto(s) extraido(s) y actividad persistida.`
        : 'Lead pendiente de scraping y enriquecimiento.'),
    nextAction:
      lead.status === 'SCRAPED'
        ? 'Enriquecer perfil'
        : lead.status === 'ENRICHED'
          ? 'Preparar envio'
          : 'Continuar pipeline',
    profile,
  };
}

export async function persistScrapeResult(input: {
  leadId: string;
  contacts: Array<Omit<LeadContactSummary, 'id' | 'leadId'>>;
  sourceUrl: string;
}) {
  const lead = await getLeadById(input.leadId);
  if (!lead) {
    throw new ValidationError('Lead not found');
  }

  await replaceLeadContacts(input.leadId, input.contacts);
  await appendActivity(
    input.leadId,
    'scrape',
    input.contacts.length > 0
      ? `Scrape completado sobre ${input.sourceUrl} con ${input.contacts.length} contacto(s)`
      : `Scrape completado sobre ${input.sourceUrl} sin contactos`,
  );

  if (input.contacts.length > 0 && lead.status !== 'SCRAPED') {
    await updateLeadStatus(input.leadId, 'SCRAPED');
  }

  return getLeadDetail(input.leadId);
}
