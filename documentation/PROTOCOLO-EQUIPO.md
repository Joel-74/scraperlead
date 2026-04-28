# Protocolo interno de equipo — Scraperlead

**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach con IA  
**Equipo:** 4 parejas de programadores  
**Versión:** 1.0  
**Fecha:** 2025-02

Este documento define las reglas de trabajo por parejas, flujo Git, ramas, PRs, estructura del proyecto y despliegues para evitar conflictos y mantener un ritmo ordenado.

---

## Índice

1. [Principios y reglas de oro](#1-principios-y-reglas-de-oro)
2. [Asignación de parejas y zonas de responsabilidad](#2-asignación-de-parejas-y-zonas-de-responsabilidad)
3. [Estructura del repositorio y módulos](#3-estructura-del-repositorio-y-módulos)
4. [Flujo Git: ramas y nombres](#4-flujo-git-ramas-y-nombres)
5. [Pull Requests: reglas y plantilla](#5-pull-requests-reglas-y-plantilla)
6. [CODEOWNERS y revisión cruzada](#6-codeowners-y-revisión-cruzada)
7. [Convenciones de código y commits](#7-convenciones-de-código-y-commits)
8. [Migraciones de base de datos](#8-migraciones-de-base-de-datos)
9. [Entornos y CI/CD (Coolify)](#9-entornos-y-cicd-coolify)
10. [Tablero y tareas por pareja](#10-tablero-y-tareas-por-pareja)
11. [Ritual diario (standup)](#11-ritual-diario-standup)
12. [Permisos en GitHub](#12-permisos-en-github)
13. [Checklist de arranque por pareja](#13-checklist-de-arranque-por-pareja)
14. [Plantilla de tarea para el tablero](#14-plantilla-de-tarea-para-el-tablero)

---

## 1. Principios y reglas de oro

| # | Regla | Descripción |
|---|--------|-------------|
| 1 | **Un repo por proyecto** | Scraperlead = un único repositorio. No mezclar otros productos en este repo. |
| 2 | **Nada de push directo a `main`** | Todo el código entra por Pull Request. |
| 3 | **Todo por ramas `feature/*` (o `fix/*`)** | No trabajar nunca sobre `main` ni `develop` directamente. |
| 4 | **PR obligatorio** | Sin PR no hay merge. Sin merge no hay despliegue. |
| 5 | **Tareas pequeñas y asignadas por pareja** | Cada ítem del tablero tiene una pareja responsable; evita solapamientos. |
| 6 | **Staging y producción separadas** | `develop` → Staging (Coolify). `main` → Producción. |
| 7 | **Convenciones + lint + migraciones controladas** | ESLint, Prettier, TypeScript estricto; migraciones versionadas y no modificar las ya mergeadas. |

---

## 2. Asignación de parejas y zonas de responsabilidad

Cada pareja tiene una **zona de responsabilidad** clara para minimizar que dos parejas toquen los mismos archivos.

| Pareja | Área | Módulos / carpetas principales | Responsabilidades |
|--------|------|--------------------------------|-------------------|
| **Pareja 1** | Frontend | `apps/web/`, `packages/ui/` | UI del Kanban, formularios, vistas de leads, Inbox, diseño y componentes reutilizables. |
| **Pareja 2** | Backend / API | `apps/api/`, `packages/types/` | Rutas REST, lógica de negocio expuesta, esquema Drizzle y acceso a BD desde API. |
| **Pareja 3** | Integraciones / IA / Scraping | `services/worker/` | Workers (discovery, scraping, enriquecimiento, envío SMTP, IMAP), Serper, OpenAI, nodemailer/imapflow. |
| **Pareja 4** | DevOps / QA / Despliegues | `.github/`, `Dockerfile`, `docker-compose*.yml`, tests E2E, Coolify | CI/CD, tests de integración, despliegues, salud de entornos, documentación de infra. |

**Regla:** Si una tarea cruza dos zonas (ej. “nuevo endpoint que llama al worker”), se asigna a la pareja dueña del **cambio principal** y la otra actúa como **revisora** en el PR.

**Rotación (opcional):** Cada 1–2 sprints se puede rotar parejas entre áreas para compartir conocimiento; durante el sprint, la asignación anterior se mantiene.

---

## 3. Estructura del repositorio y módulos

Estructura objetivo del proyecto Scraperlead (alineada con [overview.md](../overview.md) y [technologias.md](technologias.md)):

```
scraperlead/
├── apps/
│   ├── web/                 # Next.js App Router (Pareja 1)
│   └── api/                 # API base Node/TS (Pareja 2)
├── services/
│   └── worker/              # Jobs/Workers (Pareja 3)
├── packages/
│   ├── config/              # tsconfig compartido
│   ├── types/               # tipos compartidos (Pareja 2)
│   └── ui/                  # componentes UI compartidos (Pareja 1)
├── drizzle/                 # Migraciones (cualquier pareja, con reglas en §8)
├── .github/                 # CI, CODEOWNERS, issue templates (Pareja 4)
├── Dockerfile
├── docker-compose.yml
├── documentation/
├── specification.md
└── overview.md
```

- **Pareja 1** trabaja sobre todo en `apps/web/` y `packages/ui/`.
- **Pareja 2** en `apps/api/` y `packages/types/`.
- **Pareja 3** en `services/worker/`.
- **Pareja 4** en `.github/`, Dockerfile, tests E2E y documentación de despliegue.

---

## 4. Flujo Git: ramas y nombres

### Ramas principales

| Rama | Uso | Protegida | Despliegue |
|------|-----|-----------|------------|
| `main` | Producción. Solo código estable y revisado. | Sí | Producción (Coolify) |
| `develop` | Integración. Aquí se fusionan las features antes de ir a `main`. | Sí (recomendado) | Staging (Coolify) |

### Ramas de trabajo (nunca push directo a main/develop)

| Prefijo | Uso | Ejemplos |
|---------|-----|----------|
| `feature/` | Nueva funcionalidad | `feature/login-oauth`, `feature/scraper-google-maps`, `feature/kanban-dnd` |
| `fix/` | Corrección de bug | `fix/email-parser-timeout`, `fix/lead-score-calculation` |
| `hotfix/` | Urgencia en producción | `hotfix/smtp-connection-crash` |
| `refactor/` | Refactor sin cambiar comportamiento | `refactor/split-discovery-worker` |
| `chore/` | Tareas de mantenimiento (deps, config) | `chore/upgrade-drizzle`, `chore/eslint-rules` |

### Regla de creación de ramas

- **Base siempre actualizada:** Crear la rama desde `develop` (o desde `main` si no usáis `develop`). Antes de abrir el PR, actualizar con `git fetch origin && git rebase origin/develop` (o merge, según acuerdo del equipo).
- **Nombre descriptivo:** `feature/descripcion-corta` en minúsculas y guiones.

### Flujo resumido

1. Crear rama desde `develop`: `git checkout develop && git pull && git checkout -b feature/nombre`.
2. Hacer commits en la rama (convención §7).
3. Push: `git push -u origin feature/nombre`.
4. Abrir PR hacia `develop` (nunca directo a `main` salvo hotfix).
5. Revisión y aprobación según CODEOWNERS.
6. Merge a `develop` → se despliega a Staging.
7. Cuando `develop` esté estable, PR de `develop` → `main` → se despliega a Producción.

**Hotfix:** Rama desde `main`: `hotfix/descripcion`. PR a `main`. Después llevar los cambios a `develop` (merge o cherry-pick).

---

## 5. Pull Requests: reglas y plantilla

### Reglas

- **1 PR = 1 funcionalidad o 1 tarea** (evitar PRs de “mil cambios”).
- **Tamaño orientativo:** &lt; 400 líneas de diff si es posible; si es mayor, valorar dividir en varios PRs.
- **Descripción clara:** qué hace, qué archivos toca, cómo probarlo (pasos).
- **Branch actualizada:** la rama del PR debe estar al día con la rama base (`develop`).
- **CI en verde:** los checks de GitHub (lint, tests) deben pasar antes del merge.

### Plantilla de descripción del PR

Usar la plantilla que se incluye en el repo (ver sección [Plantillas GitHub](#plantillas-github)) o este esquema mínimo:

```markdown
## Qué hace
- Descripción breve en 1–3 líneas.

## Archivos / áreas tocadas
- `apps/api/src/routes/leads.ts`
- `services/worker/src/index.ts`

## Cómo probarlo
1. Ejecutar discovery con query X.
2. Verificar que el lead aparece en estado SCRAPED con contactos.

## Tipo de cambio
- [ ] feature
- [ ] fix
- [ ] refactor
- [ ] chore
```

---

## 6. CODEOWNERS y revisión cruzada

### Uso de CODEOWNERS

En la raíz del repo, archivo `.github/CODEOWNERS` (ver archivo incluido en el proyecto). Asigna revisores por carpeta para que GitHub sugiera automáticamente quién debe aprobar.

- **Frontend** → Pareja 1 (o usuarios concretos).
- **Backend/API y tipos compartidos** → Pareja 2.
- **Workers e integraciones (scraper, ai, email, serper)** → Pareja 3.
- **CI, Docker, tests E2E** → Pareja 4.

### Revisión cruzada

- **Mínimo 1 aprobación** antes de merge (configurable en GitHub).
- Ideal: que revise **otra pareja** (no solo un miembro de la misma pareja), sobre todo si el PR toca interfaz entre módulos (API ↔ workers, front ↔ API).

---

## 7. Convenciones de código y commits

### Código

- **TypeScript estricto:** activado en `tsconfig.json`.
- **ESLint + Prettier:** configurados en el repo; todos los PRs deben pasar el lint.
- **Estructura de carpetas y naming:** seguir la estructura del §3; nombres en **camelCase** para variables/funciones; **PascalCase** para componentes y tipos.
- **Imports:** orden consistente (por ejemplo: externos → internos → relativos); sin imports circulares.

### Commits (Conventional Commits recomendado)

Formato: `tipo(ámbito opcional): descripción en minúsculas`.

| Tipo | Uso |
|------|-----|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `refactor` | Refactor sin cambiar comportamiento observable |
| `chore` | Mantenimiento (deps, config, scripts) |
| `docs` | Solo documentación |
| `test` | Añadir o cambiar tests |

Ejemplos:

- `feat(api): añade endpoint POST /leads/import`
- `fix(scraper): corrige parseo de teléfonos con libphonenumber`
- `refactor(workers): separa servicio de discovery en módulo serper`
- `chore(deps): actualiza Drizzle a 0.30`

---

## 8. Migraciones de base de datos

- **Herramienta:** Drizzle ORM (según [technologias.md](technologias.md)).
- **Ubicación:** carpeta `drizzle/` (o la que use el proyecto) con migraciones versionadas.
- **Naming:** `YYYYMMDD_descripcion_corta.sql` o el formato que use Drizzle (ej. `20260225_create_leads_table`, `20260225_add_status_to_conversations`).

### Reglas

1. **Nunca modificar una migración ya mergeada.** Si hay que corregir algo, crear una **nueva** migración (alter table, etc.).
2. Una sola migración por PR cuando toque BD; descripción en el PR de qué tablas/campos afecta.
3. Revisar que las migraciones sean reversibles o documentar si no lo son (ej. drop column).

Así se evita que dos parejas modifiquen el mismo archivo de migración y se rompa el historial.

---

## 9. Entornos y CI/CD (Coolify)

### Entornos

| Rama | Entorno | URL (ejemplo) | Uso |
|------|---------|----------------|------|
| `main` | Producción | `https://app.scraperlead.com` | Solo releases estables. |
| `develop` | Staging | `https://staging.scraperlead.com` | Integración y pruebas antes de producción. |
| `feature/*` | (Opcional) Preview | Por configuración Coolify | Solo si el equipo decide tener previews por rama. |

### Regla de despliegue

- **Merge a `develop`** → despliegue automático (o manual según configuración) a **Staging**.
- **Merge a `main`** → despliegue a **Producción**.

No desplegar a producción desde ramas de feature; todo pasa por `develop` y luego por `main`.

### Checklist de despliegue en Coolify

Ver sección [Checklist de despliegue Coolify](#checklist-de-despliegue-coolify) más abajo y el archivo `documentation/CHECKLIST-DESPLIEGUE-COOLIFY.md`.

---

## 10. Tablero y tareas por pareja

### Tablero único (Kanban)

Usar **GitHub Projects** / Linear / Trello con columnas mínimas:

| Columna | Uso |
|---------|-----|
| **Backlog** | Ideas y tareas no priorizadas. |
| **Ready** | Tareas listas para que una pareja las tome (refinadas, sin dependencias bloqueantes). |
| **In Progress** | Alguien está trabajando. |
| **Review** | PR abierto, pendiente de revisión. |
| **Testing** | En Staging para validar. |
| **Done** | Completado y en rama base. |

### Por cada tarea

- **Responsable:** pareja (o persona) asignada.
- **Prioridad:** P0 / P1 / P2 / P3 (o equivalente).
- **Módulo / epic:** Discovery, Scraping, Kanban, API, IA, DevOps, etc.
- **Estimación:** opcional (XS, S, M, L, XL en story points).
- **Dependencias:** enlace a otra tarea o epic si aplica.

Así se evita que dos parejas cojan la misma tarea o que trabajen en archivos que se pisen. Las tareas del backlog ya priorizado están en [jira-linear-backlog.md](jira-linear-backlog.md).

---

## 11. Ritual diario (standup)

**Duración:** 10–15 minutos.  
**Formato:** cada pareja (o cada persona) responde:

1. **Qué hizo ayer** (en qué tarea/rama).
2. **Qué hará hoy** (tarea concreta).
3. **Bloqueos** (dependencia de otra pareja, duda técnica, entorno caído).

Con esto se detectan duplicidades, dos parejas tocando lo mismo y bloqueos técnicos de forma rápida.

---

## 12. Permisos en GitHub

### Ramas protegidas

- **`main`:**
  - No permitir push directo.
  - Merge solo por Pull Request.
  - Mínimo 1 aprobación.
  - Checks de CI obligatorios (lint, test).
  - No permitir bypass (o solo para admins en emergencias).
- **`develop`:** mismas reglas que `main` (recomendado).

### Equipos

- Crear equipos por proyecto o por área (Frontend, Backend, Integraciones, DevOps) y asignar permisos de *write* al repo; *maintain* solo para leads o DevOps.

---

## 13. Checklist de arranque por pareja

Cada pareja, el primer día (o al incorporarse al repo), debe:

- [ ] Clonar el repo y tener acceso (lectura/escritura).
- [ ] Tener Node 20+ y pnpm instalados; ejecutar `pnpm install`.
- [ ] Copiar `.env.example` a `.env` y rellenar variables locales (sin subir `.env`).
- [ ] Leer `overview.md`, `specification.md` (al menos índices) y este `PROTOCOLO-EQUIPO.md`.
- [ ] Saber en qué rama base se trabaja (`develop` o `main`) y no hacer push a ramas protegidas.
- [ ] Conocer la zona de responsabilidad de su pareja (§2) y la estructura de carpetas (§3).
- [ ] Tener acceso al tablero (GitHub Projects / Linear / Trello) y a Staging si existe.
- [ ] Configurar pre-commit o pre-push con lint (opcional pero recomendado).

---

## 14. Plantilla de tarea para el tablero

Al crear una tarea en el tablero, usar (o adaptar) esta plantilla:

```markdown
## Título
[Ej: Crear endpoint POST /leads/import]

## Descripción
Breve contexto y qué se debe lograr.

## Criterios de aceptación
- [ ] Criterio 1
- [ ] Criterio 2

## Responsable
Pareja X (Frontend / Backend / Integraciones / DevOps)

## Prioridad
P0 | P1 | P2 | P3

## Estimación
XS | S | M | L | XL

## Dependencias
- Tarea / Epic Y

## Archivos / módulos afectados
- apps/api/...
- services/worker/...
```

---

## Checklist de despliegue Coolify

- [ ] **Pre-merge:** CI en verde (lint, tests), PR aprobado, rama actualizada con `develop`.
- [ ] **Staging:** Tras merge a `develop`, comprobar que el despliegue en Coolify (Staging) termina correctamente.
- [ ] **Variables de entorno:** Staging y Producción tienen sus propias env vars en Coolify; no usar `.env` de producción en Staging.
- [ ] **Base de datos:** Migraciones aplicadas en el pipeline o manualmente en el orden correcto; no ejecutar migraciones destructivas sin backup.
- [ ] **Producción:** Solo desplegar a producción desde `main`; tras el deploy, verificar health check o una ruta básica.
- [ ] **Rollback:** Tener claro cómo volver a la revisión anterior en Coolify si algo falla.

---

## Plantillas GitHub

Se recomienda añadir en el repo:

- **Pull Request template:** `.github/PULL_REQUEST_TEMPLATE.md` con la plantilla del §5.
- **Issue template (opcional):** para bugs o features con campos: descripción, pasos, criterios de aceptación, responsable.

---

## Resumen operativo (recordatorio)

1. Un repo por proyecto (Scraperlead = este repo).
2. Nada de push a `main` (y a `develop` si está protegida).
3. Todo por ramas `feature/*` o `fix/*`.
4. PR obligatorio con descripción y revisión.
5. Tareas pequeñas y asignadas por pareja; tablero actualizado.
6. Staging y producción separadas en Coolify; despliegue solo desde `develop` y `main`.
7. Convenciones + lint + migraciones controladas; CODEOWNERS para revisión por zona.

---

**Documentación relacionada**

- [overview.md](../overview.md) – Arquitectura y modelo de datos
- [specification.md](../specification.md) – Especificación funcional
- [jira-linear-backlog.md](jira-linear-backlog.md) – Backlog priorizado por épicas
- [technologias.md](technologias.md) – Stack y justificación
