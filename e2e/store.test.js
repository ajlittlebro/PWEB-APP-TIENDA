import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import express from "express";
import { once } from "node:events";
import path from "node:path";
const product = {
  id_producto: 1,
  nombre: "Starfall Odyssey",
  precio: "999.00",
  id_plataforma: 1,
  nombre_plataforma: "PC",
  existencia: 2,
  fecha_lanzamiento: "2025-01-02",
  imagen: "/portadas/juego-1.svg",
};
test("Storefront and dashboard in Chrome", async (t) => {
  const app = express();
  app.use(express.static("client/dist"));
  app.get("*", (_req, res) => res.sendFile(path.resolve("client/dist/index.html")));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  let signedIn = true,
    admin = false,
    saved = false,
    quantity = 5,
    order;
  await page.route("**/api/**", (route) => {
    const req = route.request(),
      url = new URL(req.url()).pathname.slice(4);
    let json = [],
      status = 200;
    if (url === "/verify")
      json = signedIn ? { nombre: "Cliente Ejemplo", id: 2, id_rol: admin ? 1 : 2, correo: "cliente@example.org" } : false;
    if (url === "/tienda/productos")
      json = [
        product,
        { ...product, id_producto: 2, nombre: "Kingdom of Ash", imagen: "/portadas/juego-2.svg" },
        { ...product, id_producto: 3, nombre: "Turbo Circuit 24", imagen: "/portadas/juego-3.svg" },
      ];
    if (url === "/tienda/productos/1") json = product;
    if (url === "/tienda/carrito") json = [{ ...product, cantidad: quantity }];
    if (url === "/tienda/carrito/actualizar") quantity = req.postDataJSON().cantidad;
    if (url === "/tienda/metodos") json = [{ id_metodo: 1, metodo: "Tarjeta" }];
    if (url === "/tienda/compras" && req.method() === "POST") {
      order = req.postDataJSON();
      json = { id_venta: 12 };
    }
    if (url === "/crud/generos/1") {
      if (req.method() === "PUT" && !saved) {
        status = 409;
        json = { message: "Duplicado" };
      } else json = { id_genero: 1, nombre: "Aventura" };
    }
    if (url === "/tienda/generos") json = [{ id_genero: 1, nombre: "Aventura" }];
    return route.fulfill({ status, json });
  });
  async function checkWidth(label) {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, label + " overflow " + overflow);
  }
  for (const width of [360, 768, 1440])
    await t.test("catalog " + width, async () => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + "/tienda/catalogo");
      await page.locator(".juegos article").first().waitFor();
      await checkWidth("catalog " + width);
      if (process.env.CAPTURE_DOCS) await page.screenshot({ path: "docs/catalog-" + width + ".png" });
      await page.getByLabel("Buscar videojuego").fill("sin coincidencias");
      await page.getByLabel("Buscar videojuego").press("Enter");
      await page.getByText(/Sin resultados/).waitFor();
    });
  await t.test("product details and gallery", async () => {
    await page.goto(base + "/tienda/catalogo/producto/1");
    await page.getByRole("heading", { name: "Starfall Odyssey (PC)" }).waitFor();
    await page.getByLabel("Ampliar portada").click();
    await page.locator("dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
  });
  await t.test("stock and purchase", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "/tienda/carrito");
    await page.getByLabel("Reducir cantidad de Starfall Odyssey").click();
    await page.getByText("Pasar a comprar").click();
    assert.equal(quantity, 2);
    await page.getByLabel("Tarjeta").check();
    await checkWidth("checkout");
    for (const [name, value] of Object.entries({
      calle: "Juárez",
      numcasa: "15",
      colonia: "Centro",
      ciudad: "Monterrey",
      provincia: "Nuevo León",
      cp: "64000",
    }))
      await page.locator('[name="' + name + '"]').fill(value);
    await page.getByText("Compra ahora").click();
    await page.getByText(/Compra confirmada/).waitFor();
    assert.deepEqual(order.productos, [{ id_producto: 1, cantidad: 2, precio: "999.00" }]);
  });
  await t.test("customer redirected from admin", async () => {
    await page.goto(base + "/crud/generos");
    await page.waitForURL("**/tienda/catalogo");
  });
  await t.test("admin login loads its layout on direct entry", async () => {
    signedIn = false;
    await page.goto(base + "/crud/login");
    await page.getByLabel("Correo").waitFor();
    assert.equal(await page.locator(".entrada").evaluate((el) => getComputedStyle(el).display), "flex");
    await checkWidth("admin login");
  });
  await t.test("direct dashboard entry and refresh keep sidebar and cards aligned", async () => {
    signedIn = true;
    admin = true;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base + "/crud/dashboard");
    for (const width of [1440, 360]) {
      if (width === 360) {
        await page.setViewportSize({ width, height: 800 });
        await page.reload();
      }
      await page.locator(".indicadores a").first().waitFor();
      const aside = await page.locator(".admin aside").boundingBox();
      const main = await page.locator(".admin main").boundingBox();
      const cards = await page.locator(".indicadores a").evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().top)
      );
      assert.equal(cards.length, 4);
      assert.equal(cards.filter((y) => y === cards[0]).length, width === 1440 ? 4 : 2);
      if (width === 1440) assert.ok(aside.x + aside.width <= main.x + 1);
      else assert.ok(aside.y + aside.height <= main.y + 1);
      await checkWidth("dashboard " + width);
    }
  });
  await t.test("failed edit retains form until retry succeeds", async () => {
    admin = true;
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(base + "/crud/generos/1");
    await page.getByText("ID del género: 1").waitFor();
    await page.getByPlaceholder("Nombre", { exact: true }).fill("Puzzle");
    await page.getByText("Guardar", { exact: true }).click();
    await page.locator("dialog [role=alert]").waitFor();
    assert.equal(await page.getByPlaceholder("Nombre", { exact: true }).inputValue(), "Puzzle");
    saved = true;
    await page.getByText("Guardar", { exact: true }).click();
    await page.waitForURL("**/crud/generos");
  });
  assert.deepEqual(errors, []);
});
