import { loadConfig } from './config.js';
import { createPool } from './db.js';
import { createApp } from './app.js';

const config = loadConfig();
const pool = createPool(config.DATABASE_URL);
const server = createApp(pool, config).listen(config.PORT, () => {
  console.log(`Runclub API listening on port ${config.PORT}`);
});
let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  const timeout = setTimeout(() => { process.exitCode = 1; server.closeAllConnections(); }, 10000);
  timeout.unref();
  server.close(() => { void pool.end().finally(() => clearTimeout(timeout)); });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
