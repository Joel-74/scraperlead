import type {
  AutomationRuleSummary,
  DiscoveryBatchSummary,
  EmailThreadSummary,
  LeadDetail,
  OpsDashboardSummary,
  WorkerJobSummary,
} from '@scraperlead/types';
import { ValidationError } from '../leads/repository.js';
import { getLeadById, listLeads } from '../leads/repository.js';
import {
  buildAutomationRules,
  buildDiscoveryBatches,
  buildEmailThreads,
  buildOpsDashboard,
  buildWorkerJobs,
  createLeadDetail,
} from './data.js';

export async function getLeadDetail(id: string): Promise<LeadDetail> {
  const lead = await getLeadById(id);
  if (!lead) {
    throw new ValidationError('Lead not found');
  }

  return createLeadDetail(lead);
}

export async function listDiscoveryBatches(): Promise<DiscoveryBatchSummary[]> {
  const leads = await listLeads();
  return buildDiscoveryBatches(leads);
}

export async function listEmailThreads(): Promise<EmailThreadSummary[]> {
  const leads = await listLeads();
  return buildEmailThreads(leads);
}

export async function listAutomationRules(): Promise<AutomationRuleSummary[]> {
  return buildAutomationRules();
}

export async function listWorkerJobs(): Promise<WorkerJobSummary[]> {
  const leads = await listLeads();
  return buildWorkerJobs(leads);
}

export async function getOpsDashboardSummary(): Promise<OpsDashboardSummary> {
  const leads = await listLeads();
  return buildOpsDashboard(leads);
}
