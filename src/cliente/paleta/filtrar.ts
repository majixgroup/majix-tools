// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools

/* ---------------------------------------------------------------------- *
 * LA PALETA DE COMANDOS — buscar y ordenar, sin interfaz
 *
 * Lógica pura: sin acentos ni mayúsculas, y el orden prefiere lo que EMPIEZA
 * por lo escrito, luego lo que tiene una palabra que empieza así, y al final
 * lo que solo lo contiene. Todas las palabras escritas deben aparecer.
 * ---------------------------------------------------------------------- */

export type ComandoBase = { id: string; texto: string; /** Palabras extra por las que también se encuentra. */ palabras?: string };

export const normalizar = (s: string): string =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

/** 0 = mejor; `null` = no coincide. */
export function puntuar(texto: string, palabras: string | undefined, consulta: string): number | null {
  const q = normalizar(consulta);
  if (!q) return 0;
  const t = normalizar(texto);
  const extra = normalizar(palabras ?? "");
  let total = 0;
  for (const termino of q.split(/\s+/)) {
    if (t.startsWith(termino)) total += 0;
    else if (t.split(/[\s·\-/]+/).some((w) => w.startsWith(termino))) total += 1;
    else if (t.includes(termino)) total += 2;
    else if (extra.split(/\s+/).some((w) => w.startsWith(termino))) total += 3;
    else if (extra.includes(termino)) total += 4;
    else return null;
  }
  return total;
}

/** Los comandos que encajan, de mejor a peor; con la misma puntuación, el orden original. */
export function filtrar<T extends ComandoBase>(comandos: T[], consulta: string): T[] {
  return comandos
    .map((c, i) => ({ c, i, p: puntuar(c.texto, c.palabras, consulta) }))
    .filter((x): x is { c: T; i: number; p: number } => x.p !== null)
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map((x) => x.c);
}

/** Mueve la selección con flechas, dando la vuelta en los extremos. */
export function mover(actual: number, total: number, paso: 1 | -1): number {
  return total === 0 ? 0 : (actual + paso + total) % total;
}

/** ¿Es el atajo de la paleta? Alt+Mayús+K, por `code` para que valga con cualquier teclado (en Mac, Option cambia la letra). */
export const esAtajoPaleta = (e: { code: string; altKey: boolean; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }): boolean =>
  e.code === "KeyK" && e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey;
