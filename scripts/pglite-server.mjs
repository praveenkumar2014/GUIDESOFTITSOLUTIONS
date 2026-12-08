/**
 * Local-development Postgres substitute.
 *
 * Gives the app a real Postgres wire-protocol server backed by PGlite (WASM)
 * so `npm run dev` works on machines without a Postgres install. Not intended
 * for production — use a real Postgres server there.
 *
 *   node scripts/pglite-server.mjs          # listens on 127.0.0.1:5432
 *   PGLITE_PORT=55432 node scripts/pglite-server.mjs
 */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = Number(process.env.PGLITE_PORT ?? 5432);
const host = process.env.PGLITE_HOST ?? "127.0.0.1";
const dataDir = process.env.PGLITE_DATA_DIR ?? "pglite-data";
const maxConnections = Number(process.env.PGLITE_MAX_CONNECTIONS ?? 20);

const db = await PGlite.create(dataDir);
const server = new PGLiteSocketServer({ db, port, host, maxConnections });

await server.start();
console.log(
  `[pglite] Postgres-compatible server on ${host}:${port} (data: ${dataDir}, max connections: ${maxConnections})`,
);

async function shutdown(signal) {
  console.log(`[pglite] ${signal} received, shutting down`);
  await server.stop();
  await db.close();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
