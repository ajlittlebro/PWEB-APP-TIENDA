import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();

test("every text of the interface and of the server exists in German and English", async () => {
  const texts = new Set();
  const collect = async (folder, pattern) => {
    for (const file of await readdir(folder, { recursive: true }))
      if (/\.jsx?$/.test(file) && !file.startsWith("textos"))
        for (const [, text] of (await readFile(folder + "/" + file, "utf8")).matchAll(pattern)) texts.add(text.trim());
  };
  await collect("client/src", /\bt\(\s*"([^"]+)"/g);
  assert.ok(texts.size > 300, "only " + texts.size + " texts found");
  await collect("server", /message: "([^"]+)"/g);
  for (const language of ["de", "en"]) {
    const { default: dictionary } = await import(`../client/src/textos/${language}.js`);
    assert.deepEqual([...texts].filter((text) => !dictionary[text]), [], language);
    for (const [text, translation] of Object.entries(dictionary))
      assert.deepEqual(placeholders(translation), placeholders(text), language + ": " + text);
  }
});
