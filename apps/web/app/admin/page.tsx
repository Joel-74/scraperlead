import { BootstrapPage } from '../bootstrap-page';

export default function AdminPage() {
  return (
    <BootstrapPage
      endpoint="/admin/overview"
      kind="single"
      eyebrow="Ops"
      title="Dashboard operativo"
      description="Metrica base de producto para discovery, workers, alertas e intervencion manual."
      renderItem={() => []}
    />
  );
}
