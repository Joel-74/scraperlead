# Checklist de despliegue en Coolify — Scraperlead

**Uso:** Repasar antes de cada despliegue a Staging y a Producción.  
**Referencia:** [PROTOCOLO-EQUIPO.md](PROTOCOLO-EQUIPO.md#9-entornos-y-cicd-coolify)

---

## Antes del merge (responsabilidad de quien abre el PR)

- [ ] La rama está actualizada con la rama base (`develop` o `main` según flujo).
- [ ] CI en verde: lint (ESLint, Prettier) y tests pasan.
- [ ] El PR tiene al menos 1 aprobación según CODEOWNERS.
- [ ] No hay migraciones de BD sin revisar; si las hay, están en una migración nueva y documentada en el PR.
- [ ] Variables de entorno nuevas están documentadas en `.env.example` (sin valores secretos).

---

## Despliegue a Staging (`develop`)

| Paso | Acción | Comprobación |
|------|--------|--------------|
| 1 | Merge a `develop` (o push si el despliegue es automático). | Pipeline / webhook Coolify disparado. |
| 2 | Revisar en Coolify que el build termina sin error. | Logs sin fallos de build o de instalación de dependencias. |
| 3 | Comprobar que las variables de entorno de Staging están definidas. | No usar credenciales de producción. |
| 4 | Si hay migraciones, comprobar que se ejecutan en el pipeline o ejecutarlas manualmente en la BD de Staging. | Esquema de BD al día. |
| 5 | Comprobar que la aplicación arranca (health check o ruta raíz). | Respuesta 200 o health OK. |
| 6 | Prueba rápida de la funcionalidad desplegada. | Flujo crítico funciona en Staging. |

---

## Despliegue a Producción (`main`)

| Paso | Acción | Comprobación |
|------|--------|--------------|
| 1 | Confirmar que Staging está estable y la funcionalidad está validada. | Sin incidencias abiertas en Staging. |
| 2 | Abrir PR de `develop` → `main` (o seguir el flujo acordado). | PR revisado y aprobado. |
| 3 | Merge a `main`. | Pipeline Coolify de producción disparado. |
| 4 | Revisar en Coolify que el build y el deploy terminan correctamente. | Logs sin errores. |
| 5 | Variables de entorno de Producción correctas (SMTP, IMAP, OpenAI, BD, etc.). | No mezclar con Staging. |
| 6 | Migraciones: aplicar en el orden correcto sobre la BD de producción (con backup si son destructivas). | BD consistente. |
| 7 | Verificar health check o ruta principal de la app. | App responde. |
| 8 | Monitoreo breve post-despliegue (logs, errores, latencia). | Sin picos de error. |

---

## Rollback

Si algo falla en Producción:

1. En Coolify: volver a desplegar la **revisión anterior** (commit o imagen previa).
2. Si el fallo viene de una migración: valorar rollback de la migración (si es reversible) o aplicar un hotfix en código y nueva migración correctiva.
3. Comunicar al equipo y documentar el incidente (causa y medidas).

---

## Entornos resumidos

| Entorno | Rama | Uso |
|---------|------|-----|
| Staging | `develop` | Integración y pruebas antes de producción. |
| Producción | `main` | Solo releases estables. |

No desplegar a producción desde ramas `feature/*` ni `fix/*`; todo debe pasar por `develop` y luego por `main`.
