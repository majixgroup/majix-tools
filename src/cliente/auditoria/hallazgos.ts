// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools

/* ---------------------------------------------------------------------- *
 * LOS HALLAZGOS — el formato común de las comprobaciones de la pestaña Auditoría
 *
 * Una comprobación devuelve siempre un `Hallazgo`: qué se miró (`id`), cómo
 * salió (`nivel`), cuántos elementos fallan (`n`) y hasta cinco ejemplos para
 * localizarlos. El texto que ve la persona (título y cómo arreglarlo) sale
 * del diccionario por `id`; aquí solo hay datos.
 * ---------------------------------------------------------------------- */

export type Nivel = "error" | "aviso" | "ok";

export type Hallazgo = {
  id: string;
  nivel: Nivel;
  /** Cuántos elementos incumplen (0 si está bien). */
  n: number;
  /** Hasta `MAX_EJEMPLOS` descripciones cortas para localizarlos. */
  ejemplos: string[];
};

export const MAX_EJEMPLOS = 5;

const ORDEN: Record<Nivel, number> = { error: 0, aviso: 1, ok: 2 };

/** Errores primero, luego avisos y al final lo que está bien; dentro de cada grupo, el orden en que se definieron. */
export function ordenar(hallazgos: Hallazgo[]): Hallazgo[] {
  return hallazgos
    .map((h, i) => ({ h, i }))
    .sort((a, b) => ORDEN[a.h.nivel] - ORDEN[b.h.nivel] || a.i - b.i)
    .map((x) => x.h);
}

export function resumir(hallazgos: Hallazgo[]): Record<Nivel, number> {
  const r: Record<Nivel, number> = { error: 0, aviso: 0, ok: 0 };
  for (const h of hallazgos) r[h.nivel]++;
  return r;
}

/** Un incumplimiento: `error` o `aviso` si hay elementos que fallan, `ok` si no. */
export function hallazgo(
  id: string,
  nivelSiFalla: Exclude<Nivel, "ok">,
  fallan: string[],
): Hallazgo {
  return {
    id,
    nivel: fallan.length ? nivelSiFalla : "ok",
    n: fallan.length,
    ejemplos: fallan.slice(0, MAX_EJEMPLOS),
  };
}
