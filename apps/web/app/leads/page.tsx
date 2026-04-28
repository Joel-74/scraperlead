import Link from 'next/link';
import { LeadsClient } from './leads-client';

export default function LeadsPage() {
  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Leads</p>
          <h1>Tablero operativo</h1>
          <p className="muted">Gestiona el pipeline desde una sola vista y persiste cada cambio en la API.</p>
        </div>
        <Link href="/" className="secondary-button">
          Volver al inicio
        </Link>
      </div>
      <LeadsClient />
    </main>
  );
}
