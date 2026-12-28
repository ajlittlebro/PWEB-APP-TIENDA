import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import bcrypt from "bcryptjs";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.CLOUDINARY_API_KEY = "";
process.env.CLOUDINARY_API_SECRET = "";
process.env.CLOUDINARY_CLOUD_NAME = "nube-local";
process.env.RESEND_API_KEY = "";
const { default: app } = await import("../server/app.js");
const { pool } = await import("../server/db.js");
const { default: sign } = await import("../server/libs/jwt.js");
const { createVenta } = await import("../server/controllers/ventas.controllers.js");
const { postCarrito, updateCarrito } = await import("../server/controllers/carrito.controllers.js");
const { deleteProducto } = await import("../server/controllers/productos.controllers.js");
const { sendRecovery, resetPassword } = await import("../server/controllers/recovery.js");
const { removeAsset, uploadImagen } = await import("../server/libs/cloudinary.js");
const { ventaSchema } = await import("../server/schemas/ventas.schema.js");
const response = () => ({
  code: 200,
  status(code) {
    this.code = code;
    return this;
  },
  sendStatus(code) {
    this.code = code;
  },
  json(body) {
    this.body = body;
  },
});
function transaction(t, query) {
  const actions = [];
  const db = {
    query,
    async beginTransaction() {
      actions.push("begin");
    },
    async commit() {
      actions.push("commit");
    },
    async rollback() {
      actions.push("rollback");
    },
    release() {
      actions.push("release");
    },
  };
  t.mock.method(pool, "getConnection", async () => db);
  return actions;
}
const item = { id_producto: 5, cantidad: 2, precio: "999.00" };
const order = {
  envio: "Estándar",
  id_metodo: 1,
  calle: "Juárez",
  numcasa: "15",
  colonia: "Centro",
  ciudad: "Monterrey",
  provincia: "Nuevo León",
  cp: "64000",
  productos: [item],
};
test("address and amount validation", () => {
  assert.ok(ventaSchema.safeParse(order).success);
  for (const input of [
    { cp: "ab" },
    { calle: " " },
    { productos: [] },
    { productos: [{ ...item, cantidad: 0 }] },
  ])
    assert.equal(ventaSchema.safeParse({ ...order, ...input }).success, false);
});
for (const [scenario, code] of [
  ["checkout", 201],
  ["stock", 409],
  ["price", 409],
  ["shipping", 500],
])
  test(scenario, async (t) => {
    const actions = transaction(t, async (sql) => {
      if (sql.includes("FROM metododepago")) return [[{ id_metodo: 1 }]];
      if (sql.includes("FROM carrito c"))
        return [
          [
            {
              ...item,
              estado: 1,
              precio: scenario === "price" ? "1.00" : item.precio,
              existencia: scenario === "stock" ? 1 : 5,
            },
          ],
        ];
      if (sql.includes("INSERT INTO envios") && scenario === "shipping") throw Error();
      return [{ insertId: 2 }];
    });
    const res = response();
    await createVenta({ usuario: { id: 4 }, body: order }, res);
    assert.equal(res.code, code);
    assert.deepEqual(actions, ["begin", code === 201 ? "commit" : "rollback", "release"]);
  });
for (const [before, stock, add, expected] of [
  [1, 2, true, 2],
  [2, 2, true, null],
  [5, 2, false, 2],
])
  test("quantity " + before + " stock " + stock, async (t) => {
    let written = null;
    transaction(t, async (sql, args) => {
      if (sql.startsWith("SELECT existencia")) return [[{ existencia: stock }]];
      if (sql.startsWith("SELECT cantidad")) return [[{ cantidad: before }]];
      written = args[0];
      return [{}];
    });
    const res = response();
    await (add ? postCarrito : updateCarrito)({ usuario: { id: 4 }, body: item }, res);
    assert.equal(written, expected);
    assert.equal(res.code, expected ? 200 : 409);
  });
for (const scenario of ["reject", "shared", "success"])
  test("image deletion " + scenario, async (t) => {
    const events = [];
    const actions = transaction(t, async (sql) => {
      if (sql.startsWith("SELECT"))
        return [[{ imagen: "https://res.cloudinary.com/nube-local/image/upload/v1/ImagenesPWEB/portada.png" }]];
      if (scenario === "reject") throw Object.assign(Error(), { errno: 1451 });
      return [{ affectedRows: 1 }];
    });
    t.mock.method(pool, "query", async () => [scenario === "shared" ? [{}] : []]);
    t.mock.method(cloudinary.uploader, "destroy", async (id) => events.push([id, ...actions]));
    const res = response();
    await deleteProducto({ params: { id: 1 } }, res);
    assert.equal(res.code, scenario === "reject" ? 409 : 204);
    assert.deepEqual(
      events,
      scenario === "success" ? [["ImagenesPWEB/portada", "begin", "commit", "release"]] : [],
    );
  });
test("local file lifecycle", async (t) => {
  const path = "client/public/tienda/flame.jpg";
  const asset = await uploadImagen(path);
  const location = "upload" + new URL(asset.secure_url).pathname;
  t.after(() => removeAsset(asset.secure_url));
  assert.ok(existsSync(location));
  await removeAsset(asset.secure_url);
  assert.equal(existsSync(location), false);
  assert.ok(existsSync(path));
});
test("recovery sends one link and invalidates it on password change", async (t) => {
  let stored, link, hash;
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    link = JSON.parse(options.body).text.split("#").pop();
    return { ok: true };
  });
  t.mock.method(pool, "query", async (sql, args) => {
    if (sql.startsWith("SELECT id_usuario,"))
      return [[{ id_usuario: 3, correo: "cliente@example.org", session_version: 0 }]];
    if (sql.startsWith("INSERT")) stored = args[3];
    if (sql.startsWith("SELECT id_usuario FROM")) return [args[0] === stored ? [{ id_usuario: 3 }] : []];
    if (sql.startsWith("UPDATE")) {
      hash = args[0];
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("DELETE")) stored = null;
    return [{}];
  });
  await sendRecovery("cliente@example.org");
  assert.match(link, /^[0-9a-f]{64}$/);
  assert.notEqual(link, stored);
  const req = { ip: "local", body: { token: link, contrasena: "clave-de-prueba" } },
    res = response();
  await resetPassword(req, res);
  assert.equal(res.code, 204);
  assert.ok(await bcrypt.compare(req.body.contrasena, hash));
  await resetPassword(req, res);
  assert.equal(res.code, 400);
});
test("HTTP routes, role checks and session revocation", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  t.mock.method(pool, "query", async (sql, args) => {
    if (sql.includes("session_version")) return [args[1] === 2 ? [{ id_usuario: 7 }] : []];
    if (sql.includes("SELECT r.rol")) return [[{ rol: "Cliente" }]];
    return [[]];
  });
  assert.equal((await fetch(base + "/tienda/productos")).status, 200);
  assert.equal((await fetch(base + "/tienda/compras")).status, 401);
  const visitor = await fetch(base + "/verify");
  assert.deepEqual([visitor.status, await visitor.json()], [200, null]);
  assert.equal((await fetch(base + "/verify", { headers: { cookie: "token=wrong" } })).status, 401);
  const request = async (version) =>
    fetch(base + "/crud/ventas", { headers: { cookie: "token=" + (await sign({ id: 7, version })) } });
  assert.equal((await request(1)).status, 401);
  assert.equal((await request(2)).status, 403);
  assert.equal(
    (
      await fetch(base + "/recuperar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: "cliente@example.org" }),
      })
    ).status,
    503,
  );
});
test("seeding does not erase existing data", async () => {
  const source = await readFile("docker/seed.mjs", "utf8");
  assert.doesNotMatch(source, /\b(TRUNCATE|DROP|DELETE FROM)\b/i);
});
