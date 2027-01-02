import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  // The route reports a clear configuration error; do not log credentials.
}

declare global {
  // Reuse the pool between requests in a warm serverless instance.
  // eslint-disable-next-line no-var
  var energyTrackerPool: Pool | undefined;
}

function createPool(): Pool {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  const pool = new Pool({
    connectionString,
    max: 1,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
    application_name: "energytracker-web",
  });

  attachDatabasePool(pool);
  return pool;
}

export function getDatabasePool(): Pool {
  if (!globalThis.energyTrackerPool) {
    globalThis.energyTrackerPool = createPool();
  }

  return globalThis.energyTrackerPool;
}
