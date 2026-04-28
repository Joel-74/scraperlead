import { BootstrapPage } from '../../bootstrap-page';
import type { WorkerJobSummary } from '@scraperlead/types';

export default function AdminJobsPage() {
  return (
    <BootstrapPage
      endpoint="/admin/jobs"
      kind="collection"
      eyebrow="Ops Jobs"
      title="Workers y colas"
      description="Base del panel operativo para diagnosticar y reintentar jobs."
      renderItem={(item) => {
        const job = item as WorkerJobSummary;
        return [
          `${job.type} · ${job.status}`,
          job.message,
          `Queue: ${job.queue}`,
          job.leadId ? `Lead: ${job.leadId}` : 'Sin lead asociado',
        ];
      }}
    />
  );
}
