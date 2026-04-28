import type { LeadContactSummary, LeadProfileSummary } from '@scraperlead/types';

type EnrichInput = {
  leadId: string;
  domain: string;
  contacts: Array<Omit<LeadContactSummary, 'id' | 'leadId'>>;
};

type EnrichResult = Omit<LeadProfileSummary, 'updatedAt'>;

function detectLanguage(domain: string) {
  if (domain.endsWith('.es')) {
    return 'es';
  }
  return 'en';
}

function detectTone(contacts: Array<Omit<LeadContactSummary, 'id' | 'leadId'>>) {
  return contacts.some((contact) => contact.type === 'phone') ? 'consultivo' : 'directo';
}

function detectNiche(domain: string) {
  if (domain.includes('tech') || domain.includes('dev') || domain.includes('software')) {
    return 'software';
  }
  if (domain.includes('agency') || domain.includes('studio')) {
    return 'servicios digitales';
  }
  return 'servicios b2b';
}

export function enrichLeadProfile(input: EnrichInput): EnrichResult {
  const niche = detectNiche(input.domain);
  const language = detectLanguage(input.domain);
  const tone = detectTone(input.contacts);

  return {
    leadId: input.leadId,
    summary: `Empresa del nicho ${niche} con ${input.contacts.length} contacto(s) identificados.`,
    niche,
    language,
    tone,
    suggestedPitch:
      niche === 'software'
        ? 'Propuesta de automatizacion comercial y captura de demanda cualificada.'
        : 'Propuesta de captacion y conversion con outreach mas segmentado.',
  };
}
