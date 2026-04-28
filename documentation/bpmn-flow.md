# Diagramas de flujo BPMN

**Proyecto:** Plataforma de Lead Generation, Scraping y Outreach Automático con IA  
**Versión:** 1.0  
**Fecha:** 2025-02

---

## Glosario BPMN

| Símbolo / Término | Significado en este documento |
|-------------------|------------------------------|
| **Evento de inicio** | Punto de arranque del proceso |
| **Evento de fin** | Fin de un flujo o subflujo |
| **Tarea** | Actividad atómica ejecutada por el sistema o humano |
| **Gateway XOR** | Decisión exclusiva (solo un camino) |
| **Gateway paralelo** | Varias ramas se ejecutan en paralelo |
| **Lane** | Agrupación por actor (Sistema, Usuario, IA) |

---

## 1. Flujo principal end-to-end (Mermaid)

```mermaid
flowchart TB
    subgraph Start [Inicio]
        E1((Inicio))
    end

    subgraph Discovery [Discovery]
        T1[Definir queries]
        T2[Consultar Serper]
        T3[Extraer URLs orgánicas]
        T4[Deduplicar y filtrar]
        T5[Almacenar discovered_urls]
    end

    subgraph LeadCreation [Creación de leads]
        T6[Crear lead por dominio]
        T7[Calcular score inicial]
    end

    subgraph Scraping [Scraping]
        T8[Scrapear páginas contacto/legal]
        T9[Extraer emails, teléfonos, formularios]
        T10[Guardar evidencias]
    end

    subgraph Enrichment [Enriquecimiento]
        T11[IA: Generar perfil empresa]
        T12[IA: Identificar personalización]
    end

    subgraph Outreach [Outreach]
        T13[IA: Generar email personalizado]
        T14[Enviar vía SMTP]
        T15[Registrar Message-ID y token]
    end

    subgraph Inbound [Recepción]
        T16[Polling IMAP]
        T17[Identificar lead por Message-ID/References/token]
    end

    subgraph Classification [Clasificación]
        G1{Lead identificado?}
        T18[IA: Clasificar respuesta]
        G2{Intent?}
    end

    subgraph Actions [Acciones post-clasificación]
        T19[Pasar a MANUAL]
        T20[Cerrar LOST]
        T21[Pausar secuencia]
        T22[Responder automáticamente]
    end

    subgraph End [Fin]
        E2((Fin flujo automático))
    end

    E1 --> T1
    T1 --> T2 --> T3 --> T4 --> T5
    T5 --> T6 --> T7 --> T8 --> T9 --> T10
    T10 --> T11 --> T12 --> T13 --> T14 --> T15
    T15 --> T16 --> T17 --> G1
    G1 -->|Sí| T18 --> G2
    G1 -->|No| T19
    G2 -->|interested/question/complexo| T19
    G2 -->|not_interested/unsubscribe| T20
    G2 -->|respuesta recibida| T21
    G2 -->|auto_reply| T22
    T19 --> E2
    T20 --> E2
    T21 --> E2
    T22 --> E2
```

---

## 2. Lectura BPMN del flujo principal

### Eventos

| ID | Tipo | Descripción |
|----|------|-------------|
| E1 | Inicio | Arranque del proceso de lead generation |
| E2 | Fin | Fin del flujo automático (manual o cierre) |

### Tareas (por lane implícito)

| ID | Nombre | Actor | Descripción |
|----|--------|-------|-------------|
| T1 | Definir queries | Admin/Sales | Configurar búsquedas por nicho, zona, intención |
| T2 | Consultar Serper | Sistema | Llamada a Serper.dev API |
| T3 | Extraer URLs | Sistema | Parseo de resultados orgánicos |
| T4 | Deduplicar y filtrar | Sistema | Eliminar duplicados, filtrar PDFs/no deseados |
| T5 | Almacenar discovered_urls | Sistema | Persistencia en BD |
| T6 | Crear lead por dominio | Sistema | 1 lead = 1 dominio |
| T7 | Calcular score inicial | Sistema | Scoring por keywords, URL, dominio |
| T8 | Scrapear páginas | Sistema | Cheerio/Playwright sobre contact, impressum, etc. |
| T9 | Extraer contactos | Sistema | Emails, teléfonos, formularios, evidencias |
| T10 | Guardar evidencias | Sistema | URL + snippet por dato |
| T11 | IA: Perfil empresa | IA | Resumen, nicho, pain points |
| T12 | IA: Personalización | IA | Puntos de personalización, tono, idioma |
| T13 | IA: Generar email | IA | Subject + cuerpo + CTA |
| T14 | Enviar SMTP | Sistema | Envío controlado, rate limit |
| T15 | Registrar envío | Sistema | Message-ID, token, lead |
| T16 | Polling IMAP | Sistema | Lectura periódica del buzón |
| T17 | Identificar lead | Sistema | In-Reply-To > References > token > From |
| T18 | IA: Clasificar | IA | Intent, urgencia, siguiente acción |
| T19 | Pasar a MANUAL | Sistema | Asignar a humano |
| T20 | Cerrar LOST | Sistema | Estado LOST, registro |
| T21 | Pausar secuencia | Sistema | Parar follow-ups |
| T22 | Responder automáticamente | Sistema | Enviar reply generado por IA |

### Gateways

| ID | Tipo | Condición |
|----|------|-----------|
| G1 | XOR | Lead identificado (sí → clasificar, no → MANUAL) |
| G2 | XOR | Intent de la respuesta (interested/question/objection → MANUAL; not_interested/unsubscribe → LOST; respuesta genérica → pausar; auto_reply → auto-reply) |

---

## 3. Subflujo: Discovery + Creación de leads

```mermaid
flowchart LR
    subgraph Input
        I1[Queries configuradas]
    end

    subgraph Discovery
        D1[Serper API]
        D2[Parse URLs]
        D3[Deduplicar dominios]
        D4[Filtrar PDFs, marketplaces]
        D5[Scoring por keywords]
    end

    subgraph Output
        O1[discovered_urls]
        O2[leads NEW]
    end

    I1 --> D1 --> D2 --> D3 --> D4 --> D5
    D5 --> O1
    O1 --> O2
```

---

## 4. Subflujo: Secuencia de follow-ups

```mermaid
flowchart TB
    subgraph Trigger
        TR1[Lead en WAITING_REPLY]
    end

    subgraph Check
        C1{72h sin respuesta?}
        C2{120h sin respuesta?}
        C3{Respuesta recibida?}
    end

    subgraph Actions
        A1[Follow-up 1]
        A2[Follow-up 2]
        A3[Pausar secuencia]
        A4[Pasar a ENGAGED]
    end

    subgraph End
        E1((Continuar))
        E2((Cerrar secuencia))
    end

    TR1 --> C1
    C1 -->|Sí| A1 --> E1
    C1 -->|No| C2
    C2 -->|Sí| A2 --> E1
    C2 -->|No| C3
    C3 -->|Sí| A3 --> A4 --> E2
    C3 -->|No| E1
```

---

## 5. Subflujo: Identificación de lead en respuestas IMAP

```mermaid
flowchart TB
    subgraph Input
        I1[Email entrante]
    end

    subgraph Parse
        P1[Extraer In-Reply-To]
        P2[Extraer References]
        P3[Extraer Subject]
        P4[Extraer From]
    end

    subgraph Match
        M1{Buscar Message-ID en BD}
        M2{Buscar References}
        M3{Buscar token en Subject}
        M4{Heurística From}
    end

    subgraph Result
        R1[Lead encontrado]
        R2[Cola manual / sin asignar]
    end

    I1 --> P1 --> P2 --> P3 --> P4
    P1 --> M1
    M1 -->|Encontrado| R1
    M1 -->|No| M2
    M2 -->|Encontrado| R1
    M2 -->|No| M3
    M3 -->|Encontrado| R1
    M3 -->|No| M4
    M4 -->|Encontrado| R1
    M4 -->|No| R2
```

---

## 6. Estados del lead (mapeo Kanban ↔ BPMN)

| Estado Kanban | Descripción BPMN |
|---------------|------------------|
| NEW | Lead creado, pendiente de scraping |
| DISCOVERED | URLs descubiertas, aún no scrapeadas |
| SCRAPED | Datos de contacto extraídos |
| ENRICHED | Perfil IA generado |
| READY_TO_SEND | Listo para envío |
| EMAIL_SENT | Primer email enviado |
| WAITING_REPLY | Esperando respuesta del lead |
| ENGAGED | Hay interacción (respuesta recibida) |
| MANUAL | Intervención humana necesaria |
| WON | Cerrado positivamente |
| LOST | Cerrado sin conversión |
