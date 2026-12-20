import { readFile } from "node:fs/promises";
export async function migrate(db) {
  await db.query(await readFile(new URL("./sql/pedidos.sql", import.meta.url), "utf8"));
  for (const [table, column, definition] of [
    ["productos", "clasificacion", "VARCHAR(25) DEFAULT 'Sin clasificar'"],
    ["usuarios", "session_version", "INT UNSIGNED NOT NULL DEFAULT 0"],
  ]) {
    const [cols] = await db.query("SHOW COLUMNS FROM ?? LIKE ?", [table, column]);
    if (!cols.length) await db.query("ALTER TABLE ?? ADD COLUMN ?? " + definition, [table, column]);
  }
  await db.query(
    "CREATE TABLE IF NOT EXISTS recuperaciones (id_usuario INT PRIMARY KEY, digest CHAR(64) NOT NULL UNIQUE, correo VARCHAR(200) NOT NULL, version INT UNSIGNED NOT NULL, expira DATETIME NOT NULL, FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE) ENGINE=InnoDB",
  );
  await db.query("INSERT IGNORE INTO roles (id_rol,rol) VALUES (1,'Administrador'),(2,'Cliente')");
  const [roles] = await db.query("SELECT rol FROM roles WHERE id_rol IN (1,2) ORDER BY id_rol");
  if (roles[0]?.rol !== "Administrador" || roles[1]?.rol !== "Cliente")
    throw new Error("Revisa los roles existentes antes de continuar");
}
