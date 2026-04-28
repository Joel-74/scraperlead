'use client';

import type {
  AutomationRuleSummary,
  DiscoveryBatchSummary,
  EmailThreadSummary,
  OpsDashboardSummary,
  WorkerJobSummary,
} from '@scraperlead/types';
import { useEffect, useState } from 'react';

type SupportedItem =
  | DiscoveryBatchSummary
  | EmailThreadSummary
  | AutomationRuleSummary
  | WorkerJobSummary;

type CollectionResponse<T> = {
  items: T[];
  total: number;
  mode?: string;
};

type SingleResponse<T> = {
  item: T;
  mode?: string;
};

type BootstrapPageProps = {
  endpoint: string;
  eyebrow: string;
  title: string;
  description: string;
  renderItem: (item: SupportedItem) => string[];
  kind: 'collection' | 'single';
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export function BootstrapPage(props: BootstrapPageProps) {
  const [items, setItems] = useState<SupportedItem[]>([]);
  const [summary, setSummary] = useState<OpsDashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_BASE_URL}${props.endpoint}`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`No se pudo cargar ${props.endpoint}`);
        }

        if (props.kind === 'single') {
          const data = (await response.json()) as SingleResponse<OpsDashboardSummary>;
          setSummary(data.item);
        } else {
          const data = (await response.json()) as CollectionResponse<SupportedItem>;
          setItems(data.items);
        }
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') {
          return;
        }
        setError(loadError instanceof Error ? loadError.message : 'Error cargando modulo bootstrap');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [props.endpoint, props.kind]);

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">{props.eyebrow}</p>
          <h1>{props.title}</h1>
          <p className="muted">{props.description}</p>
        </div>
      </div>

      <section className="panel-card">
        <p className="eyebrow">Modo bootstrap</p>
        <p className="muted">
          Esta pantalla ya forma parte del producto, pero todavia funciona con datos semilla y contratos base.
        </p>
      </section>

      {loading && <p className="feedback">Cargando modulo...</p>}
      {error && <p className="feedback error">{error}</p>}

      {!loading && !error && props.kind === 'single' && summary && (
        <section className="board single-grid">
          <article className="panel-card">
            <h3>Leads totales</h3>
            <strong className="dashboard-metric">{summary.leadsTotal}</strong>
          </article>
          <article className="panel-card">
            <h3>Manual</h3>
            <strong className="dashboard-metric">{summary.manualCount}</strong>
          </article>
          <article className="panel-card">
            <h3>Waiting reply</h3>
            <strong className="dashboard-metric">{summary.waitingReplyCount}</strong>
          </article>
          <article className="panel-card">
            <h3>Cerrados</h3>
            <strong className="dashboard-metric">{summary.closedCount}</strong>
          </article>
          {summary.alerts.map((alert) => (
            <article key={alert.id} className="panel-card">
              <p className={`status-pill ${alert.level === 'error' ? 'red' : alert.level === 'warning' ? 'amber' : 'blue'}`}>
                {alert.level}
              </p>
              <h3>{alert.title}</h3>
              <p className="muted">{alert.description}</p>
            </article>
          ))}
        </section>
      )}

      {!loading && !error && props.kind === 'collection' && (
        <section className="board single-grid">
          {items.map((item) => (
            <article key={item.id} className="panel-card">
              {props.renderItem(item).map((line, index) =>
                index === 0 ? <h3 key={line}>{line}</h3> : <p key={line} className="muted">{line}</p>,
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
