# Automatizaciones + Configuración — Documentación funcional UI/UX

**Pareja:** 4  
**Área asignada:** Secuencias, reglas y configuración técnica  
**Versión:** 1.0  
**Fecha:** 2025-02

Referencias: [specification.md](../specification.md) · [overview.md](../overview.md) · [TAREAS-POR-PAREJA.md](TAREAS-POR-PAREJA.md) · [INVENTARIO-PANTALLAS-POR-PAREJA.md](INVENTARIO-PANTALLAS-POR-PAREJA.md)

---

## 1. Contexto del módulo y objetivo

- **Objetivo del módulo:** Permitir configurar secuencias de follow-up (pasos, delays, condiciones), reglas de automatización (If/Then, activadores, acciones) y la configuración global del sistema (SMTP, IMAP, API Keys como Serper e IA, límites de envío, idiomas/zonas horarias). El usuario define *qué* hace el sistema de forma automática y con qué parámetros técnicos.
- **Responsabilidad de la pareja:** Diseñar todas las pantallas de gestión de secuencias (lista y editor), automatizaciones/reglas y configuración global. No incluye la UI de Kanban/detalle de lead (Pareja 1), inbox/composer (Pareja 2), ni el panel de jobs/logs operativos (Pareja 3).
- **Actores principales:** Admin (configuración global, API keys, rate limits); Sales (secuencias y reglas de follow-up según [specification.md §2](../specification.md#2-actores-y-responsabilidades)).

---

## 2. Mapa de pantallas del módulo

| ID   | Pantalla                 | Descripción breve                                                                 | Ruta sugerida          |
|------|--------------------------|------------------------------------------------------------------------------------|------------------------|
| P4-1 | Gestión de Secuencias   | Lista de secuencias; crear / editar; pasos con delays; condiciones                 | `/settings/sequences`  |
| P4-2 | Editor de Secuencia      | Pasos visuales; delays; email asociado; condición de parada                        | `/settings/sequences/[id]` |
| P4-3 | Automatizaciones / Reglas| If/Then; activadores; acciones; prioridades                                        | `/settings/automations` |
| P4-4 | Configuración global     | SMTP; IMAP; API Keys (Serper, IA); límites de envío; idiomas/zonas horarias        | `/settings`            |

---

## 3. Ficha por pantalla

### Pantalla P4-1: Gestión de Secuencias

- **Qué muestra:** Listado de secuencias: nombre, estado (activa/inactiva), número de pasos, última modificación. Botón “Nueva secuencia”. Por cada fila: editar, activar/desactivar, duplicar (opcional), eliminar (con confirmación).
- **Qué acciones permite:** Crear secuencia → abre Editor (P4-2) en modo nuevo. Editar → abre Editor con la secuencia cargada. Activar/Desactivar → toggle active; mensaje de confirmación si hay leads en esa secuencia. Eliminar → solo si no hay leads asignados (o marcar como inactiva y ocultar); confirmación.
- **Estados y variantes:** Sin secuencias: “Crea tu primera secuencia” y CTA. Secuencia desactivada: indicador visual (badge “Inactiva”). Loading: skeleton.
- **Validaciones:** No eliminar secuencia con lead_sequence_state activo (o bloquear y mostrar mensaje).
- **Permisos por rol:** Sales: crear, editar, activar/desactivar propias. Admin: todas. Ops/IA/QA: solo lectura si aplica.

---

### Pantalla P4-2: Editor de Secuencia

- **Qué muestra:** Nombre de la secuencia. Lista de pasos en orden: cada paso con order, delay_hours (ej. 72h, 120h), subject_template (o “Generar con IA”), body_template (texto o “Generar con IA”). Condición de parada: ej. “Al recibir respuesta” (siempre según spec). Opción “Añadir paso”. Botones: Guardar, Activar/Desactivar, Cancelar.
- **Qué acciones permite:** Añadir paso → nueva fila con delay y contenido por defecto. Editar paso: cambiar delay, subject, body, generate_with_ai. Reordenar pasos (drag & drop o flechas). Eliminar paso (confirmación). Guardar → validación y persistencia; mensaje éxito/error. Activar/Desactivar secuencia. Cancelar → volver a P4-1 sin guardar (confirmar si hay cambios).
- **Estados y variantes:** Secuencia nueva: sin pasos; mensaje “Añade al menos un paso”. Paso con generate_with_ia=true: body_template opcional o deshabilitado. Validación: delays > 0; al menos un paso.
- **Validaciones:** order único y consecutivo; delay_hours numérico positivo; subject no vacío si no es “generar con IA”. Campos según [specification.md §12](../specification.md#12-secuencias-y-follow-ups).
- **Permisos por rol:** Sales: editar secuencias. Admin: todas.

---

### Pantalla P4-3: Automatizaciones / Reglas

- **Qué muestra:** Listado de reglas: nombre, activador (ej. “Lead en WAITING_REPLY 72h sin respuesta”), acción (ej. “Enviar follow-up paso 1”), prioridad, estado (activa/inactiva). Botón “Nueva regla”.
- **Qué acciones permite:** Crear regla → formulario o wizard: elegir activador (evento o condición), elegir acción, prioridad. Editar/Desactivar/Eliminar regla. Orden de prioridad (si varias reglas aplican): drag & drop o número.
- **Estados y variantes:** Sin reglas: “Las secuencias envían follow-ups por defecto; añade reglas para excepciones”. Reglas en conflicto: advertencia si dos reglas con mismo activador y distinta acción (opcional).
- **Validaciones:** Activador y acción compatibles; prioridad única o coherente.
- **Permisos por rol:** Sales: crear/editar reglas de follow-up y clasificación. Admin: reglas globales (rate limit, escalado). IA/QA: solo lectura para supervisión según matriz.

---

### Pantalla P4-4: Configuración global

- **Qué muestra:** Secciones: SMTP (host, puerto, usuario, contraseña enmascarada; botón “Probar conexión”), IMAP (igual patrón), API Keys: Serper (campo API key), IA (OpenAI u otro; API key). Límites: rate limit por dominio (N emails/día), rate limit global diario. Idiomas / zonas horarias: selector de idioma por defecto, zona horaria para programación. Cada sección con guardar independiente o “Guardar todo”.
- **Qué acciones permite:** Editar campos y Guardar → persistencia vía API. Probar conexión SMTP/IMAP → feedback éxito/error sin guardar necesariamente. Probar Serper (opcional): búsqueda de prueba. Las API keys no se muestran en claro tras guardar (solo “••••••” o “Configurado”).
- **Estados y variantes:** No configurado: mensaje “Configura SMTP para enviar emails” y enlace. Error de prueba: mensaje claro (credenciales incorrectas, puerto cerrado, etc.). Loading al probar: “Comprobando conexión…”.
- **Validaciones:** Puertos numéricos; host no vacío; API key no vacía al guardar. Rate limits numéricos positivos.
- **Permisos por rol:** Solo Admin: configuración global. Sales/Ops/IA/QA: sin acceso.

---

## 4. Navegación entre pantallas

| Origen          | Destino        | Cómo se llega              | Vuelta (back)   |
|----------------|----------------|----------------------------|-----------------|
| Gestión P4-1    | Editor P4-2    | Crear / Editar secuencia    | Cancelar / Guardar → P4-1 |
| Settings (menú) | Secuencias P4-1 | Menú “Secuencias”          | Menú            |
| Settings (menú) | Automatizaciones P4-3 | Menú “Automatizaciones” | Menú            |
| Settings (menú) | Config global P4-4 | Menú “Configuración” / “General” | Menú            |
| Admin Dashboard P3-1 | Config P4-4   | Enlace “Configurar integraciones” | Atrás a P3-1    |

Flujo típico: Configuración global (Admin) → SMTP/IMAP/Serper/IA y límites; Secuencias (Sales) → lista → Editor → guardar; Automatizaciones → reglas If/Then.

---

## 5. Wireframes Penpot y checklist por pantalla

| Pantalla               | Enlace Penpot | Estado wireframe | Checklist completitud |
|------------------------|---------------|------------------|------------------------|
| Gestión de Secuencias  | Pendiente     | Pendiente        | Ver abajo              |
| Editor de Secuencia    | Pendiente     | Pendiente        | Ver abajo              |
| Automatizaciones/Reglas| Pendiente     | Pendiente        | Ver abajo              |
| Configuración global   | Pendiente     | Pendiente        | Ver abajo              |

**Checklist por pantalla:**

| Criterio                                    | P4-1 | P4-2 | P4-3 | P4-4 |
|---------------------------------------------|------|------|------|------|
| Objetivo de la pantalla definido            | [ ]  | [ ]  | [ ]  | [ ]  |
| Contenido principal descrito                | [ ]  | [ ]  | [ ]  | [ ]  |
| Acciones principales con resultado esperado | [ ]  | [ ]  | [ ]  | [ ]  |
| Estados vacío/error/loading considerados    | [ ]  | [ ]  | [ ]  | [ ]  |
| Navegación entrada/salida documentada       | [ ]  | [ ]  | [ ]  | [ ]  |
| Permisos por rol indicados                  | [ ]  | [ ]  | [ ]  | [ ]  |
| Wireframe Penpot enlazado y revisable      | [ ]  | [ ]  | [ ]  | [ ]  |

---

## 6. Casos edge y decisiones funcionales

- **Secuencia con leads asignados:** Al desactivar, mostrar “X leads están en esta secuencia; dejarán de recibir follow-ups”. No permitir eliminar si hay lead_sequence_state activo; ofrecer “Desactivar” en su lugar.
- **Probar conexión sin guardar:** El usuario puede probar SMTP/IMAP con valores actuales o temporales; el resultado no implica guardar. Si falla, mensaje claro (auth, red, puerto).
- **API key inválida (Serper/IA):** En Admin/Discovery (P3) y aquí, mensaje “Comprueba la API key en Configuración”. En Configuración, al guardar key inválida, la prueba posterior puede fallar; mostrar “Guardado; la próxima ejecución puede fallar si la key no es válida” o permitir “Probar” tras guardar.
- **Reglas con prioridad:** Si varias reglas aplican al mismo evento, ejecutar por prioridad (número menor = mayor prioridad); en UI dejar claro el orden.
- **Decisiones UX:** Editor de secuencia con pasos visuales y delays editables en línea; configuración global agrupada por integración (SMTP, IMAP, Serper, IA, Límites, General).

---

## 7. Criterios de aceptación del entregable de diseño

- [ ] Las cuatro pantallas (Gestión Secuencias, Editor Secuencia, Automatizaciones, Config global) tienen ficha completa.
- [ ] La navegación entre ellas y el enlace desde Admin (P3) a Configuración están documentados.
- [ ] Cada pantalla tiene referencia Penpot y tabla de checklist.
- [ ] No hay solapamiento con Pareja 1 (Leads/Kanban), 2 (Inbox/Composer) ni 3 (Jobs/Discovery/Scraping/Logs como pantallas de monitorización).
- [ ] Producto/diseño puede validar el comportamiento de secuencias y configuración sin leer código.
