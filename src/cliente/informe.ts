// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import type { Muestra } from "./historial";

/* ---------------------------------------------------------------------- *
 * EL INFORME — las mediciones locales, en un fichero
 *
 * Funciones puras (sin DOM): el historial de cargas se convierte en CSV (para
 * una hoja de cálculo) o en JSON (para otra herramienta). No sale de tu
 * equipo: es una descarga del navegador, no un envío a MAJIX.
 * ---------------------------------------------------------------------- */

const COLUMNAS = ["fecha", "ruta", "lcp_ms", "cls", "inp_ms", "ttfb_ms", "peticiones", "kb", "errores"] as const;

/** Una celda de CSV (RFC 4180) y a prueba de fórmulas: nada que empiece por = + - @ se interpreta en Excel. */
function celda(v: string | number | null): string {
  if (v === null) return "";
  const s = String(v);
  const seguro = /^[=+\-@\t\r]/.test(s) && typeof v === "string" ? `'${s}` : s;
  return /[",\n\r]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
}

export function aCsv(muestras: Muestra[]): string {
  const filas = muestras.map((m) =>
    [new Date(m.t).toISOString(), m.ruta, m.lcp, m.cls, m.inp, m.ttfb, m.peticiones, m.kb, m.errores].map(celda).join(","),
  );
  return `${[COLUMNAS.join(","), ...filas].join("\n")}\n`;
}

export function aJson(muestras: Muestra[], meta: { web: string; version: string; generado: number }): string {
  return `${JSON.stringify(
    { herramienta: "MAJIX Tools", version: meta.version, web: meta.web, generado: new Date(meta.generado).toISOString(), muestras },
    null,
    2,
  )}\n`;
}

/** `majix-tools-mi-web-2026-12-29.csv`: solo letras, números y guiones. */
export function nombreArchivo(web: string, extension: "csv" | "json", ahora: number): string {
  const limpio = web.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "web";
  return `majix-tools-${limpio}-${new Date(ahora).toISOString().slice(0, 10)}.${extension}`;
}

export function mediana(valores: (number | null)[]): number | null {
  const v = valores.filter((x): x is number => typeof x === "number" && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mitad = Math.floor(v.length / 2);
  return v.length % 2 ? v[mitad]! : (v[mitad - 1]! + v[mitad]!) / 2;
}

export function resumen(muestras: Muestra[]) {
  return {
    cargas: muestras.length,
    desde: muestras.length ? Math.min(...muestras.map((m) => m.t)) : null,
    hasta: muestras.length ? Math.max(...muestras.map((m) => m.t)) : null,
    lcp: mediana(muestras.map((m) => m.lcp)),
    cls: mediana(muestras.map((m) => m.cls)),
    inp: mediana(muestras.map((m) => m.inp)),
    ttfb: mediana(muestras.map((m) => m.ttfb)),
    errores: muestras.reduce((n, m) => n + m.errores, 0),
  };
}
