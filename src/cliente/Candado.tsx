// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useState } from "react";
import { ExternalLink, Lock, RefreshCw } from "lucide-react";
import { FUNCIONES, PLAN_CLAVE, type FuncionId } from "./planes";
import { PROYECTO } from "./proyecto";
import { useIdioma } from "./idioma";
import { useSesion } from "./sesion";

/* ---------------------------------------------------------------------- *
 * EL CANDADO
 *
 * Dos piezas pequeñas para todo lo que es de pago:
 *   · `<Candado />` — el candado diminuto que se pone junto a un icono o un título.
 *   · `<BloqueoPlan funcion="…" />` — la pantalla completa que ocupa el lugar
 *     de la función: dice de qué plan es y lleva al botón de contratar.
 *
 * La herramienta nunca cobra: el botón abre la página de planes de majixlab.com
 * y, al volver, «Comprobar» pregunta a MAJIX si ya está activo.
 * ---------------------------------------------------------------------- */

export function Candado({ className = "h-3 w-3" }: { className?: string }) {
  return <Lock className={className} aria-hidden strokeWidth={2.6} />;
}

export function BloqueoPlan({
  funcion,
  alComprobar,
}: {
  funcion: FuncionId;
  /** Se ejecuta tras volver a comprobar el plan (por si la pestaña quiere recargar sus datos). */
  alComprobar?: () => void;
}) {
  const { t } = useIdioma();
  const { refrescar } = useSesion();
  const [comprobando, setComprobando] = useState(false);
  const f = FUNCIONES[funcion];

  return (
    <div className="grid h-full place-items-center overflow-y-auto px-5 py-8">
      <div className="mx-auto w-full max-w-[460px] text-center">
        <span
          className="mx-auto grid h-14 w-14 place-items-center rounded-[16px] border text-[color:var(--brand-soft)]"
          style={{
            borderColor: "color-mix(in oklab, var(--brand-soft) 45%, transparent)",
            background: "color-mix(in oklab, var(--brand) 18%, transparent)",
          }}
        >
          <Lock className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.05] px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[color:var(--brand-soft)]">
          {t("candado.delPlan")(t(PLAN_CLAVE[f.plan]))}
        </p>
        <h2 className="mt-3 text-[19px] font-bold tracking-[-0.01em] text-foreground">{t(f.titulo)}</h2>
        <p className="mx-auto mt-2 max-w-[44ch] text-[13px] leading-relaxed text-muted-foreground">{t(f.texto)}</p>

        {f.proximamente ? (
          <p className="mt-6 text-[12.5px] font-semibold text-foreground/75">{t("candado.proximamente")}</p>
        ) : (
          <>
            <a
              href={PROYECTO.planes}
              target="_blank"
              rel="noreferrer"
              className="pulsable mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-semibold text-white"
              style={{ background: "var(--brand)" }}
            >
              {t("candado.contratar")(t(PLAN_CLAVE[f.plan]))}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
            <div className="mt-3">
              <button
                onClick={async () => {
                  setComprobando(true);
                  await refrescar();
                  setComprobando(false);
                  alComprobar?.();
                }}
                disabled={comprobando}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-foreground/70 transition-colors hover:bg-white/[0.07] hover:text-foreground disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${comprobando ? "animate-spin" : ""}`} aria-hidden />
                {t("candado.comprobar")}
              </button>
            </div>
            <p className="mx-auto mt-4 max-w-[46ch] text-[11.5px] leading-relaxed text-muted-foreground">
              {t("candado.pago")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
