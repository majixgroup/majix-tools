// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useSyncExternalStore } from "react";
import { mediana } from "../informe";
import type { Muestra } from "../historial";
import type { Metricas } from "../metricas";

/* ---------------------------------------------------------------------- *
 * LOS PRESUPUESTOS DE RENDIMIENTO — un límite por métrica, y un aviso si se pasa
 *
 * Un presupuesto es un número que decides tú («mi LCP no puede pasar de 2,5 s»)
 * y que la herramienta vigila en cada carga. Por defecto vienen los umbrales
 * «buenos» de Google para las Web Vitals; el peso, las peticiones y los
 * errores empiezan sin límite (salvo los errores: cero).
 *
 * También compara la carga actual con la MEDIANA de las anteriores, para ver
 * si un cambio tuyo ha empeorado algo sin esperar a pasar el umbral.
 *
 * Funciones puras (probadas en `test/presupuestos.test.mjs`) y un almacén
 * mínimo en `localStorage`: no sale nada de tu equipo.
 * ---------------------------------------------------------------------- */

export type Clave = "lcp" | "cls" | "inp" | "ttfb" | "peticiones" | "kb" | "errores";
export const CLAVES: Clave[] = ["lcp", "cls", "inp", "ttfb", "peticiones", "kb", "errores"];

/** Un límite por clave; si falta, esa métrica no tiene presupuesto. */
export type Presupuesto = Partial<Record<Clave, number>>;
export type Valores = Record<Clave, number | null>;
export type Estado = "ok" | "excedido" | "sin-dato" | "sin-limite";

/** Los umbrales «buenos» de web.dev; sin límite para peso y peticiones. */
export const POR_DEFECTO: Presupuesto = { lcp: 2500, cls: 0.1, inp: 200, ttfb: 800, errores: 0 };

/** Lo guardado puede venir estropeado o de otra versión: solo se acepta lo reconocible. */
export function normalizar(crudo: unknown): Presupuesto {
  if (!crudo || typeof crudo !== "object" || Array.isArray(crudo)) return {};
  const salida: Presupuesto = {};
  for (const clave of CLAVES) {
    const v = (crudo as Record<string, unknown>)[clave];
    if (typeof v === "number" && Number.isFinite(v) && v >= 0) salida[clave] = v;
  }
  return salida;
}

export function evaluar(p: Presupuesto, v: Valores): { clave: Clave; valor: number | null; limite: number | null; estado: Estado }[] {
  return CLAVES.map((clave) => {
    const limite = p[clave] ?? null;
    const valor = v[clave];
    const estado: Estado = limite === null ? "sin-limite" : valor === null ? "sin-dato" : valor > limite ? "excedido" : "ok";
    return { clave, valor, limite, estado };
  });
}

export function excedidos(p: Presupuesto, v: Valores): Clave[] {
  return evaluar(p, v).filter((x) => x.estado === "excedido").map((x) => x.clave);
}

/** Lo que mide esta carga, con los nombres de los presupuestos. */
export function valoresDe(m: Metricas, carga: { peticiones: number; kb: number; errores: number }): Valores {
  return {
    lcp: m.soporte.lcp ? m.lcp : null,
    cls: m.soporte.cls ? m.cls : null,
    inp: m.soporte.inp ? m.inp : null,
    ttfb: m.ttfb,
    peticiones: carga.peticiones,
    kb: carga.kb,
    errores: carga.errores,
  };
}

/** La mediana de cada métrica en las cargas anteriores; `null` si no hay ninguna. */
export function medianas(historial: Muestra[]): Valores {
  const de = (f: (m: Muestra) => number | null) => mediana(historial.map(f));
  return {
    lcp: de((m) => m.lcp),
    cls: de((m) => m.cls),
    inp: de((m) => m.inp),
    ttfb: de((m) => m.ttfb),
    peticiones: de((m) => m.peticiones),
    kb: de((m) => m.kb),
    errores: de((m) => m.errores),
  };
}

export type Cambio = { tipo: "igual" } | { tipo: "porcentaje"; valor: number } | { tipo: "absoluto"; valor: number };

/** Cómo ha cambiado `actual` respecto a `base`: en porcentaje, o en cifras absolutas si la base es 0. `null` si falta alguno. */
export function cambio(actual: number | null, base: number | null): Cambio | null {
  if (actual === null || base === null) return null;
  if (actual === base) return { tipo: "igual" };
  if (base === 0) return { tipo: "absoluto", valor: actual - base };
  const pct = ((actual - base) / base) * 100;
  return Math.abs(pct) < 0.5 ? { tipo: "igual" } : { tipo: "porcentaje", valor: pct };
}

/* ── EL ALMACÉN ── */
const CLAVE = "majix-tools:presupuestos";

function leer(): Presupuesto {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo === null ? { ...POR_DEFECTO } : normalizar(JSON.parse(crudo));
  } catch {
    return { ...POR_DEFECTO };
  }
}

let actual: Presupuesto | null = null;
const oyentes = new Set<() => void>();
const instantanea = () => (actual ??= leer());
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
function poner(nuevo: Presupuesto) {
  actual = nuevo;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevo));
  } catch {
    /* sin almacenamiento: se cambia igual, solo no se recuerda */
  }
  oyentes.forEach((f) => f());
}

export const acciones = {
  /** `null` quita el límite de esa métrica. */
  limite: (clave: Clave, valor: number | null) => {
    const n = { ...instantanea() };
    if (valor === null) delete n[clave];
    else n[clave] = valor;
    poner(n);
  },
  restablecer: () => poner({ ...POR_DEFECTO }),
};

export function usePresupuesto(): Presupuesto {
  return useSyncExternalStore(suscribir, instantanea, instantanea);
}
