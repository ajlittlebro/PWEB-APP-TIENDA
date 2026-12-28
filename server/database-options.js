// Connection settings, shared by the API, the setup and the sample data.
// Hosted databases such as TiDB Cloud only accept encrypted connections.
const env = (name, fallback) => process.env["DB_" + name] ?? process.env["TIDB_" + name] ?? fallback;

export const databaseName = process.env.DB_NAME ?? process.env.TIDB_DATABASE ?? "tienda-db";
const host = env("HOST", "localhost");
// MySQL 8 signs in without TLS only if the client may ask for its public key.
// Allowed on this computer and for the Docker database, never for a remote one.
const isLocal = ["localhost", "127.0.0.1", "::1", "db"].includes(host);

export const databaseOptions = {
  host,
  port: Number(env("PORT", 3306)),
  user: env("USER", "root"),
  password: env("PASSWORD", ""),
  ...(process.env.DB_SSL === "true" && { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true, verifyIdentity: true } }),
  ...(process.env.DB_SSL !== "true" && isLocal && { allowPublicKeyRetrieval: true }),
};
