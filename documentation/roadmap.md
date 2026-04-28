# Roadmap

Hoja de ruta ejecutiva para llevar la base actual a una plataforma operativa completa.

## Punto de partida

### Ya implementado

- Monorepo operativo con `web`, `api`, `worker` y paquetes compartidos.
- Persistencia real de `leads` en PostgreSQL.
- API funcional para listado, importacion, filtros y cambio de estado de leads.
- UI funcional para tablero de leads y detalle base.
- Modulos bootstrap navegables para `discovery`, `inbox`, `automations` y `ops`.
- Validaciones, migraciones, `lint`, `typecheck` y `test` funcionando.

### Aun pendiente

- Discovery real con Serper.
- Scraping real de contactos y evidencias.
- Enriquecimiento IA y generacion de copy.
- SMTP/IMAP y threading real de conversaciones.
- Secuencias y scheduler de automatizaciones.
- Auditoria persistida, auth y observabilidad de produccion.

## Objetivo del roadmap

Pasar de una base funcional de dominio a una primera version usable de extremo a extremo para generar, enriquecer, contactar y gestionar leads.

## Fase 1

### Meta

Cerrar el MVP operativo de `lead pipeline`.

### Entregables

- Discovery real por query y creacion de leads por dominio.
- Scraping base de `home`, `contact` e `about`.
- Persistencia de `lead_contacts` y `activities`.
- Detalle de lead conectado a datos reales de contacto y actividad.
- Dashboard de ops leyendo jobs y eventos reales.

### Criterio de salida

- Ejecutar discovery manual produce leads nuevos.
- Un lead puede pasar de `NEW` a `SCRAPED` con evidencias persistidas.
- El detalle del lead muestra al menos contactos y timeline reales.

## Fase 2

### Meta

Activar enrichment y preparacion comercial.

### Entregables

- `lead_profile` persistido por job de enriquecimiento.
- Prompts y contratos JSON conectados con OpenAI.
- Reglas de scoring derivadas de scraping + enrichment.
- Estados `ENRICHED` y `READY_TO_SEND` soportados end-to-end.
- UI de detalle con resumen, niche, tone y suggested pitch.

### Criterio de salida

- Un lead scrapeado puede enriquecerse automaticamente.
- El usuario ve y valida un perfil comercial util antes del envio.

## Fase 3

### Meta

Activar outreach real.

### Entregables

- SMTP funcional para envios manuales.
- `email_threads` y `email_messages` persistidos.
- Inbox con threads reales en vez de bootstrap.
- Composer conectado a datos del lead y borradores base.
- Registro de emails enviados en timeline y ops.

### Criterio de salida

- Un usuario puede enviar un primer email real desde la app.
- El thread queda visible en inbox y detalle del lead.

## Fase 4

### Meta

Automatizar respuesta y seguimiento.

### Entregables

- IMAP polling para replies reales.
- Identificacion de lead por headers, token o remitente.
- Clasificacion IA de respuesta e `intent`.
- Reglas de automatizacion y scheduler reales.
- Estados `WAITING_REPLY`, `ENGAGED` y `MANUAL` accionables desde sistema.

### Criterio de salida

- El sistema detecta replies reales y actualiza el lead automaticamente.
- Se pueden programar y ejecutar follow-ups base sin intervencion manual.

## Fase 5

### Meta

Endurecer para produccion.

### Entregables

- Auth y roles.
- Auditoria persistida y logs navegables.
- Healthchecks ampliados y observabilidad.
- Rate limiting, bloqueos y politicas de seguridad.
- Tests de integracion y E2E en rutas criticas.

### Criterio de salida

- La plataforma puede operar de forma controlada con usuarios y trazabilidad.

## Orden recomendado de ejecucion

1. Discovery real
2. Scraping real
3. Actividades y detalle persistido
4. Enriquecimiento IA
5. SMTP y composer real
6. Inbox y threading real
7. Scheduler + automations
8. IMAP + clasificacion
9. Auth + observabilidad + endurecimiento

## Riesgos principales

- Integraciones externas inestables o con coste variable.
- Scraping bloqueado por sites con protecciones.
- Clasificacion IA poco confiable sin muestras ni evaluacion.
- Envio de email sin deliverability ni politicas de bloqueo.
- Deriva entre especificacion, backlog y codigo si no se gobierna el alcance.

## Definicion de avance real

Una fase no cuenta como cerrada por tener solo pantalla o endpoint. Debe cumplir las tres condiciones:

1. Contrato de datos real persistido.
2. Flujo API/worker ejecutable.
3. UI capaz de consumirlo y mostrarlo sin mocks ad hoc.
