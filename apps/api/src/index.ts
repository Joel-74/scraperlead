import { createApiServer } from './server.js';

const port = Number(process.env.API_PORT ?? 4000);
const host = process.env.API_HOST ?? '0.0.0.0';

const server = createApiServer();

server.listen(port, host, () => {
  console.log(`[api] ready on http://${host}:${port}`);
});
