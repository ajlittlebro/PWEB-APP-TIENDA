// Prepares an empty database: tables, required rows and sample data. Safe to run again.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { createConnection } from "mysql2/promise";
import { databaseName, databaseOptions } from "./database-options.js";
import { migrate } from "./migrate.js";
import { demo } from "./demo/mode.js";
import { addSampleOrders } from "./demo/orders.js";

const db = await createConnection(databaseOptions);
try {
  await db.query("CREATE DATABASE IF NOT EXISTS ??", [databaseName]);
  await db.query("USE ??", [databaseName]);
  const schema = await readFile(new URL("./sql/BDD.sql", import.meta.url), "utf8");
  for (const statement of schema.split(/;\s*$/m)) if (statement.trim()) await db.query(statement);
  await migrate(db);
  // The demo opens the administration panel to everybody, so it never runs on a store with real accounts.
  if (demo) {
    const [real] = await db.query("SELECT 1 FROM usuarios WHERE correo NOT LIKE '%@demo.invalid' LIMIT 1");
    if (real.length) throw new Error("This database has accounts that do not belong to the demo");
  }
  const [products] = await db.query("SELECT 1 FROM productos LIMIT 1");
  if (!products.length) await import("../docker/seed.mjs");
  if (demo) await addSampleOrders(db);
} finally {
  await db.end();
}
console.log("Database ready");
