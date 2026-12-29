// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { ExternalLink, RotateCcw } from "lucide-react";
import { Candado } from "../Candado";
import { FUNCIONES, PLAN_CLAVE, incluye } from "../planes";
import { PROYECTO } from "../proyecto";
import { useIdioma } from "../idioma";
import { useSesion } from "../sesion";
import { WIDGETS, WIDGET_IDS, acciones, activo, useDisposicion, type WidgetId } from "../widgets/estado";

/* ---------------------------------------------------------------------- *
 * LA PESTAÑA "WIDGETS" — la galería
 *
 * Elige qué tarjetas se quedan fijas sobre tu web. Los de pago salen con su
 * candado y el plan que los incluye; el interruptor no funciona hasta que
 * el plan los desbloquea.
 * ---------------------------------------------------------------------- */

export default function Widgets() {
  const { t } = useIdioma();
  const { sesion } = useSesion();
  const disposicion = useDisposicion();
  const plan = sesion?.plan ?? null;
  const bloqueado = (id: WidgetId) => {
    const f = WIDGETS[id].funcion;
    return f ? !incluye(plan, f) : false;
  };
  /* Solo cuentan los que se ven: un widget de pago guardado pero sin plan no está en pantalla. */
  const total = WIDGET_IDS.filter((id) => activo(disposicion, id) && !bloqueado(id)).length;

  return (
    <div className="@container h-full overflow-y-auto p-4">
      <div className="mx-auto max-w-[760px]">
        <p className="text-[12.5px] leading-relaxed text-muted-foreground">{t("wid.galeria.intro")}</p>

        <ul className="mt-4 grid gap-2.5 @[560px]:grid-cols-2">
          {WIDGET_IDS.map((id) => {
            const w = WIDGETS[id];
            const noDisponible = bloqueado(id);
            const puesto = activo(disposicion, id) && !noDisponible;
            const planNecesario = w.funcion ? FUNCIONES[w.funcion].plan : "libre";
            return (
              <li
                key={id}
                className={`flex min-h-[96px] items-start gap-3 rounded-[14px] border p-3.5 transition-colors ${
                  puesto ? "border-[color:var(--brand-soft)]/45 bg-[color:var(--brand)]/[0.09]" : "border-white/[0.08] bg-white/[0.025]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[13px] font-bold text-foreground">
                    {t(w.titulo)}
                    {noDisponible && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.05] px-2 py-0.5 text-[10.5px] font-semibold text-[color:var(--brand-soft)]">
                        <Candado className="h-2.5 w-2.5" />
                        {t(PLAN_CLAVE[planNecesario])}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-muted-foreground">{t(w.descripcion)}</p>
                  {noDisponible && (
                    <a
                      href={PROYECTO.planes}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[color:var(--brand-soft)] hover:underline"
                    >
                      {t("candado.contratar")(t(PLAN_CLAVE[planNecesario]))}
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  )}
                </div>
                {/* El interruptor, con el estilo de la casa: un botón con role="switch", nunca la casilla del navegador. */}
                <button
                  role="switch"
                  aria-checked={puesto}
                  aria-label={t("wid.mostrar")(t(w.titulo))}
                  disabled={noDisponible}
                  onClick={() => acciones.alternar(id)}
                  className={`relative mt-0.5 h-[22px] w-[38px] shrink-0 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    puesto ? "border-transparent bg-[color:var(--brand)]" : "border-white/[0.16] bg-white/[0.07]"
                  }`}
                >
                  <span
                    aria-hidden
                    className="absolute left-[2px] top-[2px] h-4 w-4 rounded-full bg-white transition-transform duration-200"
                    style={{ transform: puesto ? "translateX(16px)" : "none" }}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-[12px] text-muted-foreground">{t("wid.activos")(total)}</p>
          <button
            onClick={() => acciones.restablecer()}
            disabled={disposicion.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] px-3.5 py-1.5 text-[12px] font-semibold text-foreground/80 transition-colors hover:bg-white/[0.07] hover:text-foreground disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            {t("wid.quitarTodos")}
          </button>
        </div>
        <p className="mt-3 text-[11.5px] leading-snug text-muted-foreground">{t("wid.consejo")}</p>
      </div>
    </div>
  );
}
