# Tareas específicas por pareja — Scraperlead

**Objetivo:** Asignar tareas concretas a cada una de las 4 parejas para que no se pisen y el trabajo sea trazable en el tablero.  
**Referencia:** [PROTOCOLO-EQUIPO.md](PROTOCOLO-EQUIPO.md) · [jira-linear-backlog.md](jira-linear-backlog.md)

---

## Criterios de asignación

- **Pareja 1 (Frontend):** UI, componentes, páginas, formularios, Kanban visual, Inbox.
- **Pareja 2 (Backend/API):** Rutas API, servicios de orquestación, esquema BD y migraciones Drizzle, auth.
- **Pareja 3 (Integraciones/IA/Scraping):** Workers pg-boss, Serper, scraping (Cheerio/Playwright), IA (OpenAI), SMTP/IMAP (lógica de envío/recepción).
- **Pareja 4 (DevOps/QA):** CI/CD, Docker, health checks, logging, tests E2E, documentación de despliegue.

Cuando una historia tiene parte UI y parte API/worker, se desdobla en dos tareas (una por pareja) con dependencia clara.

---

## Pareja 1 — Frontend

**Zona:** `apps/web/`, `packages/ui/`

### Fase 1 (MVP)

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P1-01 | **UI configuración Serper** | Página o sección en Settings para que Admin guarde API key de Serper. | Formulario con campo API key; botón guardar; mensaje de éxito/error. | S | - |
| P1-02 | **UI listado y formulario de queries** | Página para crear/editar/listar queries (nicho, ubicación, keywords). | Formulario con campos según spec; listado de queries; editar y eliminar. | M | P2-01 (API queries) |
| P1-03 | **Vista Kanban con columnas por estado** | Tablero con columnas: NEW, DISCOVERED, SCRAPED, ENRICHED, READY_TO_SEND, EMAIL_SENT, WAITING_REPLY, ENGAGED, MANUAL, WON, LOST. | Columnas visibles; tarjetas por lead en la columna correcta; datos desde API. | L | P2-02 (API leads) |
| P1-04 | **Drag & drop para cambiar estado** | Arrastrar tarjeta de una columna a otra actualiza el estado del lead. | Al soltar, se llama API PATCH lead status; se registra en activities; UI se actualiza. | M | P1-03, P2-03 |
| P1-05 | **Detalle del lead (modal o página)** | Al hacer clic en una tarjeta: perfil, contactos, historial de emails, actividades. | Panel o página con pestañas/secciones; datos cargados por lead_id. | M | P2-02, P1-03 |
| P1-06 | **Filtros Kanban (estado, score, búsqueda)** | Filtros por status, rango de score y búsqueda por dominio. | Filtros aplicados en la lista de leads; URL o estado local actualizable. | S | P1-03 |
| P1-07 | **UI configuración SMTP** | Formulario Admin: host, puerto, usuario, contraseña; botón “Probar conexión”. | Campos guardados vía API; feedback de prueba de conexión. | S | P2-04 |
| P1-08 | **UI envío de email manual** | Desde el detalle del lead: redactar/editar asunto y cuerpo, botón Enviar. | Editor de email; confirmación; tras enviar, mensaje de éxito y actualización del historial. | M | P2-05, P1-05 |
| P1-09 | **Token [L-XXXXX] en subject (solo UI)** | En el formulario de envío, mostrar/editar subject con token único. | Token visible o generado en UI; enviado en el subject según API. | XS | P2-05 |

### Fase 2

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P1-10 | **UI CRUD de secuencias** | Crear, editar, activar/desactivar secuencias; pasos con delay y contenido. | Listado secuencias; formulario pasos; delays editables (ej. 72h, 120h). | M | P2-06 |
| P1-11 | **Vista lead en MANUAL con contexto** | Pantalla específica para leads en estado MANUAL: historial, clasificación IA, perfil, motivo de escalado. | Toda la información necesaria para que un humano intervenga visible. | M | P1-05, P3-20 |
| P1-12 | **Responder manualmente desde UI** | En vista MANUAL: redactar y enviar respuesta; se registra en el thread. | Mismo flujo que envío manual; respuesta asociada al lead y al thread. | M | P2-05, P1-11 |

### Fase 3–4

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P1-13 | **UI configuración IMAP** | Formulario Admin para credenciales IMAP; botón probar conexión. | Guardado vía API; feedback de conexión. | S | P2-07 |
| P1-14 | **UI asignar lead a usuario** | En detalle o Kanban: selector “Asignado a”; filtrar por asignado en listado. | Campo asignado visible y editable; filtro por asignado en API de listado. | S | P2-08 |
| P1-15 | **Cola de emails no identificados (UI)** | Vista para ver emails que no se pudieron asociar a un lead; asignar manualmente a un lead. | Listado de emails; acción “Asignar a lead” con búsqueda de lead. | M | P2-09, P3-18 |
| P1-16 | **Log de auditoría por lead (vista)** | En detalle del lead: listado de todas las activities con timestamp, tipo, payload. | Tabla o lista ordenada por fecha; tipos scrape, enrich, status_change, email_sent, classify, etc. | M | P2-02 |
| P1-17 | **Export de auditoría (botón y flujo)** | Botón “Exportar auditoría” por lead; descarga CSV o JSON. | Archivo generado con actividades del lead; formato documentado. | S | P1-16 |

---

## Pareja 2 — Backend / API

**Zona:** `apps/api/`, `packages/types/`

### Fase 1 (MVP)

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P2-01 | **API y persistencia de queries** | GET/POST/PUT/DELETE para queries (nicho, ubicación, keywords). | CRUD completo; validación; persistencia en BD. | M | P2-02 (esquema) |
| P2-02 | **Esquema Drizzle y migraciones iniciales** | Tablas: leads, discovered_urls, lead_contacts, lead_profile, queries, etc. según overview/spec. | Migraciones versionadas; esquema alineado con spec; sin modificar migraciones ya mergeadas. | M | - |
| P2-03 | **API PATCH lead status (Kanban)** | Endpoint para actualizar status de un lead; registrar en activities (type=status_change). | Validar transiciones permitidas; devolver 400 si transición no permitida. | S | P2-02 |
| P2-04 | **API configuración SMTP y prueba de conexión** | Guardar config SMTP; endpoint “probar conexión” que intenta conectar. | Credenciales guardadas de forma segura; respuesta éxito/error de la prueba. | S | P2-02 |
| P2-05 | **API envío de email + token + registro en BD** | POST que recibe lead_id, subject, body; genera token [L-XXXXX]; envía vía servicio SMTP; guarda en email_messages (direction=outbound, message_id, sent_at). | Token único por envío; registro en BD; integración con servicio de envío (P3). | M | P2-04, P3-09 |
| P2-06 | **Rate limit por dominio** | Límite N emails/día por dominio; rechazar envío si se excede. | Configurable; respuesta 429 o mensaje claro cuando se supera. | S | P2-05 |
| P2-07 | **API CRUD leads (listado, detalle)** | GET leads con filtros (status, score, dominio); GET lead por id con contactos, perfil, mensajes, activities. | Paginación si aplica; filtros usados por Kanban y detalle. | M | P2-02 |

### Fase 2

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P2-08 | **API CRUD secuencias** | Crear, editar, listar, activar/desactivar secuencias; pasos con delay y contenido. | Persistencia; validación de pasos y delays. | M | P2-02 |
| P2-09 | **API asignar secuencia a lead** | Al enviar primer email (o por acción explícita), asignar lead a secuencia; persistir lead_sequence_state. | Estado de secuencia (current_step, next_run_at) guardado y consultable. | S | P2-08, P2-05 |
| P2-10 | **API configuración IMAP y prueba** | Guardar credenciales IMAP; endpoint “probar conexión”. | Mismo patrón que SMTP; credenciales seguras. | S | P2-02 |
| P2-11 | **API asignar lead a usuario** | Campo assigned_to en lead; PATCH para asignar; filtro en GET leads por assigned_to. | Permisos según rol; filtro opcional en listado. | S | P2-02, TX-03 |
| P2-12 | **API bloquear dominio/email (unsubscribe)** | Marcar dominio o email como bloqueado; no permitir envíos a ese lead/dominio. | Persistencia de bloqueos; comprobación en flujo de envío. | S | P2-05 |
| P2-13 | **API cola emails no identificados** | Listado de emails sin lead asociado; endpoint para “asignar email a lead” (asociar por id). | Lectura y actualización de la cola usada por worker IMAP. | M | P3-18 |

### Transversales (Backend)

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| TX-02 | **Migraciones Drizzle (mantenimiento)** | Cualquier nueva migración del proyecto: crear nueva versión, no editar mergeadas. | Regla de equipo: solo migraciones nuevas; revisión en PR. | - | P2-02 |
| TX-03 | **Autenticación y roles** | Auth (NextAuth o similar); roles Admin, Sales, Ops, IA/QA; protección de rutas API. | Login; JWT o sesión; middleware por rol en API. | L | P2-02 |
| TX-04 | **Rate limit global diario** | Límite configurable de emails/día global; bloquear envíos si se excede. | Config en BD o env; comprobación antes de envío. | S | P2-05 |

---

## Pareja 3 — Integraciones / IA / Scraping

**Zona:** `services/worker/`

### Fase 1 (MVP)

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P3-01 | **Configurar pg-boss** | Inicializar cola de jobs; definir nombres de jobs (discovery, scrape, send, etc.). | Jobs encolables y procesables; reinicio seguro. | M | P2-02 |
| P3-02 | **Cliente Serper + worker búsqueda de prueba** | Módulo que llama a Serper con API key; worker que ejecuta una búsqueda de prueba y devuelve URLs. | Respuesta con organic[].link; key desde config. | S | P3-01 |
| P3-03 | **Worker discovery: Serper → discovered_urls** | Job que lee queries activas, construye query string, llama Serper, parsea resultados y guarda en discovered_urls. | Por cada query: URLs guardadas con domain, title, snippet, score inicial. | M | P3-02, P2-01 |
| P3-04 | **Deduplicar y filtrar URLs** | Dentro del flujo discovery: deduplicar por dominio; filtrar PDFs, marketplaces; asignar score. | Solo URLs válidas guardadas; un registro por dominio candidato. | S | P3-03 |
| P3-05 | **Worker: crear lead por dominio** | Tras discovery: crear 1 lead por dominio con main_url, source, score, status=NEW. | Tabla leads poblada; relación con discovered_urls si aplica. | S | P3-04, P2-02 |
| P3-06 | **Worker scraping: páginas contacto/legal** | Job que para cada lead NEW toma main_url y prueba /contact, /impressum, /aviso-legal, / con Cheerio. | HTML obtenido y parseado; siguiente tarea extrae datos. | L | P3-01, P2-02 |
| P3-07 | **Extracción emails y teléfonos** | De HTML scrapeado: regex + validator (emails); libphonenumber (teléfonos); guardar en lead_contacts. | lead_contacts con value, type (email/phone); lead status=SCRAPED si hay al menos uno. | M | P3-06 |
| P3-08 | **Evidencias por contacto** | Para cada contacto extraído: evidence_url y evidence_text (snippet donde apareció). | Campos poblados en lead_contacts. | S | P3-07 |
| P3-09 | **Servicio SMTP (envío)** | Módulo que usa nodemailer con config guardada; envía email y devuelve Message-ID. | Usado por API de envío (P2-05); manejo de errores y timeout. | S | P2-04 |
| P3-10 | **Reintentos y manejo de errores en scraping** | Timeout, 4xx/5xx: reintentos con backoff; tras N fallos marcar scraping_failed o similar. | Sin bloqueos indefinidos; estado de lead actualizado. | S | P3-06 |
| P3-11 | **Fallback a Playwright** | Si Cheerio no obtiene contenido útil o HTML vacío, intentar con Playwright. | Misma interfaz de salida (texto/HTML) para el extractor. | M | P3-06 |

### Fase 2 (IA y secuencias)

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P3-12 | **Prompt de enriquecimiento + job** | Implementar prompt según ai-prompts-spec; worker procesa leads SCRAPED y escribe lead_profile; status=ENRICHED. | Perfil con summary, niche, language, tone; job encolado tras scraping. | M | P3-08, P3-01 |
| P3-13 | **Prompt generación de emails** | Prompt según spec; output subject + body + cta. | Respuesta estructurada; validación de longitud y contenido. | M | P3-12 |
| P3-14 | **Generar email con IA al enviar** | Cuando la API recibe “enviar” y no hay borrador, llamar a servicio IA para generar subject/body; luego enviar. | Integración con P2-05; no enviar si generación falla. | M | P3-13, P2-05 |
| P3-15 | **Fallback si IA falla** | Enriquecimiento: perfil genérico o marcar para revisión manual; generación email: no enviar, mostrar error. | Comportamiento definido y registrado en activities. | S | P3-12, P3-14 |
| P3-16 | **Worker de follow-ups** | Job que revisa lead_sequence_state (next_run_at); si no hay respuesta, envía siguiente paso y actualiza current_step. | Integración con secuencias y con servicio SMTP; respeto de delays. | L | P2-08, P2-09, P3-09 |
| P3-17 | **Pausar secuencia al responder** | Cuando llega respuesta inbound asociada al lead, pausar secuencia (no enviar más pasos). | lead_sequence_state actualizado; worker de follow-ups no envía. | M | P3-16, P3-19 |

### Fase 3 (IMAP y clasificación)

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P3-18 | **Worker polling IMAP** | Job periódico: conectar IMAP, leer nuevos mensajes, parsear con mailparser, guardar en email_messages (inbound). | direction=inbound; from, to, subject, message_id, references; idempotencia por Message-ID. | M | P2-10 |
| P3-19 | **Identificar lead por Message-ID/References** | Dado un email entrante, buscar en BD por In-Reply-To, References, token [L-XXX] en subject. | Asociar email_messages a lead_id; si no hay match, dejar para cola no identificados. | M | P3-18, P2-05 |
| P3-20 | **Prompt clasificación de respuestas** | Según ai-prompts-spec: intent (interested, not_interested, etc.) y next_action (manual, close_lost, pause_sequence, auto_reply). | Output estructurado; guardado en activities (type=classify). | M | - |
| P3-21 | **Clasificar respuesta y ejecutar acción** | Tras clasificar: si manual → escalar a MANUAL; si close_lost → LOST; si pause_sequence → pausar; si auto_reply → (Fase 3 opcional). | Transiciones de estado y actualización de secuencia. | L | P3-20, P3-19 |
| P3-22 | **Idempotencia IMAP (no reprocesar)** | No procesar dos veces el mismo Message-ID; ignorar duplicados. | Tabla o campo para Message-IDs procesados; skip si ya existe. | S | P3-18 |
| P3-23 | **Cola emails no identificados (lógica)** | Cuando no se identifica lead: guardar en estructura “cola”; expuesta vía API para UI (P2-13, P1-15). | Persistencia y actualización al asignar manualmente. | S | P3-19 |
| P3-24 | **Auto-reply generado por IA** (opcional P2) | Si next_action=auto_reply, generar suggested_reply con IA y enviar. | Integración con P3-21 y P3-09. | M | P3-21 |

---

## Pareja 4 — DevOps / QA

**Zona:** `.github/`, `Dockerfile`, `docker-compose*.yml`, tests E2E, documentación

### Fase 1 (MVP) y transversales

| ID | Tarea | Descripción breve | Criterios de aceptación | Est. | Dependencias |
|----|--------|-------------------|-------------------------|------|--------------|
| P4-01 | **Dockerfile para la aplicación** | Imagen que construye Next.js y expone el servidor; variables de entorno documentadas. | Build exitoso; app arranca en contenedor; uso en Coolify posible. | M | - |
| P4-02 | **docker-compose para desarrollo** | Servicio app + PostgreSQL (+ pg-boss usa la misma BD); .env.example con todas las variables. | `docker-compose up` levanta entorno local; README con pasos. | M | P2-02 |
| P4-03 | **GitHub Actions: lint y test** | Workflow en push/PR: pnpm install, lint (ESLint, Prettier), tests unitarios. | CI en verde obligatorio para merge; fallo si lint o test fallan. | M | - |
| P4-04 | **Health checks (Serper, SMTP, IMAP)** | Endpoint /api/health o similar que comprueba conectividad a Serper, SMTP, IMAP (opcional por servicio). | Respuesta JSON con estado por integración; sin exponer credenciales. | S | P3-02, P2-04, P2-10 |
| P4-05 | **Logging estructurado** | Logs con request_id, job_id (si aplica), nivel, mensaje; integrable en workers y API. | Formato consistente; fácil de buscar en Coolify/logs. | M | - |
| P4-06 | **Documentación despliegue Coolify** | Pasos para conectar repo, build, variables de entorno, Staging vs Producción. | Documento en /documentation o README; enlace desde PROTOCOLO-EQUIPO. | S | P4-01 |
| P4-07 | **Tests E2E críticos (opcional MVP)** | Al menos: login (cuando exista), listado leads o Kanban carga, envío de email (mock si hace falta). | Playwright o similar; ejecutables en CI. | L | P1-03, P2-05 |

### Mantenimiento continuo

| ID | Tarea | Descripción breve |
|----|--------|-------------------|
| P4-08 | **Revisar y actualizar CODEOWNERS** | Ajustar equipos/usernames cuando cambie la composición del equipo. |
| P4-09 | **Mantener CI y dependencias** | Renovaciones de seguridad; actualizar acciones de GitHub si hace falta. |

---

## Resumen por pareja (orden sugerido de arranque)

| Pareja | Primera tarea recomendada | Otras tareas iniciales |
|--------|----------------------------|------------------------|
| **Pareja 1** | P1-01 (UI Serper) o P1-03 (Kanban) cuando exista API | P1-02 cuando P2-01 esté; P1-07 cuando P2-04 esté. |
| **Pareja 2** | P2-02 (esquema y migraciones) | P2-01 (API queries), P2-07 (API leads), P2-03 (PATCH status). |
| **Pareja 3** | P3-01 (pg-boss) + P3-02 (Serper) | P3-03, P3-04, P3-05 (discovery completo); luego P3-06–P3-08 (scraping). |
| **Pareja 4** | P4-01 (Dockerfile) + P4-03 (CI) | P4-02 (docker-compose), P4-06 (doc Coolify). |

---

## Cómo usar este documento en el tablero

1. **Crear ítems en GitHub Projects / Linear / Trello** con el ID (P1-01, P2-02, etc.) y el título de la tarea.
2. **Etiquetar por pareja:** Label o campo “Pareja 1”, “Pareja 2”, etc.
3. **Enlace de dependencias:** P1-02 depende de P2-01; marcar en el tablero para no abrir PR de P1-02 hasta que P2-01 esté en Done.
4. **Estimación:** Usar la columna Est. (XS/S/M/L) para puntos o prioridad.
5. **Criterios de aceptación:** Copiar en la descripción del ítem para que la pareja y el revisor tengan el mismo listado.

Con esto cada pareja tiene tareas concretas, sin solapamiento de archivos (salvo integración explícita en APIs), y el orden de dependencias queda claro para el primer sprint y los siguientes.
