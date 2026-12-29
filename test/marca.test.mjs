// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { sinMarca } from "../scripts/marca.mjs";

test("todos los ficheros de src/ y scripts/ llevan la cabecera de MAJIX", () => {
  assert.deepEqual(sinMarca(), []);
});

test("cada paquete compilado lleva la marca al principio", () => {
  for (const f of ["dist/cliente.js", "dist/vite.js", "dist/vite.cjs", "dist/cli.js"]) {
    const cabecera = readFileSync(new URL(`../${f}`, import.meta.url), "utf8").slice(0, 300);
    assert.match(cabecera, /© MAJIX/, f);
  }
});
