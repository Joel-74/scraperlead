# Especificación exacta de prompts IA

**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach Automático con IA  
**Versión:** 1.0  
**Fecha:** 2025-02

---

## Convenciones

- **Input:** datos que se pasan a la IA (texto, JSON, variables).
- **Constraints:** reglas que la IA debe cumplir.
- **Output:** formato esperado (siempre JSON estructurado).
- **Validación:** comprobaciones post-generación.
- **Fallback:** qué hacer si la respuesta no es válida.

---

## 1. Prompt de enriquecimiento (lead profile)

### Objetivo
Convertir HTML/texto scrapeado en perfil de empresa accionable para personalización de emails.

### Input
- `company_name`: string (si disponible)
- `main_url`: string
- `scraped_text`: string (texto extraído, truncado a 8000 chars)
- `contacts_summary`: string opcional (ej. "Email: info@empresa.com, Tel: +34...")

### Prompt exacto

```
Eres un analista comercial B2B. Analiza el siguiente texto de la web de una empresa y genera un perfil estructurado.

REGLAS ESTRICTAS:
- Usa ÚNICAMENTE información que aparezca explícitamente en el texto. No inventes nada.
- Si no encuentras un dato, usa "unknown" para strings o null para campos opcionales.
- Responde SOLO con un objeto JSON válido, sin texto adicional.

TEXTO DE LA EMPRESA:
---
{scraped_text}
---

INFORMACIÓN ADICIONAL:
- Nombre: {company_name}
- URL: {main_url}
- Contactos detectados: {contacts_summary}

Genera un JSON con exactamente esta estructura:

{
  "summary": "Resumen en 1-2 frases de qué hace la empresa",
  "niche": "Sector o nicho principal (ej: retail, SaaS, consultoría)",
  "activity": "Actividad principal en una frase",
  "pain_points": ["problema 1 que podrían tener", "problema 2"],
  "personalization_points": ["punto 1 para personalizar mensaje", "punto 2"],
  "suggested_pitch": "Propuesta de valor sugerida en una frase",
  "language": "es|en|de|fr|it|pt",
  "tone": "formal|casual",
  "company_size_hint": "micro|small|medium|large|unknown"
}
```

### Output esperado (schema JSON)

```json
{
  "summary": "string, max 300 chars",
  "niche": "string, max 100 chars",
  "activity": "string, max 200 chars",
  "pain_points": ["string"],
  "personalization_points": ["string"],
  "suggested_pitch": "string, max 200 chars",
  "language": "es|en|de|fr|it|pt",
  "tone": "formal|casual",
  "company_size_hint": "micro|small|medium|large|unknown"
}
```

### Validación
- Parse JSON; si falla → fallback.
- Campos requeridos: `summary`, `niche`, `language`, `tone`.
- `language` debe ser uno del enum; si no, `"es"`.
- `tone` debe ser `"formal"` o `"casual"`; si no, `"formal"`.
- Truncar strings que excedan límites.

### Fallback
Si la respuesta es inválida tras 1 reintento:
- Usar perfil genérico: `{ summary: "Empresa detectada", niche: "unknown", language: "es", tone: "formal", ... }`.
- Marcar lead para revisión de enriquecimiento.

### Ejemplo válido

```json
{
  "summary": "Empresa de desarrollo de software a medida para pymes.",
  "niche": "Software y tecnología",
  "activity": "Desarrollo de aplicaciones web y móviles",
  "pain_points": ["digitalización lenta", "costes de desarrollo"],
  "personalization_points": ["sector tecnológico", "enfoque en pymes"],
  "suggested_pitch": "Soluciones ágiles que reducen tiempo y coste",
  "language": "es",
  "tone": "formal",
  "company_size_hint": "small"
}
```

---

## 2. Prompt de generación de emails

### Objetivo
Generar email y subject personalizados para outreach B2B.

### Input
- `lead_profile`: objeto (salida del enriquecimiento)
- `our_product_summary`: string (qué vendemos)
- `our_value_proposition`: string (propuesta de valor)
- `contact_name`: string opcional (si se conoce)
- `language`: string (del perfil)
- `tone`: string (del perfil)

### Prompt exacto

```
Eres un copywriter B2B experto en cold email. Genera un email de prospección personalizado.

REGLAS ESTRICTAS:
- Usa ÚNICAMENTE datos del perfil proporcionado. No inventes nombres, cifras ni hechos.
- El email debe ser CORTO: 80-150 palabras.
- Incluye una pregunta clara al final (CTA).
- Tono: {tone}. Idioma: {language}.
- NO uses frases genéricas tipo "espero que esté bien", "le escribo para".
- Sé directo y aporta valor en la primera línea.

PERFIL DEL LEAD:
{JSON.stringify(lead_profile)}

NUESTRO PRODUCTO/SERVICIO:
{our_product_summary}

PROPUESTA DE VALOR:
{our_value_proposition}

CONTACTO (si conocido): {contact_name}

Genera un JSON con exactamente esta estructura:

{
  "subject": "Asunto del email, max 60 caracteres, incluir referencia específica al lead",
  "body": "Cuerpo del email en texto plano, con saltos de línea \\n",
  "cta": "La pregunta o CTA final en una frase"
}
```

### Output esperado (schema JSON)

```json
{
  "subject": "string, max 60 chars",
  "body": "string, 80-150 palabras",
  "cta": "string, max 100 chars"
}
```

### Validación
- Parse JSON.
- `subject` no vacío, max 60 chars.
- `body` no vacío, entre ~50 y 300 palabras (aproximado por split).
- `cta` no vacío.
- No debe contener placeholders tipo `[NOMBRE]` sin reemplazar.

### Fallback
- Si inválido: reintentar 1 vez.
- Si persiste: no enviar; marcar lead para generación manual.

### Ejemplo válido

```json
{
  "subject": "Desarrollo ágil para pymes - caso similar al vuestro",
  "body": "Hola,\n\nVi que desarrolláis software a medida para pymes. Nosotros ayudamos a empresas como la vuestra a reducir plazos y costes con metodologías ágiles.\n\n¿Os interesaría ver un caso de un cliente del mismo sector que pasó de 6 meses a 8 semanas en un proyecto similar?",
  "cta": "¿Os interesaría ver un caso de un cliente del mismo sector?"
}
```

---

## 3. Prompt de clasificación de respuestas

### Objetivo
Clasificar respuestas entrantes por intent y sugerir siguiente acción.

### Input
- `inbound_body`: string (texto del email entrante)
- `inbound_subject`: string
- `last_outbound_body`: string (último email que enviamos)
- `thread_summary`: string opcional (resumen del hilo)

### Prompt exacto

```
Eres un clasificador de intención comercial. Analiza la respuesta del lead y clasifícala.

REGLAS:
- Responde SOLO con un objeto JSON válido.
- Usa ÚNICAMENTE la información del email para clasificar.
- Para auto_reply: detecta vacaciones, OOO, respuestas automáticas.
- Para unsubscribe: detecta solicitud explícita de baja.

EMAIL ENTRANTE:
Subject: {inbound_subject}

Cuerpo:
---
{inbound_body}
---

ÚLTIMO EMAIL QUE ENVIAMOS:
---
{last_outbound_body}
---

Genera un JSON con esta estructura:

{
  "intent": "interested|question|objection|not_interested|unsubscribe|auto_reply",
  "confidence": 0.0-1.0,
  "urgency": "low|medium|high",
  "summary": "Resumen en una frase de la respuesta",
  "next_action": "auto_reply|manual|close_lost|pause_sequence",
  "suggested_reply": "Si next_action es auto_reply, borrador de respuesta. Si no, null"
}
```

### Output esperado (schema JSON)

```json
{
  "intent": "interested|question|objection|not_interested|unsubscribe|auto_reply",
  "confidence": "number 0-1",
  "urgency": "low|medium|high",
  "summary": "string",
  "next_action": "auto_reply|manual|close_lost|pause_sequence",
  "suggested_reply": "string | null"
}
```

### Reglas de mapeo intent → next_action
- `interested` → `manual` (humano debe seguir)
- `question` → `manual` o `auto_reply` si pregunta simple
- `objection` → `manual`
- `not_interested` → `close_lost`
- `unsubscribe` → `close_lost`
- `auto_reply` → `pause_sequence` (no contar como respuesta real)

### Validación
- `intent` debe estar en el enum; si no, `"question"`.
- `next_action` debe estar en el enum; si no, `"manual"`.
- `confidence` entre 0 y 1; si no, 0.5.
- `urgency` en enum; si no, `"medium"`.

### Fallback
Si inválido: `{ intent: "question", next_action: "manual", confidence: 0.5 }`.

---

## 4. Versiones y cambios

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | 2025-02 | Versión inicial de enriquecimiento, generación de emails y clasificación |

---

## 5. Configuración técnica recomendada

- **Modelo:** GPT-4o-mini o similar (coste/calidad).
- **Temperature:** 0.3 para enriquecimiento y clasificación; 0.5 para generación de emails.
- **Max tokens:** 1024 para enriquecimiento; 512 para emails; 256 para clasificación.
- **JSON mode:** Activar si el proveedor lo soporta (ej. `response_format: { type: "json_object" }`).
