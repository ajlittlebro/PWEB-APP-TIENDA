// The public demo in Chrome, with its own build and without a server.
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import express from "express";

process.env.VITE_DEMO = "true";
const { build } = await import("../client/node_modules/vite/dist/node/index.js");

test("Public demo in Chrome", async (t) => {
  const outDir = await mkdtemp(path.join(tmpdir(), "store-demo-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const start = process.cwd();
  process.chdir("client"); // Tailwind looks for its configuration here.
  await build({ build: { outDir, emptyOutDir: true }, logLevel: "warn" });
  process.chdir(start);

  const app = express();
  app.use(express.static(outDir));
  app.get("*", (_req, res) => res.sendFile(path.join(outDir, "index.html")));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());

  const errors = [];
  const open = async (locale) => {
    const context = await browser.newContext({ locale, reducedMotion: "reduce", viewport: { width: 375, height: 800 } });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/api/**", (route) => {
      const url = route.request().url();
      return route.fulfill({ json: url.endsWith("/verify") ? null : [] });
    });
    return page;
  };
  const width = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  await t.test("the language follows the browser and can be changed", async () => {
    const page = await open("de-DE");
    await page.goto(base + "/tienda/soporte");
    await page.getByRole("heading", { level: 1, name: "Hilfe" }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "de");
    await page.getByRole("button", { name: "English" }).click();
    await page.getByRole("heading", { level: 1, name: "Support" }).waitFor();
    await page.goto(base + "/tienda/catalogo?lang=es");
    await page.getByRole("link", { name: "Lista de deseos" }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "es");
    assert.ok((await width(page)) <= 1);
  });

  await t.test("odd addresses and a missing dictionary do not break the page", async () => {
    const page = await open("en-GB");
    await page.goto(base + "/tienda/soporte?lang=de#catalogo");
    await page.getByRole("button", { name: "English" }).click();
    await page.getByRole("heading", { level: 1, name: "Support" }).waitFor();
    await page.goto(base + "/tienda/soporte?lang=constructor");
    await page.getByRole("heading", { level: 1, name: "Support" }).waitFor();
    await page.route("**/assets/de-*.js", (route) => route.abort());
    await page.goto(base + "/tienda/soporte?lang=de");
    await page.getByRole("heading", { level: 1, name: "Soporte" }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "es");
  });
  assert.deepEqual(errors, []);
});
