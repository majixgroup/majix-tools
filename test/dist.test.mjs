// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

/* El CI compila en otra carpeta y compara con `dist/`: los nombres de los chunks no pueden depender de la ruta (esbuild mezcla la ruta absoluta en su hash), así que el build los renombra con el hash de su contenido. */
const DIST = join(fileURLToPath(new URL("..", import.meta.url)), "dist");
const chunks = readdirSync(DIST).filter((f) => /^cliente-panel-.+\.js$/.test(f));

test("hay chunks del panel", () => assert.ok(chunks.length >= 1));

test("cada chunk se llama como el hash de su contenido (independiente de la carpeta de compilación)", () => {
  for (const c of chunks) {
    const hash = createHash("sha256").update(readFileSync(join(DIST, c))).digest("hex").slice(0, 8).toUpperCase();
    assert.equal(c, `cliente-panel-${hash}.js`);
  }
});

test("todas las referencias a chunks apuntan a ficheros que existen", () => {
  for (const f of readdirSync(DIST).filter((n) => /\.c?js$/.test(n))) {
    for (const ref of readFileSync(join(DIST, f), "utf8").match(/cliente-panel-[A-Za-z0-9]{8}\.js/g) ?? []) {
      assert.ok(existsSync(join(DIST, ref)), `${f} menciona ${ref}, que no existe`);
    }
  }
});
