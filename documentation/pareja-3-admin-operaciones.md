# Admin OPERACIONES — Documentación funcional UI/UX

**Pareja:** 3  
**Área asignada:** Panel administrativo y control del sistema  
**Versión:** 1.0  
**Fecha:** 2025-02

Referencias: [specification.md](../specification.md) · [overview.md](../overview.md) · [TAREAS-POR-PAREJA.md](TAREAS-POR-PAREJA.md) · [INVENTARIO-PANTALLAS-POR-PAREJA.md](INVENTARIO-PANTALLAS-POR-PAREJA.md)

---

## 1. Contexto del módulo y objetivo

- **Objetivo del módulo:** Permitir a Admin y Ops monitorizar el estado del sistema, jobs/workers (discovery, scraping, enrichment), resultados de Serper, scraping y logs/actividad. Incluye dashboard con métricas, control de procesos y diagnóstico de errores.
- **Responsabilidad de la pareja:** Diseñar todas las pantallas de administración operativa: dashboard, jobs & workers, Discovery/Serper, Scraping Monitor y Logs & Actividad. No incluye la UI de leads/Kanban (Pareja 1), inbox/composer (Pareja 2), ni la configuración de secuencias/reglas/API keys (Pareja 4).
- **Actores principales:** Admin (principal), Ops (jobs, scraping, logs), IA/QA (revisión de decisiones IA en logs si aplica).

---

## 2. Mapa de pantallas del módulo

| ID   | Pantalla           | Descripción breve                                                                 | Ruta sugerida      |
|------|--------------------|------------------------------------------------------------------------------------|--------------------|
| P3-1 | Dashboard general  | Leads creados hoy; emails enviados; replies recibidos; leads en manual; alertas    | `/admin` o `/ops`  |
| P3-2 | Jobs & Workers     | Discovery, Scraping, Enrichment; estado (running, failed, retry)                   | `/admin/jobs`      |
| P3-3 | Discovery / Serper | Queries activas; resultados; URLs descubiertas; score y estado                    | `/admin/discovery` |
| P3-4 | Scraping Monitor   | URLs scrapeadas; errores; evidencias encontradas                                  | `/admin/scraping`  |
| P3-5 | Logs & Actividad   | Errores; acciones automáticas; decisiones IA                                      | `/admin/logs`      |

---

## 3. Ficha por pantalla

### Pantalla P3-1: Dashboard general

- **Qué muestra:** Métricas resumidas: leads creados hoy, emails enviados (hoy/semana opcional), replies recibidos, leads en estado MANUAL (con enlace a listado o Kanban filtrado). Bloque de alertas: integraciones caídas (Serper, SMTP, IMAP), rate limit cercano, jobs fallidos recientes. Gráficos opcionales: tendencia de leads por día, envíos por día.
- **Qué acciones permite:** Clic en métrica → navegación a listado filtrado o a pantalla de detalle (ej. “Leads en manual” → Kanban filtrado por MANUAL). Clic en alerta → ir a Jobs (P3-2), Discovery (P3-3) o Configuración (Pareja 4). Refresco manual o auto-refresh cada N minutos.
- **Estados y variantes:** Sin datos: “Aún no hay actividad hoy”. Error al cargar métricas: mensaje y reintentar. Alertas vacías: “Todo en orden” o ocultar bloque.
- **Permisos por rol:** Admin y Ops: acceso completo. Otros roles: sin acceso o solo lectura según política.

---

### Pantalla P3-2: Jobs & Workers

- **Qué muestra:** Listado o agrupación por tipo de job: Discovery, Scraping, Enrichment (y opcional Send, IMAP poll, Automation scheduler). Por cada tipo: estado (running, idle, failed), última ejecución, próxima (si programado), número de jobs en cola, últimos N jobs con id, estado (running, failed, retry), timestamp, duración, error si falló.
- **Qué acciones permite:** Ver detalle de un job (payload resumido, error, reintentos). Acciones opcionales: Reintentar job fallido, Pausar/Reanudar worker (si la API lo permite). Filtrar por estado (running, failed, completed).
- **Estados y variantes:** Sin jobs: “No hay jobs en cola”. Loading: skeleton. Worker no conectado: indicador “Worker desconectado” y alerta.
- **Permisos por rol:** Admin/Ops: ver y reintentar. Pausar/Reanudar solo Admin si aplica.

---

### Pantalla P3-3: Discovery / Serper

- **Qué muestra:** Queries activas (lista desde API/config): nombre o id, nicho, ubicación, keywords, última ejecución, número de resultados (URLs). Resultados de la última ejecución o por query: URLs descubiertas con dominio, title, snippet, score, estado (pending, processed, rejected). Filtros por query, por estado, por rango de score.
- **Qué acciones permite:** Ejecutar discovery manual para una query (si la API lo expone). Ver detalle de URL → evidencia y lead creado si existe. Enlace a lead si el dominio ya tiene lead. No se crean/editan queries aquí (eso es Pareja 4 o configuración); solo lectura y ejecución.
- **Estados y variantes:** Serper no configurado o error 401/403: mensaje “Configurar API key” con enlace a Configuración (P4). Sin resultados: “0 URLs en última ejecución”. Loading al ejecutar: “Ejecutando discovery…”.
- **Permisos por rol:** Admin/Ops: ver y ejecutar. IA/QA: solo lectura si aplica.

---

### Pantalla P3-4: Scraping Monitor

- **Qué muestra:** Listado de URLs scrapeadas (por lead o por ejecución): URL, lead asociado, estado (success, failed, timeout), fecha, número de contactos extraídos, errores (código HTTP, mensaje). Evidencias encontradas: enlace a lead_contacts con evidence_url y evidence_text. Filtros: por lead, por estado (success/failed), por fecha.
- **Qué acciones permite:** Reintentar scraping para una URL o lead (si la API lo permite). Ver evidencia en detalle. Enlace a Detalle lead (P1-3). Export opcional (CSV de URLs y estado).
- **Estados y variantes:** Sin datos: “No hay scraping reciente”. Timeout/403: mensaje claro en fila. Loading: skeleton.
- **Permisos por rol:** Admin/Ops: ver, reintentar. Otros: sin acceso.

---

### Pantalla P3-5: Logs & Actividad

- **Qué muestra:** Logs agregados: errores (nivel error), acciones automáticas (envío, clasificación, cambio de estado), decisiones IA (intent, next_action, confidence por lead o por mensaje). Filtros: por tipo (error, automation, ia), por lead_id, por rango de fechas, por job_id. Ordenación por fecha (más reciente primero).
- **Qué acciones permite:** Filtrar y buscar. Expandir ítem para ver payload completo. Enlace a lead cuando aplica. Export opcional (CSV/JSON) para auditoría.
- **Estados y variantes:** Sin logs: “No hay registros con estos filtros”. Volumen alto: paginación o “Cargar más”. Loading: skeleton.
- **Permisos por rol:** Admin: acceso completo. Ops: ver logs operativos. IA/QA: ver decisiones IA y clasificaciones para supervisión.

---

## 4. Navegación entre pantallas

| Origen        | Destino         | Cómo se llega              | Vuelta (back)   |
|---------------|-----------------|----------------------------|-----------------|
| Dashboard P3-1 | Jobs P3-2       | Clic en alerta o menú “Jobs” | Menú / breadcrumb |
| Dashboard P3-1 | Discovery P3-3  | Clic en alerta o menú       | Menú / breadcrumb |
| Dashboard P3-1 | Scraping P3-4   | Menú “Scraping”             | Menú / breadcrumb |
| Dashboard P3-1 | Logs P3-5       | Menú “Logs”                 | Menú / breadcrumb |
| Cualquiera P3-x | Detalle Lead P1-3 | Enlace “Ver lead” en URL/resultado | Atrás a P3 |

Flujo típico: Dashboard → detectar alerta → Jobs o Discovery o Logs para diagnosticar; desde Discovery/Scraping → enlace a Lead para contexto.

---

## 5. Wireframes Penpot y checklist por pantalla

| Pantalla         | Enlace Penpot | Estado wireframe | Checklist completitud |
|------------------|---------------|------------------|------------------------|
| Dashboard general| Pendiente     | Pendiente        | Ver abajo              |
| Jobs & Workers   | Pendiente     | Pendiente        | Ver abajo              |
| Discovery/Serper | Pendiente     | Pendiente        | Ver abajo              |
| Scraping Monitor | Pendiente     | Pendiente        | Ver abajo              |
| Logs & Actividad | Pendiente     | Pendiente        | Ver abajo              |

**Checklist por pantalla:**

| Criterio                                    | P3-1 | P3-2 | P3-3 | P3-4 | P3-5 |
|---------------------------------------------|------|------|------|------|------|
| Objetivo de la pantalla definido            | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |
| Contenido principal descrito                | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |
| Acciones principales con resultado esperado | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |
| Estados vacío/error/loading considerados   | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |
| Navegación entrada/salida documentada       | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |
| Permisos por rol indicados                  | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |
| Wireframe Penpot enlazado y revisable      | [ ]  | [ ]  | [ ]  | [ ]  | [ ]  |

---

## 6. Casos edge y decisiones funcionales

- **Serper/IMAP/SMTP no configurados:** En Dashboard y Discovery, mensaje claro con enlace a Configuración global (P4); no bloquear toda la pantalla.
- **Worker desconectado:** En Jobs, indicador visible; alerta en Dashboard. No permitir “Reintentar” si el worker está caído (o mostrar “El worker no está disponible”).
- **Volumen muy alto de logs:** Paginación obligatoria; filtros por fecha y tipo para reducir resultados. Export limitado a rango de fechas.
- **Decisiones UX:** Dashboard con prioridad a alertas y métricas del día; Jobs con estado running/failed muy visible; Logs con filtro por “error” por defecto para diagnóstico rápido.

---

## 7. Criterios de aceptación del entregable de diseño

- [ ] Las cinco pantallas (Dashboard, Jobs, Discovery, Scraping, Logs) tienen ficha completa.
- [ ] La navegación entre ellas y el enlace a Detalle lead (P1) y Configuración (P4) están documentados.
- [ ] Cada pantalla tiene referencia Penpot y tabla de checklist.
- [ ] No hay solapamiento con Pareja 1 (Leads/Kanban), 2 (Inbox) ni 4 (Configuración de API keys, SMTP, IMAP, Secuencias).
- [ ] Producto/diseño puede validar el flujo de control del sistema sin leer código.
