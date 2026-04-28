import type {
  AutomationRuleSummary,
  DiscoveryBatchSummary,
  EmailThreadSummary,
  LeadActivitySummary,
  LeadContactSummary,
  LeadDetail,
  LeadStatus,
  OpsDashboardSummary,
  WorkerJobSummary,
} from '@scraperlead/types';
import type { LeadSummary } from '../leads/repository.js';

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function createLeadDetail(lead: LeadSummary): LeadDetail {
  const createdAt = new Date(lead.createdAt);
  const contacts: LeadContactSummary[] = [
    {
      id: `${lead.id}:email`,
      leadId: lead.id,
      type: 'email',
      value: `hello@${lead.domain}`,
      label: 'Contacto principal',
      isPrimary: true,
      evidenceUrl: `${lead.mainUrl}/contact`,
    },
    {
      id: `${lead.id}:phone`,
      leadId: lead.id,
      type: 'phone',
      value: '+34 900 000 000',
      label: 'Recepcion',
      isPrimary: false,
      evidenceUrl: lead.mainUrl,
    },
  ];

  const activities: LeadActivitySummary[] = [
    {
      id: `${lead.id}:created`,
      type: 'lead_created',
      message: `Lead creado desde ${lead.source}`,
      createdAt: createdAt.toISOString(),
    },
    {
      id: `${lead.id}:status`,
      type: 'status_change',
      message: `Estado actual ${lead.status}`,
      createdAt: lead.updatedAt,
    },
    {
      id: `${lead.id}:bootstrap`,
      type: 'bootstrap',
      message: 'Detalle de lead generado desde datos bootstrap para desarrollo',
      createdAt: addDays(createdAt, 1).toISOString(),
    },
  ];

  return {
    ...lead,
    companyName: lead.domain.replace(/\..+$/u, '').replace(/[-_]/gu, ' '),
    assignedTo: 'Sales Queue',
    contacts,
    activities,
    summary: 'Empresa bootstrap para validacion del flujo de producto y pantallas de detalle.',
    nextAction: lead.status === 'MANUAL' ? 'Revisar manualmente' : 'Continuar automatizacion base',
  };
}

export function buildDiscoveryBatches(leads: LeadSummary[]): DiscoveryBatchSummary[] {
  return [
    {
      id: 'disc-001',
      query: 'software pymes madrid contacto',
      source: 'serper',
      status: 'processed',
      discoveredCount: Math.max(3, leads.length),
      createdLeads: leads.filter((lead) => lead.source.includes('serper')).length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'disc-002',
      query: 'consultoras it sevilla',
      source: 'serper',
      status: 'pending',
      discoveredCount: 12,
      createdLeads: 0,
      createdAt: addDays(new Date(), 1).toISOString(),
      updatedAt: addDays(new Date(), 1).toISOString(),
    },
  ];
}

export function buildEmailThreads(leads: LeadSummary[]): EmailThreadSummary[] {
  const seedLeads = leads.slice(0, 3);
  return seedLeads.map((lead, index) => ({
    id: `thread-${index + 1}`,
    leadId: lead.id,
    leadDomain: lead.domain,
    subject: `Seguimiento inicial con ${lead.domain}`,
    preview: index === 0 ? 'Quedo pendiente revisar propuesta y siguientes pasos.' : 'Thread bootstrap para inbox.',
    lastDirection: index === 0 ? 'inbound' : 'outbound',
    lastMessageAt: addDays(new Date(), -index).toISOString(),
    unreadCount: index === 0 ? 1 : 0,
    requiresAction: index !== 2,
    status: index === 0 ? 'reply_pending' : index === 1 ? 'draft' : 'waiting_reply',
  }));
}

export function buildAutomationRules(): AutomationRuleSummary[] {
  return [
    {
      id: 'auto-001',
      name: 'Primer follow-up',
      trigger: '2 dias despues de EMAIL_SENT',
      status: 'active',
      scope: 'lead_sequence',
      nextRunAt: addDays(new Date(), 2).toISOString(),
    },
    {
      id: 'auto-002',
      name: 'Escalado a manual por reply interesado',
      trigger: 'intent = interested',
      status: 'draft',
      scope: 'reply_classifier',
    },
  ];
}

export function buildWorkerJobs(leads: LeadSummary[]): WorkerJobSummary[] {
  return [
    {
      id: 'job-discovery-001',
      type: 'discovery',
      status: 'completed',
      queue: 'default',
      leadId: undefined,
      startedAt: addDays(new Date(), -1).toISOString(),
      finishedAt: addDays(new Date(), -1).toISOString(),
      message: 'Discovery bootstrap ejecutado correctamente',
    },
    {
      id: 'job-scrape-001',
      type: 'scrape',
      status: 'running',
      queue: 'default',
      leadId: leads[0]?.id,
      startedAt: new Date().toISOString(),
      message: 'Scrapeando pagina de contacto',
    },
    {
      id: 'job-enrich-001',
      type: 'enrich',
      status: 'queued',
      queue: 'default',
      leadId: leads[1]?.id,
      message: 'Pendiente de enriquecimiento IA',
    },
  ];
}

export function buildOpsDashboard(leads: LeadSummary[]): OpsDashboardSummary {
  const manualCount = leads.filter((lead) => lead.status === 'MANUAL').length;
  const waitingReplyCount = leads.filter((lead) => lead.status === 'WAITING_REPLY').length;
  const closedCount = leads.filter((lead) => lead.status === 'WON' || lead.status === 'LOST').length;

  return {
    leadsTotal: leads.length,
    manualCount,
    waitingReplyCount,
    closedCount,
    alerts: [
      {
        id: 'alert-001',
        level: 'info',
        title: 'Discovery sin integracion real',
        description: 'Modulo bootstrap preparado para conectar Serper y almacenamiento real.',
      },
      {
        id: 'alert-002',
        level: 'warning',
        title: 'Inbox en modo bootstrap',
        description: 'Los threads actuales son semilla para validar UX y navegacion.',
      },
    ],
  };
}

export function suggestNextStatuses(status: LeadStatus): LeadStatus[] {
  const matrix: Record<LeadStatus, LeadStatus[]> = {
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

  return matrix[status];
}
