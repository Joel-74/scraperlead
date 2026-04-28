# Plataforma de Lead Generation, Scraping y Outreach Automático con IA

**Documento:** Visión general y arquitectura  
**Versión:** 2.0  
**Fecha:** 2025-02

Para el comportamiento funcional detallado (reglas, actores, criterios), véase [specification.md](specification.md).

---

## Índice

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Alcance y límites](#2-alcance-y-límites)
3. [Arquitectura general](#3-arquitectura-general)
4. [Flujo operacional end-to-end](#4-flujo-operacional-end-to-end)
5. [Modelo de datos](#5-modelo-de-datos)
6. [Jobs y workers](#6-jobs-y-workers)
7. [Seguridad, cumplimiento y riesgos](#7-seguridad-cumplimiento-y-riesgos)
8. [Estrategia de despliegue por fases](#8-estrategia-de-despliegue-por-fases)
9. [Documentación de referencia](#9-documentación-de-referencia)

---

## 1. Resumen ejecutivo

La plataforma automatiza el ciclo completo de **generación de leads B2B**: desde el descubrimiento de empresas potenciales hasta la gestión de conversaciones por email, minimizando la intervención humana. Actúa como un **agente comercial autónomo** que busca oportunidades, extrae contactos, enriquece el perfil con IA, redacta emails personalizados, envía y hace seguimiento, clasifica respuestas y escala a humano solo cuando aporta valor.

**Objetivos clave:**
- Generar leads B2B de forma automatizada.
- Mantener trazabilidad completa (auditoría).
- Escalar en volumen sin perder deliverability.
- Priorizar calidad sobre volumen; evitar cold email genérico.

**Stack:** Next.js (frontend y API), PostgreSQL, Drizzle ORM, Serper.dev (búsqueda), Cheerio/Playwright (scraping), nodemailer/imapflow (email), OpenAI (IA), pg-boss (jobs).

---

## 2. Alcance y límites

### En alcance
- Descubrimiento de URLs candidatas vía Serper (Google).
- Scraping de páginas web para extraer emails, teléfonos y formularios.
- Enriquecimiento con IA (perfil de empresa, personalización).
- Generación y envío de emails vía SMTP con rate limits.
- Recepción de respuestas vía IMAP.
- Clasificación automática de respuestas por intent.
- Secuencias de follow-up automáticas.
- Kanban de leads para control visual.
- Escalamiento a intervención manual.
- Auditoría y trazabilidad de acciones.

### Fuera de alcance (qué NO es)
- Spam o envío masivo ciego.
- Cold email genérico sin personalización.
- Scraping indiscriminado.
- CRM completo (facturación, proyectos).
- Integración nativa con redes sociales (LinkedIn, etc.) para outreach directo.

---

## 3. Arquitectura general

### Componentes

| Componente | Responsabilidad |
|------------|-----------------|
| **Frontend** (Next.js) | Dashboard, Kanban de leads, Inbox, gestión de secuencias y automatizaciones |
| **Backend** (Next.js API) | Rutas REST, orquestación de jobs |
| **Workers** (pg-boss) | Discovery, scraping, enriquecimiento, envío SMTP, polling IMAP, scheduler de automatizaciones |
| **Base de datos** (PostgreSQL) | Persistencia; Drizzle ORM |
| **IA** (OpenAI) | Enriquecimiento, generación de emails, clasificación de respuestas |

### Integraciones externas

| Sistema | Uso |
|---------|-----|
| Serper.dev | Búsqueda en Google; descubrimiento de URLs |
| SMTP | Envío de emails |
| IMAP | Recepción de respuestas |
| OpenAI | Procesamiento de texto (enriquecimiento, copywriting, clasificación) |

### Tecnologías

- **Lenguajes:** TypeScript, SQL.
- **Frontend:** Next.js (App Router), React, Tailwind CSS, shadcn/ui, @dnd-kit.
- **Backend:** Next.js API Routes, Node.js.
- **BD:** PostgreSQL, Drizzle ORM.
- **Scraping:** Cheerio, Playwright (fallback), libphonenumber-js, validator.
- **Email:** nodemailer, imapflow, mailparser.
- **Jobs:** pg-boss (alternativa futura: BullMQ + Redis).

---

## 4. Flujo operacional end-to-end

```mermaid
flowchart LR
    subgraph Discovery
        A1[Queries] --> A2[Serper]
        A2 --> A3[URLs]
        A3 --> A4[Leads NEW]
    end

    subgraph Enrichment
        B1[Scraping]
        B2[IA Perfil]
        B3[IA Email]
    end

    subgraph Outreach
        C1[SMTP]
        C2[IMAP]
        C3[Clasificación IA]
    end

    A4 --> B1 --> B2 --> B3 --> C1 --> C2 --> C3
```

Resumen por etapas:

1. **Discovery:** queries configuradas → Serper → URLs orgánicas → deduplicación/filtrado → `discovered_urls` → creación de leads (1 por dominio).
2. **Scraping:** páginas contacto/impressum/home → extracción de emails, teléfonos, formularios → evidencias en `lead_contacts`.
3. **Enriquecimiento IA:** texto scrapeado → perfil (resumen, nicho, pain points, tono, idioma) → `lead_profile`.
4. **Generación y envío:** IA genera subject + body + CTA → SMTP con token `[L-XXXXX]` → registro en `email_messages`.
5. **Recepción:** polling IMAP → parseo headers → identificación del lead (In-Reply-To > References > token > From).
6. **Clasificación:** IA determina intent (interested, question, objection, not_interested, unsubscribe, auto_reply) y next_action (manual, close_lost, pause_sequence, auto_reply).
7. **Acciones:** según clasificación: escalar a manual, cerrar LOST, pausar secuencia o responder automáticamente.

Detalle de diagramas y flujos: [documentation/bpmn-flow.md](documentation/bpmn-flow.md).

---

## 5. Modelo de datos

Relación entre entidades principales:

| Entidad | Descripción |
|---------|-------------|
| `leads` | Lead por dominio; estado, score, asignación |
| `discovered_urls` | URLs candidatas por query Serper |
| `lead_contacts` | Emails, teléfonos, formularios; evidencias |
| `lead_profile` | Perfil IA (resumen, nicho, pain points, tono, idioma) |
| `email_threads` | Hilo de conversación por lead |
| `email_messages` | Mensajes in/out; Message-ID, token |
| `sequences` | Secuencias de follow-up |
| `lead_sequence_state` | Estado de secuencia por lead |
| `activities` | Registro de actividad por lead |

### Esquema resumido

**leads**
- id (uuid), source, main_url, domain, company_name, status, score, assigned_to  
- created_at, updated_at, last_activity_at

**discovered_urls**
- id, query_id, url, domain, title, snippet, score, status, created_at

**lead_contacts**
- id, lead_id, type (email | phone | form | linkedin), value, label, is_primary, is_verified  
- evidence_url, evidence_text, created_at

**lead_profile**
- lead_id (pk), summary, niche, activity, personalization_points (json), pain_points (json)  
- suggested_pitch, language, tone, company_size_hint, updated_at

**email_messages**
- id, thread_id, lead_id, direction (outbound | inbound)  
- message_id, in_reply_to, references (json), subject, body_text, body_html  
- from_email, to_email, sent_at, received_at, processed, raw_headers (json)

**Estados del lead (status):** NEW, DISCOVERED, SCRAPED, ENRICHED, READY_TO_SEND, EMAIL_SENT, WAITING_REPLY, ENGAGED, MANUAL, WON, LOST.

---

## 6. Jobs y workers

| Job | Trigger | Responsabilidad |
|-----|---------|-----------------|
| discovery_job | Programado o manual | Consultar Serper, persistir discovered_urls, crear leads |
| scrape_job | Por lead | Scrapear páginas, extraer contactos, guardar evidencias |
| enrich_job | Lead en SCRAPED | Llamar IA enriquecimiento, actualizar lead_profile |
| send_email_job | Manual o secuencia | Generar (IA si aplica) y enviar email vía SMTP |
| imap_poll_job | Programado | Leer inbox, parsear, identificar lead, clasificar, ejecutar acción |
| automation_scheduler_job | Programado | Evaluar next_run_at, enviar follow-ups, pausar si hay respuesta |

**Características:** reintentos con backoff, delays, locks, idempotencia.

---

## 7. Seguridad, cumplimiento y riesgos

### Prácticas de seguridad
- Sanitizar HTML entrante.
- Guardar raw headers para auditoría.
- Rate limit por dominio y global diario.
- Unsubscribe automático y bloqueo de dominios/emails.
- No reprocesar emails ya leídos (Message-ID único).

### Riesgos operativos
- Serper/SMTP/IMAP caídos → workers bloqueados hasta corrección.
- Rate limit Serper → retrasos en discovery.
- Bounces SMTP → marcar contactos como inválidos.
- Identificación de lead fallida → cola manual.

Referencia de edge cases y fallbacks: [documentation/edge-cases-and-errors.md](documentation/edge-cases-and-errors.md).

---

## 8. Estrategia de despliegue por fases

| Fase | Alcance | Métricas de éxito |
|------|---------|-------------------|
| **MVP (Fase 1)** | Discovery, scraping, Kanban, envío manual SMTP | Leads creados, contactos extraídos, emails enviados con token |
| **Fase 2** | IA enriquecimiento, emails IA, secuencias | Perfiles generados, follow-ups automáticos |
| **Fase 3** | IMAP inbound, clasificación IA, auto-replies | Respuestas procesadas, intents correctos |
| **Fase 4** | Scoring avanzado, multiusuario, A/B testing, analytics | Conversión, tasa de respuesta |

Backlog detallado: [documentation/jira-linear-backlog.md](documentation/jira-linear-backlog.md).

---

## 9. Documentación de referencia

| Documento | Contenido |
|-----------|-----------|
| [specification.md](specification.md) | Especificación funcional detallada, actores, reglas y criterios |
| [documentation/bpmn-flow.md](documentation/bpmn-flow.md) | Diagramas BPMN y flujos |
| [documentation/use-cases-by-role.md](documentation/use-cases-by-role.md) | Casos de uso por rol (Admin, Sales, Ops, IA/QA, Manual) |
| [documentation/edge-cases-and-errors.md](documentation/edge-cases-and-errors.md) | Casos edge, errores esperados y estrategias de manejo |
| [documentation/ai-prompts-spec.md](documentation/ai-prompts-spec.md) | Prompts IA exactos, esquemas JSON y validación |
| [documentation/jira-linear-backlog.md](documentation/jira-linear-backlog.md) | Backlog para Jira/Linear |
