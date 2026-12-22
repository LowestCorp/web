// node --test scripts/i18n.test.mjs  (Node >= 22.18: loads .ts directly)
import test from "node:test"
import assert from "node:assert/strict"
import { readdirSync } from "node:fs"

const dir = new URL("../src/lib/i18n/", import.meta.url)
const load = async id => (await import(new URL(`${id}.ts`, dir)))[id]
const vars = text => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort()

test("every language has the same keys and variables as English", async () => {
  const en = await load("en")
  for (const file of readdirSync(dir).filter(f => f !== "index.ts" && f !== "en.ts")) {
    const id = file.replace(".ts", "")
    const dict = await load(id)
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(en).sort(), id)
    for (const key of Object.keys(en)) assert.deepEqual(vars(dict[key]), vars(en[key]), `${id}: ${key}`)
  }
})