# Tecnologías del proyecto: especificación y justificación

**Documento:** Stack tecnológico detallado y razones de elección  
**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach Automático con IA  
**Versión:** 1.0  
**Fecha:** 2025-02

---

## Índice

1. [Resumen del stack](#1-resumen-del-stack)
2. [Lenguajes y runtime](#2-lenguajes-y-runtime)
3. [Framework full-stack](#3-framework-full-stack)
4. [Frontend: UI y estilos](#4-frontend-ui-y-estilos)
5. [Base de datos y ORM](#5-base-de-datos-y-orm)
6. [Scraping y extracción de datos](#6-scraping-y-extracción-de-datos)
7. [Email (SMTP e IMAP)](#7-email-smtp-e-imap)
8. [Inteligencia artificial](#8-inteligencia-artificial)
9. [Cola de jobs y workers](#9-cola-de-jobs-y-workers)
10. [Integraciones externas](#10-integraciones-externas)
11. [Herramientas de desarrollo](#11-herramientas-de-desarrollo)
12. [Alternativas consideradas](#12-alternativas-consideradas)

---

## 1. Resumen del stack

| Categoría | Tecnología | Función principal |
|-----------|------------|-------------------|
| Runtime | Node.js 20+ | Ejecución de JavaScript/TypeScript en servidor |
| Lenguaje | TypeScript | Tipado estático, seguridad en desarrollo |
| Framework | Next.js 15 (App Router) | Frontend + API unificados, SSR, rutas |
| UI | React 19, Tailwind CSS, shadcn/ui | Componentes, estilos, diseño sistema |
| Drag & Drop | @dnd-kit | Kanban arrastrar y soltar |
| Base de datos | PostgreSQL 15+ | Persistencia relacional |
| ORM | Drizzle ORM | Acceso a BD con type-safety |
| Scraping HTML | Cheerio | Parseo rápido de HTML estático |
| Scraping JS | Playwright | Páginas con JavaScript pesado |
| Validación | validator, libphonenumber-js | Emails y teléfonos |
| SMTP | nodemailer | Envío de emails |
| IMAP | imapflow | Lectura de buzón |
| Parseo email | mailparser | Headers y cuerpo MIME |
| IA | OpenAI API (GPT-4o-mini) | Enriquecimiento, emails, clasificación |
| Jobs | pg-boss | Cola de tareas basada en PostgreSQL |

---

## 2. Lenguajes y runtime

### TypeScript

**Qué es:** Superset de JavaScript con tipado estático.

**Por qué:**
- Detecta errores en tiempo de compilación (tipos incorrectos, propiedades inexistentes).
- Autocompletado y documentación implícita en el IDE.
- Refactoring más seguro en proyectos con muchas entidades (leads, contactos, emails).
- Contratos claros entre módulos (Discovery, Scraping, IA, SMTP).
- Drizzle y muchos paquetes tienen excelente soporte TypeScript.

**Versión recomendada:** 5.x (strict mode activado).

**Alternativas descartadas:**
- JavaScript puro: menos seguridad y mantenibilidad.
- Otros lenguajes (Python, Go): el ecosistema Node.js encaja mejor con Next.js, scrapers y colas en un solo stack.

---

### Node.js

**Qué es:** Runtime de JavaScript fuera del navegador.

**Por qué:**
- Mismo lenguaje en frontend y backend; compartir tipos y utilidades.
- Ecosistema muy maduro para scraping (Cheerio, Playwright), email (nodemailer, imapflow) y HTTP.
- Ejecución asíncrona eficiente para I/O (APIs, BD, scraping).
- Next.js y las herramientas del proyecto están diseñadas para Node.

**Versión recomendada:** Node.js 20 LTS o superior (soporte hasta 2026).

---

## 3. Framework full-stack

### Next.js (App Router)

**Qué es:** Framework React para aplicaciones full-stack con SSR, rutas basadas en archivos y API Routes.

**Por qué:**
- Unifica frontend y backend en un solo proyecto; despliegue sencillo.
- App Router: rutas anidadas, layouts, loading y error boundaries.
- API Routes (Route Handlers) para orquestar workers, Serper, OpenAI, BD.
- SSR/SSG opcionales para páginas con contenido dinámico.
- Optimizaciones automáticas (bundling, code splitting, imágenes).
- Amplia adopción, documentación y comunidad.

**Versión recomendada:** Next.js 15.x.

**Por qué App Router y no Pages Router:**
- App Router es la evolución oficial; mejor soporte de server components y streaming.
- Estructura más clara para proyectos medianos/grandes.

---

### React

**Qué es:** Librería para construir interfaces de usuario mediante componentes.

**Por qué:**
- Integración nativa con Next.js.
- Modelo de componentes reutilizables (cards del Kanban, formularios, modales).
- Estado local y hooks para UI interactiva.
- Ecosistema rico (shadcn, @dnd-kit, etc.).

**Versión recomendada:** React 19 (compatible con Next.js 15).

---

## 4. Frontend: UI y estilos

### Tailwind CSS

**Qué es:** Framework de utilidades CSS (clases como `flex`, `p-4`, `text-blue-600`).

**Por qué:**
- Desarrollo rápido sin salir del HTML/JSX.
- Consistencia visual mediante design tokens.
- Tamaño de bundle optimizado (PurgeCSS integrado).
- Responsive fácil (`md:`, `lg:`).
- Encaja con shadcn/ui.

**Alternativas descartadas:**
- CSS Modules: más verboso para prototipado rápido.
- Styled Components: runtime adicional, complejidad innecesaria para este proyecto.

---

### shadcn/ui

**Qué es:** Colección de componentes React basados en Radix UI y Tailwind, copiados al proyecto (no dependencia npm).

**Por qué:**
- Componentes accesibles (Radix).
- Personalizables (código en tu repo).
- Sin vendor lock-in.
- Controles habituales: Button, Card, Dialog, Input, Select, Table, etc.
- Estética neutra y profesional.

**Componentes útiles para el proyecto:** Card (Kanban), Dialog (detalle lead), Table (lista leads), Form (queries, secuencias), DropdownMenu, Toast.

---

### @dnd-kit

**Qué es:** Librería de drag & drop para React, moderna y accesible.

**Por qué:**
- Diseñada para listas y tableros (Kanban).
- Soporta múltiples contenedores (columnas).
- Accesibilidad (teclado, screen readers).
- Ligera y mantenida.
- Integra bien con Tailwind y shadcn.

**Alternativas descartadas:**
- react-beautiful-dnd: sin mantenimiento activo.
- react-dnd: más compleja de configurar para Kanban.

---

## 5. Base de datos y ORM

### PostgreSQL

**Qué es:** Base de datos relacional open source.

**Por qué:**
- ACID, integridad referencial (leads → contacts, threads → messages).
- JSON/JSONB para campos flexibles (personalization_points, steps de secuencias).
- Índices y full-text search si se necesita búsqueda avanzada.
- pg-boss usa PostgreSQL como backend; evita Redis u otra infra extra.
- Escala bien para el volumen previsto (miles de leads, decenas de miles de mensajes).
- Muy documentado y con buen soporte en hosting (Neon, Supabase, Railway, etc.).

**Versión recomendada:** PostgreSQL 15 o superior.

**Alternativas descartadas:**
- MySQL: PostgreSQL ofrece mejor manejo de JSON y estándares SQL.
- MongoDB: modelo relacional encaja mejor (leads, contactos, threads, mensajes).
- SQLite: no adecuado para jobs distribuidos ni concurrencia elevada.

---

### Drizzle ORM

**Qué es:** ORM ligero y type-safe para TypeScript/JavaScript.

**Por qué:**
- Tipado fuerte: esquema como código, queries con autocompletado.
- SQL cercano: sin “magia” oculta; las queries se traducen de forma predecible.
- Migraciones como código; integrable con flujos de CI/CD.
- Rendimiento bueno y control sobre las queries generadas.
- Menos overhead que Sequelize o TypeORM.

**Alternativas descartadas:**
- Prisma: más “mágico” y con capa más pesada; Drizzle es más explícito.
- TypeORM: histórico de problemas de tipos y rendimiento.
- SQL puro (pg): más verboso y sin type-safety integrado.

---

## 6. Scraping y extracción de datos

### Cheerio

**Qué es:** Implementación de jQuery para Node.js; parsea HTML y permite selección por selectores.

**Por qué:**
- Muy rápida (no ejecuta JavaScript).
- API familiar (selectores CSS, `.text()`, `.attr()`).
- Ideal para páginas estáticas (contacto, impressum, about).
- Bajo consumo de recursos.
- Extracción directa de texto, emails y teléfonos sin navegador real.

**Uso en el proyecto:** Primera estrategia de scraping. Si falla o el HTML está vacío, se usa Playwright como fallback.

---

### Playwright

**Qué es:** Herramienta de automatización de navegadores (Chromium, Firefox, WebKit).

**Por qué:**
- Ejecuta JavaScript; necesario para SPAs y páginas dinámicas.
- API moderna (async/await) y buena documentación.
- Modo headless para servidores.
- Manejo de timeouts, esperas y capturas de errores.
- Un solo stack para scraping “difícil”.

**Uso en el proyecto:** Fallback cuando Cheerio no obtiene contenido útil o la página depende de JS.

**Alternativas descartadas:**
- Puppeteer: solo Chromium; Playwright es más flexible.
- Selenium: más pesado y complejo de configurar.

---

### validator

**Qué es:** Librería para validar y sanear strings (emails, URLs, etc.).

**Por qué:**
- `isEmail()` fiable para filtrar falsos positivos.
- Validación de dominios y formatos estándar.
- Ligera y sin dependencias.
- Evita guardar emails inválidos o basura.

---

### libphonenumber-js

**Qué es:** Port de libphonenumber de Google para parsear y normalizar teléfonos.

**Por qué:**
- Detecta país, formato E.164 y validez.
- Normalización para almacenar y comparar.
- Maneja distintos formatos (internacional, local, con/sin prefijo).
- Reduce duplicados y errores de formato.

---

## 7. Email (SMTP e IMAP)

### nodemailer

**Qué es:** Cliente SMTP para Node.js; envía emails.

**Por qué:**
- Estándar de facto en Node.js.
- Soporta SMTP, OAuth2, TLS.
- Fácil de integrar con cualquier proveedor (Gmail, SendGrid, propio).
- Transports personalizables.
- Devuelve Message-ID y estado de envío.

---

### imapflow

**Qué es:** Cliente IMAP para Node.js; lee buzones de correo.

**Por qué:**
- API async moderna.
- Soporta IMAP IDLE (opcional para polling eficiente).
- Búsquedas por UID, fecha, flags.
- Parseo de estructura de mensajes.
- Mantenido y estable.

**Alternativas descartadas:**
- node-imap: menos mantenido.
- Oficina Graph API: añade complejidad; IMAP es más universal.

---

### mailparser

**Qué es:** Parser de mensajes MIME (headers + cuerpo).

**Por qué:**
- Extrae From, To, Subject, Message-ID, In-Reply-To, References.
- Decodifica body (text/plain, text/html) y adjuntos.
- Maneja charset y encoding.
- Compatible con streams para mensajes grandes.
- Imprescindible para asociar respuestas a leads.

---

## 8. Inteligencia artificial

### OpenAI API (GPT-4o-mini)

**Qué es:** API de modelos de lenguaje de OpenAI; GPT-4o-mini es un modelo rápido y económico.

**Por qué:**
- Buen equilibrio coste/calidad para enriquecimiento, generación de emails y clasificación.
- JSON mode para respuestas estructuradas.
- Funciones (function calling) si se quieren acciones más complejas.
- Latencia aceptable para flujos asíncronos.
- Documentación y ejemplos abundantes.

**Uso en el proyecto:**
- Enriquecimiento: perfil de empresa (summary, niche, pain_points, etc.).
- Generación de emails: subject, body, cta personalizados.
- Clasificación de respuestas: intent (interested, not_interested, etc.) y next_action.

**Configuración recomendada:**
- Temperature: 0.3 (enriquecimiento/clasificación), 0.5 (emails).
- Max tokens: 1024 (enriquecimiento), 512 (emails), 256 (clasificación).
- JSON mode: activado donde el proveedor lo permita.

**Alternativas consideradas:**
- GPT-4o: más capaz pero más caro; reservable para casos delicados.
- Claude, Gemini: posibles alternativas con APIs similares si se prioriza diversificación.
- Modelos locales (Llama, etc.): más complejidad operativa; no prioridad para MVP.

---

## 9. Cola de jobs y workers

### pg-boss

**Qué es:** Cola de jobs persistente que usa PostgreSQL como backend.

**Por qué:**
- No requiere Redis ni otra infra adicional.
- Jobs persistentes; superviven a reinicios.
- Reintentos, delays, cron y singleton.
- Transacciones con la BD; consistencia fácil.
- Idempotencia y locks para evitar duplicados.
- Adecuado para discovery, scraping, enriquecimiento, envío, IMAP y scheduler.

**Características usadas:**
- `send()` para encolar jobs.
- `work()` para procesar workers.
- `schedule()` para jobs recurrentes (IMAP poll, scheduler de secuencias).
- Reintentos con backoff en caso de fallo transitorio.

**Alternativa futura:** BullMQ + Redis si se necesita mayor throughput o características específicas de Redis.

---

## 10. Integraciones externas

### Serper.dev

**Qué es:** API que devuelve resultados de búsqueda de Google.

**Por qué:**
- Evita scraping directo de Google (ToS, bloqueos).
- API simple (POST con query).
- Respuesta JSON con URLs, títulos y snippets.
- Planes de pago claros.
- Adecuado para discovery de URLs candidatas.

**Uso:** Sustituir búsquedas manuales; obtener URLs para scraping posterior.

---

### Proveedor SMTP

**Opciones típicas:** Gmail (con app password), SendGrid, Mailgun, Amazon SES, servidor propio.

**Criterios:**
- Deliverability (evitar spam).
- Límites y rate limits conocidos.
- Soporte de logging y webhooks (opcional).
- Coste ajustado al volumen.

---

### Proveedor IMAP

**Opciones:** Gmail, Outlook, servidor propio (Dovecot, etc.).

**Criterios:**
- IMAP habilitado.
- Acceso seguro (TLS).
- Capacidad de búsqueda por UID/range para idempotencia.

---

## 11. Herramientas de desarrollo

### Git

Control de versiones; flujo de branching según convención del equipo.

### pnpm (recomendado)

Gestor de paquetes más rápido y eficiente en disco que npm; workspace support para monorepos.

### ESLint + Prettier

Linting y formato de código; configuraciones compartidas para TypeScript y React.

### Vitest o Jest

Tests unitarios y de integración; cobertura en lógica crítica (scoring, identificación de leads, validaciones).

### Drizzle Kit

Migraciones y gestión del esquema de BD; `drizzle-kit generate`, `drizzle-kit push`.

---

## 12. Alternativas consideradas

| Necesidad | Elegido | Alternativa | Razón de descarte |
|-----------|---------|-------------|-------------------|
| Lenguaje | TypeScript | JavaScript | Menos type-safety y mantenibilidad |
| Framework | Next.js | Remix, Nuxt | Mejor ecosistema y soporte para full-stack en React |
| BD | PostgreSQL | MySQL, MongoDB | Mejor JSON, estándares SQL, soporte para pg-boss |
| ORM | Drizzle | Prisma, TypeORM | Más ligero y control explícito |
| Scraping HTML | Cheerio | jsdom | Más ligero y rápido |
| Scraping JS | Playwright | Puppeteer | Soporte multi-navegador y API más moderna |
| Jobs | pg-boss | BullMQ+Redis | No añade Redis; suficiente para el MVP |
| IA | OpenAI | Claude, Gemini | Madurez, coste y documentación |

---

## Referencias

- [overview.md](../overview.md) – Arquitectura general
- [specification.md](../specification.md) – Especificación funcional
- [ai-prompts-spec.md](ai-prompts-spec.md) – Configuración de prompts IA
