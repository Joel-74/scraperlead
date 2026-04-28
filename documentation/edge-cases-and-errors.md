# Casos edge y errores esperados

**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach Automático con IA  
**Versión:** 1.0  
**Fecha:** 2025-02

---

## 1. Discovery (Serper)

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| D01 | API Serper devuelve 429 (rate limit) | Código HTTP 429 | Exponential backoff; reintentar tras delay; alertar si se repite | Retraso temporal en discovery |
| D02 | API Serper devuelve 401/403 | Código HTTP | No reintentar; alertar Admin; parar worker hasta corrección | Discovery bloqueado |
| D03 | Serper devuelve 0 resultados | `results.length === 0` | Registrar en log; no crear leads; considerar ajustar query | Sin nuevos leads para esa query |
| D04 | URLs duplicadas (mismo dominio) | Comparar dominio normalizado | Deduplicar antes de crear leads; 1 lead por dominio | Evita leads duplicados |
| D05 | Query vacía o inválida | Validación en API | Rechazar guardado; mensaje claro al usuario | No se ejecuta discovery erróneo |
| D06 | Timeout de red | Excepción / timeout configurado | Reintentar 1-2 veces; marcar job como fallido si persiste | Posible pérdida de resultados de esa ejecución |

---

## 2. Scraping

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| S01 | Página devuelve 404 | HTTP 404 | Marcar URL como no disponible; no reintentar esa URL | Lead sin esa página |
| S02 | Página devuelve 403/401 | HTTP 403/401 | Intentar con User-Agent/headers alternativos; si falla, marcar y pasar | Posible pérdida de datos de esa página |
| S03 | Timeout al cargar página | Timeout configurado | Reintentar con backoff; Playwright si Cheerio falla | Retraso; posible fallo si página muy lenta |
| S04 | HTML vacío o muy pequeño | `body.length < N` | Marcar; intentar Playwright como fallback | Sin datos si ambas estrategias fallan |
| S05 | Emails ofuscados (JS, `[at]`, etc.) | Regex / heurística | Desofuscación básica; si no se detecta, puede perderse | Falsos negativos |
| S06 | Email en imagen (no texto) | No detectable por HTML | No extraer; lead puede quedar sin email | Requiere contacto alternativo |
| S07 | Sin emails ni teléfonos encontrados | `lead_contacts` vacío tras scraping | Lead en estado "no_contact" o descartar; registrar en activities | Lead no contactable |
| S08 | Formulario de contacto sin email visible | Solo formulario detectado | Guardar como tipo "form"; no enviar email directo | Requiere flujo manual o captura de respuestas de formulario |
| S09 | Dominio bloquea scraper (CAPTCHA, WAF) | Respuesta no HTML esperada | Marcar para revisión; no reintentar agresivamente | Evita bloqueos; lead pendiente de estrategia manual |
| S10 | Playwright falla (headless) | Excepción de Playwright | Caer a Cheerio si aplica; marcar lead para retry manual | Degradación controlada |

---

## 3. Envío de emails (SMTP)

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| E01 | Rate limit por dominio alcanzado | Contador interno | Encolar para más tarde; no enviar hasta liberar | Retraso controlado |
| E02 | Rate limit diario alcanzado | Contador global | Parar envíos hasta siguiente día; notificar | Protección de deliverability |
| E03 | SMTP rechaza (550, 551, 552) | Código SMTP | Marcar email como bounce; considerar desactivar contacto; no reintentar | Evita enviar a direcciones inválidas |
| E04 | SMTP timeout | Excepción / timeout | Reintentar 1 vez; si falla, marcar como fallido y registrar | Posible email no enviado; requiere revisión |
| E05 | Credenciales SMTP inválidas | 535 / auth error | No reintentar; alertar Admin; parar worker | Envíos bloqueados |
| E06 | Lead sin email de contacto | `lead_contacts` sin tipo email | No enviar; marcar lead para revisión o descarte | Evita intentos de envío inválidos |
| E07 | Dominio en lista de bloqueo (unsubscribe previo) | Check antes de enviar | No enviar; saltar lead | Cumplimiento; evitar spam |
| E08 | Contenido del email vacío o inválido | Validación pre-envío | Rechazar; regenerar con IA o alertar | Evita envíos en blanco |

---

## 4. Recepción de emails (IMAP)

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| I01 | Email entrante sin In-Reply-To ni References | Headers vacíos | Usar token en subject; si no hay, heurística por From | Posible cola manual si no se identifica |
| I02 | Token en subject corrupto o ausente | Regex no encuentra `[L-XXXXX]` | References; From; cola manual | Riesgo de no asociar correctamente |
| I03 | Múltiples leads con mismo From | Ambigüedad | Priorizar por References/In-Reply-To; si ambiguo, cola manual | Usuario debe asignar |
| I04 | Email ya procesado (duplicado) | Message-ID en BD | Ignorar; no reprocesar | Idempotencia |
| I05 | IMAP desconectado / timeout | Excepción | Reintentar; alertar si falla repetidamente | Retraso en procesar respuestas |
| I06 | Buzón vacío o sin nuevos emails | Respuesta IMAP | No crear registros; siguiente poll | Sin impacto |
| I07 | Email con formato raro (MIME mal formado) | mailparser falla | Registrar raw para debug; marcar como no procesado | Posible pérdida de esa respuesta |
| I08 | Reply a un email muy antiguo | Timestamp del hilo | Procesar igual; asociar por técnico (Message-ID) | Correcto funcionamiento |

---

## 5. Clasificación IA

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| C01 | Respuesta en idioma no soportado | Detección de idioma | Clasificar igual; si IA no entiende, marcar como "manual" | Escalado a humano |
| C02 | Respuesta muy corta ("ok", "gracias") | Longitud mínima | Tratar como interested o ambiguous; escalar a manual si criterio definido | Posible clasificación conservadora |
| C03 | Respuesta híbrida (interesado + objeción) | Salida de IA con múltiples señales | Priorizar según reglas (ej. objeción > interested); o pasar a manual | Necesidad de criterio claro |
| C04 | Autoresponder (vacaciones, OOO) | Patrones típicos | Clasificar como auto_reply; no pausar secuencia; no contar como respuesta real | Evita falsos positivos de "interés" |
| C05 | IA devuelve JSON inválido | Parse error | Reintentar 1 vez; si falla, marcar como manual | Degradación controlada |
| C06 | IA devuelve intent desconocido | Valor fuera de enum | Mapear a "manual" por seguridad | Escalado seguro |
| C07 | Timeout de API OpenAI | Excepción | Reintentar con backoff; si falla, cola manual | Retraso; posible procesamiento manual |
| C08 | Respuesta vacía (sin cuerpo) | body_text vacío | Clasificar como auto_reply o ignorar | Evita falsos positivos |

---

## 6. Enriquecimiento IA

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| N01 | Contenido scrapeado vacío o muy corto | Longitud del texto | Perfil mínimo genérico; o marcar lead para descarte | Enriquecimiento pobre |
| N02 | Web en idioma raro | Detección de idioma | Intentar enriquecer igual; idioma "unknown" si falla | Posible perfil menos preciso |
| N03 | IA inventa información (alucinación) | No verificable automáticamente | Prompts con "solo basarse en el texto"; validación humana por muestreo | Riesgo de personalización incorrecta |
| N04 | JSON de perfil incompleto | Campos requeridos ausentes | Valores por defecto (ej. "N/A"); no bloquear flujo | Perfil degradado pero usable |
| N05 | Token limit excedido (texto muy largo) | Error de API | Truncar texto a N caracteres; reintentar | Posible pérdida de detalle |

---

## 7. Generación de emails IA

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| G01 | Email generado con datos inventados | Revisión humana / QA | Prompts estrictos: "solo usar datos del perfil"; no inventar nombres/cifras | Riesgo de personalización falsa |
| G02 | Subject o cuerpo vacío | Validación post-generación | Rechazar; regenerar o marcar manual | No se envía email inválido |
| G03 | CTA ausente o muy débil | Heurística / validación | Regenerar con instrucción explícita de CTA | Calidad de outreach |
| G04 | Email demasiado largo | Longitud > límite | Regenerar con instrucción de brevedad | Mejor tasa de apertura |
| G05 | Caracteres especiales / encoding | Validación | Sanitizar; asegurar UTF-8 | Evita errores SMTP |

---

## 8. Secuencias y automatizaciones

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| A01 | Lead responde entre follow-up 1 y 2 | Entrada IMAP antes de next_run_at | Pausar secuencia; no enviar follow-up 2 | Comportamiento correcto |
| A02 | Worker no ejecuta a tiempo (retraso) | next_run_at pasado | Ejecutar en siguiente ciclo; considerar catch-up | Posible follow-up "tarde" |
| A03 | Secuencia desactivada mientras lead en curso | Flag `active = false` | No enviar más pasos; lead queda en estado actual | Control explícito |
| A04 | Lead eliminado o cerrado | status = WON/LOST | No ejecutar más pasos de secuencia | Evita envíos a leads cerrados |
| A05 | Sin step siguiente (fin de secuencia) | current_step = last | Marcar secuencia como completada; lead en WAITING_REPLY o según regla | Fin de secuencia natural |

---

## 9. Kanban y estado

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| K01 | Transición de estado no permitida | Reglas de transición | Rechazar drag; mostrar mensaje | Integridad del flujo |
| K02 | Dos usuarios mueven mismo lead | Condición de carrera | Optimistic lock o last-write-wins con registro | Posible sobrescritura; auditoría |
| K03 | Lead asignado a usuario desactivado | Usuario inactivo | Reasignar a nadie o a default; notificar | Evita leads huérfanos |

---

## 10. Auditoría y trazabilidad

| ID | Caso edge / error | Detección | Fallback / resolución | Impacto |
|----|-------------------|-----------|------------------------|---------|
| U01 | Actividad sin lead_id (órfana) | FK opcional o nulidad | Evitar creación; o permitir con audit trail explícito | Consistencia de datos |
| U02 | Message-ID duplicado | Unique constraint | Rechazar inserción; log de duplicado | Idempotencia |
| U03 | Timestamp incoherente (received_at < sent_at) | Validación | Aceptar (relojes); registrar si diferencia grande | Degradación informativa |

---

## Resumen de estrategias globales

| Estrategia | Cuándo usar |
|------------|-------------|
| **Reintentar con backoff** | Errores transitorios (429, timeout, red) |
| **No reintentar** | Errores de configuración (401, credenciales) |
| **Escalar a manual** | Ambiguidad, IA fallida, identificación imposible |
| **Marcar y continuar** | Errores no críticos (página 404, sin contacto) |
| **Bloquear y alertar** | Errores que paralizan el sistema (SMTP caído, Serper inválido) |
| **Registrar y auditar** | Cualquier decisión automática relevante (clasificación, envío, cambio de estado) |
