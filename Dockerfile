FROM node:20-alpine AS base

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-workspace.yaml .npmrc ./
COPY apps ./apps
COPY services ./services
COPY packages ./packages

RUN pnpm install --no-frozen-lockfile

EXPOSE 3000

CMD ["pnpm", "--filter", "@scraperlead/web", "dev", "--", "-H", "0.0.0.0", "-p", "3000"]
