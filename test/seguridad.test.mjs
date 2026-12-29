// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
/* ---------------------------------------------------------------------- *
 * PRUEBAS DE SEGURIDAD — el cortafuegos del plugin, comprobado
 *
 * Todo lo que impide que una web ajena, otro equipo de tu red o una URL
 * maliciosa use el plugin contra ti. Sin red: cada caso se rechaza antes de
 * abrir ninguna conexión.
 * ---------------------------------------------------------------------- */

import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const temporal = mkdtempSync(join(tmpdir(), "mt-seguridad-"));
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

const H = await cargar("../src/servidor/http.ts", "http");
const W = await cargar("../src/servidor/comprobar-web.ts", "web");
const A = await cargar("../src/servidor/archivos.ts", "archivos");

const peticion = (cabeceras = {}, ip = "127.0.0.1") => ({
  socket: { remoteAddress: ip },
  headers: { host: "localhost:5173", ...cabeceras },
});
const ACCESO = { red: false, hostsPermitidos: [] };

/* ── QUIÉN PUEDE PREGUNTAR AL PLUGIN ── */
test("tu propia web, desde este equipo, sí puede", () => {
  assert.equal(H.permitido(peticion({ "sec-fetch-site": "same-origin" }), ACCESO), true);
  assert.equal(H.permitido(peticion({}), ACCESO), true, "sin Sec-Fetch-Site (curl, navegadores antiguos)");
  assert.equal(H.permitido(peticion({ host: "127.0.0.1:5173" }), ACCESO), true);
  assert.equal(H.permitido(peticion({ host: "[::1]:5173" }, "::1"), ACCESO), true);
});

test("otro equipo de tu red no puede, salvo que lo abras tú", () => {
  assert.equal(H.permitido(peticion({}, "192.168.1.50"), ACCESO), false);
  assert.equal(H.permitido(peticion({}, "192.168.1.50"), { ...ACCESO, red: true }), true);
});

test("DNS rebinding: un dominio ajeno que apunta a 127.0.0.1 no entra", () => {
  assert.equal(H.permitido(peticion({ host: "evil.example.com" }), ACCESO), false);
  assert.equal(H.permitido(peticion({ host: "evil.example.com:5173" }), ACCESO), false);
  assert.equal(H.permitido(peticion({ host: "localhost.evil.com" }), ACCESO), false);
  assert.equal(H.permitido(peticion({ host: "mi-web.test" }), { ...ACCESO, hostsPermitidos: ["mi-web.test"] }), true, "un host que TÚ permites en Vite");
});

test("otra web abierta en tu navegador no puede leer tu sesión ni tu disco", () => {
  for (const sitio of ["cross-site", "same-site"]) {
    assert.equal(H.permitido(peticion({ "sec-fetch-site": sitio }), ACCESO), false, sitio);
  }
  assert.equal(H.permitido(peticion({ origin: "https://evil.example.com" }), ACCESO), false);
  assert.equal(H.permitido(peticion({ origin: "no es una url" }), ACCESO), false);
  assert.equal(H.permitido(peticion({ origin: "http://localhost:5173" }), ACCESO), true);
});

test("lo que cambia algo exige la cabecera propia", () => {
  assert.equal(H.permitido(peticion({}), ACCESO, true), false);
  assert.equal(H.permitido(peticion({ "x-majix-tools": "0" }), ACCESO, true), false);
  assert.equal(H.permitido(peticion({ "x-majix-tools": "1" }), ACCESO, true), true);
});

/* ── EL VISOR DE URL (anti SSRF) ── */
test("las direcciones privadas, locales y de metadatos de la nube están prohibidas", () => {
  for (const ip of [
    "127.0.0.1", "127.8.8.8", "10.0.0.5", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254",
    "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "::", "fe80::1", "fc00::1", "fd12:3456::1",
    "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:169.254.169.254", "64:ff9b::7f00:1",
  ]) {
    assert.equal(W.ipProhibida(ip), true, ip);
  }
  for (const ip of ["8.8.8.8", "1.1.1.1", "93.184.216.34", "2606:4700:4700::1111"]) {
    assert.equal(W.ipProhibida(ip), false, ip);
  }
  assert.equal(W.ipProhibida("no-es-una-ip"), true, "lo que no se entiende, se prohíbe");
});

test("una URL maliciosa se rechaza sin llegar a conectar", async () => {
  const casos = [
    ["http://127.0.0.1/", "red-privada"],
    ["http://2130706433/", "red-privada"], // 127.0.0.1 en decimal
    ["http://0x7f.1/", "red-privada"], // hexadecimal
    ["http://localhost:5173/", "red-privada"],
    ["http://app.localhost/", "red-privada"],
    ["http://impresora.local/", "red-privada"],
    ["http://169.254.169.254/latest/meta-data/", "red-privada"],
    ["http://[::1]/", "red-privada"],
    ["http://[::ffff:7f00:1]/", "red-privada"],
    ["http://10.1.2.3:8080/admin", "red-privada"],
    ["file:///etc/passwd", "protocolo"],
    ["ftp://ejemplo.com/", "protocolo"],
    ["javascript:alert(1)", "url-invalida"],
    ["http://usuario:clave@ejemplo.com/", "url-invalida"],
    ["", "falta-url"],
  ];
  for (const [url, codigo] of casos) {
    const r = await W.comprobarWeb(url);
    assert.equal(r.cuerpo.codigo, codigo, url);
    assert.ok(r.estado === 400, `${url} → ${r.estado}`);
  }
});

/* ── EL ÁRBOL DE ARCHIVOS ── */
test("los secretos nunca salen en el árbol, ni su nombre ni su tamaño", () => {
  for (const n of [".env", ".env.local", ".env.production", "clave.pem", "id_rsa", "id_ed25519", "cert.p12", "cert.pfx", ".npmrc", ".netrc", "service-account-prod.json", "server.key", ".DS_Store"]) {
    assert.equal(A.esSecreto(n), true, n);
  }
  for (const n of [".env.example", "package.json", "index.ts", "claves.md", "README.md"]) {
    assert.equal(A.esSecreto(n), false, n);
  }
});

test("el árbol solo contiene nombre, ruta y tamaño: nunca el contenido de un fichero", () => {
  const arbol = A.construirArbol([{ ruta: "src/a.ts", bytes: 10 }, { ruta: "package.json", bytes: 5 }]);
  const claves = new Set();
  const recorrer = (nodos) => nodos.forEach((n) => { Object.keys(n).forEach((k) => claves.add(k)); recorrer(n.hijos ?? []); });
  recorrer(arbol);
  assert.deepEqual([...claves].sort(), ["bytes", "hijos", "nombre", "ruta", "tipo"]);
});
