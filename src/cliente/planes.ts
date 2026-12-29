// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import type { Plan } from "../servidor/cuenta";
import type { ClaveTexto } from "./idioma";

/* ---------------------------------------------------------------------- *
 * QUÉ INCLUYE CADA PLAN — la fuente única de la interfaz
 *
 * Cada función de pago se declara aquí una sola vez: el plan mínimo que la
 * incluye y sus textos. De este catálogo salen el candado de la columna de
 * herramientas, la pantalla «Esta función es del plan X» y la lista de la
 * pestaña Cuenta: no hay ningún otro sitio donde decidir qué es de pago.
 *
 * El plan real de la cuenta lo decide MAJIX (la herramienta solo lo lee):
 * los pagos se hacen siempre en majixlab.com, nunca dentro de la herramienta.
 * ---------------------------------------------------------------------- */

export type FuncionId = "medicion" | "searchConsole" | "tiempoReal" | "informes" | "crm";

type Funcion = {
  /** El plan más barato que la incluye. */
  plan: Plan;
  /** Aún no existe: se anuncia con candado, sin pantalla de uso. */
  proximamente?: boolean;
  titulo: ClaveTexto;
  texto: ClaveTexto;
};

export const FUNCIONES: Record<FuncionId, Funcion> = {
  medicion: { plan: "libre", titulo: "fn.medicion", texto: "fn.medicion.texto" },
  searchConsole: { plan: "plus", titulo: "fn.searchConsole", texto: "fn.searchConsole.texto" },
  tiempoReal: { plan: "plus", titulo: "fn.tiempoReal", texto: "fn.tiempoReal.texto" },
  informes: { plan: "pro", titulo: "fn.informes", texto: "fn.informes.texto" },
  crm: { plan: "pro", proximamente: true, titulo: "fn.crm", texto: "fn.crm.texto" },
};

const NIVEL: Record<Plan, number> = { libre: 0, plus: 1, pro: 2 };

/** ¿Este plan incluye la función? Sin plan conocido (todavía comprobando), solo lo gratuito. */
export function incluye(plan: Plan | null, funcion: FuncionId): boolean {
  return NIVEL[plan ?? "libre"] >= NIVEL[FUNCIONES[funcion].plan];
}

export const PLAN_CLAVE: Record<Plan, ClaveTexto> = {
  libre: "cuenta.plan.libre",
  plus: "cuenta.plan.plus",
  pro: "cuenta.plan.pro",
};
