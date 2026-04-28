# Scraperlead Monorepo

Base ejecutable del proyecto **Scraperlead** con arquitectura monorepo usando `pnpm`.

## Estructura

```text
apps/
  web/        # Next.js App Router
  api/        # API base en Node/TypeScript
services/
  worker/     # Worker base con heartbeat y health check
packages/
  config/     # Configuración compartida (tsconfig)
  types/      # Tipos compartidos de dominio
  ui/         # Componentes compartidos React
documentation/
  ...         # Documentación funcional y de proceso
```

## Requisitos

- Node.js 20+
- pnpm 10+
- Docker (opcional para entorno con contenedores)

## Arranque rápido (local)

1. Instala dependencias:

   ```bash
   pnpm install
   ```

2. Copia variables de entorno:
   - `.env.example` a `.env`
   - `apps/web/.env.example` a `apps/web/.env.local` (opcional)
   - `apps/api/.env.example` a `apps/api/.env` (opcional)
   - `services/worker/.env.example` a `services/worker/.env` (opcional)
   - En Docker Compose, `api` y `worker` sobrescriben `DATABASE_URL` para usar el hostname `postgres`
3. Arranca todo el monorepo:

   ```bash
   pnpm --filter @scraperlead/api db:migrate
   pnpm dev
   ```

Servicios por defecto:

- Web: `http://localhost:3000`
- Web Leads: `http://localhost:3000/leads`
- API: `http://localhost:4000/health`
- API Leads: `http://localhost:4000/leads`
- API Leads Import: `POST http://localhost:4000/leads/import`
- Worker: `http://localhost:4500/health`

## Comandos útiles

```bash
pnpm dev
pnpm --filter @scraperlead/api db:generate
pnpm --filter @scraperlead/api db:migrate
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Docker Compose (opcional)

```bash
docker compose up --build
```

## Próximos pasos recomendados

- Continuar implementación por parejas según [documentation/TAREAS-POR-PAREJA.md](documentation/TAREAS-POR-PAREJA.md).
- Seguir el flujo y normas de [documentation/PROTOCOLO-EQUIPO.md](documentation/PROTOCOLO-EQUIPO.md).
- Validar despliegue con [documentation/CHECKLIST-DESPLIEGUE-COOLIFY.md](documentation/CHECKLIST-DESPLIEGUE-COOLIFY.md).
