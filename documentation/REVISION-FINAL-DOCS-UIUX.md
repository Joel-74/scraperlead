# Revisión final — Documentación funcional UI/UX por pareja

**Objetivo:** Coherencia entre los 4 documentos de área y cierre de criterios de aceptación compartidos.  
**Fecha:** 2025-02

---

## 1. Documentos revisados

| Pareja | Documento | Pantallas |
|--------|-----------|-----------|
| 1 | [pareja-1-frontend-core-leads-kanban.md](pareja-1-frontend-core-leads-kanban.md) | Listado, Kanban, Detalle lead, Timeline |
| 2 | [pareja-2-frontend-comunicacion-inbox-emails.md](pareja-2-frontend-comunicacion-inbox-emails.md) | Inbox, Conversación, Composer, Respuesta IA |
| 3 | [pareja-3-admin-operaciones.md](pareja-3-admin-operaciones.md) | Dashboard, Jobs, Discovery, Scraping, Logs |
| 4 | [pareja-4-automatizaciones-configuracion.md](pareja-4-automatizaciones-configuracion.md) | Gestión Secuencias, Editor Secuencia, Automatizaciones, Config global |

Referencia de inventario: [INVENTARIO-PANTALLAS-POR-PAREJA.md](INVENTARIO-PANTALLAS-POR-PAREJA.md). Plantilla estándar: [PLANTILLA-DOC-PAREJA.md](PLANTILLA-DOC-PAREJA.md).

---

## 2. Coherencia entre módulos

### Navegación cruzada documentada

| Origen (módulo) | Destino (módulo) | Uso |
|-----------------|------------------|-----|
| P1 Detalle lead | P2 Composer | “Enviar email” abre composer con lead en contexto |
| P1 Detalle lead | P2 Conversación | “Ver conversación” abre thread del lead |
| P2 Conversación | P1 Detalle lead | Enlace al lead asociado |
| P3 Dashboard / Discovery | P4 Configuración | “Configurar API key” / “Configurar integraciones” |
| P3 Discovery / Scraping | P1 Detalle lead | “Ver lead” desde URL o resultado |
| P4 Configuración | — | Solo Admin; resto de flujos no entra aquí desde otras áreas |

No hay solapamiento de responsabilidad: cada pantalla pertenece a una sola pareja. Las rutas sugeridas son coherentes (`/leads`, `/inbox`, `/admin/*`, `/settings/*`).

### Estados y vocabulario

- Estados del lead (NEW … LOST) y transiciones usados de forma consistente en P1 y referenciados en P2 (estado del lead en conversación), P3 (métricas, logs) y P4 (reglas).
- Actores (Admin, Sales, Ops, IA/QA) y permisos alineados con [specification.md §2](../specification.md#2-actores-y-responsabilidades) en los cuatro documentos.

---

## 3. Criterios de aceptación compartidos (DoD documental)

Cada documento de pareja cumple:

- [ ] **Objetivo por pantalla:** Cada pantalla tiene objetivo funcional claro y no ambiguo.
- [ ] **Acciones:** Cada acción de usuario está descrita con resultado esperado.
- [ ] **Navegación:** La navegación está cerrada (sin callejones) y contempla estados alternativos (vacío, error, loading).
- [ ] **Penpot:** Cada pantalla tiene sección de referencia visual (link o “Pendiente”) y tabla de checklist de completitud.
- [ ] **Sin solapamiento:** No hay cruces entre áreas de parejas.
- [ ] **Validación sin código:** Producto/diseño puede validar el flujo leyendo solo la documentación.

---

## 4. Pendientes explícitos

- **Wireframes en Penpot:** En los cuatro documentos, el “Enlace Penpot” está como “Pendiente”. Cada pareja debe sustituirlo por el enlace real al proyecto/archivo Penpot cuando lo tenga.
- **Checklist por pantalla:** Las tablas de checklist están listas para marcar (objetivo, contenido, acciones, estados, navegación, permisos, Penpot); las parejas las rellenan al cerrar cada pantalla en diseño.

---

## 5. Validación de la revisión

- Coherencia de navegación entre P1 ↔ P2 ↔ P3 ↔ P4 comprobada.
- Inventario de 17 pantallas repartidas en 4 documentos sin duplicados.
- Plantilla única aplicada en los 4 documentos (contexto, mapa, ficha, navegación, Penpot+checklist, casos edge, criterios de aceptación).
- Criterios de aceptación del entregable de diseño listados en la sección 7 de cada documento y resumidos en este archivo.
