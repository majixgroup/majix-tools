// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useSyncExternalStore } from "react";
import type { FuncionId } from "../planes";
import type { ClaveTexto } from "../idioma";

/* ---------------------------------------------------------------------- *
 * LOS WIDGETS — qué hay, dónde está cada uno y cómo se recuerda
 *
 * Un widget es una tarjeta pequeña que se queda fija sobre tu web mientras
 * desarrollas (el LCP, los FPS, los errores…). Se coloca en una de las cuatro
 * esquinas de la ventana y se arrastra de una a otra: al soltarlo se pega a la
 * esquina más cercana, así nunca se solapan ni tapan lo que estás probando.
 *
 * Este fichero NO pinta nada: es el catálogo, las reglas puras (probadas en
 * `test/widgets.test.mjs`) y un almacén mínimo, guardado en `localStorage`
 * (solo en tu navegador, nada sale de tu equipo).
 * ---------------------------------------------------------------------- */

export type Esquina = "sup-izq" | "sup-der" | "inf-izq" | "inf-der";
export type WidgetId = "vitals" | "fps" | "errores" | "red" | "searchConsole" | "tiempoReal";

export type DefWidget = {
  titulo: ClaveTexto;
  descripcion: ClaveTexto;
  /** Si es de pago, la función del catálogo de `planes.ts`: sin ella en tu plan, el widget sale con candado y no se monta. */
  funcion?: FuncionId;
};

export const WIDGETS: Record<WidgetId, DefWidget> = {
  vitals: { titulo: "wid.vitals", descripcion: "wid.vitals.desc" },
  fps: { titulo: "wid.fps", descripcion: "wid.fps.desc" },
  errores: { titulo: "wid.errores", descripcion: "wid.errores.desc" },
  red: { titulo: "wid.red", descripcion: "wid.red.desc" },
  searchConsole: { titulo: "wid.searchConsole", descripcion: "wid.searchConsole.desc", funcion: "searchConsole" },
  tiempoReal: { titulo: "wid.tiempoReal", descripcion: "wid.tiempoReal.desc", funcion: "tiempoReal" },
};

export const WIDGET_IDS = Object.keys(WIDGETS) as WidgetId[];
export const ESQUINAS: Esquina[] = ["inf-der", "sup-der", "inf-izq", "sup-izq"];

/** Los widgets visibles, en orden: dentro de una esquina se apilan en ese orden. */
export type Disposicion = { id: WidgetId; esquina: Esquina }[];

/** Lo que haya en el almacenamiento puede estar estropeado o venir de otra versión: solo se acepta lo reconocible. */
export function normalizar(crudo: unknown): Disposicion {
  if (!Array.isArray(crudo)) return [];
  const vistos = new Set<WidgetId>();
  const salida: Disposicion = [];
  for (const x of crudo) {
    if (!x || typeof x !== "object") continue;
    const { id, esquina } = x as { id?: unknown; esquina?: unknown };
    if (typeof id !== "string" || !WIDGET_IDS.includes(id as WidgetId) || vistos.has(id as WidgetId)) continue;
    if (typeof esquina !== "string" || !ESQUINAS.includes(esquina as Esquina)) continue;
    vistos.add(id as WidgetId);
    salida.push({ id: id as WidgetId, esquina: esquina as Esquina });
  }
  return salida;
}

/** La esquina con menos widgets (a igualdad, la primera de `ESQUINAS`): donde cae uno recién activado. */
export function esquinaLibre(d: Disposicion): Esquina {
  const cuenta = (e: Esquina) => d.filter((w) => w.esquina === e).length;
  return ESQUINAS.reduce((mejor, e) => (cuenta(e) < cuenta(mejor) ? e : mejor), ESQUINAS[0]!);
}

export function activo(d: Disposicion, id: WidgetId): boolean {
  return d.some((w) => w.id === id);
}

export function alternar(d: Disposicion, id: WidgetId): Disposicion {
  return activo(d, id) ? d.filter((w) => w.id !== id) : [...d, { id, esquina: esquinaLibre(d) }];
}

/** Lo pone al final de su nueva esquina (queda debajo de los que ya estaban). */
export function mover(d: Disposicion, id: WidgetId, esquina: Esquina): Disposicion {
  const w = d.find((x) => x.id === id);
  if (!w) return d;
  return [...d.filter((x) => x.id !== id), { id, esquina }];
}

export function deEsquina(d: Disposicion, esquina: Esquina): WidgetId[] {
  return d.filter((w) => w.esquina === esquina).map((w) => w.id);
}

/** La esquina más cercana a un punto (el centro del widget al soltarlo) en una ventana de `ancho × alto`. */
export function esquinaMasCercana(x: number, y: number, ancho: number, alto: number): Esquina {
  const izq = x < ancho / 2;
  const sup = y < alto / 2;
  return sup ? (izq ? "sup-izq" : "sup-der") : izq ? "inf-izq" : "inf-der";
}

/** Con las flechas del teclado: pasa de una esquina a la contigua en esa dirección (y se queda si ya está en el borde). */
export function esquinaVecina(e: Esquina, dir: "izq" | "der" | "arr" | "aba"): Esquina {
  const [v, h] = e.split("-") as ["sup" | "inf", "izq" | "der"];
  const nv = dir === "arr" ? "sup" : dir === "aba" ? "inf" : v;
  const nh = dir === "izq" ? "izq" : dir === "der" ? "der" : h;
  return `${nv}-${nh}` as Esquina;
}

/* ── EL ALMACÉN ── */
const CLAVE = "majix-tools:widgets";

function leer(): Disposicion {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? normalizar(JSON.parse(crudo)) : [];
  } catch {
    return [];
  }
}

let actual: Disposicion | null = null;
const oyentes = new Set<() => void>();

function instantanea(): Disposicion {
  return (actual ??= leer());
}

function poner(nueva: Disposicion) {
  actual = nueva;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nueva));
  } catch {
    /* sin almacenamiento: se cambia igual, solo no se recuerda */
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => oyentes.delete(f);
}

export const acciones = {
  alternar: (id: WidgetId) => poner(alternar(instantanea(), id)),
  quitar: (id: WidgetId) => poner(instantanea().filter((w) => w.id !== id)),
  mover: (id: WidgetId, esquina: Esquina) => poner(mover(instantanea(), id, esquina)),
  restablecer: () => poner([]),
};

export function useDisposicion(): Disposicion {
  return useSyncExternalStore(suscribir, instantanea, instantanea);
}
