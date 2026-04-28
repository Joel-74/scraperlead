# Frontend COMUNICACIÓN (Inbox + Emails) — Documentación funcional UI/UX

**Pareja:** 2  
**Área asignada:** Sistema de emails e inbox  
**Versión:** 1.0  
**Fecha:** 2025-02

Referencias: [specification.md](../specification.md) · [overview.md](../overview.md) · [TAREAS-POR-PAREJA.md](TAREAS-POR-PAREJA.md) · [INVENTARIO-PANTALLAS-POR-PAREJA.md](INVENTARIO-PANTALLAS-POR-PAREJA.md)

---

## 1. Contexto del módulo y objetivo

- **Objetivo del módulo:** Gestionar la comunicación por email con los leads: listar conversaciones (inbox), ver thread tipo Gmail/Slack, redactar y enviar emails (composer), y usar respuestas sugeridas por IA (enviar/editar/descartar). Incluye diferenciación entre mensajes IA y humano y metadata de estado.
- **Responsabilidad de la pareja:** Diseñar todas las pantallas de inbox, vista de conversación, composer de email y vista de respuesta sugerida por IA. No incluye el Kanban ni el detalle del lead (Pareja 1), ni la configuración SMTP/IMAP ni secuencias (Pareja 4), ni los logs de workers (Pareja 3).
- **Actores principales:** Sales/SDR (principal); cola de emails no identificados visible para quien asigne (según specification).

---

## 2. Mapa de pantallas del módulo

| ID   | Pantalla                      | Descripción breve                                                                 | Ruta sugerida        |
|------|-------------------------------|------------------------------------------------------------------------------------|----------------------|
| P2-1 | Inbox general                 | Lista de conversaciones; estado (nuevo, leído, requiere acción); lead asociado; filtros | `/inbox`             |
| P2-2 | Vista de conversación        | Thread tipo Gmail/Slack; in/out; IA vs humano; metadata (fecha, subject, estado)   | `/inbox/[threadId]`   |
| P2-3 | Composer de email            | Email generado por IA; edición manual; CTA; enviar / guardar borrador             | `/leads/[id]/send` o modal |
| P2-4 | Vista respuesta sugerida por IA | Texto sugerido; explicación breve; botones enviar / editar / descartar          | Parte de P2-2 o panel |

---

## 3. Ficha por pantalla

### Pantalla P2-1: Inbox general

- **Qué muestra:** Lista de conversaciones (threads). Por cada ítem: lead asociado (dominio o company_name), asunto del último mensaje, fecha del último mensaje, estado (nuevo, leído, requiere acción), indicador de mensaje inbound no leído o pendiente de clasificación. Filtros: por estado, por lead (búsqueda), por fecha. Ordenación por fecha o por “requiere acción”.
- **Qué acciones permite:** Clic en conversación → Vista de conversación (P2-2). Marcar como leído/no leído (acción rápida). Filtrar y ordenar. Opcional: “Asignar a lead” para emails no identificados (cola) si el rol tiene permiso.
- **Estados y variantes:** Vacío: “No hay conversaciones” o “No hay resultados con estos filtros”. Loading: skeleton. Error: mensaje y reintentar.
- **Validaciones:** Ninguna crítica en solo listado; filtros coherentes.
- **Permisos por rol:** Sales: ver, abrir, marcar. Ver cola de no identificados según specification.

---

### Pantalla P2-2: Vista de conversación

- **Qué muestra:** Thread de mensajes en orden cronológico (o agrupado por día). Cada mensaje: remitente/destinatario, fecha/hora, subject (si cambia), cuerpo (texto/HTML renderizado). Diferenciación visual: outbound (nosotros) vs inbound (lead); si el mensaje fue generado por IA vs escrito por humano (badge o etiqueta). Metadata visible: estado del mensaje (enviado, entregado, leído si aplica), Message-ID para soporte. Enlace al lead asociado → Detalle lead (P1-3).
- **Qué acciones permite:** Responder → abre Composer (P2-3) con contexto del thread (In-Reply-To, References). Si hay respuesta sugerida por IA: ver panel/vista P2-4 (enviar/editar/descartar). Marcar como leído. Navegar a Detalle lead.
- **Estados y variantes:** Thread vacío (solo outbound sin reply): mensaje “Esperando respuesta”. Respuesta reciente sin clasificar: indicador “Clasificando…” o “Requiere revisión”. Loading de mensajes: skeleton. Thread inexistente: 404 y enlace a Inbox.
- **Validaciones:** Al enviar desde aquí se valida subject/body (véase P2-3).
- **Permisos por rol:** Sales: ver, responder, usar sugerencia IA. Otros según matriz.

---

### Pantalla P2-3: Composer de email

- **Qué muestra:** Campos: destinatario (pre-rellenado desde lead/contacto, editable si hay varios); asunto (con token [L-XXXXX] visible o generado al enviar); cuerpo (editor de texto enriquecido o plano). Opción “Generar con IA” si no hay borrador: botón que pide generación y rellena subject + body. CTA principal: “Enviar”. Secundario: “Guardar borrador” (si aplica). Avisos: rate limit cercano, dominio bloqueado (deshabilitar envío si aplica).
- **Qué acciones permite:** Editar asunto y cuerpo. Generar con IA → rellena campos; usuario puede editar después. Enviar → validación; envío vía API; mensaje de éxito y cierre o redirección a conversación/detalle. Guardar borrador → persistir y cerrar o quedarse.
- **Estados y variantes:** Loading al generar con IA: “Generando…” y deshabilitar envío hasta tener contenido. Error de generación IA: mensaje “No se pudo generar; redacta manualmente”. Error de envío (rate limit, SMTP): mensaje claro y no cerrar formulario para reintentar. Destinatario bloqueado: deshabilitar envío y mostrar motivo.
- **Validaciones:** Subject no vacío, ≤ 60 caracteres; body no vacío; token presente en subject al enviar. Sin placeholders sin reemplazar.
- **Permisos por rol:** Sales: enviar y guardar borrador. Otros sin permiso de envío no ven composer o ven solo lectura.

---

### Pantalla P2-4: Vista respuesta sugerida por IA

- **Qué muestra:** Texto de la respuesta sugerida por IA (suggested_reply). Explicación breve del “por qué” (opcional: resumen de intent o confianza). Botones: “Enviar”, “Editar”, “Descartar”.
- **Qué acciones permite:** Enviar → envía el texto tal cual (o tras confirmación) y actualiza el thread; cierra panel. Editar → abre Composer (P2-3) con el texto sugerido pre-rellenado. Descartar → cierra panel sin enviar; el usuario puede redactar manualmente desde P2-2.
- **Estados y variantes:** Puede mostrarse como panel lateral o modal dentro de Vista conversación (P2-2). Loading mientras se genera la sugerencia: “Generando respuesta…”. Error al generar: mensaje y opción “Redactar manualmente” (ir a P2-3).
- **Validaciones:** Misma validación que envío en P2-3 si el usuario edita.
- **Permisos por rol:** Sales: enviar, editar, descartar. IA/QA puede tener solo lectura para supervisión según matriz.

---

## 4. Navegación entre pantallas

| Origen           | Destino        | Cómo se llega                    | Vuelta (back)     |
|------------------|----------------|----------------------------------|-------------------|
| Inbox P2-1       | Conversación P2-2 | Clic en conversación             | Atrás / breadcrumb |
| Conversación P2-2 | Composer P2-3  | Clic “Responder” / “Redactar”    | Cerrar → P2-2     |
| Conversación P2-2 | Respuesta IA P2-4 | Clic en “Respuesta sugerida” / panel | Cerrar panel      |
| Respuesta IA P2-4 | Composer P2-3  | Clic “Editar”                    | Cerrar → P2-2     |
| Detalle Lead P1-3 | Composer P2-3  | Clic “Enviar email” (desde P1)   | Cerrar → P1-3     |

Flujo crítico: Inbox → Conversación → (Responder → Composer → Enviar) → vuelta a Conversación con mensaje nuevo; o Conversación → Respuesta sugerida IA → Enviar/Editar/Descartar.

---

## 5. Wireframes Penpot y checklist por pantalla

| Pantalla               | Enlace Penpot | Estado wireframe | Checklist completitud |
|------------------------|---------------|------------------|------------------------|
| Inbox general          | Pendiente     | Pendiente        | Ver abajo               |
| Vista conversación     | Pendiente     | Pendiente        | Ver abajo               |
| Composer de email      | Pendiente     | Pendiente        | Ver abajo               |
| Respuesta sugerida IA  | Pendiente     | Pendiente        | Ver abajo               |

**Checklist por pantalla:**

| Criterio                                    | P2-1 | P2-2 | P2-3 | P2-4 |
|---------------------------------------------|------|------|------|------|
| Objetivo de la pantalla definido            | [ ]  | [ ]  | [ ]  | [ ]  |
| Contenido principal descrito                | [ ]  | [ ]  | [ ]  | [ ]  |
| Acciones principales con resultado esperado  | [ ]  | [ ]  | [ ]  | [ ]  |
| Estados vacío/error/loading considerados    | [ ]  | [ ]  | [ ]  | [ ]  |
| Navegación entrada/salida documentada        | [ ]  | [ ]  | [ ]  | [ ]  |
| Permisos por rol indicados                  | [ ]  | [ ]  | [ ]  | [ ]  |
| Wireframe Penpot enlazado y revisable       | [ ]  | [ ]  | [ ]  | [ ]  |

---

## 6. Casos edge y decisiones funcionales

- **Email no identificado:** Si el thread no tiene lead asociado, mostrarlo en lista específica “Sin asignar” o en Inbox con indicador; acción “Asignar a lead” (búsqueda de lead) según specification (cola no identificados).
- **Rate limit al enviar:** Mostrar mensaje claro (“Límite diario alcanzado” o “Límite por dominio alcanzado”); deshabilitar Enviar y opción “Guardar borrador” si aplica.
- **Generación IA fallida en Composer:** No bloquear; ofrecer editor manual y mensaje “Generación no disponible; redacta manualmente”.
- **Thread muy largo:** Paginación o “Cargar más” en vista conversación; scroll al último mensaje al abrir.
- **Decisiones UX:** Diferenciación clara in/out e IA/humano en thread; CTA principal siempre “Enviar” en composer; confirmación opcional antes de “Enviar” en respuesta sugerida por IA.

---

## 7. Criterios de aceptación del entregable de diseño

- [ ] Las cuatro pantallas (Inbox, Conversación, Composer, Respuesta IA) tienen ficha completa.
- [ ] La navegación entre ellas y desde/hacia Detalle lead (P1) está documentada.
- [ ] Cada pantalla tiene referencia Penpot y tabla de checklist.
- [ ] No hay solapamiento con Pareja 1 (Kanban/Detalle como dueña), 3 (Admin) ni 4 (Config SMTP/IMAP, Secuencias).
- [ ] Producto/diseño puede validar el flujo sin leer código.
