'use client';

import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  type LeadStatus,
  type LeadSummary,
} from '@scraperlead/types';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

type LeadsResponse = {
  items: LeadSummary[];
  total: number;
};

type StatusUpdateResponse = {
  item: LeadSummary;
};

type FiltersState = {
  query: string;
  status: string;
  minScore: string;
  maxScore: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';
const BOARD_STATUSES: LeadStatus[] = ['NEW', 'SCRAPED', 'ENRICHED', 'READY_TO_SEND', 'WAITING_REPLY', 'MANUAL', 'WON', 'LOST'];

function statusTone(status: LeadStatus) {
  if (status === 'WON') return 'green';
  if (status === 'LOST') return 'red';
  if (status === 'MANUAL') return 'amber';
  if (status === 'WAITING_REPLY') return 'blue';
  return 'slate';
}

export function LeadsClient() {
  const [items, setItems] = useState<LeadSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FiltersState>({
    query: '',
    status: '',
    minScore: '',
    maxScore: '',
  });
  const [form, setForm] = useState({
    domain: '',
    mainUrl: '',
    source: 'manual:web-form',
    score: '50',
  });

  const readErrorMessage = useCallback(async (response: Response, fallbackMessage: string) => {
    try {
      const data = (await response.json()) as { error?: string };
      return data.error ?? fallbackMessage;
    } catch {
      return fallbackMessage;
    }
  }, []);

  const loadLeads = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const searchParams = new URLSearchParams();
        if (filters.query.trim()) searchParams.set('q', filters.query.trim());
        if (filters.status) searchParams.set('status', filters.status);
        if (filters.minScore) searchParams.set('minScore', filters.minScore);
        if (filters.maxScore) searchParams.set('maxScore', filters.maxScore);

        const response = await fetch(`${API_BASE_URL}/leads?${searchParams.toString()}`, {
          headers: { Accept: 'application/json' },
          signal,
        });

        if (!response.ok) {
          throw new Error(await readErrorMessage(response, `API /leads respondio con estado ${response.status}`));
        }

        const data = (await response.json()) as LeadsResponse;
        setItems(data.items ?? []);
      } catch (fetchError) {
        if (fetchError instanceof DOMException && fetchError.name === 'AbortError') {
          return;
        }

        const message =
          fetchError instanceof Error ? fetchError.message : 'No se pudo cargar el listado de leads';
        setError(message);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [filters, readErrorMessage],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadLeads(controller.signal);
    return () => controller.abort();
  }, [loadLeads]);

  const boardGroups = useMemo(() => {
    const groups = Object.fromEntries(BOARD_STATUSES.map((status) => [status, [] as LeadSummary[]])) as Record<
      LeadStatus,
      LeadSummary[]
    >;

    for (const lead of items) {
      if (lead.status in groups) {
        groups[lead.status].push(lead);
      }
    }

    return groups;
  }, [items]);

  const totalScore = useMemo(() => items.reduce((sum, lead) => sum + lead.score, 0), [items]);
  const averageScore = items.length > 0 ? Math.round(totalScore / items.length) : 0;

  async function handleImportLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/leads/import`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          domain: form.domain.trim() || undefined,
          mainUrl: form.mainUrl.trim() || undefined,
          source: form.source.trim() || undefined,
          score: form.score,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(response, `API /leads/import respondio con estado ${response.status}`),
        );
      }

      setForm({
        domain: '',
        mainUrl: '',
        source: 'manual:web-form',
        score: '50',
      });
      await loadLeads();
    } catch (importError) {
      const message =
        importError instanceof Error ? importError.message : 'No se pudo importar el lead';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, status: LeadStatus) {
    try {
      setUpdatingLeadId(id);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(response, `API /leads/${id}/status respondio con estado ${response.status}`),
        );
      }

      const data = (await response.json()) as StatusUpdateResponse;
      setItems((currentItems) =>
        currentItems.map((lead) => (lead.id === data.item.id ? data.item : lead)),
      );
    } catch (updateError) {
      const message =
        updateError instanceof Error ? updateError.message : 'No se pudo actualizar el estado';
      setError(message);
    } finally {
      setUpdatingLeadId(null);
    }
  }

  return (
    <section className="leads-shell">
      <div className="hero-card">
        <div>
          <p className="eyebrow">Pipeline operativo</p>
          <h2>Gestion de leads con persistencia real</h2>
          <p className="muted">
            Importa dominios, filtra el backlog y mueve cada lead por su estado operativo.
          </p>
        </div>
        <div className="metrics-grid">
          <article className="metric-card">
            <span>Total</span>
            <strong>{items.length}</strong>
          </article>
          <article className="metric-card">
            <span>Score medio</span>
            <strong>{averageScore}</strong>
          </article>
          <article className="metric-card">
            <span>API base</span>
            <strong className="metric-code">{API_BASE_URL}</strong>
          </article>
        </div>
      </div>

      <div className="controls-grid">
        <form onSubmit={handleImportLead} className="panel-card form-panel">
          <div className="panel-heading">
            <h3>Alta rapida</h3>
            <p>Inserta o actualiza por dominio.</p>
          </div>
          <label className="field">
            <span>Dominio</span>
            <input
              type="text"
              value={form.domain}
              onChange={(event) => setForm((current) => ({ ...current, domain: event.target.value }))}
              placeholder="ejemplo.com"
            />
          </label>
          <label className="field">
            <span>URL principal</span>
            <input
              type="url"
              value={form.mainUrl}
              onChange={(event) => setForm((current) => ({ ...current, mainUrl: event.target.value }))}
              placeholder="https://ejemplo.com"
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Source</span>
              <input
                type="text"
                value={form.source}
                onChange={(event) => setForm((current) => ({ ...current, source: event.target.value }))}
              />
            </label>
            <label className="field">
              <span>Score</span>
              <input
                type="number"
                min={0}
                max={100}
                value={form.score}
                onChange={(event) => setForm((current) => ({ ...current, score: event.target.value }))}
              />
            </label>
          </div>
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Guardar lead'}
          </button>
        </form>

        <section className="panel-card filters-panel">
          <div className="panel-heading">
            <h3>Filtros</h3>
            <p>Busca por dominio o recorta el tablero por estado y score.</p>
          </div>
          <div className="field-row">
            <label className="field">
              <span>Busqueda</span>
              <input
                type="text"
                value={filters.query}
                onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
                placeholder="acme"
              />
            </label>
            <label className="field">
              <span>Estado</span>
              <select
                value={filters.status}
                onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
              >
                <option value="">Todos</option>
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {LEAD_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span>Score minimo</span>
              <input
                type="number"
                min={0}
                max={100}
                value={filters.minScore}
                onChange={(event) => setFilters((current) => ({ ...current, minScore: event.target.value }))}
              />
            </label>
            <label className="field">
              <span>Score maximo</span>
              <input
                type="number"
                min={0}
                max={100}
                value={filters.maxScore}
                onChange={(event) => setFilters((current) => ({ ...current, maxScore: event.target.value }))}
              />
            </label>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() =>
              setFilters({
                query: '',
                status: '',
                minScore: '',
                maxScore: '',
              })
            }
          >
            Limpiar filtros
          </button>
        </section>
      </div>

      {error && <p className="feedback error">{error}</p>}
      {loading && <p className="feedback">Cargando leads...</p>}

      {!loading && (
        <div className="board">
          {BOARD_STATUSES.map((status) => (
            <section key={status} className="board-column">
              <header className="column-header">
                <div>
                  <p className={`status-pill ${statusTone(status)}`}>{LEAD_STATUS_LABELS[status]}</p>
                  <strong>{boardGroups[status].length}</strong>
                </div>
              </header>

              <div className="column-list">
                {boardGroups[status].length === 0 && <p className="empty-state">Sin leads en esta etapa.</p>}

                {boardGroups[status].map((lead) => (
                  <article key={lead.id} className="lead-card">
                    <div className="lead-card-top">
                      <div>
                        <h4>{lead.domain}</h4>
                        <a href={lead.mainUrl} target="_blank" rel="noreferrer">
                          {lead.mainUrl}
                        </a>
                      </div>
                      <span className="score-badge">Score {lead.score}</span>
                    </div>
                    <p className="lead-meta">Source: {lead.source}</p>
                    <p className="lead-meta">Actualizado: {new Date(lead.updatedAt).toLocaleString('es-ES')}</p>
                    <Link href={`/leads/${lead.id}`} className="secondary-button inline-button">
                      Ver detalle
                    </Link>
                    <label className="field compact-field">
                      <span>Mover a</span>
                      <select
                        value={lead.status}
                        disabled={updatingLeadId === lead.id}
                        onChange={(event) => void handleStatusChange(lead.id, event.target.value as LeadStatus)}
                      >
                        {LEAD_STATUSES.map((nextStatus) => (
                          <option key={nextStatus} value={nextStatus}>
                            {LEAD_STATUS_LABELS[nextStatus]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
