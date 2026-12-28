import { createPool } from "mysql2/promise";
import { databaseName, databaseOptions } from "./database-options.js";
import { demo } from "./demo/mode.js";

export const pool = createPool({
  ...databaseOptions,
  database: databaseName,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
  // The hosted demo sleeps between visits: idle connections must not outlive it.
  ...(demo && { maxIdle: 1, idleTimeout: 10000 }),
});
