// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
/* ---------------------------------------------------------------------- *
 * LA MARCA DE MAJIX EN EL CÓDIGO
 *
 *   npm run marca            añade la cabecera a los ficheros de `src/` y `scripts/` que no la tengan
 *   npm run marca -- --check sale con error si falta alguna (lo ejecuta `npm test`)
 *
 * La cabecera es la firma de autoría del proyecto: el código es MIT y se puede usar y modificar,
 * pero el aviso de copyright tiene que acompañarlo (así lo exige la licencia).
 * ---------------------------------------------------------------------- */

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const TEXTO = "© MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools";
const CARPETAS = ["src", "scripts"];
const FORMATOS = {
  ".ts": `// ${TEXTO}`,
  ".tsx": `// ${TEXTO}`,
  ".mjs": `// ${TEXTO}`,
  ".css": `/* ${TEXTO} */`,
};

function* ficheros(carpeta) {
  for (const nombre of readdirSync(carpeta)) {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) yield* ficheros(ruta);
    else if (extname(nombre) in FORMATOS && !nombre.endsWith(".d.ts")) yield ruta;
  }
}

export function sinMarca() {
  const faltan = [];
  for (const c of CARPETAS) {
    for (const ruta of ficheros(join(RAIZ, c))) {
      if (!readFileSync(ruta, "utf8").split("\n", 2).join("\n").includes(TEXTO)) faltan.push(ruta);
    }
  }
  return faltan;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const faltan = sinMarca();
  if (process.argv.includes("--check")) {
    if (faltan.length) {
      console.error(`Falta la cabecera de MAJIX en:\n${faltan.map((f) => `  ${f.slice(RAIZ.length + 1)}`).join("\n")}\nEjecuta: npm run marca`);
      process.exit(1);
    }
    console.log("Todos los ficheros llevan la marca de MAJIX.");
  } else {
    for (const ruta of faltan) {
      const cabecera = FORMATOS[extname(ruta)];
      writeFileSync(ruta, `${cabecera}\n${readFileSync(ruta, "utf8")}`);
    }
    console.log(`Marca añadida a ${faltan.length} fichero(s).`);
  }
}
