import { env } from "../config/env.js";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  keepAlive: true,
  idleTimeoutMillis: 10000,
});

pool.on("error", (err) => {
  console.log(`[DB] unexpected Error: ${err.message}`);
});

pool.connect((error, _client, release) => {
  if (error) {
    console.log(`[DB] failed to connect: ${error.message}`);
    process.exit(1);
  }
  release();
  console.log(`[DB] live in ${env.NODE_ENV} mode`);
  console.log(`[DB] connect successfully`);
});

const shutDown = async (signal: string) => {
  console.log(`[DB] ${signal} received - closing pool...`);
  await pool.end();
  console.log(`[DB] Pool closed Exiting`);
  process.exit(0);
};

process.on("SIGTERM", () => shutDown("SIGTERM"));
process.on("SIGINT", () => shutDown("SIGINT"));

export const db = drizzle({ client: pool });
