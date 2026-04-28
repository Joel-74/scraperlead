import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { loadProjectEnv } from '../env/load-env.js';

loadProjectEnv();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

const sql = postgres(databaseUrl, {
  max: 5,
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(sql);
