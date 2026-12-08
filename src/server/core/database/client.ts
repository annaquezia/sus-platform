import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getEnv } from "@/server/core/config/env";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

declare global {
  /**
   * The pool lives on `globalThis` so hot reloads in development reuse the
   * same connections instead of opening a new pool on every file change.
   */
  var susPlatformPool: Pool | undefined;
}

function getPool(): Pool {
  if (!globalThis.susPlatformPool) {
    globalThis.susPlatformPool = new Pool({
      connectionString: getEnv().DATABASE_URL,
      max: 10,
    });
  }
  return globalThis.susPlatformPool;
}

let database: Database | undefined;

/** Lazily connected Drizzle instance shared by every repository. */
export function getDatabase(): Database {
  if (!database) {
    database = drizzle({ client: getPool(), schema });
  }
  return database;
}
