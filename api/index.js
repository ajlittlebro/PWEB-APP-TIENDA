// Entry point on Vercel. This deployment is always the public demo.
import { createHmac } from "node:crypto";
import { attachDatabasePool } from "@vercel/functions";

process.env.DEMO_MODE = "true";
process.env.DB_SSL ??= "true";
process.env.DB_POOL_SIZE ??= "3";
process.env.FRONTEND_URL ??= "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL;
// The TiDB integration provides the password; deriving the key leaves one secret less to look after.
const password = process.env.DB_PASSWORD ?? process.env.TIDB_PASSWORD;
if (!process.env.JWT_SECRET && password)
  process.env.JWT_SECRET = createHmac("sha256", password).update("session key of the demo store").digest("hex");

const { default: app } = await import("../server/app.js");
const { pool } = await import("../server/db.js");
pool.pool.config.connectionConfig.idleTimeout = pool.pool.config.idleTimeout;
attachDatabasePool(pool.pool);

export default app;
