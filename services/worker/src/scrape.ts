import type { LeadContactSummary } from '@scraperlead/types';

type ScrapeResult = {
  contacts: Array<Omit<LeadContactSummary, 'id' | 'leadId'>>;
  sourceUrl: string;
};

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/giu;
const PHONE_REGEX = /(?:\+?\d[\d\s().-]{7,}\d)/gu;

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

export async function scrapeLeadContacts(url: string): Promise<ScrapeResult> {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'ScraperleadBot/0.1 (+https://localhost)',
      accept: 'text/html,application/xhtml+xml',
    },
  });

  const html = await response.text();
  const contacts: Array<Omit<LeadContactSummary, 'id' | 'leadId'>> = [];

  const emails = unique(html.match(EMAIL_REGEX) ?? []).slice(0, 5);
  const phones = unique(html.match(PHONE_REGEX) ?? [])
    .map((value) => value.trim())
    .slice(0, 3);

  for (const [index, email] of emails.entries()) {
    contacts.push({
      type: 'email',
      value: email.toLowerCase(),
      label: index === 0 ? 'Email detectado' : `Email alternativo ${index}`,
      isPrimary: index === 0,
      evidenceUrl: url,
    });
  }

  for (const [index, phone] of phones.entries()) {
    contacts.push({
      type: 'phone',
      value: phone,
      label: index === 0 ? 'Telefono detectado' : `Telefono alternativo ${index}`,
      isPrimary: emails.length === 0 && index === 0,
      evidenceUrl: url,
    });
  }

  return {
    contacts,
    sourceUrl: url,
  };
}
