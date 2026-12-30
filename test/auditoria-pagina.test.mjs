// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-pagina-"));
process.on("exit", () => rmSync(temporal, { recursive: true, force: true }));
async function cargar(ruta, nombre) {
  const salida = join(temporal, `${nombre}.mjs`);
  await build({
    entryPoints: [fileURLToPath(new URL(ruta, import.meta.url))],
    outfile: salida,
    bundle: true,
    format: "esm",
    platform: "node",
    logLevel: "silent",
  });
  return import(pathToFileURL(salida).href);
}
const R = await cargar("../src/cliente/auditoria/reglas-pagina.ts", "reglas");
const H = await cargar("../src/cliente/auditoria/hallazgos.ts", "hallazgos");
const P = await cargar("../src/cliente/auditoria/pagina.ts", "pagina");

/** Una página que lo cumple todo; cada prueba rompe una cosa. */
const buena = () => ({
  lang: "es", titulo: "Mi web", descripcion: "Una descripción corta.", canonical: "https://x.es/", viewport: "width=device-width",
  robots: null, ogTitulo: true, ogImagen: true, h1: 1, niveles: [1, 2, 3, 2], imagenes: 2, imagenesSinAlt: [],
  enlacesSinNombre: [], botonesSinNombre: [], camposSinEtiqueta: [], tabindexPositivo: [], enlacesGenericos: [],
});
const nivelDe = (hs, id) => hs.find((h) => h.id === id).nivel;

test("una página correcta no tiene ni errores ni avisos", () => {
  const todo = [...R.reglasAccesibilidad(buena()), ...R.reglasSeo(buena())];
  assert.deepEqual(H.resumir(todo), { error: 0, aviso: 0, ok: todo.length });
});

test("accesibilidad: lo que falta es un error, lo discutible un aviso", () => {
  const p = { ...buena(), lang: null, imagenesSinAlt: ["<img> /a.png"], botonesSinNombre: ["<button>"], niveles: [1, 2, 4], enlacesGenericos: ["“aquí” → /x"] };
  const hs = R.reglasAccesibilidad(p);
  assert.equal(nivelDe(hs, "langFalta"), "error");
  assert.equal(nivelDe(hs, "imagenSinAlt"), "error");
  assert.equal(nivelDe(hs, "botonSinNombre"), "error");
  assert.equal(nivelDe(hs, "encabezadoSalto"), "aviso");
  assert.equal(nivelDe(hs, "enlaceGenerico"), "aviso");
  assert.equal(nivelDe(hs, "enlaceSinNombre"), "ok");
});

test("los saltos de encabezado: bajar de golpe sí, subir o repetir no", () => {
  assert.deepEqual(R.saltosDeNivel([1, 2, 3, 2, 3, 1, 2]), []);
  assert.deepEqual(R.saltosDeNivel([1, 3]), ["h1 → h3"]);
  assert.deepEqual(R.saltosDeNivel([2, 3, 6]), ["h3 → h6"]);
  assert.deepEqual(R.saltosDeNivel([]), []);
});

test("SEO: título, descripción, h1, viewport y noindex", () => {
  const largo = (n) => "a".repeat(n);
  let hs = R.reglasSeo({ ...buena(), titulo: null, descripcion: null, h1: 0, viewport: null });
  for (const id of ["tituloFalta", "descripcionFalta", "h1Falta", "viewportFalta"]) assert.equal(nivelDe(hs, id), "error", id);
  hs = R.reglasSeo({ ...buena(), titulo: largo(61), descripcion: largo(161), h1: 2, robots: "NOINDEX, nofollow", canonical: null, ogImagen: false });
  for (const id of ["tituloLargo", "descripcionLarga", "h1Varios", "noindex", "canonicalFalta", "ogFalta"]) assert.equal(nivelDe(hs, id), "aviso", id);
  hs = R.reglasSeo({ ...buena(), titulo: largo(60), descripcion: largo(160) });
  assert.equal(nivelDe(hs, "tituloLargo"), "ok", "justo en el límite todavía está bien");
  assert.equal(nivelDe(hs, "descripcionLarga"), "ok");
});

test("un hallazgo guarda como mucho cinco ejemplos pero cuenta todos", () => {
  const h = H.hallazgo("x", "error", Array.from({ length: 12 }, (_, i) => `e${i}`));
  assert.equal(h.n, 12);
  assert.equal(h.ejemplos.length, 5);
});

test("el orden: errores, luego avisos, luego lo correcto; estable dentro de cada grupo", () => {
  const hs = [H.hallazgo("a", "aviso", []), H.hallazgo("b", "aviso", ["x"]), H.hallazgo("c", "error", ["x"]), H.hallazgo("d", "error", ["y"]), H.hallazgo("e", "error", [])];
  assert.deepEqual(H.ordenar(hs).map((h) => h.id), ["c", "d", "b", "a", "e"]);
});

test("los enlaces genéricos se reconocen en español e inglés, con o sin puntuación", () => {
  for (const t of ["aquí", "Haz clic aquí", "Leer más…", "READ MORE", "click here.", "Más información »"]) assert.equal(P.esGenerico(t), true, t);
  for (const t of ["Precios", "Leer el artículo completo", "Contacto", ""]) assert.equal(P.esGenerico(t), false, t);
});

test("cada comprobación tiene su título y su arreglo en español e inglés", async () => {
  const { readFileSync } = await import("node:fs");
  const dic = readFileSync(fileURLToPath(new URL("../src/cliente/idioma.tsx", import.meta.url)), "utf8");
  const vacia = { lang: null, titulo: null, descripcion: null, canonical: null, viewport: null, robots: null, ogTitulo: false, ogImagen: false, h1: 0, niveles: [], imagenes: 0, imagenesSinAlt: [], enlacesSinNombre: [], botonesSinNombre: [], camposSinEtiqueta: [], tabindexPositivo: [], enlacesGenericos: [] };
  const ids = [...R.reglasAccesibilidad(vacia), ...R.reglasSeo(vacia)].map((h) => h.id);
  for (const id of ids) {
    for (const clave of [`"aud.h.${id}":`, `"aud.h.${id}.fix":`]) {
      assert.equal(dic.split(clave).length - 1, 2, `${clave} debería estar en es y en en`);
    }
  }
});
