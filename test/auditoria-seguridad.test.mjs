// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-segaud-"));
process.on("exit", () => rmSync(temporal, { recursive: true, force: true }));
async function cargar(ruta, nombre) {
  const salida = join(temporal, `${nombre}.mjs`);
  await build({ entryPoints: [fileURLToPath(new URL(ruta, import.meta.url))], outfile: salida, bundle: true, format: "esm", platform: "node", logLevel: "silent" });
  return import(pathToFileURL(salida).href);
}
const R = await cargar("../src/cliente/auditoria/reglas-seguridad.ts", "reglas");
const E = await cargar("../src/servidor/entorno.ts", "entorno");

const nivelDe = (hs, id) => hs.find((h) => h.id === id).nivel;
const fichero = (nombre, ignorado, ...vars) => ({ nombre, ignorado, variables: vars.map((n) => ({ nombre: n, publica: n.startsWith("VITE_") })) });

test("un .env con variables que git no ignora es un error; la plantilla .env.example no", () => {
  const mal = R.reglasEntorno({ prefijos: ["VITE_"], ficheros: [fichero(".env", false, "DB_URL"), fichero(".env.example", false, "DB_URL")] });
  assert.equal(nivelDe(mal, "envNoIgnorado"), "error");
  assert.deepEqual(mal.find((h) => h.id === "envNoIgnorado").ejemplos, [".env"]);
  const bien = R.reglasEntorno({ prefijos: ["VITE_"], ficheros: [fichero(".env", true, "DB_URL"), fichero(".env.local", null, "X"), fichero(".env.example", false, "DB_URL")] });
  assert.equal(nivelDe(bien, "envNoIgnorado"), "ok", "ignorado o sin git: no hay nada que afirmar");
});

test("una variable PÚBLICA con nombre de secreto es un error; las claves pensadas para el navegador no", () => {
  const hs = R.reglasEntorno({
    prefijos: ["VITE_"],
    ficheros: [fichero(".env", true, "VITE_STRIPE_SECRET_KEY", "VITE_DB_PASSWORD", "VITE_API_TOKEN", "VITE_SUPABASE_ANON_KEY", "VITE_STRIPE_PUBLISHABLE_KEY", "VITE_TITULO", "STRIPE_SECRET_KEY", "SERVICE_ROLE_KEY")],
  });
  const de = (id) => hs.find((h) => h.id === id).ejemplos.map((e) => e.split(" ")[0]);
  assert.deepEqual(de("envPublicaSecreta").sort(), ["VITE_DB_PASSWORD", "VITE_STRIPE_SECRET_KEY"]);
  assert.deepEqual(de("envPublicaDudosa"), ["VITE_API_TOKEN"]);
});

test("un secreto privado (sin prefijo público) no se marca: el navegador nunca lo ve", () => {
  const hs = R.reglasEntorno({ prefijos: ["VITE_"], ficheros: [fichero(".env", true, "STRIPE_SECRET_KEY", "DATABASE_URL")] });
  assert.equal(nivelDe(hs, "envPublicaSecreta"), "ok");
  assert.equal(nivelDe(hs, "envPublicaDudosa"), "ok");
});

test("cabeceras: HSTS solo se exige por HTTPS; frame-ancestors vale como protección de marcos", () => {
  assert.equal(nivelDe(R.reglasCabeceras({}, false), "cabHsts"), "ok");
  assert.equal(nivelDe(R.reglasCabeceras({}, true), "cabHsts"), "aviso");
  assert.equal(nivelDe(R.reglasCabeceras({ "content-security-policy": "default-src 'self'; frame-ancestors 'none'" }, false), "cabFrame"), "ok");
  assert.equal(nivelDe(R.reglasCabeceras({ "x-content-type-options": "nosniff" }, false), "cabNosniff"), "ok");
  const todas = R.reglasCabeceras({ "content-security-policy": "default-src 'self'", "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "no-referrer", "permissions-policy": "camera=()", "strict-transport-security": "max-age=1" }, true);
  assert.ok(todas.every((h) => h.nivel === "ok"));
});

test("recursos: mixtos y formularios inseguros son errores; blank sin noopener y sin SRI, avisos", () => {
  const hs = R.reglasRecursos({ https: true, mixtos: ["<img> http://x"], blankSinNoopener: ["<a>"], sinIntegridad: ["<script>"], formulariosInseguros: ["<form> http://x"] });
  assert.equal(nivelDe(hs, "recursoMixto"), "error");
  assert.equal(nivelDe(hs, "formularioInseguro"), "error");
  assert.equal(nivelDe(hs, "blankSinNoopener"), "aviso");
  assert.equal(nivelDe(hs, "sinIntegridad"), "aviso");
});

test("nombresDeEnv: solo nombres; ignora comentarios, líneas sueltas y duplicados", () => {
  const n = E.nombresDeEnv(["# comentario = no", "A=1", "export B = 2", "  C=\"x y\"", "ESTO NO ES UNA VARIABLE", "A=otra vez", "1MALO=3", "=vacio", ""].join("\n"));
  assert.deepEqual(n, ["A", "B", "C"]);
});

test("leerEntorno: nunca devuelve un valor y distingue lo que git ignora", async () => {
  const dir = mkdtempSync(join(tmpdir(), "mt-env-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    writeFileSync(join(dir, ".gitignore"), ".env.local\n");
    const VALOR = "valor-ultra-secreto-12345";
    writeFileSync(join(dir, ".env"), `VITE_PUBLICA=${VALOR}\nPRIVADA=${VALOR}\n`);
    writeFileSync(join(dir, ".env.local"), `OTRA=${VALOR}\n`);
    writeFileSync(join(dir, ".env.example"), "VITE_PUBLICA=\n");
    writeFileSync(join(dir, "README.md"), "no es un env");
    const r = await E.leerEntorno(dir, ["VITE_"]);
    assert.ok(!JSON.stringify(r).includes(VALOR), "ningún valor puede salir");
    const por = Object.fromEntries(r.ficheros.map((f) => [f.nombre, f]));
    assert.deepEqual(Object.keys(por).sort(), [".env", ".env.example", ".env.local"]);
    assert.equal(por[".env"].ignorado, false);
    assert.equal(por[".env.local"].ignorado, true);
    assert.equal(por[".env.example"].ignorado, true);
    assert.deepEqual(por[".env"].variables, [{ nombre: "VITE_PUBLICA", publica: true }, { nombre: "PRIVADA", publica: false }]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("cada comprobación de seguridad tiene su título y su arreglo en español e inglés", () => {
  const dic = readFileSync(fileURLToPath(new URL("../src/cliente/idioma.tsx", import.meta.url)), "utf8");
  const ids = [
    ...R.reglasEntorno({ prefijos: [], ficheros: [] }),
    ...R.reglasCabeceras({}, true),
    ...R.reglasRecursos({ https: true, mixtos: [], blankSinNoopener: [], sinIntegridad: [], formulariosInseguros: [] }),
  ].map((h) => h.id);
  for (const id of ids) for (const clave of [`"aud.h.${id}":`, `"aud.h.${id}.fix":`]) assert.equal(dic.split(clave).length - 1, 2, clave);
});
