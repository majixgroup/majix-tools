// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-presupuestos-"));
process.on("exit", () => rmSync(temporal, { recursive: true, force: true }));
const salida = join(temporal, "presupuestos.mjs");
await build({
  entryPoints: [fileURLToPath(new URL("../src/cliente/auditoria/presupuestos.ts", import.meta.url))],
  outfile: salida,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "silent",
});
const P = await import(pathToFileURL(salida).href);

const vacios = () => ({ lcp: null, cls: null, inp: null, ttfb: null, peticiones: null, kb: null, errores: null });

test("lo guardado estropeado se descarta; solo se aceptan números válidos de métricas conocidas", () => {
  assert.deepEqual(P.normalizar(null), {});
  assert.deepEqual(P.normalizar([1, 2]), {});
  assert.deepEqual(
    P.normalizar({ lcp: 3000, cls: -1, inp: "200", ttfb: NaN, kb: Infinity, errores: 0, inventada: 5, peticiones: 80 }),
    { lcp: 3000, errores: 0, peticiones: 80 },
  );
});

test("un valor por encima del límite está excedido; igual al límite, no", () => {
  const r = P.evaluar({ lcp: 2500, kb: 500 }, { ...vacios(), lcp: 2500, kb: 501, cls: 9 });
  const de = (c) => r.find((x) => x.clave === c).estado;
  assert.equal(de("lcp"), "ok");
  assert.equal(de("kb"), "excedido");
  assert.equal(de("cls"), "sin-limite", "sin presupuesto no hay aviso, aunque el valor sea alto");
  assert.equal(P.evaluar({ inp: 200 }, vacios()).find((x) => x.clave === "inp").estado, "sin-dato");
});

test("con cero errores de presupuesto, un solo error ya es un aviso", () => {
  assert.deepEqual(P.excedidos(P.POR_DEFECTO, { ...vacios(), errores: 1 }), ["errores"]);
  assert.deepEqual(P.excedidos(P.POR_DEFECTO, { ...vacios(), errores: 0, lcp: 2400 }), []);
});

test("las medianas de las cargas anteriores ignoran lo que no se midió", () => {
  const m = (lcp, errores) => ({ t: 1, ruta: "/", lcp, cls: 0, inp: null, ttfb: 10, peticiones: 5, kb: 100, errores });
  const r = P.medianas([m(1000, 0), m(3000, 2), m(null, 4)]);
  assert.equal(r.lcp, 2000);
  assert.equal(r.errores, 2);
  assert.equal(r.inp, null);
  assert.equal(P.medianas([]).lcp, null);
});

test("el cambio respecto a la mediana: porcentaje, igual o absoluto si la base es cero", () => {
  assert.deepEqual(P.cambio(1100, 1000), { tipo: "porcentaje", valor: 10 });
  assert.deepEqual(P.cambio(900, 1000), { tipo: "porcentaje", valor: -10 });
  assert.deepEqual(P.cambio(1000, 1000), { tipo: "igual" });
  assert.deepEqual(P.cambio(1002, 1000), { tipo: "igual" }, "menos de medio punto no cuenta");
  assert.deepEqual(P.cambio(3, 0), { tipo: "absoluto", valor: 3 });
  assert.equal(P.cambio(null, 5), null);
  assert.equal(P.cambio(5, null), null);
});
