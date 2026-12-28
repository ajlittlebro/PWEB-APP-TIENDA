// Connection settings, shared by the API, the setup and the sample data.
// Hosted databases such as TiDB Cloud only accept encrypted connections.
const env = (name, fallback) => process.env["DB_" + name] ?? process.env["TIDB_" + name] ?? fallback;

export const databaseName = process.env.DB_NAME ?? process.env.TIDB_DATABASE ?? "tienda-db";
export const databaseOptions = {
  host: env("HOST", "localhost"),
  port: Number(env("PORT", 3306)),
  user: env("USER", "root"),
  password: env("PASSWORD", ""),
  ...(process.env.DB_SSL === "true" && { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true, verifyIdentity: true } }),
};
