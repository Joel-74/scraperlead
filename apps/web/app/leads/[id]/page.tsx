import type { LeadDetail } from '@scraperlead/types';
import { revalidatePath } from 'next/cache';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

async function getLead(id: string): Promise<LeadDetail> {
  const response = await fetch(`${API_BASE_URL}/leads/${id}`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('No se pudo cargar el detalle del lead');
  }

  const data = (await response.json()) as { item: LeadDetail };
  return data.item;
}

async function scrapeLead(id: string) {
  'use server';

  const response = await fetch(`${API_BASE_URL}/leads/${id}/scrape`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('No se pudo ejecutar el scraping');
  }

  revalidatePath(`/leads/${id}`);
}

async function enrichLead(id: string) {
  'use server';

  const response = await fetch(`${API_BASE_URL}/leads/${id}/enrich`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('No se pudo ejecutar el enrichment');
  }

  revalidatePath(`/leads/${id}`);
}

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await getLead(id);

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Lead detail</p>
          <h1>{lead.companyName ?? lead.domain}</h1>
          <p className="muted">{lead.summary}</p>
        </div>
        <form action={scrapeLead.bind(null, lead.id)}>
          <button className="primary-button" type="submit">
            Ejecutar scrape
          </button>
        </form>
        <form action={enrichLead.bind(null, lead.id)}>
          <button className="secondary-button" type="submit">
            Ejecutar enrich
          </button>
        </form>
      </div>

      <section className="controls-grid">
        <article className="panel-card">
          <h3>Estado actual</h3>
          <p className="status-pill slate">{lead.status}</p>
          <p className="muted">Siguiente accion: {lead.nextAction ?? 'Sin sugerencia'}</p>
        </article>
        <article className="panel-card">
          <h3>Contexto</h3>
          <p className="muted">Dominio: {lead.domain}</p>
          <p className="muted">Asignado a: {lead.assignedTo ?? 'Sin asignar'}</p>
          <p className="muted">URL: {lead.mainUrl}</p>
        </article>
      </section>

      <section className="controls-grid">
        <article className="panel-card">
          <h3>Contactos</h3>
          {lead.contacts.map((contact) => (
            <p key={contact.id} className="muted">
              {contact.type}: {contact.value} · {contact.label}
            </p>
          ))}
        </article>
        <article className="panel-card">
          <h3>Timeline</h3>
          {lead.activities.map((activity) => (
            <p key={activity.id} className="muted">
              {new Date(activity.createdAt).toLocaleString('es-ES')} · {activity.message}
            </p>
          ))}
        </article>
      </section>

      <section className="panel-card">
        <h3>Perfil enriquecido</h3>
        {lead.profile ? (
          <>
            <p className="muted">Resumen: {lead.profile.summary}</p>
            <p className="muted">Nicho: {lead.profile.niche}</p>
            <p className="muted">Idioma: {lead.profile.language}</p>
            <p className="muted">Tono: {lead.profile.tone}</p>
            <p className="muted">Suggested pitch: {lead.profile.suggestedPitch}</p>
          </>
        ) : (
          <p className="muted">Aun no hay perfil enriquecido para este lead.</p>
        )}
      </section>
    </main>
  );
}
