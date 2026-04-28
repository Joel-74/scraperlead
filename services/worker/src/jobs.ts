import type { WorkerJobSummary } from '@scraperlead/types';

export function listBootstrapJobs(): WorkerJobSummary[] {
  return [
    {
      id: 'worker-job-1',
      type: 'discovery',
      status: 'completed',
      queue: 'default',
      startedAt: new Date(Date.now() - 60_000).toISOString(),
      finishedAt: new Date(Date.now() - 58_000).toISOString(),
      message: 'Consulta bootstrap de discovery finalizada',
    },
    {
      id: 'worker-job-2',
      type: 'scrape',
      status: 'running',
      queue: 'default',
      startedAt: new Date(Date.now() - 20_000).toISOString(),
      message: 'Extrayendo contacto principal',
    },
    {
      id: 'worker-job-3',
      type: 'scheduler',
      status: 'queued',
      queue: 'default',
      message: 'Planificando siguiente follow-up',
    },
  ];
}
