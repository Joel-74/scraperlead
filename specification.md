# Especificación funcional (detallada)

**Documento:** Comportamiento funcional para implementación en profundidad  
**Versión:** 3.0  
**Fecha:** 2025-02

Para la visión general, arquitectura y modelo de datos, véase [overview.md](overview.md).

---

## Índice

1. [Propósito y filosofía](#1-propósito-y-filosofía)
2. [Actores y responsabilidades](#2-actores-y-responsabilidades)
3. [Lead como entidad y máquina de estados](#3-lead-como-entidad-y-máquina-de-estados)
4. [Discovery: detalle técnico](#4-discovery-detalle-técnico)
5. [Evaluación y priorización de URLs](#5-evaluación-y-priorización-de-urls)
6. [Scraping: detalle técnico](#6-scraping-detalle-técnico)
7. [Enriquecimiento con IA](#7-enriquecimiento-con-ia)
8. [Generación de emails con IA](#8-generación-de-emails-con-ia)
9. [Envío de emails (SMTP)](#9-envío-de-emails-smtp)
10. [Recepción de respuestas (IMAP)](#10-recepción-de-respuestas-imap)
11. [Clasificación automática de respuestas](#11-clasificación-automática-de-respuestas)
12. [Secuencias y follow-ups](#12-secuencias-y-follow-ups)
13. [Kanban y transiciones de estado](#13-kanban-y-transiciones-de-estado)
14. [Intervención humana (Manual)](#14-intervención-humana-manual)
15. [Reglas de automatización](#15-reglas-de-automatización)
16. [Casos alternativos y excepciones (resumen)](#16-casos-alternativos-y-excepciones-resumen)
17. [Observabilidad y auditoría](#17-observabilidad-y-auditoría)
18. [Criterios de aceptación funcional](#18-criterios-de-aceptación-funcional)
19. [Documentación relacionada](#19-documentación-relacionada)

---

## 1. Propósito y filosofía

### Propósito

Esta aplicación automatiza por completo el proceso de generación de leads B2B, desde el descubrimiento inicial de empresas hasta la gestión de conversaciones comerciales, reduciendo al mínimo la intervención humana. El sistema actúa como un agente comercial autónomo capaz de:

- Encontrar empresas potenciales mediante búsquedas en Google (Serper)
- Identificar datos de contacto reales mediante scraping
- Entender a qué se dedica cada empresa con IA
- Redactar emails personalizados y relevantes
- Iniciar conversaciones y dar seguimiento automático
- Detectar cuándo es necesaria una intervención humana
- Organizar todo el proceso visualmente mediante un Kanban

### Filosofía del sistema

- **Automatizar todo lo automatizable.** El humano entra solo cuando aporta valor (negociación, dudas complejas, interés claro).
- **No enviar emails genéricos.** Nada de plantillas quemadas; cada mensaje debe estar contextualizado al lead.
- **Priorizar calidad sobre volumen.** Mejor 50 leads bien trabajados que 500 sin personalización.
- **Todo debe quedar registrado.** Auditoría completa: qué se buscó, scrapeó, envió, clasificó.
- **La IA asiste, no improvisa.** La IA sigue reglas estrictas (solo datos del contexto, no inventar).
- **Escalar sin caos.** Rate limits, deduplicación, listas de bloqueo y trazabilidad.

### Problema que resuelve

En procesos tradicionales de prospección:

- La búsqueda de empresas es manual y repetitiva
- El scraping es caótico o inexistente; no hay evidencias
- Los emails son genéricos y tienen baja tasa de respuesta
- El seguimiento se olvida o se hace tarde
- No hay trazabilidad de qué se envió y cómo respondieron
- El volumen no escala sin perder calidad

Esta plataforma convierte un proceso artesanal en un sistema industrializado, manteniendo personalización real gracias a IA.

---

## 2. Actores y responsabilidades

### Tabla de actores

| Actor | Descripción | Capacidades |
|-------|-------------|-------------|
| **Admin** | Administrador de la plataforma | Configurar integraciones (Serper, SMTP, IMAP), límites globales (rate limits, cuotas), usuarios y roles, acceso a auditoría global |
| **Sales / SDR** | Comercial que usa la plataforma para campañas | Configurar queries de discovery, secuencias de follow-up, gestionar Kanban (mover leads), intervenir en leads MANUAL, enviar emails manuales, ver inbox e historial |
| **Ops / Scraping** | Operaciones | Ejecutar scraping manual, revisar calidad de datos scrapeados (evidencias), gestionar reintentos y cola de fallidos |
| **IA / QA** | Supervisor de calidad de IA | Revisar clasificaciones de respuestas, ajustar prompts de enriquecimiento y generación de emails, supervisar distribución de intents, exportar muestras |
| **Manual** | Intervención humana genérica (puede ser Sales) | Recibir leads escalados, resolver emails no identificados, gestionar unsubscribe, tomar decisiones de cierre |

### Matriz de permisos (resumen)

| Acción | Admin | Sales | Ops | IA/QA |
|--------|-------|-------|-----|-------|
| Configurar Serper/SMTP/IMAP | Sí | No | No | No |
| Definir rate limits | Sí | No | No | No |
| Gestionar usuarios | Sí | No | No | No |
| Crear/editar queries | No | Sí | No | No |
| Crear/editar secuencias | No | Sí | No | No |
| Mover leads en Kanban | No | Sí | Lectura | Lectura |
| Enviar email manual | No | Sí | No | No |
| Ejecutar scraping manual | No | No | Sí | No |
| Ajustar prompts IA | Sí | No | No | Sí |
| Ver cola emails no identificados | No | Sí | No | No |

Casos de uso completos por rol: [documentation/use-cases-by-role.md](documentation/use-cases-by-role.md).

---

## 3. Lead como entidad y máquina de estados

### Concepto de lead

Un lead no es un simple email. Es una entidad viva con:

- **Estado** (status): posición en el funnel
- **Historial** (email_messages, activities): qué se envió y qué se recibió
- **Actividad** (activities): cada cambio de estado, envío, clasificación
- **Contexto** (lead_profile, lead_contacts): perfil de la empresa y contactos
- **Conversación** (email_threads): hilo de mensajes
- **Decisiones automáticas** (intent, next_action): lo que decidió la IA

El sistema observa continuamente el lead y reacciona según su comportamiento.

### Estados canónicos (status)

| Estado | Descripción | Datos requeridos para estar en este estado |
|--------|-------------|-------------------------------------------|
| NEW | Lead creado; pendiente de scraping | main_url, domain, source, score inicial |
| DISCOVERED | URLs descubiertas; aún no scrapeadas | Igual que NEW; usado si se diferencia discovery de creación |
| SCRAPED | Datos de contacto extraídos | lead_contacts con al menos un email o teléfono; evidencias |
| ENRICHED | Perfil IA generado | lead_profile completo (summary, niche, language, tone) |
| READY_TO_SEND | Listo para envío | Perfil + al menos un email válido; no bloqueado |
| EMAIL_SENT | Primer email enviado | email_messages con direction=outbound; Message-ID |
| WAITING_REPLY | Esperando respuesta | En secuencia; next_run_at definido si hay follow-up |
| ENGAGED | Hay interacción (respuesta recibida) | Respuesta inbound procesada; secuencia pausada |
| MANUAL | Intervención humana necesaria | Escalado por IA o por regla; contexto preparado |
| WON | Cerrado positivamente | Decisión humana o automatización |
| LOST | Cerrado sin conversión | not_interested, unsubscribe, bounce, descarte |

### Reglas de transición completas

| Desde | Hacia | Condición | Actor |
|-------|-------|-----------|-------|
| NEW / DISCOVERED | SCRAPED | Scraping completado con al menos un contacto (email o phone) | Sistema |
| NEW / DISCOVERED | — | Scraping sin contactos: marcar para descarte o no_contact | Sistema |
| SCRAPED | ENRICHED | Perfil IA generado correctamente | Sistema |
| SCRAPED | — | Enriquecimiento fallido: perfil genérico + marcar revisión | Sistema |
| ENRICHED | READY_TO_SEND | Perfil y contactos válidos; no bloqueado | Sistema / manual |
| READY_TO_SEND | EMAIL_SENT | Email enviado vía SMTP | Sistema / usuario |
| EMAIL_SENT | WAITING_REPLY | Envío registrado; lead asignado a secuencia | Sistema |
| WAITING_REPLY | ENGAGED | Respuesta inbound recibida y asociada al lead | Sistema |
| WAITING_REPLY | MANUAL | Follow-up enviado y según reglas (ej. paso N) | Sistema |
| ENGAGED | MANUAL | Clasificación: intent = interested, question, objection | Sistema |
| ENGAGED | LOST | Clasificación: intent = not_interested, unsubscribe | Sistema |
| MANUAL | WON / LOST | Decisión del usuario | Usuario |
| MANUAL | WAITING_REPLY | Usuario reasigna a secuencia | Usuario |
| Cualquiera | LOST | Unsubscribe, bounce grave, dominio bloqueado | Sistema |

Transiciones no definidas en esta tabla deben rechazarse en UI/API; se registra en activities el intento fallido.

---

## 4. Discovery: detalle técnico

### Objetivo

Encontrar URLs reales de empresas potencialmente interesadas en un servicio o producto. No se buscan "empresas" genéricas, sino páginas con señales de contacto (contacto, teléfono, email, formulario).

### Estructura de una query de discovery

Cada query debe incluir:

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| niche | string | Sí | Sector o nicho (ej. "desarrollo software pymes") |
| location | string | Opcional | Ubicación geográfica para la búsqueda |
| keywords | string[] | Sí | Palabras clave que deben aparecer o estar relacionadas |
| language | string | Opcional | Código de idioma (es, en, de, etc.) |
| intent_signal | string | Opcional | Señal de intención comercial (ej. "contacto", "contratar") |

Ejemplo de query construida para Serper: `"desarrollo software pymes Madrid contacto"`.

### API Serper

- **Endpoint:** `POST https://google.serper.dev/search`
- **Headers:** `X-API-KEY: <api_key>`, `Content-Type: application/json`
- **Body:** `{ "q": "<query string>", "num": 10 }` (ajustar num según plan)
- **Respuesta:** Objeto con `organic[]` donde cada ítem tiene: `link`, `title`, `snippet`

### Proceso paso a paso

1. Obtener queries activas desde BD.
2. Para cada query: construir string de búsqueda, llamar Serper.
3. Extraer de cada resultado: `url`, `title`, `snippet`.
4. Extraer dominio desde URL (ej. `new URL(url).hostname`).
5. Deduplicar por dominio (quedarse con la primera URL por dominio).
6. Filtrar: excluir URLs que contengan `.pdf`, dominios de marketplaces (amazon, ebay, etc.), redes sociales no deseadas.
7. Calcular score inicial (ver sección siguiente).
8. Persistir en `discovered_urls` con: query_id, url, domain, title, snippet, score, status.
9. Crear lead por dominio: 1 lead = 1 dominio; campos main_url (primera URL), source (query), score, status=NEW.

### Qué se guarda en discovered_urls

| Campo | Descripción |
|-------|-------------|
| id | UUID |
| query_id | FK a tabla de queries |
| url | URL completa |
| domain | Dominio extraído (ej. empresa.com) |
| title | Título del resultado Serper |
| snippet | Fragmento de texto del resultado |
| score | Puntuación 0–100 |
| status | pending \| processed \| rejected |
| created_at | Timestamp |

### Errores y fallbacks (Discovery)

| Código/condición | Acción |
|------------------|--------|
| HTTP 429 (rate limit) | Exponential backoff; reintentar tras 60s, 120s; alertar si persiste |
| HTTP 401/403 | No reintentar; alertar Admin; parar worker |
| 0 resultados | Registrar en log; no crear leads; considerar ajustar query |
| Timeout | Reintentar 1–2 veces; marcar job fallido si persiste |

Detalle completo: [documentation/edge-cases-and-errors.md](documentation/edge-cases-and-errors.md) (D01–D06).

---

## 5. Evaluación y priorización de URLs

### Criterios de score inicial

El score (0–100) se calcula según:

| Criterio | Puntos | Notas |
|----------|--------|-------|
| Presencia de "contacto", "contact", "email", "teléfono" en title o snippet | +20 | Señales de datos de contacto |
| Presencia de "impressum", "aviso legal", "about" en URL o snippet | +15 | Páginas legales suelen tener email |
| Dominio genérico (.com, .es, .de) | +10 | Prioridad sobre .blog, .info |
| Longitud de URL razonable (< 80 chars) | +5 | URLs muy largas suelen ser dinámicas |
| Idioma detectado coincide con query | +10 | Si aplica |

### Filtros de exclusión

- URLs que terminen en `.pdf`, `.doc`, `.xls`
- Dominios: amazon, ebay, linkedin, facebook, twitter, instagram (configurable)
- URLs con más de 2 niveles de path para homepage (heurística)
- Dominios ya presentes en `leads` (evitar duplicados)

Solo URLs con score >= umbral (ej. 30) y que pasen filtros generan lead.

---

## 6. Scraping: detalle técnico

### Objetivo

Extraer datos de contacto válidos y verificables de las páginas web del lead. Cada dato debe tener evidencia (URL donde apareció y texto cercano).

### URLs objetivo y prioridad

Se scrapean en este orden (primero las que suelen tener contacto):

| Prioridad | Patrones de path | Ejemplos |
|-----------|------------------|----------|
| 1 | contact, contacto, contact-us, kontakt | /contact, /contacto |
| 2 | impressum, aviso-legal, legal, about | /impressum, /aviso-legal |
| 3 | about, sobre-nosotros, empresa | /about, /empresa |
| 4 | privacy, privacidad, terms | /privacy |
| 5 | team, equipo | /team |
| 6 | Homepage | / |

Para cada lead se construyen URLs: `{base_url}/{path}`. Si la homepage es `https://empresa.com`, se intenta `https://empresa.com/contact`, `https://empresa.com/contacto`, etc.

### Estrategia de extracción

1. **Cheerio** para HTML estático: fetch + parse con Cheerio.
2. Si HTML vacío o muy pequeño (< 500 chars de body), o Cheerio no extrae contactos: **Playwright** como fallback (páginas con JS).
3. Timeout por página: 15 s (configurable).
4. User-Agent realista para reducir bloqueos.

### Datos que se extraen

| Tipo | Método | Validación |
|------|--------|------------|
| Email | Regex `[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}` + validator.isEmail | Descartar info@example.com, noreply@, etc. |
| Teléfono | Regex + libphonenumber-js | Normalizar a E.164; detectar país |
| Formulario | Detección de `<form>` con action | Guardar URL y action si no hay email visible |
| LinkedIn | Regex de URLs linkedin.com/in/ | Guardar como tipo linkedin |

### Desofuscación de emails

Patrones a resolver antes de validar:

- `info [at] empresa.com` → `info@empresa.com`
- `info (at) empresa.com`
- `info@empresa [dot] com`
- `info@empresa . com`
- HTML entities: `&#64;` → `@`, `&#46;` → `.`

### Formato de lead_contacts

| Campo | Descripción |
|-------|-------------|
| id | UUID |
| lead_id | FK |
| type | email \| phone \| form \| linkedin |
| value | Valor normalizado (email o teléfono E.164) |
| label | Opcional: "Contacto general", "Ventas", etc. |
| is_primary | Boolean: contacto principal para envío |
| is_verified | Boolean: marcado por Ops como verificado |
| evidence_url | URL de la página donde se encontró |
| evidence_text | Fragmento de texto cercano (contexto) |
| created_at | Timestamp |

### Evidencias

Cada contacto debe tener `evidence_url` y `evidence_text`. El evidence_text es un fragmento de ~100 caracteres alrededor del dato (antes y después en el HTML). Esto permite auditar y ponderar calidad.

### Condición de salida del scraping

- Si se encuentra al menos un email o teléfono: lead pasa a SCRAPED.
- Si solo formulario: guardar como tipo form; lead puede pasar a SCRAPED pero no se enviará email directo (requiere flujo manual o integración con formularios).
- Si no se encuentra nada: lead en estado "no_contact" o similar; registrar en activities; no avanzar.

### Errores y fallbacks (Scraping)

| Condición | Acción |
|-----------|--------|
| 404 | Marcar URL como no disponible; no reintentar esa URL |
| 403/401 | Intentar con User-Agent alternativo; si falla, marcar y continuar |
| Timeout | Reintento con backoff; Playwright si Cheerio falla |
| HTML vacío | Playwright como fallback |
| Sin contactos | Lead no contactable; marcar para descarte |
| CAPTCHA / WAF | Marcar para revisión; no reintentar agresivamente |

Detalle: edge cases S01–S10.

---

## 7. Enriquecimiento con IA

### Objetivo

Convertir el texto scrapeado (HTML extraído como texto) en un perfil estructurado de empresa que sirva para personalizar emails. La IA debe usar únicamente información presente en el texto; no inventar.

### Input al modelo

| Campo | Tipo | Descripción |
|-------|------|-------------|
| company_name | string | Nombre de empresa si se detectó |
| main_url | string | URL principal del lead |
| scraped_text | string | Texto concatenado de las páginas scrapeadas; truncar a 8000 caracteres |
| contacts_summary | string | Resumen opcional: "Email: info@x.com, Tel: +34..." |

### Output esperado (lead_profile)

| Campo | Tipo | Validación |
|-------|------|------------|
| summary | string | Max 300 chars; requerido |
| niche | string | Max 100 chars; requerido |
| activity | string | Max 200 chars |
| pain_points | string[] | Array de strings |
| personalization_points | string[] | Array de strings |
| suggested_pitch | string | Max 200 chars |
| language | enum | es, en, de, fr, it, pt; default "es" |
| tone | enum | formal, casual; default "formal" |
| company_size_hint | enum | micro, small, medium, large, unknown |

### Validación post-IA

- Parse JSON; si falla → fallback.
- Campos requeridos ausentes → rellenar con "unknown" o valor por defecto.
- language no en enum → "es".
- tone no en enum → "formal".
- Truncar strings que excedan límites.

### Fallback

Si la respuesta es inválida tras 1 reintento:

```json
{
  "summary": "Empresa detectada",
  "niche": "unknown",
  "activity": "unknown",
  "pain_points": [],
  "personalization_points": [],
  "suggested_pitch": "",
  "language": "es",
  "tone": "formal",
  "company_size_hint": "unknown"
}
```

Marcar lead para revisión de enriquecimiento (flag o activity).

### Configuración recomendada del modelo

- Modelo: GPT-4o-mini o similar
- Temperature: 0.3
- Max tokens: 1024
- JSON mode: activar si el proveedor lo soporta

Prompts exactos: [documentation/ai-prompts-spec.md](documentation/ai-prompts-spec.md).

---

## 8. Generación de emails con IA

### Objetivo

Generar un email de prospección personalizado: asunto, cuerpo y CTA. Debe ser corto, directo y usar solo datos del perfil.

### Input al modelo

- lead_profile (objeto completo)
- our_product_summary (qué vendemos)
- our_value_proposition (propuesta de valor)
- contact_name (opcional)
- language, tone (del perfil)

### Output esperado

| Campo | Restricción |
|-------|-------------|
| subject | Max 60 caracteres; no vacío; incluir referencia al lead |
| body | 80–150 palabras; texto plano con \n para saltos |
| cta | Max 100 chars; pregunta o llamada a la acción clara |

### Reglas de contenido

- No usar frases genéricas: "espero que esté bien", "le escribo para".
- Primera línea debe aportar valor o contexto específico.
- CTA: una pregunta concreta al final.
- No inventar nombres, cifras ni hechos.
- No dejar placeholders sin reemplazar (ej. [NOMBRE]).

### Identificación técnica del email

Cada email enviado debe incluir:

- **Token en subject:** formato `[L-XXXXX]` donde XXXXX es un identificador único del lead (ej. primeros 5 chars del UUID). Ejemplo de subject: `Re: Tu proyecto de software [L-a1b2c]`
- **Message-ID SMTP:** guardado en email_messages para identificar respuestas vía In-Reply-To / References

### Validación pre-envío

- subject no vacío, <= 60 chars
- body no vacío, entre 50 y 300 palabras (aproximado)
- cta no vacío
- Sin placeholders [XXX] sin reemplazar

### Fallback

- Si JSON inválido: reintentar 1 vez.
- Si persiste: no enviar; marcar lead para generación manual.

Prompts exactos: [documentation/ai-prompts-spec.md](documentation/ai-prompts-spec.md).

---

## 9. Envío de emails (SMTP)

### Características

- Envío controlado con rate limits
- Rate limit por dominio (ej. máx 2 emails/día por dominio)
- Rate limit global diario (ej. máx 50 emails/día)
- Evitar repetir contacto al mismo dominio ya contactado
- Lista de bloqueo: dominios/emails que pidieron unsubscribe o causaron bounces

### Comprobaciones previas al envío

1. Lead tiene al menos un email en lead_contacts (tipo email)
2. Dominio/email no está en lista de bloqueo
3. Rate limit por dominio no alcanzado
4. Rate limit diario no alcanzado
5. Contenido del email validado (subject, body no vacíos)

### Registro en email_messages

| Campo | Valor |
|-------|-------|
| thread_id | ID del hilo (crear si no existe) |
| lead_id | ID del lead |
| direction | outbound |
| message_id | Message-ID devuelto por SMTP |
| in_reply_to | null (para primer email) |
| references | [] |
| subject | Subject completo (incluye token) |
| body_text | Cuerpo en texto plano |
| body_html | Cuerpo en HTML (opcional) |
| from_email | Remitente configurado |
| to_email | Destinatario |
| sent_at | Timestamp del envío |
| processed | true |

### Respuestas SMTP

| Código | Significado | Acción |
|--------|-------------|--------|
| 250 | OK | Registrar envío exitoso |
| 550, 551, 552 | Bounce (no existe, buzón lleno) | Marcar contacto como bounce; considerar desactivar |
| 535 | Auth error | No reintentar; alertar Admin |

### Errores

Ver edge cases E01–E08: rate limit, bounces, timeout, credenciales inválidas.

---

## 10. Recepción de respuestas (IMAP)

### Polling

- Frecuencia recomendada: cada 5–15 minutos (configurable)
- Leer bandeja de entrada vía IMAP
- Buscar mensajes no leídos (o por UID desde última ejecución)
- Parsear con mailparser (headers + body)

### Identificación del lead: algoritmo

Orden de prioridad:

1. **In-Reply-To:** contiene el Message-ID de un email que nosotros enviamos. Buscar en email_messages WHERE message_id = valor de In-Reply-To. Si hay match → lead identificado.
2. **References:** lista de Message-IDs. Buscar si alguno está en email_messages. Si hay match → lead identificado.
3. **Token en subject:** extraer con regex `\[L-([a-zA-Z0-9]+)\]`. Buscar lead cuyo id empiece por ese valor o tenga mapeo token→lead_id.
4. **From (heurística):** buscar en lead_contacts WHERE value = from_email. Si hay un único lead → candidato. Si hay varios → ambigüedad → cola manual.
5. Si ninguna coincide → cola de emails no identificados para asignación manual.

### Idempotencia

- Antes de procesar: comprobar si Message-ID del email entrante ya existe en email_messages.
- Si existe → ignorar; no reprocesar.

### Registro del email entrante

| Campo | Valor |
|-------|-------|
| thread_id | Del lead identificado |
| lead_id | Del lead identificado (null si no identificado) |
| direction | inbound |
| message_id | Message-ID del email entrante |
| in_reply_to | In-Reply-To header |
| references | References header (array) |
| subject | Subject |
| body_text | Cuerpo texto |
| body_html | Cuerpo HTML |
| from_email | Remitente |
| to_email | Destinatario |
| received_at | Timestamp recepción |
| processed | false inicialmente; true tras clasificación |

### Errores

Ver edge cases I01–I08: headers vacíos, token corrupto, múltiples leads, MIME mal formado.

---

## 11. Clasificación automática de respuestas

### Objetivo

Analizar cada respuesta entrante y determinar: intención del lead, urgencia, resumen y próxima acción. La IA decide si el lead está interesado, hace una pregunta, rechaza, pide baja o es un autoresponder.

### Input al modelo

- inbound_body (texto del email)
- inbound_subject
- last_outbound_body (último email que enviamos)
- thread_summary (opcional)

### Intents

| Intent | Descripción | Ejemplos |
|--------|-------------|----------|
| interested | Muestra interés claro | "Me interesa", "Cuéntame más", "Agenda una llamada" |
| question | Hace una pregunta | "¿Cuánto cuesta?", "¿Tienen X?" |
| objection | Objeción o duda | "Ahora no es buen momento", "Ya tenemos proveedor" |
| not_interested | Rechazo explícito | "No gracias", "No nos interesa" |
| unsubscribe | Pide baja | "Darme de baja", "Stop", "Unsubscribe" |
| auto_reply | Autoresponder | Vacaciones, OOO, "He recibido tu email" |

### Next actions

| next_action | Cuándo | Acción del sistema |
|-------------|--------|--------------------|
| manual | interested, question, objection | Mover lead a MANUAL; notificar |
| close_lost | not_interested, unsubscribe | Mover a LOST; si unsubscribe, bloquear dominio/email |
| pause_sequence | Respuesta recibida (para auto_reply) | Pausar secuencia; no contar como respuesta real; no enviar más follow-ups hasta aclarar |
| auto_reply | Pregunta simple que la IA puede responder | Generar suggested_reply y enviar automáticamente (opcional) |

### Mapeo intent → next_action

- interested → manual
- question → manual (o auto_reply si pregunta muy simple, según configuración)
- objection → manual
- not_interested → close_lost
- unsubscribe → close_lost (+ bloquear)
- auto_reply → pause_sequence (no cambiar a ENGAGED; no pausar secuencia como "respondió")

### Output del modelo

```json
{
  "intent": "interested|question|objection|not_interested|unsubscribe|auto_reply",
  "confidence": 0.0-1.0,
  "urgency": "low|medium|high",
  "summary": "Resumen en una frase",
  "next_action": "auto_reply|manual|close_lost|pause_sequence",
  "suggested_reply": "string | null"
}
```

### Validación

- intent no en enum → "question"
- next_action no en enum → "manual"
- confidence fuera de 0–1 → 0.5
- urgency no en enum → "medium"

### Fallback

Si JSON inválido o timeout: `{ intent: "question", next_action: "manual", confidence: 0.5 }`. Escalar a manual por seguridad.

Prompts exactos: [documentation/ai-prompts-spec.md](documentation/ai-prompts-spec.md).

---

## 12. Secuencias y follow-ups

### Estructura de una secuencia

| Campo | Descripción |
|-------|-------------|
| id | UUID |
| name | Nombre descriptivo |
| steps | JSON array de pasos |
| active | Boolean |

### Estructura de un paso (step)

```json
{
  "order": 1,
  "delay_hours": 72,
  "subject_template": "Re: ...",
  "body_template": "Cuerpo o null si generar con IA",
  "generate_with_ai": true
}
```

- order: orden en la secuencia (1 = primer follow-up)
- delay_hours: horas desde el último email outbound antes de enviar
- body_template: si generate_with_ai=false, usar este texto
- generate_with_ai: si true, llamar a IA para generar (como primer email pero adaptado a follow-up)

### lead_sequence_state

| Campo | Descripción |
|-------|-------------|
| lead_id | FK |
| sequence_id | FK |
| current_step | Índice del paso actual (0-based) |
| next_run_at | Timestamp para enviar próximo paso |
| last_outbound_at | Timestamp del último email enviado |
| status | active \| paused \| completed |
| stopped_reason | Razón si se pausó (ej. "reply_received") |

### Lógica del worker de secuencias

1. Consultar lead_sequence_state WHERE status='active' AND next_run_at <= now()
2. Para cada lead: comprobar que no haya respuesta desde last_outbound_at (consultar email_messages inbound)
3. Si hay respuesta → pausar secuencia; status=paused, stopped_reason=reply_received; no enviar
4. Si no hay respuesta: enviar paso actual (subject + body, con IA si aplica); actualizar last_outbound_at; avanzar current_step; calcular next_run_at = now() + delay_hours del siguiente paso
5. Si no hay siguiente paso → marcar secuencia como completed

### Pausa al responder

Cuando llega un email inbound y se identifica el lead:

1. Buscar lead_sequence_state para ese lead con status=active
2. Si existe: actualizar status=paused, stopped_reason=reply_received
3. No enviar más pasos de la secuencia

### Condiciones para no enviar

- Lead en WON o LOST
- Secuencia desactivada (active=false)
- Dominio/email en lista de bloqueo
- Rate limit alcanzado

---

## 13. Kanban y transiciones de estado

### Representación visual

Cada columna del Kanban corresponde a un estado. Las columnas son (en orden típico):

NEW → DISCOVERED → SCRAPED → ENRICHED → READY_TO_SEND → EMAIL_SENT → WAITING_REPLY → ENGAGED → MANUAL → WON | LOST

(WON y LOST pueden estar en la misma zona de "cerrados" o separados.)

### Drag & drop

Al arrastrar una tarjeta de columna A a columna B:

1. Comprobar si la transición A → B está permitida (según tabla de transiciones).
2. Si no: rechazar; mostrar mensaje "Esta transición no está permitida".
3. Si sí: actualizar lead.status = B; crear activity con type=status_change, payload={ from: A, to: B }; disparar automatizaciones asociadas a la transición (si las hay).

### Transiciones permitidas (resumen)

Desde NEW/DISCOVERED: SCRAPED, LOST  
Desde SCRAPED: ENRICHED, LOST  
Desde ENRICHED: READY_TO_SEND, LOST  
Desde READY_TO_SEND: EMAIL_SENT, LOST  
Desde EMAIL_SENT: WAITING_REPLY, LOST  
Desde WAITING_REPLY: ENGAGED, MANUAL, LOST  
Desde ENGAGED: MANUAL, LOST  
Desde MANUAL: WON, LOST, WAITING_REPLY  
Desde WON/LOST: no se suele permitir cambio (o solo a MANUAL para reopen)

(La matriz exacta puede refinarse según reglas de negocio.)

### Concurrencia

Si dos usuarios mueven el mismo lead simultáneamente: usar optimistic locking (version o updated_at) o last-write-wins con registro en activities para auditoría.

---

## 14. Intervención humana (Manual)

### Cuándo se escala a Manual

- Clasificación IA: intent = interested, question, objection
- Email no identificado (asignación manual)
- Regla de automatización: "si pregunta por precio → manual"
- Decisión explícita de un usuario

### Contexto que debe ver el usuario

- Historial completo de emails (thread)
- Clasificación IA de la última respuesta (intent, summary, confidence)
- Perfil del lead (summary, niche, pain_points, personalization_points)
- Contactos del lead
- Motivo del escalado (ej. "intent: interested")
- Actividades recientes

### Acciones disponibles

- Responder manualmente: redactar y enviar email
- Cerrar como WON
- Cerrar como LOST
- Reasignar a otro usuario (si multiusuario)
- Pasar de vuelta a WAITING_REPLY (reactivar secuencia)

---

## 15. Reglas de automatización

| Condición | Acción |
|-----------|--------|
| 72h sin respuesta desde último outbound | Enviar follow-up 1 (si hay paso en secuencia) |
| 120h sin respuesta | Enviar follow-up 2 |
| Respuesta inbound recibida | Pausar secuencia; lead a ENGAGED |
| intent = not_interested | close_lost; lead a LOST |
| intent = unsubscribe | close_lost; bloquear dominio/email; lead a LOST |
| intent = interested, question, objection | Escalar a MANUAL |
| intent = auto_reply | pause_sequence; no contar como respuesta; no enviar más pasos hasta próxima respuesta real |
| Lead en WON o LOST | No enviar más pasos de secuencia |
| Secuencia desactivada | No enviar más pasos |
| Rate limit alcanzado | Encolar envío para más tarde |

---

## 16. Casos alternativos y excepciones (resumen)

### Estrategias globales

| Estrategia | Cuándo usar |
|------------|-------------|
| Reintentar con backoff | 429, timeout, errores de red |
| No reintentar | 401, 403, credenciales inválidas |
| Escalar a manual | Ambiguidad, IA fallida, identificación imposible |
| Marcar y continuar | 404, sin contactos, página no disponible |
| Bloquear y alertar | SMTP caído, Serper inválido |
| Registrar y auditar | Cualquier decisión automática relevante |

Catálogo completo con IDs (D01, S01, E01, etc.): [documentation/edge-cases-and-errors.md](documentation/edge-cases-and-errors.md).

---

## 17. Observabilidad y auditoría

### Qué se registra

| Evento | Dónde | Campos clave |
|--------|-------|--------------|
| Query ejecutada | Log / tabla discovery_runs | query_id, results_count, created_at |
| URLs descubiertas | discovered_urls | url, domain, score |
| Lead creado | leads | id, domain, source |
| Scraping ejecutado | activities | type=scrape, payload={ urls, contacts_count } |
| Contacto extraído | lead_contacts | value, evidence_url, evidence_text |
| Enriquecimiento | activities | type=enrich, payload={ profile_summary } |
| Email enviado | email_messages | message_id, subject, sent_at |
| Email recibido | email_messages | message_id, from_email, received_at |
| Clasificación IA | activities | type=classify, payload={ intent, next_action } |
| Cambio de estado | activities | type=status_change, payload={ from, to } |

### Tabla activities

| Campo | Descripción |
|-------|-------------|
| id | UUID |
| lead_id | FK (opcional para eventos globales) |
| type | scrape, enrich, status_change, email_sent, classify, manual_action, etc. |
| payload | JSON con detalles |
| created_at | Timestamp |

### Export y cumplimiento

- Posibilidad de exportar activities por lead a CSV/JSON
- Guardar raw headers de emails para disputas o auditoría legal
- Logs de qué decidió la IA (intent, next_action) para mejora continua

---

## 18. Criterios de aceptación funcional

| Módulo | Criterio |
|--------|----------|
| Discovery | URLs en discovered_urls; leads creados por dominio; deduplicación; score asignado |
| Scraping | lead_contacts con evidencias; estado SCRAPED; fallback Playwright si aplica |
| Enriquecimiento | lead_profile completo; estado ENRICHED; fallback a perfil genérico si IA falla |
| Envío | Email con token [L-XXX] y Message-ID; rate limits respetados; registro en email_messages |
| Recepción | Emails parseados; lead identificado por In-Reply-To/References/token/From; idempotencia |
| Clasificación | Intent y next_action; acción ejecutada (manual, close_lost, pause_sequence) |
| Secuencias | Follow-ups enviados según delays; pausa al recibir respuesta |
| Kanban | Drag & drop actualiza status; transiciones no permitidas rechazadas; activity registrada |
| Manual | Contexto completo visible; respuesta enviada y trazada |
| Auditoría | Activities por lead; export posible |

---

## 19. Documentación relacionada

| Documento | Contenido |
|-----------|-----------|
| [overview.md](overview.md) | Visión general, arquitectura, modelo de datos |
| [documentation/bpmn-flow.md](documentation/bpmn-flow.md) | Diagramas de flujo BPMN |
| [documentation/use-cases-by-role.md](documentation/use-cases-by-role.md) | Casos de uso por rol |
| [documentation/edge-cases-and-errors.md](documentation/edge-cases-and-errors.md) | Edge cases y errores esperados |
| [documentation/ai-prompts-spec.md](documentation/ai-prompts-spec.md) | Prompts IA exactos |
| [documentation/jira-linear-backlog.md](documentation/jira-linear-backlog.md) | Backlog de implementación |
