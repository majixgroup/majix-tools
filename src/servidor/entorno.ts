// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { execFile } from "node:child_process";
import { open, readdir } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

/* ---------------------------------------------------------------------- *
 * LAS VARIABLES DE ENTORNO — solo sus NOMBRES, nunca sus valores
 *
 * Sirve para avisarte de dos errores que acaban en filtraciones reales:
 *   · una variable con aspecto de secreto que Vite va a meter en el código
 *     que se descarga el navegador (cualquier `VITE_*` es pública);
 *   · un fichero `.env` con variables que git NO está ignorando.
 *
 * Los valores se leen para poder separar «NOMBRE=valor» de una línea, pero
 * NO se guardan ni se devuelven: solo sale el nombre. Tamaño máximo por
 * fichero (256 KB) para que un `.env` enorme no se lea entero.
 * ---------------------------------------------------------------------- */

const ejecutar = promisify(execFile);
const MAX_BYTES = 256 * 1024;

export type VariableEntorno = { nombre: string; publica: boolean };
export type FicheroEntorno = {
  nombre: string;
  /** `true` si git lo ignora, `false` si no, `null` si no hay git. */
  ignorado: boolean | null;
  variables: VariableEntorno[];
};

/** Los ficheros que Vite lee: `.env`, `.env.local`, `.env.<modo>`, `.env.<modo>.local`, y la plantilla `.env.example`. */
export const esFicheroEnv = (nombre: string): boolean => nombre === ".env" || nombre.startsWith(".env.");

/** Los nombres de variable de un `.env`, sin sus valores. Ignora comentarios y líneas que no son asignaciones. */
export function nombresDeEnv(contenido: string): string[] {
  const nombres = new Set<string>();
  for (const linea of contenido.split(/\r?\n/)) {
    const m = linea.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (m) nombres.add(m[1]!);
  }
  return [...nombres];
}

async function ignoradoPorGit(raiz: string, nombre: string): Promise<boolean | null> {
  try {
    await ejecutar("git", ["check-ignore", "-q", "--", nombre], { cwd: raiz, windowsHide: true });
    return true; // código 0: ignorado
  } catch (e) {
    const codigo = (e as { code?: unknown }).code;
    return codigo === 1 ? false : null; // 1: no ignorado; otro: no hay git
  }
}

export async function leerEntorno(raiz: string, prefijos: string[]) {
  let entradas: string[] = [];
  try {
    entradas = (await readdir(raiz, { withFileTypes: true })).filter((e) => e.isFile() && esFicheroEnv(e.name)).map((e) => e.name);
  } catch {
    /* sin carpeta legible: sin ficheros */
  }
  const ficheros: FicheroEntorno[] = [];
  for (const nombre of entradas.sort()) {
    try {
      /* Se abre UNA vez y se lee del mismo descriptor, como mucho MAX_BYTES + 1: si el fichero cambia entre
         medirlo y leerlo no hay carrera, y uno enorme nunca se carga entero. */
      const fichero = await open(join(raiz, nombre), "r");
      let contenido: Buffer;
      try {
        const buf = Buffer.alloc(MAX_BYTES + 1);
        const { bytesRead } = await fichero.read(buf, 0, buf.length, 0);
        if (bytesRead > MAX_BYTES) continue;
        contenido = buf.subarray(0, bytesRead);
      } finally {
        await fichero.close();
      }
      const nombres = nombresDeEnv(contenido.toString("utf8"));
      ficheros.push({
        nombre,
        ignorado: nombre === ".env.example" ? true : await ignoradoPorGit(raiz, nombre),
        variables: nombres.map((n) => ({ nombre: n, publica: prefijos.some((p) => n.startsWith(p)) })),
      });
    } catch {
      /* un fichero que no se puede leer no rompe el resto */
    }
  }
  return { prefijos, ficheros };
}
