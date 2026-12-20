import test from "node:test";
import { once } from "node:events";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

// Only write to the disposable service created by the workflow.
test(
  "signup, cart, checkout and stock in MySQL",
  { skip: process.env.GITHUB_ACTIONS !== "true" || process.env.DB_PASSWORD !== "ci-only" },
  async (t) => {
    const { default: app } = await import("../server/app.js");
    const { pool } = await import("../server/db.js");
    const { migrate } = await import("../server/migrate.js");
    t.after(() => pool.end());
    await migrate(pool);
    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await once(server, "listening");
    const base = "http://127.0.0.1:" + server.address().port + "/api";
    let cookie = "";
    async function request(url, body, status = 200) {
      const res = await fetch(base + url, {
        method: body ? "POST" : "GET",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      assert.equal(res.status, status, url + " " + text);
      if (res.headers.has("set-cookie")) cookie = res.headers.get("set-cookie").split(";")[0];
      return text ? JSON.parse(text) : null;
    }
    await request("/register", {
      nombre: "Cliente CI",
      correo: randomUUID() + "@example.org",
      contrasena: "fixture-password",
    });
    const [game] = await request("/tienda/productos");
    const item = { id_producto: game.id_producto };
    await request("/tienda/carrito/agregar", item);
    await request("/tienda/carrito/agregar", item);
    const [line] = await request("/tienda/carrito");
    assert.equal(line.cantidad, 2);
    const [method] = await request("/tienda/metodos");
    const order = {
      calle: "Juárez",
      numcasa: "1",
      colonia: "Centro",
      ciudad: "Monterrey",
      provincia: "Nuevo León",
      cp: "64000",
      envio: "Estándar",
      id_metodo: method.id_metodo,
      productos: [line],
    };
    await request("/tienda/compras", order, 201);
    assert.deepEqual(await request("/tienda/carrito"), []);
    assert.equal((await request("/tienda/productos/" + game.id_producto)).existencia, game.existencia - 2);
    assert.equal((await request("/tienda/compras"))[0].total, Number(game.precio) * 2);
    await request("/tienda/compras", order, 409);
  },
);
