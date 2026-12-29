// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-informe-"));
process.on("exit", () => rmSync(temporal, { recursive: true, force: true }));
const salida = join(temporal, "informe.mjs");
await build({
  entryPoints: [fileURLToPath(new URL("../src/cliente/informe.ts", import.meta.url))],
  outfile: salida,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "silent",
});
const I = await import(pathToFileURL(salida).href);

const m = (t, extra = {}) => ({ t, ruta: "/", lcp: 1000, cls: 0.1, inp: 100, ttfb: 200, peticiones: 10, kb: 50, errores: 0, ...extra });

test("el CSV lleva cabecera, una fila por carga y celdas vacías para lo que no se midió", () => {
  const csv = I.aCsv([m(Date.UTC(2026, 11, 29, 10), { inp: null })]).trimEnd().split("\n");
  assert.equal(csv[0], "fecha,ruta,lcp_ms,cls,inp_ms,ttfb_ms,peticiones,kb,errores");
  assert.equal(csv[1], "2026-12-29T10:00:00.000Z,/,1000,0.1,,200,10,50,0");
});

test("el CSV protege las comas, las comillas y las fórmulas de una hoja de cálculo", () => {
  const fila = I.aCsv([m(0, { ruta: '/a,"b"' }), m(0, { ruta: "=HYPERLINK(1)" })]).trimEnd().split("\n");
  assert.ok(fila[1].includes('"/a,""b"""'));
  assert.ok(fila[2].includes("'=HYPERLINK(1)"));
});

test("el JSON identifica la herramienta, la web y la fecha", () => {
  const j = JSON.parse(I.aJson([m(1)], { web: "mi-web", version: "9.9.9", generado: Date.UTC(2026, 0, 2) }));
  assert.deepEqual([j.herramienta, j.web, j.version, j.generado], ["MAJIX Tools", "mi-web", "9.9.9", "2026-01-02T00:00:00.000Z"]);
  assert.equal(j.muestras.length, 1);
});

test("el nombre del fichero solo lleva letras, números y guiones", () => {
  assert.equal(I.nombreArchivo("Mi Web / ../Ñandú!", "csv", Date.UTC(2026, 11, 29)), "majix-tools-mi-web-and-2026-12-29.csv");
  assert.equal(I.nombreArchivo("???", "json", Date.UTC(2026, 0, 1)), "majix-tools-web-2026-01-01.json");
});

test("el resumen calcula medianas y no inventa nada sin datos", () => {
  const r = I.resumen([m(1, { lcp: 1000 }), m(3, { lcp: 3000 }), m(2, { lcp: null, errores: 2 })]);
  assert.deepEqual([r.cargas, r.lcp, r.desde, r.hasta, r.errores], [3, 2000, 1, 3, 2]);
  const vacio = I.resumen([]);
  assert.deepEqual([vacio.cargas, vacio.lcp, vacio.desde], [0, null, null]);
});
