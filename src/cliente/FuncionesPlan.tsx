// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { Check, Clock } from "lucide-react";
import { Candado } from "./Candado";
import { FUNCIONES, PLAN_CLAVE, incluye, type FuncionId } from "./planes";
import { useIdioma } from "./idioma";
import type { Plan } from "../servidor/cuenta";

/** La lista «Qué incluye tu plan» de la pestaña Cuenta: lo que tienes con un tick y lo que no, con su candado y el plan que lo desbloquea. */
export default function FuncionesPlan({ plan }: { plan: Plan }) {
  const { t } = useIdioma();
  return (
    <section className="mt-2.5 rounded-[16px] border border-white/[0.08] bg-white/[0.025] p-4">
      <h3 className="text-[13.5px] font-bold text-foreground">{t("cuenta.incluye")}</h3>
      <ul className="mt-3 grid gap-1.5">
        {(Object.keys(FUNCIONES) as FuncionId[]).map((id) => {
          const f = FUNCIONES[id];
          /* Lo que aún no existe no se marca nunca como incluido, ni siquiera en Pro. */
          const tiene = incluye(plan, id) && !f.proximamente;
          return (
            <li key={id} className="flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-[12.5px]">
              <span
                aria-hidden
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                  tiene ? "bg-[#3ddc84]/15 text-[#3ddc84]" : "bg-white/[0.07] text-muted-foreground"
                }`}
              >
                {tiene ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : f.proximamente ? (
                  <Clock className="h-3 w-3" />
                ) : (
                  <Candado className="h-2.5 w-2.5" />
                )}
              </span>
              <span className={`min-w-0 flex-1 truncate ${tiene ? "text-foreground" : "text-foreground/60"}`}>{t(f.titulo)}</span>
              {!tiene && (
                <span className="shrink-0 rounded-full border border-white/[0.12] px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground">
                  {f.proximamente ? t("candado.proximamenteCorto") : t(PLAN_CLAVE[f.plan])}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
