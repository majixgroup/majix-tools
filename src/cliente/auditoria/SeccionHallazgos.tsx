// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, CircleAlert, RefreshCw, TriangleAlert } from "lucide-react";
import { useIdioma, type ClaveTexto } from "../idioma";
import { ordenar, resumir, type Hallazgo, type Nivel } from "./hallazgos";
import { extraerPagina } from "./pagina";
import { reglasAccesibilidad, reglasSeo } from "./reglas-pagina";
import { reglasCabeceras, reglasEntorno, reglasRecursos, type Entorno } from "./reglas-seguridad";
import { extraerRecursos, leerCabeceras } from "./seguridad-pagina";
import { API } from "../proyecto";

/* ---------------------------------------------------------------------- *
 * AUDITORÍA · ACCESIBILIDAD Y SEO — las reglas básicas sobre la página abierta
 * ---------------------------------------------------------------------- */

const COLOR: Record<Nivel, string> = { error: "#ff5470", aviso: "#f5a623", ok: "#3ddc84" };
const titulo = (id: string) => `aud.h.${id}` as ClaveTexto;
const arreglo = (id: string) => `aud.h.${id}.fix` as ClaveTexto;

function Cuadro({ nivel, n, etiqueta }: { nivel: Nivel; n: number; etiqueta: string }) {
  return (
    <div className="flex min-h-[58px] flex-col justify-center rounded-[12px] border border-white/[0.08] bg-white/[0.025] px-3.5 py-2">
      <span className="font-mono text-[20px] font-bold leading-none tabular-nums" style={{ color: COLOR[nivel] }}>
        {n}
      </span>
      <span className="mt-1.5 text-[11.5px] font-semibold text-muted-foreground">{etiqueta}</span>
    </div>
  );
}

function Fila({ h }: { h: Hallazgo }) {
  const { t } = useIdioma();
  const Icono = h.nivel === "error" ? CircleAlert : TriangleAlert;
  return (
    <li className="border-t border-white/[0.06] first:border-t-0">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start gap-2.5 px-3.5 py-3 text-[12.5px] marker:hidden [&::-webkit-details-marker]:hidden">
          <Icono className="mt-[1px] h-4 w-4 shrink-0" style={{ color: COLOR[h.nivel] }} aria-hidden />
          <span className="min-w-0 flex-1 font-semibold leading-snug text-foreground">{t(titulo(h.id))}</span>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
            style={{ color: COLOR[h.nivel], background: `color-mix(in oklab, ${COLOR[h.nivel]} 14%, transparent)` }}
          >
            {h.n}
          </span>
          <ChevronDown className="mt-[1px] h-4 w-4 shrink-0 text-foreground/40 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-2.5 px-3.5 pb-3.5 pl-[42px] text-[12px] leading-relaxed text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground/80">{t("aud.h.comoArreglar")}: </span>
            {t(arreglo(h.id))}
          </p>
          {h.ejemplos.length > 0 && (
            <div>
              <p className="mb-1 font-semibold text-foreground/80">{t("aud.h.donde")}</p>
              <ul className="space-y-1">
                {h.ejemplos.map((e, i) => (
                  <li key={i} className="break-all rounded-[8px] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-foreground/75">
                    {e}
                  </li>
                ))}
              </ul>
              {h.n > h.ejemplos.length && <p className="mt-1 text-[11px]">+{h.n - h.ejemplos.length}</p>}
            </div>
          )}
        </div>
      </details>
    </li>
  );
}

type Tipo = "accesibilidad" | "seo" | "seguridad";
const INTRO: Record<Tipo, ClaveTexto> = { accesibilidad: "aud.h.introA11y", seo: "aud.h.introSeo", seguridad: "aud.h.introSeg" };

/** Cabeceras + recursos + variables de entorno. Si una fuente falla, se avisa y las demás siguen. */
async function auditarSeguridad(): Promise<{ hallazgos: Hallazgo[]; avisos: ClaveTexto[] }> {
  const avisos: ClaveTexto[] = [];
  const hallazgos: Hallazgo[] = reglasRecursos(extraerRecursos(document, location.origin));
  try {
    hallazgos.push(...reglasCabeceras(await leerCabeceras(location.href), location.protocol === "https:"));
  } catch {
    avisos.push("aud.h.segSinCabeceras");
  }
  try {
    const res = await fetch(`${API}/entorno`);
    if (!res.ok) throw new Error(String(res.status));
    hallazgos.push(...reglasEntorno((await res.json()) as Entorno));
  } catch {
    avisos.push("aud.h.segSinEntorno");
  }
  return { hallazgos, avisos };
}

export default function SeccionHallazgos({ tipo }: { tipo: Tipo }) {
  const { t } = useIdioma();
  const [hallazgos, setHallazgos] = useState<Hallazgo[]>([]);
  const [avisos, setAvisos] = useState<ClaveTexto[]>([]);
  const analizar = useCallback(() => {
    if (tipo === "seguridad") {
      void auditarSeguridad().then((r) => {
        setHallazgos(ordenar(r.hallazgos));
        setAvisos(r.avisos);
      });
      return;
    }
    const foto = extraerPagina(document);
    setHallazgos(ordenar(tipo === "seo" ? reglasSeo(foto) : reglasAccesibilidad(foto)));
  }, [tipo]);
  useEffect(analizar, [analizar]);

  const resumen = useMemo(() => resumir(hallazgos), [hallazgos]);
  const fallos = hallazgos.filter((h) => h.nivel !== "ok");
  const bien = hallazgos.filter((h) => h.nivel === "ok");

  return (
    <div className="mx-auto max-w-[780px]">
      <p className="text-[12.5px] leading-relaxed text-muted-foreground">
        {t(INTRO[tipo])}
      </p>
      {tipo === "seguridad" && location.protocol !== "https:" && (
        <p className="mt-2 text-[12px] leading-relaxed text-[#f5a623]">{t("aud.h.segDesarrollo")}</p>
      )}
      {avisos.map((a) => (
        <p key={a} className="mt-2 text-[12px] leading-relaxed text-[#f5a623]">
          {t(a)}
        </p>
      ))}

      <div className="mt-3.5 grid grid-cols-3 gap-2.5">
        <Cuadro nivel="error" n={resumen.error} etiqueta={t("aud.h.errores")} />
        <Cuadro nivel="aviso" n={resumen.aviso} etiqueta={t("aud.h.avisos")} />
        <Cuadro nivel="ok" n={resumen.ok} etiqueta={t("aud.h.superadas")} />
      </div>

      {fallos.length === 0 && hallazgos.length > 0 ? (
        <p role="status" className="mt-3.5 flex items-center gap-2 rounded-[12px] border border-[#3ddc84]/30 bg-[#3ddc84]/[0.07] px-3 py-2.5 text-[12.5px] font-semibold text-foreground">
          <Check className="h-4 w-4 text-[#3ddc84]" aria-hidden />
          {t("aud.h.todoBien")}
        </p>
      ) : (
        <ul className="mt-3.5 overflow-hidden rounded-[14px] border border-white/[0.08] bg-white/[0.025]">
          {fallos.map((h) => (
            <Fila key={h.id} h={h} />
          ))}
        </ul>
      )}

      {bien.length > 0 && (
        <details className="mt-3 rounded-[14px] border border-white/[0.08] bg-white/[0.02]">
          <summary className="cursor-pointer list-none px-3.5 py-2.5 text-[12px] font-semibold text-muted-foreground marker:hidden [&::-webkit-details-marker]:hidden">
            {t("aud.h.verSuperadas")(bien.length)}
          </summary>
          <ul className="space-y-1.5 px-3.5 pb-3 text-[12px] text-foreground/80">
            {bien.map((h) => (
              <li key={h.id} className="flex items-start gap-2">
                <Check className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#3ddc84]" aria-hidden />
                {t(titulo(h.id))}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="mt-3.5 flex justify-end">
        <button
          onClick={analizar}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] px-3.5 py-1.5 text-[12px] font-semibold text-foreground/80 transition-colors hover:bg-white/[0.07] hover:text-foreground"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          {t("aud.h.reanalizar")}
        </button>
      </div>
    </div>
  );
}
