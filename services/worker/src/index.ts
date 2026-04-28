import { createServer, type IncomingMessage } from 'node:http';
import { listBootstrapJobs } from './jobs.js';
import { enrichLeadProfile } from './enrich.js';
import { scrapeLeadContacts } from './scrape.js';

const host = process.env.WORKER_HOST ?? '0.0.0.0';
const port = Number(process.env.WORKER_PORT ?? 4500);
const heartbeatMs = Number(process.env.WORKER_HEARTBEAT_MS ?? 30000);

// Worker bootstrap mínimo para validar el ciclo de vida del servicio.
const heartbeat = setInterval(() => {
  console.log(`[worker] heartbeat ${new Date().toISOString()}`);
}, heartbeatMs);

async function readJsonBody<T>(request: IncomingMessage): Promise<T> {
  let rawBody = '';

  for await (const chunk of request) {
    rawBody += chunk.toString('utf8');
  }

  return JSON.parse(rawBody) as T;
}

const server = createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/health') {
    response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    response.end(
      JSON.stringify({
        service: 'worker',
        status: 'ok',
        timestamp: new Date().toISOString(),
      }),
    );
    return;
  }

  if (request.method === 'GET' && request.url === '/jobs') {
    const jobs = listBootstrapJobs();
    response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    response.end(
      JSON.stringify({
        service: 'worker',
        mode: 'bootstrap',
        items: jobs,
        total: jobs.length,
      }),
    );
    return;
  }

  if (request.method === 'POST' && request.url === '/scrape/run') {
    void (async () => {
      try {
        const payload = await readJsonBody<{ leadId?: string; url?: string }>(request);
        if (!payload.leadId || !payload.url) {
          response.writeHead(422, { 'content-type': 'application/json; charset=utf-8' });
          response.end(JSON.stringify({ error: 'leadId and url are required' }));
          return;
        }

        const result = await scrapeLeadContacts(payload.url);
        response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        response.end(
          JSON.stringify({
            item: {
              leadId: payload.leadId,
              sourceUrl: result.sourceUrl,
              contacts: result.contacts,
            },
          }),
        );
      } catch (error) {
        response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
        response.end(
          JSON.stringify({
            error: error instanceof Error ? error.message : 'Unexpected scrape error',
          }),
        );
      }
    })();
    return;
  }

  if (request.method === 'POST' && request.url === '/enrich/run') {
    void (async () => {
      try {
        const payload = await readJsonBody<{
          leadId?: string;
          domain?: string;
          contacts?: Array<{
            type: 'email' | 'phone' | 'form' | 'linkedin';
            value: string;
            label: string;
            isPrimary: boolean;
            evidenceUrl?: string;
          }>;
        }>(request);

        if (!payload.leadId || !payload.domain || !Array.isArray(payload.contacts)) {
          response.writeHead(422, { 'content-type': 'application/json; charset=utf-8' });
          response.end(JSON.stringify({ error: 'leadId, domain and contacts are required' }));
          return;
        }

        const result = enrichLeadProfile({
          leadId: payload.leadId,
          domain: payload.domain,
          contacts: payload.contacts,
        });

        response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ item: result }));
      } catch (error) {
        response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unexpected enrich error' }));
      }
    })();
    return;
  }

  response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(port, host, () => {
  console.log(`[worker] ready on http://${host}:${port}`);
});

process.on('SIGINT', () => {
  clearInterval(heartbeat);
  server.close(() => process.exit(0));
});

process.on('SIGTERM', () => {
  clearInterval(heartbeat);
  server.close(() => process.exit(0));
});
