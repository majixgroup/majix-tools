// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-paleta-"));
process.on("exit", () => rmSync(temporal, { recursive: true, force: true }));
const salida = join(temporal, "filtrar.mjs");
await build({ entryPoints: [fileURLToPath(new URL("../src/cliente/paleta/filtrar.ts", import.meta.url))], outfile: salida, bundle: true, format: "esm", platform: "node", logLevel: "silent" });
const F = await import(pathToFileURL(salida).href);

const C = [
  { id: "dash", texto: "Dashboard", palabras: "inicio resumen" },
  { id: "rend", texto: "Rendimiento", palabras: "lcp cls velocidad" },
  { id: "aud", texto: "Auditoría", palabras: "seguridad seo accesibilidad presupuestos" },
  { id: "arch", texto: "Archivos", palabras: "peso carpetas" },
  { id: "idi", texto: "Cambiar idioma", palabras: "language english" },
];
const ids = (xs) => xs.map((x) => x.id);

test("sin consulta salen todos, en su orden", () => assert.deepEqual(ids(F.filtrar(C, "")), ["dash", "rend", "aud", "arch", "idi"]));

test("no distingue mayúsculas ni acentos", () => {
  assert.deepEqual(ids(F.filtrar(C, "AUDITORIA")), ["aud"]);
  assert.deepEqual(ids(F.filtrar(C, "auditoría")), ["aud"]);
});

test("lo que empieza por lo escrito va antes que lo que solo lo contiene", () => {
  // «a»: Auditoría y Archivos empiezan por a; «Cambiar idioma» lo tiene dentro; Dashboard/Rendimiento también.
  const r = ids(F.filtrar(C, "a"));
  assert.deepEqual(r.slice(0, 2), ["aud", "arch"]);
});

test("también se encuentra por las palabras extra, pero después del título", () => {
  assert.deepEqual(ids(F.filtrar(C, "seo")), ["aud"]);
  assert.deepEqual(ids(F.filtrar(C, "english")), ["idi"]);
  const r = ids(F.filtrar([{ id: "x", texto: "Seguridad" }, { id: "y", texto: "Otra", palabras: "seguridad" }], "seguridad"));
  assert.deepEqual(r, ["x", "y"]);
});

test("todas las palabras escritas tienen que aparecer", () => {
  assert.deepEqual(ids(F.filtrar(C, "cambiar idioma")), ["idi"]);
  assert.deepEqual(ids(F.filtrar(C, "cambiar seo")), []);
});

test("sin coincidencias, vacío", () => assert.deepEqual(F.filtrar(C, "zzz"), []));

test("las flechas dan la vuelta en los extremos y no rompen con una lista vacía", () => {
  assert.equal(F.mover(0, 3, -1), 2);
  assert.equal(F.mover(2, 3, 1), 0);
  assert.equal(F.mover(1, 3, 1), 2);
  assert.equal(F.mover(0, 0, 1), 0);
});

test("el atajo es Alt+Mayús+K, por código de tecla, y nada más", () => {
  const e = (o) => ({ code: "KeyK", altKey: true, shiftKey: true, ctrlKey: false, metaKey: false, ...o });
  assert.equal(F.esAtajoPaleta(e({})), true);
  assert.equal(F.esAtajoPaleta(e({ metaKey: true })), false, "⌘K de la web del usuario no se toca");
  assert.equal(F.esAtajoPaleta(e({ ctrlKey: true })), false);
  assert.equal(F.esAtajoPaleta(e({ altKey: false })), false);
  assert.equal(F.esAtajoPaleta(e({ code: "KeyJ" })), false);
});
