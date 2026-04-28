# Inventario de pantallas por pareja — Scraperlead

**Objetivo:** Inventario definitivo de pantallas por área funcional para la documentación UI/UX (3 días).  
**Referencia:** [specification.md](../specification.md) · [overview.md](../overview.md)

Sin cruces entre áreas; cada pareja es dueña de todas las pantallas listadas en su bloque.

---

## Pareja 1 — Frontend CORE (Leads + Kanban)

| ID   | Pantalla           | Descripción breve |
|------|--------------------|-------------------|
| P1-1 | Listado de Leads   | Tabla o cards; filtros (estado, dominio, score, fecha); acciones rápidas |
| P1-2 | Kanban             | Columnas por estado; drag & drop; contadores; indicadores (reply pendiente, follow-up, manual) |
| P1-3 | Vista detalle Lead | Información empresa, contactos, estado, historial actividad; acciones (enviar email, pausar, mover, marcar manual) |
| P1-4 | Timeline del Lead  | Eventos cronológicos; emails enviados/recibidos; cambios de estado; acciones automáticas |

---

## Pareja 2 — Frontend COMUNICACIÓN (Inbox + Emails)

| ID   | Pantalla                      | Descripción breve |
|------|-------------------------------|-------------------|
| P2-1 | Inbox general                 | Lista de conversaciones; estado (nuevo, leído, requiere acción); lead asociado; filtros |
| P2-2 | Vista de conversación         | Thread tipo Gmail/Slack; mensajes in/out; diferenciación IA vs humano; metadata (fecha, subject, estado) |
| P2-3 | Composer de email             | Email generado por IA; edición manual; CTA; enviar / guardar borrador |
| P2-4 | Vista respuesta sugerida por IA | Texto sugerido; explicación breve; botones enviar / editar / descartar |

---

## Pareja 3 — Backend / Admin OPERACIONES

| ID   | Pantalla           | Descripción breve |
|------|--------------------|-------------------|
| P3-1 | Dashboard general  | Leads creados hoy; emails enviados; replies recibidos; leads en manual; alertas |
| P3-2 | Jobs & Workers     | Discovery, Scraping, Enrichment; estado (running, failed, retry) |
| P3-3 | Discovery / Serper | Queries activas; resultados; URLs descubiertas; score y estado |
| P3-4 | Scraping Monitor   | URLs scrapeadas; errores; evidencias encontradas |
| P3-5 | Logs & Actividad   | Errores; acciones automáticas; decisiones IA |

---

## Pareja 4 — Automatizaciones + Configuración

| ID   | Pantalla               | Descripción breve |
|------|------------------------|-------------------|
| P4-1 | Gestión de Secuencias | Lista de secuencias; crear / editar; pasos con delays; condiciones |
| P4-2 | Editor de Secuencia    | Pasos visuales; delays; email asociado; condición de parada |
| P4-3 | Automatizaciones / Reglas | If/Then; activadores; acciones; prioridades |
| P4-4 | Configuración global  | SMTP; IMAP; API Keys (Serper, IA); límites de envío; idiomas/zonas horarias |

---

## Resumen

| Pareja | Área                    | N.º pantallas |
|--------|-------------------------|---------------|
| 1      | Frontend CORE (Leads + Kanban) | 4 |
| 2      | Frontend COMUNICACIÓN (Inbox + Emails) | 4 |
| 3      | Admin Operaciones       | 5 |
| 4      | Automatizaciones + Configuración | 4 |

**Total:** 17 pantallas.
