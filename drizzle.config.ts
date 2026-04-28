import { loadProjectEnv } from './apps/api/src/env/load-env.ts';
import { defineConfig } from 'drizzle-kit';

loadProjectEnv();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to run Drizzle commands');
}

export default defineConfig({
  schema: './apps/api/src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
