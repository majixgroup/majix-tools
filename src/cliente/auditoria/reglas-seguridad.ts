// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { hallazgo, type Hallazgo } from "./hallazgos";

/* ---------------------------------------------------------------------- *
 * LAS REGLAS DE SEGURIDAD — cabeceras, variables de entorno y recursos
 *
 * Funciones puras. Las variables de entorno llegan SOLO como nombres: ni la
 * herramienta ni el navegador ven nunca un valor.
 * ---------------------------------------------------------------------- */

export type Entorno = {
  prefijos: string[];
  ficheros: { nombre: string; ignorado: boolean | null; variables: { nombre: string; publica: boolean }[] }[];
};

/** Nombres que casi seguro son un secreto: no deberían estar NUNCA en el código del navegador. */
const SECRETO = /(SECRET|PRIVATE|PASSWORD|PASSWD|SERVICE_?ROLE|CLIENT_?SECRET)/i;
/** Nombres que suelen ser un secreto, salvo que sean de las claves pensadas para ser públicas. */
const POSIBLE = /(TOKEN|API_?KEY|DATABASE_URL|CREDENTIAL|WEBHOOK|DSN)/i;
const PENSADA_PUBLICA = /(ANON|PUBLISHABLE|PUBLIC)/i;

export function reglasEntorno(e: Entorno): Hallazgo[] {
  const reales = e.ficheros.filter((f) => f.nombre !== ".env.example");
  const sinIgnorar = reales.filter((f) => f.ignorado === false && f.variables.length > 0).map((f) => f.nombre);
  const publicas = e.ficheros.flatMap((f) => f.variables.filter((v) => v.publica).map((v) => ({ ...v, fichero: f.nombre })));
  const vistas = new Set<string>();
  const unicas = publicas.filter((v) => !vistas.has(v.nombre) && vistas.add(v.nombre));
  const secretas = unicas.filter((v) => SECRETO.test(v.nombre)).map((v) => `${v.nombre} (${v.fichero})`);
  const dudosas = unicas
    .filter((v) => !SECRETO.test(v.nombre) && POSIBLE.test(v.nombre) && !PENSADA_PUBLICA.test(v.nombre))
    .map((v) => `${v.nombre} (${v.fichero})`);
  return [
    hallazgo("envNoIgnorado", "error", sinIgnorar),
    hallazgo("envPublicaSecreta", "error", secretas),
    hallazgo("envPublicaDudosa", "aviso", dudosas),
  ];
}

export type Cabeceras = Record<string, string>;

/** Las cabeceras de seguridad habituales. HSTS solo se exige si la página va por HTTPS. */
export function reglasCabeceras(c: Cabeceras, https: boolean): Hallazgo[] {
  const csp = c["content-security-policy"] ?? "";
  const falta = (id: string, ausente: boolean, texto: string) => hallazgo(id, "aviso", ausente ? [texto] : []);
  return [
    falta("cabCsp", !csp, "Content-Security-Policy"),
    falta("cabNosniff", !/nosniff/i.test(c["x-content-type-options"] ?? ""), "X-Content-Type-Options"),
    falta("cabFrame", !c["x-frame-options"] && !/frame-ancestors/i.test(csp), "X-Frame-Options / frame-ancestors"),
    falta("cabReferrer", !c["referrer-policy"], "Referrer-Policy"),
    falta("cabPermisos", !c["permissions-policy"], "Permissions-Policy"),
    falta("cabHsts", https && !c["strict-transport-security"], "Strict-Transport-Security"),
  ];
}

export type Recursos = {
  https: boolean;
  /** Recursos `http://` cargados desde una página `https://`. */
  mixtos: string[];
  /** `target="_blank"` a otro origen sin `rel="noopener"`/`noreferrer`. */
  blankSinNoopener: string[];
  /** Scripts o hojas de estilo de otro origen sin `integrity` (SRI). */
  sinIntegridad: string[];
  /** Formularios cuyo `action` va por `http://` desde una página `https://`. */
  formulariosInseguros: string[];
};

export function reglasRecursos(r: Recursos): Hallazgo[] {
  return [
    hallazgo("recursoMixto", "error", r.mixtos),
    hallazgo("formularioInseguro", "error", r.formulariosInseguros),
    hallazgo("blankSinNoopener", "aviso", r.blankSinNoopener),
    hallazgo("sinIntegridad", "aviso", r.sinIntegridad),
  ];
}
