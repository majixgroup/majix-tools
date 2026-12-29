// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useMemo, useSyncExternalStore } from "react";
import type { Metricas } from "../metricas";
import { instantaneaConsola, instantaneaRed, resumenCarga, suscribirse } from "../monitor";
import { excedidos, usePresupuesto, valoresDe, type Clave, type Valores } from "./presupuestos";

/** Lo que mide esta carga (con la red y la consola al día) y qué presupuestos ha pasado. Lo usa la pestaña y el aviso del panel. */
export function useAuditoria(m: Metricas): { valores: Valores; excedidos: Clave[] } {
  const red = useSyncExternalStore(suscribirse, instantaneaRed, instantaneaRed);
  const consola = useSyncExternalStore(suscribirse, instantaneaConsola, instantaneaConsola);
  const presupuesto = usePresupuesto();
  return useMemo(() => {
    const valores = valoresDe(m, resumenCarga());
    return { valores, excedidos: excedidos(presupuesto, valores) };
    // `red` y `consola` cambian cuando cambian los totales que lee `resumenCarga()`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, presupuesto, red, consola]);
}
