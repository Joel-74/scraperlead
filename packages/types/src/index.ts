export const LEAD_STATUSES = [
  'NEW',
  'DISCOVERED',
  'SCRAPED',
  'ENRICHED',
  'READY_TO_SEND',
  'EMAIL_SENT',
  'WAITING_REPLY',
  'ENGAGED',
  'MANUAL',
  'WON',
  'LOST',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'Nuevo',
  DISCOVERED: 'Descubierto',
  SCRAPED: 'Scrapeado',
  ENRICHED: 'Enriquecido',
  READY_TO_SEND: 'Listo para enviar',
  EMAIL_SENT: 'Email enviado',
  WAITING_REPLY: 'Esperando respuesta',
  ENGAGED: 'Conversacion activa',
  MANUAL: 'Revision manual',
  WON: 'Ganado',
  LOST: 'Perdido',
};

export function isLeadStatus(value: string): value is LeadStatus {
  return LEAD_STATUSES.includes(value as LeadStatus);
}

export type LeadIntent =
  | 'interested'
  | 'question'
  | 'objection'
  | 'not_interested'
  | 'unsubscribe'
  | 'auto_reply';

export type NextAction = 'manual' | 'close_lost' | 'pause_sequence' | 'auto_reply';

export type HealthStatus = {
  service: string;
  status: 'ok' | 'degraded' | 'down';
  timestamp: string;
};

export type LeadSummary = {
  id: string;
  domain: string;
  mainUrl: string;
  source: string;
  score: number;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
};

export type LeadContactSummary = {
  id: string;
  leadId: string;
  type: 'email' | 'phone' | 'form' | 'linkedin';
  value: string;
  label: string;
  isPrimary: boolean;
  evidenceUrl?: string;
};

export type LeadActivitySummary = {
  id: string;
  type: 'lead_created' | 'status_change' | 'bootstrap' | 'email' | 'scrape' | 'enrich';
  message: string;
  createdAt: string;
};

export type LeadDetail = LeadSummary & {
  companyName?: string;
  assignedTo?: string;
  contacts: LeadContactSummary[];
  activities: LeadActivitySummary[];
  summary?: string;
  nextAction?: string;
  profile?: LeadProfileSummary;
};

export type LeadProfileSummary = {
  leadId: string;
  summary: string;
  niche: string;
  language: string;
  tone: string;
  suggestedPitch: string;
  updatedAt: string;
};

export type DiscoveryBatchSummary = {
  id: string;
  query: string;
  source: 'serper' | 'manual';
  status: 'pending' | 'processed' | 'failed';
  discoveredCount: number;
  createdLeads: number;
  createdAt: string;
  updatedAt: string;
};

export type EmailThreadSummary = {
  id: string;
  leadId: string;
  leadDomain: string;
  subject: string;
  preview: string;
  lastDirection: 'inbound' | 'outbound';
  lastMessageAt: string;
  unreadCount: number;
  requiresAction: boolean;
  status: 'reply_pending' | 'draft' | 'waiting_reply';
};

export type AutomationRuleSummary = {
  id: string;
  name: string;
  trigger: string;
  status: 'draft' | 'active' | 'paused';
  scope: 'lead_sequence' | 'reply_classifier' | 'ops';
  nextRunAt?: string;
};

export type WorkerJobSummary = {
  id: string;
  type: 'discovery' | 'scrape' | 'enrich' | 'send_email' | 'imap_poll' | 'scheduler';
  status: 'queued' | 'running' | 'completed' | 'failed';
  queue: string;
  leadId?: string;
  startedAt?: string;
  finishedAt?: string;
  message: string;
};

export type OpsAlert = {
  id: string;
  level: 'info' | 'warning' | 'error';
  title: string;
  description: string;
};

export type OpsDashboardSummary = {
  leadsTotal: number;
  manualCount: number;
  waitingReplyCount: number;
  closedCount: number;
  alerts: OpsAlert[];
};
