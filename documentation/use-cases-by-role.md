# Casos de uso por rol

**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach Automático con IA  
**Versión:** 1.0  
**Fecha:** 2025-02

---

## Glosario de roles

| Rol | Descripción |
|-----|-------------|
| **Admin** | Administrador de la plataforma. Configuración global, usuarios, integraciones, límites. |
| **Sales/SDR** | Comercial que usa la plataforma para campañas. Configura queries, secuencias, revisa leads, interviene cuando es manual. |
| **Ops/Scraping** | Operaciones. Supervisa scraping, calidad de datos, reintentos, rate limits. |
| **IA/QA** | Supervisor de calidad de IA. Revisa prompts, clasificaciones, generación de emails, ajusta criterios. |
| **Manual** | Intervención humana genérica (puede ser Sales). Entra cuando el flujo requiere decisión humana. |

---

## 1. Admin

### UC-ADM-01: Configurar integraciones (Serper, SMTP, IMAP)

**Precondiciones:**
- Usuario autenticado con rol Admin.
- Credenciales de Serper, SMTP e IMAP disponibles.

**Flujo principal:**
1. Admin accede a Configuración > Integraciones.
2. Introduce API key de Serper.dev.
3. Introduce host, puerto, usuario y contraseña SMTP.
4. Introduce host, puerto, usuario y contraseña IMAP.
5. Sistema valida conectividad y guarda configuración.
6. Sistema muestra confirmación.

**Flujos alternativos:**
- 5a. Error de conectividad: sistema muestra mensaje de error y no guarda.
- 5b. Credenciales inválidas: sistema rechaza y solicita corrección.

**Postcondiciones:**
- Integraciones configuradas y disponibles para workers.

---

### UC-ADM-02: Definir límites globales (rate limits, cuotas)

**Precondiciones:**
- Usuario autenticado con rol Admin.

**Flujo principal:**
1. Admin accede a Configuración > Límites.
2. Define rate limit por dominio (emails/día).
3. Define rate limit global diario.
4. Define cuota máxima de leads por campaña (opcional).
5. Sistema guarda y aplica límites.
6. Sistema muestra confirmación.

**Postcondiciones:**
- Los workers respetan los nuevos límites.

---

### UC-ADM-03: Gestionar usuarios y permisos

**Precondiciones:**
- Usuario autenticado con rol Admin.

**Flujo principal:**
1. Admin accede a Usuarios.
2. Lista usuarios existentes con sus roles.
3. Crea nuevo usuario con email y rol.
4. Sistema envía invitación.
5. Usuario acepta y se registra.

**Flujos alternativos:**
- 4a. Email ya existente: sistema rechaza y sugiere editar el existente.
- Admin edita rol de usuario existente.
- Admin desactiva usuario.

**Postcondiciones:**
- Usuarios con permisos coherentes a su rol.

---

## 2. Sales / SDR

### UC-SAL-01: Configurar queries de discovery

**Precondiciones:**
- Usuario autenticado con rol Sales.
- Serper configurado.

**Flujo principal:**
1. Sales accede a Campañas > Discovery.
2. Crea nueva query con: nicho, ubicación, palabras clave, idioma.
3. Sistema valida y guarda query.
4. Sales puede ejecutar discovery manualmente o programar ejecución.

**Flujos alternativos:**
- 3a. Query vacía o inválida: sistema rechaza.
- Sales edita o elimina query existente.

**Postcondiciones:**
- Queries disponibles para el worker de discovery.

---

### UC-SAL-02: Configurar secuencias de follow-up

**Precondiciones:**
- Usuario autenticado con rol Sales.

**Flujo principal:**
1. Sales accede a Secuencias.
2. Crea nueva secuencia con nombre.
3. Añade pasos: delay (ej. 72h, 120h) y plantilla/mensaje (o marca "generar con IA").
4. Activa la secuencia.
5. Sistema guarda y la aplica a leads en WAITING_REPLY.

**Flujos alternativos:**
- Sales desactiva secuencia.
- Sales edita orden o contenido de pasos.

**Postcondiciones:**
- Secuencia activa disponible para automatización.

---

### UC-SAL-03: Revisar y gestionar leads en Kanban

**Precondiciones:**
- Usuario autenticado con rol Sales.
- Leads existen en el sistema.

**Flujo principal:**
1. Sales accede al Kanban.
2. Visualiza columnas por estado (NEW, DISCOVERED, … MANUAL, WON, LOST).
3. Arrastra lead de una columna a otra (cambio de estado).
4. Sistema actualiza estado, registra actividad y dispara automatizaciones asociadas.

**Flujos alternativos:**
- Sales abre detalle del lead (perfil, historial, emails).
- Sales asigna lead a otro usuario (si multiusuario).
- Sales marca lead como WON o LOST manualmente.

**Postcondiciones:**
- Estado del lead actualizado y trazado.

---

### UC-SAL-04: Intervenir en lead manual

**Precondiciones:**
- Lead en estado MANUAL.
- Usuario asignado o con permiso.

**Flujo principal:**
1. Sales accede al lead en estado MANUAL.
2. Revisa contexto: historial de emails, clasificación IA, perfil de la empresa.
3. Redacta respuesta manual o marca acción (ej. cerrar, reasignar).
4. Envía email (o ejecuta acción).
5. Sistema registra actividad y actualiza estado según la acción.

**Flujos alternativos:**
- Sales pasa lead de vuelta a automatización (ej. ENGAGED → WAITING_REPLY con follow-up).
- Sales cierra como WON o LOST.

**Postcondiciones:**
- Lead procesado por humano; trazabilidad completa.

---

### UC-SAL-05: Enviar email manual (MVP)

**Precondiciones:**
- Lead en estado READY_TO_SEND o superior.
- SMTP configurado.

**Flujo principal:**
1. Sales selecciona lead.
2. Revisa email generado por IA (o redacta uno).
3. Confirma envío.
4. Sistema envía vía SMTP, registra Message-ID, token y lead.
5. Lead pasa a EMAIL_SENT / WAITING_REPLY.

**Flujos alternativos:**
- Rate limit alcanzado: sistema avisa y bloquea envío.
- Sin email de contacto: sistema avisa.

**Postcondiciones:**
- Email enviado, trazado y asociado al lead.

---

## 3. Ops / Scraping

### UC-OPS-01: Ejecutar scraping manual

**Precondiciones:**
- Usuario con rol Ops.
- Lead en estado NEW o DISCOVERED con URL válida.

**Flujo principal:**
1. Ops accede a Leads o cola de scraping.
2. Selecciona lead(s) para scrapear.
3. Dispara job de scraping.
4. Sistema ejecuta scraping (contact, impressum, homepage).
5. Sistema extrae emails, teléfonos, formularios y evidencias.
6. Lead pasa a SCRAPED (o mantiene estado si no hay contactos).

**Flujos alternativos:**
- 5a. Error de red / timeout: sistema reintenta según política.
- 5b. Sin datos de contacto: lead marcado para revisión o descarte.

**Postcondiciones:**
- lead_contacts poblados con evidencias.

---

### UC-OPS-02: Revisar calidad de datos scrapeados

**Precondiciones:**
- Leads en estado SCRAPED.

**Flujo principal:**
1. Ops accede a vista de leads scrapeados.
2. Revisa evidencias (URL, snippet) por contacto.
3. Marca contacto como verificado o inválido.
4. Sistema actualiza is_verified y permite filtrar por calidad.

**Flujos alternativos:**
- Ops dispara re-scraping si sospecha datos incompletos.

**Postcondiciones:**
- Calidad de contactos mejor documentada.

---

### UC-OPS-03: Gestionar reintentos y fallos de scraping

**Precondiciones:**
- Jobs de scraping configurados con reintentos.

**Flujo principal:**
1. Sistema detecta fallo (timeout, 4xx/5xx, parse error).
2. Job se reencola con delay.
3. Tras N reintentos fallidos, lead se marca como "scraping_failed".
4. Ops accede a cola de fallidos.
5. Ops revisa logs, ajusta URL o estrategia, y re-lanza manualmente.

**Postcondiciones:**
- Fallos trazados; posibilidad de recuperación manual.

---

## 4. IA / QA

### UC-IA-01: Revisar clasificación de respuestas

**Precondiciones:**
- Respuestas entrantes clasificadas por IA.

**Flujo principal:**
1. IA/QA accede a clasificaciones recientes.
2. Filtra por intent (interested, not_interested, etc.).
3. Revisa ejemplos: respuesta original vs. clasificación asignada.
4. Marca clasificación incorrecta.
5. Sistema registra corrección para análisis y mejora de prompts.

**Flujos alternativos:**
- IA/QA exporta muestras para entrenamiento o ajuste de prompts.

**Postcondiciones:**
- Dataset de correcciones disponible para iterar prompts.

---

### UC-IA-02: Ajustar prompts de enriquecimiento

**Precondiciones:**
- Usuario con rol IA/QA o Admin.
- Acceso a configuración de prompts.

**Flujo principal:**
1. IA/QA accede a Prompts > Enriquecimiento.
2. Revisa plantilla actual y ejemplos de salida.
3. Edita prompt (instrucciones, formato JSON, restricciones).
4. Guarda versión con comentario.
5. Sistema aplica nuevo prompt en próximo job de enriquecimiento.

**Flujos alternativos:**
- Revertir a versión anterior si hay degradación.

**Postcondiciones:**
- Nuevo prompt activo; trazabilidad de versiones.

---

### UC-IA-03: Ajustar prompts de generación de emails

**Precondiciones:**
- Usuario con rol IA/QA o Admin.

**Flujo principal:**
1. IA/QA accede a Prompts > Generación de emails.
2. Revisa plantilla, ejemplos y restricciones (longitud, tono, CTA).
3. Edita prompt.
4. Guarda versión.
5. Sistema usa nuevo prompt para próximos emails.

**Postcondiciones:**
- Calidad de emails mejorada; versionado de prompts.

---

### UC-IA-04: Revisar detección de intents

**Precondiciones:**
- Clasificador de intents activo.

**Flujo principal:**
1. IA/QA accede a Clasificación > Intents.
2. Revisa distribución (interested, question, objection, not_interested, unsubscribe, auto_reply).
3. Identifica intents mal clasificados mediante muestras.
4. Propone ajustes de prompts o reglas.
5. Documenta cambios en ai-prompts-spec.

**Postcondiciones:**
- Mejora continua del clasificador.

---

## 5. Manual (intervención humana)

### UC-MAN-01: Recibir lead escalado a manual

**Precondiciones:**
- Automatización detecta necesidad de intervención humana.
- Lead pasa a estado MANUAL.

**Flujo principal:**
1. Sistema mueve lead a MANUAL y opcionalmente asigna usuario.
2. Usuario recibe notificación (si configurado).
3. Usuario abre lead y ve: historial de emails, clasificación IA, perfil empresa, motivo del escalado.
4. Usuario decide acción (responder, cerrar, reasignar).

**Postcondiciones:**
- Humano tiene contexto completo para actuar.

---

### UC-MAN-02: Resolver email no identificado

**Precondiciones:**
- Email entrante no pudo asociarse a ningún lead (heurística fallida).

**Flujo principal:**
1. Sistema coloca email en "pendiente de asignación".
2. Usuario accede a cola de emails no identificados.
3. Revisa From, Subject, References.
4. Asigna manualmente a lead correcto o marca como no aplicable.
5. Sistema procesa email como inbound del lead asignado.

**Flujos alternativos:**
- Crear lead nuevo si corresponde a prospecto distinto.

**Postcondiciones:**
- Email procesado y asociado a lead; feedback para mejorar heurística.

---

### UC-MAN-03: Gestionar unsubscribe / baja

**Precondiciones:**
- IA clasifica respuesta como "unsubscribe" o similar.

**Flujo principal:**
1. Sistema marca dominio/email como bloqueado para futuros envíos.
2. Lead pasa a LOST (o estado "unsubscribed").
3. Usuario puede revisar en auditoría qué lead pidió baja.
4. Sistema no envía más emails a ese contacto/dominio.

**Postcondiciones:**
- Cumplimiento de solicitud de baja; trazabilidad.
