// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useMemo } from "react";
import { FileDown, FileJson, FileSpreadsheet } from "lucide-react";
import { leerHistorial } from "../historial";
import { aCsv, aJson, nombreArchivo, resumen } from "../informe";
import { useIdioma } from "../idioma";
import { PROYECTO } from "../proyecto";
import { useSesion } from "../sesion";

/* ---------------------------------------------------------------------- *
 * LA PESTAÑA "INFORMES" (plan Pro)
 *
 * Descarga el historial de cargas de este navegador como CSV o JSON. Es una
 * descarga local: no se envía nada a MAJIX. El candado lo pone el panel
 * (ver `planes.ts`); esta pantalla solo existe si el plan lo incluye.
 * ---------------------------------------------------------------------- */

function descargar(nombre: string, contenido: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: `${tipo};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function Informes() {
  const { t, idioma } = useIdioma();
  const { sesion } = useSesion();
  const muestras = useMemo(() => leerHistorial(), []);
  const r = useMemo(() => resumen(muestras), [muestras]);
  const web = sesion?.etiqueta ?? "web";
  const fecha = (x: number | null) =>
    x === null ? "—" : new Date(x).toLocaleString(t("locale"), { dateStyle: "short", timeStyle: "short" });
  const num = (x: number | null, d = 0) =>
    x === null ? "—" : x.toLocaleString(idioma === "es" ? "es-ES" : "en-GB", { maximumFractionDigits: d });

  const celdas: [string, string][] = [
    [t("informes.cargas"), String(r.cargas)],
    [t("informes.desde"), fecha(r.desde)],
    [t("informes.hasta"), fecha(r.hasta)],
    ["LCP", r.lcp === null ? "—" : `${num(r.lcp)} ms`],
    ["CLS", num(r.cls, 3)],
    ["INP", r.inp === null ? "—" : `${num(r.inp)} ms`],
    ["TTFB", r.ttfb === null ? "—" : `${num(r.ttfb)} ms`],
    [t("informes.errores"), String(r.errores)],
  ];

  return (
    <div className="@container h-full overflow-y-auto p-4">
      <div className="mx-auto max-w-[720px]">
        <p className="text-[12.5px] leading-relaxed text-muted-foreground">{t("informes.intro")}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2.5 @[560px]:grid-cols-4">
          {celdas.map(([k, v]) => (
            <div key={k} className="rounded-[14px] border border-white/[0.08] bg-white/[0.025] px-3.5 py-3">
              <dt className="text-[11px] text-muted-foreground">{k}</dt>
              <dd className="mt-1 truncate font-mono text-[14px] font-bold tabular-nums text-foreground">{v}</dd>
            </div>
          ))}
        </dl>

        {r.cargas === 0 ? (
          <p className="mt-4 rounded-[12px] border border-white/[0.12] bg-white/[0.04] px-3 py-2.5 text-[12px] text-foreground/80">
            {t("informes.vacio")}
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              onClick={() => descargar(nombreArchivo(web, "csv", Date.now()), aCsv(muestras), "text/csv")}
              className="pulsable inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-semibold text-white"
              style={{ background: "var(--brand)" }}
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden /> {t("informes.csv")}
            </button>
            <button
              onClick={() =>
                descargar(
                  nombreArchivo(web, "json", Date.now()),
                  aJson(muestras, { web, version: PROYECTO.version, generado: Date.now() }),
                  "application/json",
                )
              }
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] px-4 py-2 text-[12.5px] font-semibold text-foreground/85 transition-colors hover:bg-white/[0.07] hover:text-foreground"
            >
              <FileJson className="h-4 w-4" aria-hidden /> {t("informes.json")}
            </button>
          </div>
        )}
        <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-snug text-muted-foreground">
          <FileDown className="mt-[1px] h-3.5 w-3.5 shrink-0" aria-hidden />
          {t("informes.local")}
        </p>
      </div>
    </div>
  );
}
