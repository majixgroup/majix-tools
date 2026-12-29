// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-widgets-"));
process.on("exit", () => rmSync(temporal, { recursive: true, force: true }));
const salida = join(temporal, "estado.mjs");
await build({
  entryPoints: [fileURLToPath(new URL("../src/cliente/widgets/estado.ts", import.meta.url))],
  outfile: salida,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "silent",
});
const W = await import(pathToFileURL(salida).href);

test("lo que viene estropeado del almacenamiento se descarta sin romper nada", () => {
  assert.deepEqual(W.normalizar(null), []);
  assert.deepEqual(W.normalizar("hola"), []);
  assert.deepEqual(
    W.normalizar([
      { id: "fps", esquina: "inf-der" },
      { id: "fps", esquina: "sup-izq" }, // repetido
      { id: "inventado", esquina: "inf-der" }, // widget que no existe
      { id: "red", esquina: "centro" }, // esquina que no existe
      null,
      { id: "vitals", esquina: "sup-der" },
    ]),
    [
      { id: "fps", esquina: "inf-der" },
      { id: "vitals", esquina: "sup-der" },
    ],
  );
});

test("un widget nuevo cae en la esquina con menos widgets y alternar lo quita", () => {
  let d = W.alternar([], "vitals");
  assert.equal(d[0].esquina, "inf-der");
  d = W.alternar(d, "fps");
  assert.equal(d[1].esquina, "sup-der", "la segunda no se apila sobre la primera");
  d = W.alternar(d, "red");
  d = W.alternar(d, "errores");
  assert.deepEqual(new Set(d.map((w) => w.esquina)).size, 4, "con cuatro, una por esquina");
  assert.equal(W.activo(d, "fps"), true);
  d = W.alternar(d, "fps");
  assert.equal(W.activo(d, "fps"), false);
});

test("mover lo pone al final de la esquina de destino y no duplica", () => {
  const d0 = [
    { id: "vitals", esquina: "inf-der" },
    { id: "fps", esquina: "inf-der" },
    { id: "red", esquina: "sup-izq" },
  ];
  const d = W.mover(d0, "vitals", "sup-izq");
  assert.deepEqual(W.deEsquina(d, "sup-izq"), ["red", "vitals"]);
  assert.deepEqual(W.deEsquina(d, "inf-der"), ["fps"]);
  assert.equal(d.length, 3);
  assert.equal(W.mover(d0, "errores", "sup-der"), d0, "un widget que no está visible no se mueve");
});

test("al soltar se pega a la esquina más cercana", () => {
  assert.equal(W.esquinaMasCercana(100, 100, 1000, 800), "sup-izq");
  assert.equal(W.esquinaMasCercana(900, 100, 1000, 800), "sup-der");
  assert.equal(W.esquinaMasCercana(100, 700, 1000, 800), "inf-izq");
  assert.equal(W.esquinaMasCercana(900, 700, 1000, 800), "inf-der");
});

test("las flechas pasan a la esquina contigua y se quedan en el borde", () => {
  assert.equal(W.esquinaVecina("inf-der", "izq"), "inf-izq");
  assert.equal(W.esquinaVecina("inf-der", "arr"), "sup-der");
  assert.equal(W.esquinaVecina("inf-der", "der"), "inf-der");
  assert.equal(W.esquinaVecina("sup-izq", "aba"), "inf-izq");
});
