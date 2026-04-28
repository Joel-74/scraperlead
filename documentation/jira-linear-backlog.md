# Backlog para Jira / Linear

**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach Automático con IA  
**Versión:** 1.0  
**Fecha:** 2025-02

---

## Formato de importación

Cada ítem incluye:
- **ID** (sugerido para Jira/Linear)
- **Título**
- **Tipo** (Epic / Story / Task)
- **Prioridad** (P0 crítica, P1 alta, P2 media, P3 baja)
- **Estimación** (XS=1, S=2, M=3, L=5, XL=8 en story points)
- **Fase** (MVP, Fase 2, 3, 4)
- **Dependencias**
- **Criterios de aceptación**
- **Descripción** (opcional)

---

## Épicas

### EPIC-1: Discovery y creación de leads
Automatizar la búsqueda de empresas mediante Serper y la creación de leads por dominio.

### EPIC-2: Scraping de contactos
Extraer emails, teléfonos y formularios de páginas web con evidencias.

### EPIC-3: Kanban y gestión de leads
Interfaz visual para mover leads por estados y ver detalles.

### EPIC-4: Envío de emails (SMTP)
Envío controlado con rate limits y trazabilidad.

### EPIC-5: Enriquecimiento y generación con IA
Perfil de empresa y emails personalizados generados por IA.

### EPIC-6: Secuencias y follow-ups
Automatización de follow-ups con delays configurables.

### EPIC-7: Recepción y clasificación de respuestas
IMAP inbound + clasificación IA de intents.

### EPIC-8: Intervención manual y auditoría
Escalamiento a humano, asignación y trazabilidad completa.

---

## Fase 1 (MVP)

### EPIC-1: Discovery

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-101 | Configurar integración Serper | Story | P0 | S | - | Admin puede guardar API key; worker realiza búsqueda de prueba y devuelve URLs |
| ST-102 | Definir y guardar queries | Story | P0 | M | ST-101 | Usuario crea queries con nicho, ubicación, keywords; se persisten en BD |
| ST-103 | Ejecutar discovery y extraer URLs | Story | P0 | M | ST-101, ST-102 | Worker consulta Serper, parsea resultados, guarda en discovered_urls |
| ST-104 | Deduplicar y filtrar URLs | Story | P1 | S | ST-103 | Deduplicar por dominio; filtrar PDFs, marketplaces; asignar score inicial |
| ST-105 | Crear lead por dominio | Story | P0 | S | ST-104 | 1 lead por dominio; campos main_url, source, score, status=NEW |

---

### EPIC-2: Scraping

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-201 | Scrapear páginas contacto/legal | Story | P0 | L | ST-105 | Worker scrapea /contact, /impressum, /aviso-legal, / con Cheerio |
| ST-202 | Extraer emails y teléfonos | Story | P0 | M | ST-201 | Regex + validator para emails; libphonenumber para teléfonos; guardar en lead_contacts |
| ST-203 | Guardar evidencias por contacto | Story | P1 | S | ST-202 | Cada contacto tiene evidence_url y evidence_text |
| ST-204 | Fallback a Playwright | Story | P2 | M | ST-201 | Si Cheerio falla o HTML vacío, intentar con Playwright |
| ST-205 | Reintentos y manejo de errores | Task | P1 | S | ST-201 | Timeout, 4xx/5xx: reintentos con backoff; scraping_failed tras N fallos |

---

### EPIC-3: Kanban

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-301 | Vista Kanban con columnas por estado | Story | P0 | L | ST-105 | Columnas: NEW, DISCOVERED, SCRAPED, ENRICHED, READY_TO_SEND, EMAIL_SENT, WAITING_REPLY, ENGAGED, MANUAL, WON, LOST |
| ST-302 | Drag & drop para cambiar estado | Story | P0 | M | ST-301 | Arrastrar tarjeta actualiza status; se registra en activities |
| ST-303 | Detalle del lead | Story | P1 | M | ST-301 | Al hacer clic: perfil, contactos, historial, actividades |
| ST-304 | Filtros por estado y score | Story | P2 | S | ST-301 | Filtrar por status, score; búsqueda por dominio |

---

### EPIC-4: Envío SMTP (MVP manual)

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-401 | Configurar SMTP | Story | P0 | S | - | Admin guarda host, puerto, usuario, contraseña; validación de conexión |
| ST-402 | Enviar email manual desde UI | Story | P0 | M | ST-401, ST-303 | Usuario selecciona lead, revisa/edita email, confirma; sistema envía y registra Message-ID |
| ST-403 | Token único en subject | Story | P0 | XS | ST-402 | Formato [L-XXXXX]; guardado en email_messages |
| ST-404 | Rate limit por dominio | Story | P1 | S | ST-402 | Máx N emails/día por dominio; bloquear si se excede |
| ST-405 | Registro de envío en BD | Story | P0 | S | ST-402 | email_messages con direction=outbound, message_id, sent_at, lead_id |

---

## Fase 2

### EPIC-5: IA Enriquecimiento y emails

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-501 | Prompt de enriquecimiento | Story | P0 | M | ST-203 | Implementar prompt según ai-prompts-spec; output en lead_profile |
| ST-502 | Job de enriquecimiento | Story | P0 | M | ST-501 | Worker procesa leads SCRAPED; actualiza lead_profile; status=ENRICHED |
| ST-503 | Prompt de generación de emails | Story | P0 | M | ST-502 | Implementar prompt según ai-prompts-spec; output subject + body + cta |
| ST-504 | Generar email con IA al enviar | Story | P0 | M | ST-503, ST-402 | Al enviar, si no hay borrador, generar con IA; validación de output |
| ST-505 | Fallback si IA falla | Task | P1 | S | ST-501, ST-503 | Perfil genérico / marcar manual si enriquecimiento falla; no enviar si generación falla |

---

### EPIC-6: Secuencias

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-601 | CRUD de secuencias | Story | P0 | M | - | Crear, editar, activar/desactivar secuencias; pasos con delay y contenido |
| ST-602 | Asignar secuencia a lead | Story | P0 | S | ST-601, ST-405 | Al enviar primer email, lead entra en secuencia; lead_sequence_state |
| ST-603 | Worker de follow-ups | Story | P0 | L | ST-602 | Job revisa next_run_at; envía follow-up si no hay respuesta; actualiza current_step |
| ST-604 | Pausar secuencia al responder | Story | P0 | M | ST-603, EPIC-7 | Cuando llega respuesta, pausar secuencia; no enviar más pasos |
| ST-605 | Configurar delays (72h, 120h) | Story | P1 | XS | ST-601 | Delays editables por paso |

---

## Fase 3

### EPIC-7: Inbound y clasificación

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-701 | Configurar IMAP | Story | P0 | S | - | Admin guarda credenciales; validación de conexión |
| ST-702 | Worker de polling IMAP | Story | P0 | M | ST-701 | Lee inbox periódicamente; parsea con mailparser; guarda en email_messages |
| ST-703 | Identificar lead por Message-ID/References | Story | P0 | M | ST-702, ST-405 | Buscar en BD por In-Reply-To, References, token en subject |
| ST-704 | Cola para emails no identificados | Story | P1 | S | ST-703 | Si no se identifica, cola manual para asignación |
| ST-705 | Prompt de clasificación de respuestas | Story | P0 | M | - | Implementar según ai-prompts-spec; intent + next_action |
| ST-706 | Clasificar respuesta y ejecutar acción | Story | P0 | L | ST-705, ST-703 | Según next_action: manual, close_lost, pause_sequence, auto_reply |
| ST-707 | Idempotencia (no reprocesar) | Task | P0 | S | ST-702 | Message-ID único; ignorar duplicados |
| ST-708 | Auto-reply generado por IA | Story | P2 | M | ST-706 | Si next_action=auto_reply, generar y enviar suggested_reply |

---

## Fase 4

### EPIC-8: Intervención manual y auditoría

| ID | Título | Tipo | Prioridad | Est. | Dependencias | Criterios de aceptación |
|----|--------|------|-----------|------|--------------|-------------------------|
| ST-801 | Vista de lead en MANUAL con contexto | Story | P1 | M | ST-303, ST-706 | Mostrar historial emails, clasificación IA, perfil, motivo escalado |
| ST-802 | Responder manualmente desde UI | Story | P1 | M | ST-801, ST-402 | Redactar y enviar respuesta; registrar en thread |
| ST-803 | Asignar lead a usuario | Story | P2 | S | ST-301 | Campo assigned_to; filtrar por asignado |
| ST-804 | Cola de emails no identificados | Story | P1 | M | ST-704 | UI para ver y asignar emails a leads |
| ST-805 | Bloquear dominio/email (unsubscribe) | Story | P1 | S | ST-706 | Marcar como bloqueado; no enviar más |
| ST-806 | Log de auditoría por lead | Story | P2 | M | - | Listar todas las activities con timestamp, tipo, payload |
| ST-807 | Export de auditoría | Task | P3 | S | ST-806 | Export CSV/JSON de actividades |

---

## Tareas técnicas transversales

| ID | Título | Tipo | Prioridad | Est. | Fase | Criterios de aceptación |
|----|--------|------|-----------|------|------|-------------------------|
| TX-01 | Configurar pg-boss | Task | P0 | M | MVP | Cola de jobs funcionando; jobs discovery, scrape, send |
| TX-02 | Migraciones Drizzle | Task | P0 | M | MVP | Esquema de BD según overview (leads, discovered_urls, lead_contacts, etc.) |
| TX-03 | Autenticación y roles | Task | P1 | L | Fase 2 | Auth con roles Admin, Sales, Ops, IA/QA |
| TX-04 | Rate limit global diario | Task | P1 | S | Fase 2 | Límite configurable; bloquear envíos si se excede |
| TX-05 | Health checks (Serper, SMTP, IMAP) | Task | P2 | S | Fase 3 | Endpoint /health que comprueba conectividad |
| TX-06 | Logging estructurado | Task | P2 | M | MVP | Logs con request_id, job_id, nivel, mensaje |

---

## Resumen de prioridades

| Fase | Historias | Puntos estimados (aprox.) |
|------|-----------|---------------------------|
| MVP | 22 | ~45 |
| Fase 2 | 10 | ~25 |
| Fase 3 | 8 | ~25 |
| Fase 4 | 7 | ~20 |
| Transversales | 6 | ~15 |

---

## Plantilla para importar en Jira/Linear

```
Tipo: Story
Epic: [EPIC-X]
Título: [ST-XXX] Título
Descripción: [pegar criterios de aceptación]
Prioridad: [P0-P3]
Story Points: [XS/S/M/L/XL]
Labels: fase-[1|2|3|4], [epic-name]
Dependencias: [links a otros ítems]
```
