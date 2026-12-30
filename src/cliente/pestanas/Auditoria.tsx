// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useState, type ReactNode } from "react";
import { Accessibility, Gauge, Search, ShieldCheck } from "lucide-react";
import { useIdioma, type ClaveTexto } from "../idioma";
import type { Metricas } from "../metricas";
import SeccionHallazgos from "../auditoria/SeccionHallazgos";
import SeccionPresupuestos from "../auditoria/SeccionPresupuestos";

/* ---------------------------------------------------------------------- *
 * LA PESTAÑA "AUDITORÍA" — comprobaciones sobre tu web, en secciones
 *
 * Una sola pestaña en la columna de herramientas (en vez de una por
 * comprobación) con un selector de secciones arriba. Cada sección vive en su
 * propio fichero de `auditoria/`.
 * ---------------------------------------------------------------------- */

type Seccion = { id: string; titulo: ClaveTexto; Icono: typeof Gauge; pintar: (m: Metricas) => ReactNode };

const SECCIONES: Seccion[] = [
  { id: "presupuestos", titulo: "aud.presupuestos", Icono: Gauge, pintar: (m) => <SeccionPresupuestos m={m} /> },
  { id: "accesibilidad", titulo: "aud.accesibilidad", Icono: Accessibility, pintar: () => <SeccionHallazgos tipo="accesibilidad" /> },
  { id: "seo", titulo: "aud.seo", Icono: Search, pintar: () => <SeccionHallazgos tipo="seo" /> },
  { id: "seguridad", titulo: "aud.seguridad", Icono: ShieldCheck, pintar: () => <SeccionHallazgos tipo="seguridad" /> },
];

const CLAVE_ALMACEN = "majix-tools:auditoria";
const guardada = () => {
  try {
    return localStorage.getItem(CLAVE_ALMACEN);
  } catch {
    return null;
  }
};

export default function Auditoria({ m }: { m: Metricas }) {
  const { t } = useIdioma();
  const [id, setId] = useState(() => (SECCIONES.some((s) => s.id === guardada()) ? guardada()! : SECCIONES[0]!.id));
  const actual = SECCIONES.find((s) => s.id === id) ?? SECCIONES[0]!;
  const elegir = (nuevo: string) => {
    setId(nuevo);
    try {
      localStorage.setItem(CLAVE_ALMACEN, nuevo);
    } catch {
      /* se cambia igual, solo no se recuerda */
    }
  };

  return (
    <div className="@container flex h-full flex-col">
      {SECCIONES.length > 1 && (
        <div role="tablist" aria-label={t("tab.auditoria")} className="flex shrink-0 gap-1.5 border-b border-white/[0.07] px-4 py-2.5">
          {SECCIONES.map(({ id: sid, titulo, Icono }) => {
            const activa = sid === actual.id;
            return (
              <button
                key={sid}
                role="tab"
                aria-selected={activa}
                onClick={() => elegir(sid)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  activa ? "bg-white/[0.1] text-foreground" : "text-foreground/55 hover:bg-white/[0.05] hover:text-foreground"
                }`}
              >
                <Icono className="h-3.5 w-3.5" aria-hidden />
                {t(titulo)}
              </button>
            );
          })}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{actual.pintar(m)}</div>
    </div>
  );
}
