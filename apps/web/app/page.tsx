import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="home-shell">
      <section className="home-hero">
        <p className="eyebrow">Scraperlead</p>
        <h1>Pipeline de leads B2B con una base ya funcional</h1>
        <p className="muted">
          La app ya permite importar leads, filtrarlos y moverlos entre estados operativos con persistencia
          real en PostgreSQL.
        </p>
        <div className="hero-actions">
          <Link href="/leads" className="primary-button">
            Abrir tablero de leads
          </Link>
          <a href="/api/health" className="secondary-button">
            Ver health web
          </a>
        </div>
      </section>

      <section className="home-grid">
        <article className="panel-card">
          <h2>Que ya resuelve</h2>
          <p>Alta rapida, filtros por estado y score, persistencia en BD y control de transiciones de estado.</p>
        </article>
        <article className="panel-card">
          <h2>Siguiente capa</h2>
          <p>Discovery, scraping, enrichment y automatizaciones de outreach sobre esta base endurecida.</p>
        </article>
        <article className="panel-card">
          <h2>Discovery bootstrap</h2>
          <p>Consulta batches semilla para validar discovery, scoring y trazabilidad operativa.</p>
        </article>
        <article className="panel-card">
          <h2>Inbox bootstrap</h2>
          <p>Threads, previews y estados base para la capa de comunicacion.</p>
        </article>
      </section>
    </main>
  );
}
