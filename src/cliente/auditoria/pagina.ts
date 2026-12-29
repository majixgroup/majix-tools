// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools

/* ---------------------------------------------------------------------- *
 * LA FOTO DE LA PÁGINA — lo mínimo que hace falta leer del DOM
 *
 * `extraerPagina` recorre el documento UNA vez y lo reduce a datos planos
 * (`Pagina`). Las reglas (`reglas-pagina.ts`) trabajan solo con esa foto, así
 * que se prueban sin navegador. El panel de MAJIX Tools vive en un Shadow DOM:
 * `querySelectorAll` no entra en él, así que nunca se audita a sí mismo.
 * ---------------------------------------------------------------------- */

export type Pagina = {
  lang: string | null;
  titulo: string | null;
  descripcion: string | null;
  canonical: string | null;
  viewport: string | null;
  robots: string | null;
  ogTitulo: boolean;
  ogImagen: boolean;
  h1: number;
  /** Los niveles de encabezado en orden de aparición (1–6). */
  niveles: number[];
  imagenes: number;
  imagenesSinAlt: string[];
  enlacesSinNombre: string[];
  botonesSinNombre: string[];
  camposSinEtiqueta: string[];
  tabindexPositivo: string[];
  enlacesGenericos: string[];
};

/** Lo que un enlace nunca debería decir por sí solo: fuera de contexto (lector de pantalla, buscadores) no significa nada. */
const GENERICOS = new Set([
  "aquí",
  "aqui",
  "click aquí",
  "haz clic aquí",
  "pincha aquí",
  "más",
  "mas",
  "leer más",
  "leer mas",
  "ver más",
  "ver mas",
  "más información",
  "mas información",
  "click here",
  "here",
  "more",
  "read more",
  "learn more",
  "see more",
  "link",
  "enlace",
]);

export const esGenerico = (texto: string): boolean =>
  GENERICOS.has(texto.trim().toLowerCase().replace(/[.…!»›>→]+$/u, "").trim());

const LIMITE = 2000;
const corto = (s: string, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function describir(el: Element): string {
  const id = el.id ? `#${el.id}` : "";
  const clase = !id && typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : "";
  const extra =
    el.tagName === "IMG"
      ? ` ${(el as HTMLImageElement).getAttribute("src") ?? ""}`
      : el.tagName === "A"
        ? ` ${(el as HTMLAnchorElement).getAttribute("href") ?? ""}`
        : "";
  return corto(`<${el.tagName.toLowerCase()}${id}${clase}>${extra}`);
}

function oculto(el: Element): boolean {
  if (el.closest("[hidden],[aria-hidden='true'],[inert]")) return true;
  const v = (el as HTMLElement).checkVisibility;
  return typeof v === "function" ? !(el as HTMLElement).checkVisibility() : false;
}

/** El texto con el que un lector de pantalla anunciaría el elemento (versión corta de «accessible name»). */
function nombreAccesible(el: Element, doc: Document): string {
  const label = el.getAttribute("aria-label")?.trim();
  if (label) return label;
  const por = el.getAttribute("aria-labelledby");
  if (por) {
    const t = por
      .split(/\s+/)
      .map((id) => doc.getElementById(id)?.textContent?.trim() ?? "")
      .join(" ")
      .trim();
    if (t) return t;
  }
  const texto = el.textContent?.trim();
  if (texto) return texto;
  const alt = el.querySelector("img[alt]")?.getAttribute("alt")?.trim();
  if (alt) return alt;
  const svg = el.querySelector("svg title")?.textContent?.trim();
  if (svg) return svg;
  return el.getAttribute("title")?.trim() ?? "";
}

function conEtiqueta(campo: Element, doc: Document): boolean {
  if (nombreAccesible(campo, doc)) return true; // aria-label / labelledby / title
  if (campo.closest("label")) return true;
  const id = campo.getAttribute("id");
  return !!id && !!doc.querySelector(`label[for="${CSS.escape(id)}"]`);
}

const meta = (doc: Document, selector: string) =>
  doc.querySelector(selector)?.getAttribute("content")?.trim() || null;

export function extraerPagina(doc: Document): Pagina {
  const visibles = (selector: string) =>
    Array.from(doc.querySelectorAll(selector)).slice(0, LIMITE).filter((el) => !oculto(el));

  const imagenes = visibles("img");
  const encabezados = visibles("h1,h2,h3,h4,h5,h6");
  const enlaces = visibles("a[href]");
  const botones = visibles("button,[role='button']");
  const campos = visibles(
    "input:not([type='hidden']):not([type='submit']):not([type='button']):not([type='reset']):not([type='image']),select,textarea",
  );

  return {
    lang: doc.documentElement.getAttribute("lang")?.trim() || null,
    titulo: doc.title.trim() || null,
    descripcion: meta(doc, "meta[name='description']"),
    canonical: doc.querySelector("link[rel='canonical']")?.getAttribute("href")?.trim() || null,
    viewport: meta(doc, "meta[name='viewport']"),
    robots: meta(doc, "meta[name='robots']"),
    ogTitulo: !!meta(doc, "meta[property='og:title']"),
    ogImagen: !!meta(doc, "meta[property='og:image']"),
    h1: encabezados.filter((h) => h.tagName === "H1").length,
    niveles: encabezados.map((h) => Number(h.tagName[1])),
    imagenes: imagenes.length,
    // `alt=""` es válido (imagen decorativa); lo que falla es que el atributo no exista.
    imagenesSinAlt: imagenes
      .filter((i) => !i.hasAttribute("alt") && i.getAttribute("role") !== "presentation")
      .map(describir),
    enlacesSinNombre: enlaces.filter((a) => !nombreAccesible(a, doc)).map(describir),
    botonesSinNombre: botones.filter((b) => !nombreAccesible(b, doc)).map(describir),
    camposSinEtiqueta: campos.filter((c) => !conEtiqueta(c, doc)).map(describir),
    tabindexPositivo: Array.from(doc.querySelectorAll("[tabindex]"))
      .filter((el) => Number(el.getAttribute("tabindex")) > 0)
      .map(describir),
    enlacesGenericos: enlaces
      .filter((a) => !a.getAttribute("aria-label") && esGenerico(a.textContent ?? ""))
      .map((a) => corto(`“${(a.textContent ?? "").trim()}” → ${a.getAttribute("href") ?? ""}`)),
  };
}
