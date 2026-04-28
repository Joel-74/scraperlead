import type { LeadStatus } from '@scraperlead/types';

const LEAD_STATUS_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  NEW: ['DISCOVERED', 'SCRAPED', 'LOST'],
  DISCOVERED: ['SCRAPED', 'LOST'],
  SCRAPED: ['ENRICHED', 'LOST'],
  ENRICHED: ['READY_TO_SEND', 'LOST'],
  READY_TO_SEND: ['EMAIL_SENT', 'MANUAL', 'LOST'],
  EMAIL_SENT: ['WAITING_REPLY', 'MANUAL', 'LOST'],
  WAITING_REPLY: ['ENGAGED', 'MANUAL', 'LOST'],
  ENGAGED: ['MANUAL', 'WON', 'LOST'],
  MANUAL: ['WAITING_REPLY', 'WON', 'LOST'],
  WON: [],
  LOST: [],
};

export function canTransitionLeadStatus(from: LeadStatus, to: LeadStatus) {
  return from === to || LEAD_STATUS_TRANSITIONS[from].includes(to);
}
