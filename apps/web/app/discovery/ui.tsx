'use client';

import type { DiscoveryBatchSummary } from '@scraperlead/types';
import { useCallback, useEffect, useState } from 'react';

type DiscoveryUrl = {
  id: string;
  query: string;
  url: string;
  domain: string;
  title: string;
  snippet: string;
  score: number;
  status: string;
  leadId?: string;
  createdAt: string;
};

type DiscoveryResponse = {
  items: DiscoveryBatchSummary[];
  discovered: DiscoveryUrl[];
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export function DiscoveryClient() {
  const [query, setQuery] = useState('software pymes madrid contacto');
  const [batches, setBatches] = useState<DiscoveryBatchSummary[]>([]);
  const [urls, setUrls] = useState<DiscoveryUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/discovery`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('No se pudo cargar discovery');
    }
    const data = (await response.json()) as DiscoveryResponse;
    setBatches(data.items);
    setUrls(data.discovered);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        await load();
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Error cargando discovery');
      } finally {
        setLoading(false);
      }
    })();
  }, [load]);

  async function runDiscovery() {
    try {
      setRunning(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/discovery/run`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({ query }),
      });
      if (!response.ok) {
        throw new Error('No se pudo ejecutar discovery');
      }
      await load();
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : 'Error ejecutando discovery');
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Discovery</p>
          <h1>Discovery persistido</h1>
          <p className="muted">Ejecuta queries manuales y crea leads por dominio con registro en BD.</p>
        </div>
      </div>

      <section className="controls-grid">
        <article className="panel-card">
          <h3>Lanzar query</h3>
          <label className="field">
            <span>Query</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <button className="primary-button" type="button" onClick={runDiscovery} disabled={running}>
            {running ? 'Ejecutando...' : 'Ejecutar discovery'}
          </button>
        </article>
        <article className="panel-card">
          <h3>Resumen</h3>
          <p className="muted">Batches: {batches.length}</p>
          <p className="muted">URLs descubiertas: {urls.length}</p>
          <p className="muted">Leads vinculados: {urls.filter((item) => item.leadId).length}</p>
        </article>
      </section>

      {loading && <p className="feedback">Cargando discovery...</p>}
      {error && <p className="feedback error">{error}</p>}

      {!loading && (
        <>
          <section className="board single-grid">
            {batches.map((batch) => (
              <article key={batch.id} className="panel-card">
                <h3>{batch.query}</h3>
                <p className="muted">Estado: {batch.status}</p>
                <p className="muted">Descubiertos: {batch.discoveredCount}</p>
                <p className="muted">Leads creados: {batch.createdLeads}</p>
              </article>
            ))}
          </section>

          <section className="panel-card">
            <h3>URLs descubiertas</h3>
            {urls.map((item) => (
              <p key={item.id} className="muted">
                {item.domain} · score {item.score} · {item.url}
              </p>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
