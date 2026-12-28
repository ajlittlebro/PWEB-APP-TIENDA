// The public demo from end to end. Needs an empty MySQL or TiDB server:
//   DEMO_MODE=true DB_NAME=demo_test node server/setup.js && node --test integration/demo.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readdir, readFile } from "node:fs/promises";

const ready = process.env.DEMO_MODE === "true" && process.env.DB_NAME === "demo_test";

test("public demo", { skip: !ready }, async (t) => {
  const { default: app } = await import("../server/app.js");
  const { pool } = await import("../server/db.js");
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    await pool.end();
  });
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  const call = async (method, path, { cookie = "", body } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { cookie, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    let data = text;
    try {
      data = JSON.parse(text);
    } catch {
      // Some answers are plain text.
    }
    return { status: res.status, data, cookie: res.headers.getSetCookie()[0] };
  };
  const enter = async (kind = "cliente") => {
    const res = await call("POST", "/demo/" + kind);
    assert.ok(res.status < 300, JSON.stringify(res.data));
    return { cookie: res.cookie.split(";")[0], user: res.data, raw: res.cookie };
  };
  const [[game]] = await pool.query("SELECT * FROM productos ORDER BY id_producto LIMIT 1");
  const [[{ id_metodo }]] = await pool.query("SELECT id_metodo FROM metododepago LIMIT 1");
  const item = (cantidad) => ({ id_producto: game.id_producto, cantidad, precio: game.precio });
  const stock = async () =>
    (await pool.query("SELECT existencia FROM productos WHERE id_producto = ?", [game.id_producto]))[0][0].existencia;
  const buy = (cookie, cantidad, extra) =>
    call("POST", "/tienda/compras", {
      cookie,
      body: { id_metodo, envio: "Estándar", productos: [item(cantidad)], ...extra },
    });
  const add = async (cookie, cantidad) => {
    await call("POST", "/tienda/carrito/agregar", { cookie, body: item(1) });
    return call("PUT", "/tienda/carrito/actualizar", { cookie, body: item(cantidad) });
  };

  await t.test("every change outside the store is refused, for visitors and administrators", async () => {
    const allowed = /^\/(logout$|tienda\/(carrito|wishlist)\/|tienda\/compras$)/;
    const visitor = await enter();
    const admin = await enter("administracion");
    let checked = 0;
    for (const file of await readdir("server/routes")) {
      const source = await readFile("server/routes/" + file, "utf8");
      for (const [, method, route] of source.matchAll(/\.(post|put|patch|delete)\(\s*["'`]([^"'`]+)/g)) {
        const path = route.replace(/:\w+/g, "1");
        for (const { cookie } of [visitor, admin, { cookie: "" }]) {
          if (allowed.test(path) && cookie !== admin.cookie) continue;
          if (path === "/logout") continue;
          const { status } = await call(method.toUpperCase(), path, { cookie, body: {} });
          assert.equal(status, 403, method + " " + path);
        }
        checked++;
      }
    }
    assert.ok(checked > 30, "only " + checked + " routes found");
  });

  await t.test("a visitor buys with a fictitious address", async () => {
    const { cookie, user, raw } = await enter();
    assert.match(raw, /HttpOnly/i);
    assert.match(user.correo, /@demo\.invalid$/);
    const before = await stock();
    assert.equal((await add(cookie, 2)).status, 200);
    const order = await buy(cookie, 2, { calle: "Calle Real 5", cp: "12345", ciudad: "Dresden" });
    assert.equal(order.status, 201, JSON.stringify(order.data));
    assert.equal(await stock(), before - 2);
    const { data } = await call("GET", "/tienda/compras", { cookie });
    assert.equal(data.length, 1);
    assert.equal(data[0].calle, "Calle Ejemplo");
    assert.equal(data[0].cp, "00000");
    assert.equal(data[0].total, Number(game.precio) * 2);
    const other = await enter();
    assert.deepEqual((await call("GET", "/tienda/compras", { cookie: other.cookie })).data, []);
    assert.equal((await call("GET", "/crud/ventas", { cookie })).status, 403);
  });

  await t.test("the administrator reads everything and no password leaves the server", async () => {
    const { cookie, user } = await enter("administracion");
    assert.equal(user.id_rol, 1);
    const sales = await call("GET", "/crud/ventas", { cookie });
    assert.ok(sales.data.length >= 6);
    const users = await call("GET", "/crud/usuarios", { cookie });
    assert.equal(users.status, 200);
    assert.doesNotMatch(JSON.stringify([users.data, user]), /contrasena|session_version/);
    assert.ok(users.data.every((u) => u.correo.endsWith("@demo.invalid")));
  });

  await t.test("the last units are sold only once", async () => {
    await pool.query("UPDATE productos SET existencia = 1 WHERE id_producto = ?", [game.id_producto]);
    // Enter without the clean-up that refills the shelves.
    const visitors = await Promise.all(
      [1, 2, 3].map(async (n) => {
        const [{ insertId: id }] = await pool.query(
          "INSERT INTO usuarios (nombre, id_rol, correo, contrasena) VALUES ('Visitante', 2, ?, '')",
          [`visitante-race-${n}@demo.invalid`],
        );
        const { default: sign } = await import("../server/libs/jwt.js");
        await pool.query("INSERT INTO carrito (id_usuario, id_producto, cantidad) VALUES (?, ?, 1)", [
          id,
          game.id_producto,
        ]);
        return "token=" + (await sign({ id, version: 0 }));
      }),
    );
    const results = await Promise.all(visitors.map((cookie) => buy(cookie, 1)));
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409]);
    assert.equal(await stock(), 0);
  });

  await t.test("a game added in another tab stays in the cart", async () => {
    const { cookie, user } = await enter();
    await add(cookie, 1);
    const [[other]] = await pool.query("SELECT id_producto FROM productos ORDER BY id_producto DESC LIMIT 1");
    // The other tab writes while the purchase waits for its locks.
    const tab = await pool.getConnection();
    await tab.beginTransaction();
    await tab.query("SELECT 1 FROM productos WHERE id_producto = ? FOR UPDATE", [game.id_producto]);
    const purchase = buy(cookie, 1);
    await new Promise((resolve) => setTimeout(resolve, 200));
    await tab.query("INSERT INTO carrito (id_usuario, id_producto, cantidad) VALUES (?, ?, 1)", [user.id, other.id_producto]);
    await tab.commit();
    tab.release();
    const { status } = await purchase;
    const cart = (await call("GET", "/tienda/carrito", { cookie })).data;
    // MySQL makes the purchase read the new line and ask again; TiDB completes it.
    if (status === 201) assert.deepEqual(cart.map((line) => line.id_producto), [other.id_producto]);
    else assert.equal(cart.length, 2);
  });

  await t.test("limits: five orders per visitor", async () => {
    const { cookie } = await enter();
    for (let i = 0; i < 5; i++) {
      await add(cookie, 1);
      assert.equal((await buy(cookie, 1)).status, 201);
    }
    await add(cookie, 1);
    assert.equal((await buy(cookie, 1)).status, 429);
  });

  await t.test("visitors disappear after a day; sample customers stay", async () => {
    const count = async (where) =>
      (await pool.query("SELECT COUNT(*) AS n FROM usuarios WHERE correo LIKE ?", [where]))[0][0].n;
    const customers = await count("cliente-%");
    const { cookie } = await enter();
    await pool.query(
      "UPDATE usuarios SET creadaEn = NOW() - INTERVAL 25 HOUR WHERE correo LIKE 'visitante-%'",
    );
    assert.equal((await call("GET", "/demo/limpieza")).status, 204);
    assert.equal(await count("visitante-%"), 0);
    assert.equal(await count("cliente-%"), customers);
    assert.equal(customers, 3);
    const [orphans] = await pool.query(
      "SELECT id_venta FROM envios WHERE id_venta NOT IN (SELECT id_venta FROM ventas)",
    );
    assert.equal(orphans.length, 0);
    assert.equal((await call("GET", "/tienda/carrito", { cookie })).status, 401);
    assert.ok((await stock()) >= 5);
  });

  await t.test("120 visitors per hour at most", async () => {
    const rows = Array.from({ length: 120 }, (_, i) => ["Visitante", 2, `visitante-many-${i}@demo.invalid`, ""]);
    await pool.query("INSERT INTO usuarios (nombre, id_rol, correo, contrasena) VALUES ?", [rows]);
    assert.equal((await call("POST", "/demo/cliente")).status, 429);
    await pool.query("DELETE FROM usuarios WHERE correo LIKE 'visitante-many-%'");
  });
});
