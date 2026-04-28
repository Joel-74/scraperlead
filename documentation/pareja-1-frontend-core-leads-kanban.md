# Frontend CORE (Leads + Kanban) — Documentación funcional UI/UX

**Pareja:** 1  
**Área asignada:** Gestión de Leads y Kanban  
**Versión:** 1.0  
**Fecha:** 2025-02

Referencias: [specification.md](../specification.md) · [overview.md](../overview.md) · [TAREAS-POR-PAREJA.md](TAREAS-POR-PAREJA.md) · [INVENTARIO-PANTALLAS-POR-PAREJA.md](INVENTARIO-PANTALLAS-POR-PAREJA.md)

---

## 1. Contexto del módulo y objetivo

- **Objetivo del módulo:** Permitir a Sales/SDR visualizar y gestionar leads a lo largo del funnel: listado, Kanban por estado, detalle completo y timeline de actividad. El usuario debe poder filtrar, mover leads entre estados (drag & drop), abrir detalle y ejecutar acciones (enviar email, pausar, marcar manual, etc.).
- **Responsabilidad de la pareja:** Diseñar todas las pantallas de visualización de leads, estados, Kanban tipo Trello, vista detalle y timeline. No incluye el composer de email ni el inbox (área Pareja 2), ni la configuración de secuencias/reglas (Pareja 4), ni el panel admin de jobs/logs (Pareja 3).
- **Actores principales:** Sales/SDR (principal), Ops e IA/QA en modo lectura según [specification.md §2](../specification.md#2-actores-y-responsabilidades).

---

## 2. Mapa de pantallas del módulo

| ID   | Pantalla           | Descripción breve                                                                 | Ruta sugerida   |
|------|--------------------|------------------------------------------------------------------------------------|-----------------|
| P1-1 | Listado de Leads   | Tabla o cards; filtros (estado, dominio, score, fecha); acciones rápidas           | `/leads`        |
| P1-2 | Kanban             | Columnas por estado; drag & drop; contadores; indicadores (reply, follow-up, manual) | `/leads/kanban` |
| P1-3 | Vista detalle Lead | Empresa, contactos, estado, historial; acciones (enviar email, pausar, mover, marcar manual) | `/leads/[id]`   |
| P1-4 | Timeline del Lead  | Eventos cronológicos; emails enviados/recibidos; cambios de estado; acciones automáticas | `/leads/[id]/timeline` o sección en detalle |

---

## 3. Ficha por pantalla

### Pantalla P1-1: Listado de Leads

- **Qué muestra:** Lista de leads en formato tabla o cards: dominio, company_name (si existe), status, score, fecha de creación/última actividad, asignado (si aplica). Filtros: estado, dominio (búsqueda), rango de score, rango de fechas. Opción de ordenación (fecha, score, dominio). Paginación o scroll infinito.
- **Qué acciones permite:** Clic en fila/card → ir a Vista detalle (P1-3). Acciones rápidas por fila (opcional): abrir detalle, enviar email (enlace a composer, área P2). Cambiar vista a Kanban (enlace a P1-2).
- **Estados y variantes:** Vacío (sin leads que cumplan filtros): mensaje y CTA “Ajustar filtros” o “Ejecutar discovery”. Loading: skeleton o spinner. Error de API: mensaje y reintentar.
- **Validaciones:** Filtros con valores coherentes (fecha fin ≥ fecha inicio; score min ≤ max).
- **Permisos por rol:** Sales: ver, filtrar, abrir detalle. Ops/IA/QA: lectura según matriz; sin arrastrar en Kanban (eso es solo Sales en este módulo; el listado es compartido).

---

### Pantalla P1-2: Kanban

- **Qué muestra:** Columnas correspondientes a estados del lead: NEW, DISCOVERED, SCRAPED, ENRICHED, READY_TO_SEND, EMAIL_SENT, WAITING_REPLY, ENGAGED, MANUAL, WON, LOST (WON y LOST pueden agruparse en “Cerrados”). Cada columna muestra contador de leads. Tarjetas con: dominio, score, indicadores visuales (reply pendiente, follow-up programado, en manual). Drag & drop entre columnas.
- **Qué acciones permite:** Arrastrar tarjeta a otra columna → actualizar estado del lead (si la transición está permitida). Clic en tarjeta → Vista detalle (P1-3). Filtros globales (igual que listado) aplicados al Kanban. Opción “Ver como listado” → P1-1.
- **Estados y variantes:** Transición no permitida: mensaje “Esta transición no está permitida” y revertir posición. Columnas vacías mostradas con “0” y mensaje opcional. Loading al soltar: feedback visual (ej. tarjeta en estado “guardando”).
- **Validaciones:** Solo transiciones definidas en [specification.md §13](../specification.md#13-kanban-y-transiciones-de-estado) (resumen: NEW/DISCOVERED → SCRAPED/LOST; SCRAPED → ENRICHED/LOST; …; MANUAL → WON/LOST/WAITING_REPLY).
- **Permisos por rol:** Sales: mover, ver detalle. Ops/IA/QA: solo lectura (sin drag & drop).

---

### Pantalla P1-3: Vista detalle del Lead

- **Qué muestra:** Información de empresa (domain, company_name, main_url, source); contactos encontrados (lead_contacts: tipo, value, evidencia si existe); estado actual (badge); historial de actividad reciente (últimas N activities). Sección o pestaña de emails del thread (resumen; enlace a conversación completa en área P2). Acciones: Enviar email, Pausar secuencia, Mover estado (dropdown o enlace a Kanban), Marcar como manual, Cerrar (WON/LOST). Si lead en MANUAL: contexto de escalado (clasificación IA, motivo).
- **Qué acciones permite:** Enviar email → abre Composer (P2-3). Pausar secuencia → confirmación y actualización. Mover estado → selector de estado permitido o redirección a Kanban. Marcar manual → transición a MANUAL. Cerrar WON/LOST → confirmación y actualización. Ver Timeline → P1-4. Exportar auditoría (si aplica).
- **Estados y variantes:** Lead inexistente: 404 y enlace a listado. Sin contactos: mensaje “Sin contactos extraídos”. Sin perfil enriquecido: mensaje y estado coherente (ej. SCRAPED). Loading por secciones si se cargan por separado.
- **Validaciones:** Solo transiciones de estado permitidas; acciones deshabilitadas según estado (ej. “Pausar” solo si está en secuencia activa).
- **Permisos por rol:** Sales: todas las acciones. Ops/IA/QA: lectura; acciones de cierre/mover según matriz de permisos.

---

### Pantalla P1-4: Timeline del Lead

- **Qué muestra:** Lista cronológica (más reciente primero o último) de eventos: cambios de estado (from → to), emails enviados (subject, fecha), emails recibidos (subject, from, fecha), decisiones IA (classify: intent, next_action), scraping/enrich (resumen). Cada ítem con timestamp, tipo y payload resumido.
- **Qué acciones permite:** Filtrar por tipo de evento (opcional). Expandir detalle de un evento (payload completo). Enlace a “Ver conversación” si el evento es email → Vista conversación (P2-2). Volver a Detalle lead.
- **Estados y variantes:** Sin actividades: mensaje “Aún no hay actividad”. Loading: skeleton o spinner.
- **Permisos por rol:** Mismos que detalle; solo lectura si el rol no puede actuar en el lead.

---

## 4. Navegación entre pantallas

| Origen      | Destino        | Cómo se llega                          | Vuelta (back)        |
|-------------|----------------|----------------------------------------|----------------------|
| Listado P1-1 | Kanban P1-2    | Clic “Vista Kanban” / toggle vista     | “Vista listado”      |
| Listado P1-1 | Detalle P1-3   | Clic en fila/card                       | Atrás / breadcrumb   |
| Kanban P1-2  | Detalle P1-3   | Clic en tarjeta                         | Atrás / breadcrumb   |
| Detalle P1-3 | Timeline P1-4  | Clic “Ver timeline” / pestaña          | Atrás / pestaña      |
| Detalle P1-3 | Composer P2-3  | Clic “Enviar email”                     | Cerrar → vuelta a P1-3 |
| Detalle P1-3 | Conversación P2-2 | Clic “Ver conversación”               | Atrás                |

Flujo crítico: Listado o Kanban → Detalle → (Enviar email → Composer → enviar) → vuelta a Detalle con historial actualizado; o Detalle → Timeline para auditar.

---

## 5. Wireframes Penpot y checklist por pantalla

| Pantalla        | Enlace Penpot | Estado wireframe | Checklist completitud |
|-----------------|---------------|------------------|------------------------|
| Listado Leads   | Pendiente     | Pendiente        | Ver abajo              |
| Kanban          | Pendiente     | Pendiente        | Ver abajo              |
| Vista detalle Lead | Pendiente  | Pendiente        | Ver abajo              |
| Timeline Lead   | Pendiente     | Pendiente        | Ver abajo              |

**Checklist por pantalla:**

| Criterio                                      | P1-1 | P1-2 | P1-3 | P1-4 |
|-----------------------------------------------|------|------|------|------|
| Objetivo de la pantalla definido              | [ ]  | [ ]  | [ ]  | [ ]  |
| Contenido principal descrito                  | [ ]  | [ ]  | [ ]  | [ ]  |
| Acciones principales con resultado esperado   | [ ]  | [ ]  | [ ]  | [ ]  |
| Estados vacío/error/loading considerados       | [ ]  | [ ]  | [ ]  | [ ]  |
| Navegación entrada/salida documentada         | [ ]  | [ ]  | [ ]  | [ ]  |
| Permisos por rol indicados                    | [ ]  | [ ]  | [ ]  | [ ]  |
| Wireframe Penpot enlazado y revisable         | [ ]  | [ ]  | [ ]  | [ ]  |

*(Rellenar enlaces Penpot cuando estén disponibles; marcar checklist al completar cada ítem.)*

---

## 6. Casos edge y decisiones funcionales

- **Transición no permitida en Kanban:** Mostrar mensaje claro y revertir la tarjeta a la columna origen; no silenciar el error.
- **Lead eliminado o no accesible:** En detalle, si el lead deja de existir o el usuario no tiene permiso, 404 con enlace al listado.
- **Concurrencia:** Si otro usuario mueve el mismo lead, actualizar estado al volver a cargar o vía polling/websocket; en Kanban, al soltar si falla por conflicto mostrar “El lead fue modificado; actualizando” y refrescar.
- **Listado/Kanban vacío:** Diferenciar “no hay leads” de “no hay resultados con estos filtros”; ofrecer limpiar filtros o enlace a configuración de discovery (Pareja 4 / admin).
- **Decisiones UX:** Prioridad visual al estado y al score en tarjetas; indicadores de “requiere acción” (reply pendiente, en manual) destacados; acciones destructivas (Cerrar LOST) con confirmación.

---

## 7. Criterios de aceptación del entregable de diseño

- [ ] Las cuatro pantallas (Listado, Kanban, Detalle, Timeline) tienen ficha completa.
- [ ] La navegación entre ellas y hacia Composer/Conversación (P2) está cerrada y documentada.
- [ ] Cada pantalla tiene referencia Penpot (link o “Pendiente”) y tabla de checklist.
- [ ] No hay solapamiento con Pareja 2 (Inbox/Composer), 3 (Admin) ni 4 (Secuencias/Config).
- [ ] Producto/diseño puede validar el flujo sin leer código.
