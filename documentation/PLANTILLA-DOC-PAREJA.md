# [NOMBRE DEL MÓDULO] — Documentación funcional UI/UX

**Pareja:** [Número y nombre]  
**Área asignada:** [Descripción breve]  
**Versión:** 1.0  
**Fecha:** 2025-02

Referencias: [specification.md](../specification.md) · [overview.md](../overview.md) · [TAREAS-POR-PAREJA.md](TAREAS-POR-PAREJA.md)

---

## 1. Contexto del módulo y objetivo

- **Objetivo del módulo:** [Qué problema resuelve y para qué usuario.]
- **Responsabilidad de la pareja:** [Alcance funcional y límites; qué NO incluye.]
- **Actores principales:** [Roles que usan estas pantallas según specification.md.]

---

## 2. Mapa de pantallas del módulo

| ID | Pantalla | Descripción breve | Ruta sugerida |
|----|----------|-------------------|---------------|
| P-01 | [Nombre] | [Una línea] | `/ruta` |
| … | … | … | … |

Diagrama de relación entre pantallas (opcional): esquema o lista de flujos principales.

---

## 3. Ficha por pantalla

Para cada pantalla del mapa:

### Pantalla [ID]: [Nombre]

- **Qué muestra:** Contenido principal, datos mostrados, estados vacío/loading/error.
- **Qué acciones permite:** Botones, enlaces, formularios; resultado esperado de cada uno.
- **Estados y variantes:** Ej. filtros aplicados, permisos por rol, datos inexistentes.
- **Validaciones:** Campos obligatorios, formatos, mensajes de error.
- **Permisos por rol:** Quién puede ver/actuar (Admin, Sales, Ops, IA/QA según specification).

---

## 4. Navegación entre pantallas

| Origen | Destino | Cómo se llega (CTA / acción) | Vuelta (back) |
|--------|---------|------------------------------|---------------|
| [Pantalla A] | [Pantalla B] | [Clic en X / enviar formulario] | [Atrás / breadcrumb] |
| … | … | … | … |

Flujos críticos descritos en 1–2 frases (ej. “Enviar email → Composer → confirmación → vuelta a Detalle lead”).

---

## 5. Wireframes Penpot y checklist por pantalla

Para cada pantalla:

| Pantalla | Enlace Penpot | Estado wireframe | Checklist completitud |
|----------|---------------|------------------|------------------------|
| [Nombre] | [URL o «Pendiente»] | Pendiente / En progreso / Listo | Ver tabla siguiente |

**Checklist por pantalla (marcar cuando aplique):**

- [ ] Objetivo de la pantalla definido
- [ ] Contenido principal descrito (qué se muestra)
- [ ] Acciones principales listadas con resultado esperado
- [ ] Estados vacío/error/loading considerados
- [ ] Navegación entrada/salida documentada
- [ ] Permisos por rol indicados
- [ ] Wireframe en Penpot enlazado y revisable

---

## 6. Casos edge y decisiones funcionales

- **Casos edge:** Situaciones límite (sin datos, timeout, permisos insuficientes, transición no permitida).
- **Decisiones UX:** Criterios tomados (prioridad visual, jerarquía, mensajes de error, acciones bloqueantes).

---

## 7. Criterios de aceptación del entregable de diseño

- [ ] Todas las pantallas del mapa tienen ficha completa.
- [ ] La navegación está cerrada (sin callejones sin salida).
- [ ] Cada pantalla tiene referencia Penpot y checklist rellenado.
- [ ] No hay solapamiento con otras áreas de parejas.
- [ ] Producto/diseño puede validar el flujo sin leer código.

---

*Documento generado según el plan de documentación UI/UX (3 días).*
