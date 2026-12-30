// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import type { Cabeceras, Recursos } from "./reglas-seguridad";

/* ---------------------------------------------------------------------- *
 * LO QUE SE LEE DE LA PÁGINA PARA LA SEGURIDAD — cabeceras de su propia respuesta y recursos del DOM
 *
 * Las cabeceras se piden a TU PROPIO origen (misma URL, mismo servidor): no
 * sale ninguna petición a terceros. En desarrollo muchas faltan porque las
 * pone el hosting al publicar; la sección lo avisa.
 * ---------------------------------------------------------------------- */

const corto = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function leerCabeceras(url: string): Promise<Cabeceras> {
  const res = await fetch(url, { method: "GET", cache: "no-store", credentials: "same-origin" });
  const salida: Cabeceras = {};
  res.headers.forEach((v, k) => (salida[k.toLowerCase()] = v));
  /* No hace falta el cuerpo: se descarta para no mantener la conexión abierta. */
  void res.body?.cancel();
  return salida;
}

export function extraerRecursos(doc: Document, origen: string): Recursos {
  const https = new URL(origen).protocol === "https:";
  const absoluta = (valor: string | null): URL | null => {
    if (!valor) return null;
    try {
      return new URL(valor, doc.baseURI);
    } catch {
      return null;
    }
  };
  const externo = (u: URL | null) => !!u && u.origin !== origen && /^https?:$/.test(u.protocol);

  const mixtos: string[] = [];
  if (https) {
    for (const el of Array.from(doc.querySelectorAll("img[src],script[src],iframe[src],audio[src],video[src],source[src],link[href]"))) {
      const u = absoluta(el.getAttribute(el.hasAttribute("src") ? "src" : "href"));
      if (u?.protocol === "http:") mixtos.push(corto(`<${el.tagName.toLowerCase()}> ${u.href}`));
    }
  }

  const blank = Array.from(doc.querySelectorAll("a[target='_blank'][href]"))
    .filter((a) => externo(absoluta(a.getAttribute("href"))) && !/\b(noopener|noreferrer)\b/i.test(a.getAttribute("rel") ?? ""))
    .map((a) => corto(`<a> ${a.getAttribute("href")}`));

  const sinSri = Array.from(doc.querySelectorAll("script[src],link[rel='stylesheet'][href]"))
    .filter((el) => externo(absoluta(el.getAttribute(el.hasAttribute("src") ? "src" : "href"))) && !el.hasAttribute("integrity"))
    .map((el) => corto(`<${el.tagName.toLowerCase()}> ${el.getAttribute(el.hasAttribute("src") ? "src" : "href")}`));

  const formularios = https
    ? Array.from(doc.querySelectorAll("form[action]"))
        .filter((f) => absoluta(f.getAttribute("action"))?.protocol === "http:")
        .map((f) => corto(`<form> ${f.getAttribute("action")}`))
    : [];

  return { https, mixtos, blankSinNoopener: blank, sinIntegridad: sinSri, formulariosInseguros: formularios };
}
