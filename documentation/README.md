# Documentacion

Centro de referencia para arquitectura, producto, backlog y estado de ejecucion del proyecto.

## Lectura recomendada

1. [overview.md](../overview.md)
2. [specification.md](../specification.md)
3. [roadmap.md](roadmap.md)
4. [jira-linear-backlog.md](jira-linear-backlog.md)

## Estado actual

- La app ya tiene una base funcional de `leads` con persistencia real en PostgreSQL.
- Existen modulos bootstrap para `discovery`, `inbox`, `automations` y `ops`.
- Las integraciones externas clave siguen pendientes: Serper, scraping real, OpenAI, SMTP, IMAP y scheduler de automatizaciones.

## Documentos principales

| Documento | Uso |
|-----------|-----|
| [overview.md](../overview.md) | Vision general, arquitectura, flujo end-to-end y fases macro |
| [specification.md](../specification.md) | Reglas funcionales, actores, estados y comportamiento esperado |
| [roadmap.md](roadmap.md) | Hoja de ruta ejecutiva desde la base actual hasta una version productiva |
| [jira-linear-backlog.md](jira-linear-backlog.md) | Backlog detallado y priorizado por historias/tareas |

## Arquitectura y producto

| Documento | Uso |
|-----------|-----|
| [bpmn-flow.md](bpmn-flow.md) | Diagramas del flujo operacional |
| [use-cases-by-role.md](use-cases-by-role.md) | Casos de uso por rol |
| [edge-cases-and-errors.md](edge-cases-and-errors.md) | Errores, casos borde y fallback |
| [ai-prompts-spec.md](ai-prompts-spec.md) | Contratos y prompts de IA |
| [technologias.md](technologias.md) | Justificacion del stack |

## Operacion y equipo

| Documento | Uso |
|-----------|-----|
| [PROTOCOLO-EQUIPO.md](PROTOCOLO-EQUIPO.md) | Protocolo de ramas, PRs y coordinacion |
| [CHECKLIST-DESPLIEGUE-COOLIFY.md](CHECKLIST-DESPLIEGUE-COOLIFY.md) | Checklist de despliegue |
| [TAREAS-POR-PAREJA.md](TAREAS-POR-PAREJA.md) | Desglose operativo por equipos |

## UI y modulos funcionales

| Documento | Area |
|-----------|------|
| [INVENTARIO-PANTALLAS-POR-PAREJA.md](INVENTARIO-PANTALLAS-POR-PAREJA.md) | Inventario completo de pantallas |
| [PLANTILLA-DOC-PAREJA.md](PLANTILLA-DOC-PAREJA.md) | Plantilla comun de documentacion |
| [pareja-1-frontend-core-leads-kanban.md](pareja-1-frontend-core-leads-kanban.md) | Leads, kanban, detalle y timeline |
| [pareja-2-frontend-comunicacion-inbox-emails.md](pareja-2-frontend-comunicacion-inbox-emails.md) | Inbox, threads, composer y respuesta IA |
| [pareja-3-admin-operaciones.md](pareja-3-admin-operaciones.md) | Dashboard operativo, jobs, discovery, scraping y logs |
| [pareja-4-automatizaciones-configuracion.md](pareja-4-automatizaciones-configuracion.md) | Secuencias, reglas y configuracion global |
| [REVISION-FINAL-DOCS-UIUX.md](REVISION-FINAL-DOCS-UIUX.md) | Revision cruzada y criterios de cierre |

## Glosario minimo

- `Lead status`: `NEW`, `DISCOVERED`, `SCRAPED`, `ENRICHED`, `READY_TO_SEND`, `EMAIL_SENT`, `WAITING_REPLY`, `ENGAGED`, `MANUAL`, `WON`, `LOST`
- `Intent`: `interested`, `question`, `objection`, `not_interested`, `unsubscribe`, `auto_reply`
- `Next action`: `manual`, `close_lost`, `pause_sequence`, `auto_reply`
- `Bootstrap`: modulo visible y navegable, pero aun sin integracion real externa
