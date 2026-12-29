// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { hallazgo, type Hallazgo } from "./hallazgos";
import type { Pagina } from "./pagina";

/* ---------------------------------------------------------------------- *
 * LAS REGLAS — accesibilidad y SEO sobre la foto de la página
 *
 * Funciones puras: reciben la `Pagina` y devuelven hallazgos. Son las
 * comprobaciones básicas que se pueden decidir con certeza desde el DOM; no
 * sustituyen una auditoría completa (contraste, orden de foco real, lector de
 * pantalla…), y la pestaña lo dice.
 * ---------------------------------------------------------------------- */

export const TITULO_MAX = 60;
export const DESCRIPCION_MAX = 160;

const cuando = (falla: boolean, texto: string) => (falla ? [texto] : []);

/** Cuántos saltos de nivel hay (h2 → h4): bajar más de un nivel de golpe rompe la estructura que usan los lectores de pantalla. */
export function saltosDeNivel(niveles: number[]): string[] {
  const saltos: string[] = [];
  for (let i = 1; i < niveles.length; i++) {
    if (niveles[i]! - niveles[i - 1]! > 1) saltos.push(`h${niveles[i - 1]} → h${niveles[i]}`);
  }
  return saltos;
}

export function reglasAccesibilidad(p: Pagina): Hallazgo[] {
  return [
    hallazgo("langFalta", "error", cuando(!p.lang, "<html>")),
    hallazgo("imagenSinAlt", "error", p.imagenesSinAlt),
    hallazgo("enlaceSinNombre", "error", p.enlacesSinNombre),
    hallazgo("botonSinNombre", "error", p.botonesSinNombre),
    hallazgo("campoSinEtiqueta", "error", p.camposSinEtiqueta),
    hallazgo("encabezadoSalto", "aviso", saltosDeNivel(p.niveles)),
    hallazgo("enlaceGenerico", "aviso", p.enlacesGenericos),
    hallazgo("tabindexPositivo", "aviso", p.tabindexPositivo),
  ];
}

export function reglasSeo(p: Pagina): Hallazgo[] {
  const titulo = p.titulo ?? "";
  const descripcion = p.descripcion ?? "";
  return [
    hallazgo("tituloFalta", "error", cuando(!p.titulo, "<title>")),
    hallazgo("tituloLargo", "aviso", cuando(titulo.length > TITULO_MAX, `${titulo.length} / ${TITULO_MAX}`)),
    hallazgo("descripcionFalta", "error", cuando(!p.descripcion, "meta description")),
    hallazgo(
      "descripcionLarga",
      "aviso",
      cuando(descripcion.length > DESCRIPCION_MAX, `${descripcion.length} / ${DESCRIPCION_MAX}`),
    ),
    hallazgo("h1Falta", "error", cuando(p.h1 === 0, "<h1>")),
    hallazgo("h1Varios", "aviso", cuando(p.h1 > 1, `${p.h1} × <h1>`)),
    hallazgo("viewportFalta", "error", cuando(!p.viewport, "meta viewport")),
    hallazgo("canonicalFalta", "aviso", cuando(!p.canonical, "link rel=canonical")),
    hallazgo("ogFalta", "aviso", cuando(!p.ogTitulo || !p.ogImagen, !p.ogTitulo ? "og:title" : "og:image")),
    hallazgo("noindex", "aviso", cuando(/noindex/i.test(p.robots ?? ""), `robots: ${p.robots}`)),
  ];
}
