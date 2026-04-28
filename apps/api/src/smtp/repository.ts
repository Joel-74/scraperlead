import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { smtpConfigTable } from '../db/schema.js';
import { ValidationError } from '../leads/repository.js';

export type SmtpConfigInput = {
  host: string;
  port: number;
  username: string;
  password: string;
  fromEmail: string;
  fromName?: string | null;
  secure?: boolean;
};

function toPublicConfig(row: typeof smtpConfigTable.$inferSelect) {
  return {
    id: row.id,
    host: row.host,
    port: row.port,
    username: row.username,
    fromEmail: row.fromEmail,
    fromName: row.fromName,
    secure: row.secure,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    // password is intentionally omitted from responses
  };
}

export async function getSmtpConfig() {
  const [config] = await db
    .select()
    .from(smtpConfigTable)
    .where(eq(smtpConfigTable.active, true))
    .limit(1);
  return config ? toPublicConfig(config) : null;
}

export async function saveSmtpConfig(data: SmtpConfigInput) {
  if (!data.host?.trim()) throw new ValidationError('host is required');
  if (!data.port || data.port < 1 || data.port > 65535) throw new ValidationError('port must be between 1 and 65535');
  if (!data.username?.trim()) throw new ValidationError('username is required');
  if (!data.password?.trim()) throw new ValidationError('password is required');
  if (!data.fromEmail?.trim() || !data.fromEmail.includes('@')) throw new ValidationError('fromEmail must be a valid email');

  // Deactivate any existing configs
  await db.update(smtpConfigTable).set({ active: false });

  const [newConfig] = await db.insert(smtpConfigTable).values({
    host: data.host.trim(),
    port: data.port,
    username: data.username.trim(),
    password: data.password,
    fromEmail: data.fromEmail.trim(),
    fromName: data.fromName ?? null,
    secure: data.secure ?? true,
    active: true,
  }).returning();

  return toPublicConfig(newConfig);
}

export async function testSmtpConnection(id?: string) {
  let config: typeof smtpConfigTable.$inferSelect | undefined;

  if (id) {
    const [row] = await db.select().from(smtpConfigTable).where(eq(smtpConfigTable.id, id)).limit(1);
    config = row;
  } else {
    const [row] = await db.select().from(smtpConfigTable).where(eq(smtpConfigTable.active, true)).limit(1);
    config = row;
  }

  if (!config) throw new ValidationError('No SMTP configuration found');

  // Basic TCP connection test using Node.js net module
  const { createConnection } = await import('node:net');
  return new Promise<{ success: boolean; message: string }>((resolve) => {
    const socket = createConnection({ host: config!.host, port: config!.port }, () => {
      socket.destroy();
      resolve({ success: true, message: `Connected to ${config!.host}:${config!.port} successfully` });
    });
    socket.setTimeout(5000);
    socket.on('timeout', () => {
      socket.destroy();
      resolve({ success: false, message: `Connection to ${config!.host}:${config!.port} timed out` });
    });
    socket.on('error', (err) => {
      resolve({ success: false, message: `Connection failed: ${err.message}` });
    });
  });
}
