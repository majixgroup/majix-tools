// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useMemo, useState } from "react";
import { CircleAlert, RotateCcw, ShieldCheck } from "lucide-react";
import { leerHistorial } from "../historial";
import { useIdioma, type ClaveTexto } from "../idioma";
import type { Metricas } from "../metricas";
import {
  acciones,
  cambio,
  evaluar,
  medianas,
  usePresupuesto,
  type Cambio,
  type Clave,
  type Estado,
} from "./presupuestos";
import { useAuditoria } from "./usar-excedidos";

/* ---------------------------------------------------------------------- *
 * AUDITORÍA · PRESUPUESTOS — un límite por métrica, con aviso y comparación
 * ---------------------------------------------------------------------- */

const ETIQUETA: Record<Clave, ClaveTexto> = {
  lcp: "aud.m.lcp",
  cls: "aud.m.cls",
  inp: "aud.m.inp",
  ttfb: "aud.m.ttfb",
  peticiones: "aud.m.peticiones",
  kb: "aud.m.kb",
  errores: "aud.m.errores",
};
const UNIDAD: Record<Clave, string> = { lcp: "ms", cls: "", inp: "ms", ttfb: "ms", peticiones: "", kb: "KB", errores: "" };
const DECIMALES: Record<Clave, number> = { lcp: 0, cls: 3, inp: 0, ttfb: 0, peticiones: 0, kb: 0, errores: 0 };

const ESTADO_TEXTO: Record<Estado, ClaveTexto> = {
  ok: "aud.pres.ok",
  excedido: "aud.pres.excedido",
  "sin-dato": "aud.pres.sinDato",
  "sin-limite": "aud.pres.sinLimite",
};
const ESTADO_COLOR: Record<Estado, string> = {
  ok: "#3ddc84",
  excedido: "#ff5470",
  "sin-dato": "rgb(255 255 255 / 40%)",
  "sin-limite": "rgb(255 255 255 / 25%)",
};

/** Un número escrito a mano: admite coma o punto decimal; vacío o inválido = sin límite. */
function leerNumero(texto: string): number | null {
  const n = Number(texto.trim().replace(",", "."));
  return texto.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
}

function Limite({ clave }: { clave: Clave }) {
  const { t } = useIdioma();
  const p = usePresupuesto();
  const [texto, setTexto] = useState<string | null>(null);
  const guardado = p[clave];
  const mostrado = texto ?? (guardado === undefined ? "" : String(guardado));
  const confirmar = () => {
    if (texto !== null) acciones.limite(clave, leerNumero(texto));
    setTexto(null);
  };
  return (
    <input
      inputMode="decimal"
      value={mostrado}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={confirmar}
      onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
      placeholder={t("aud.pres.sinLimite")}
      aria-label={`${t("aud.pres.limite")}: ${t(ETIQUETA[clave])}`}
      className="h-8 w-full min-w-0 rounded-[9px] border border-white/[0.12] bg-white/[0.04] px-2.5 font-mono text-[12.5px] tabular-nums text-foreground outline-none transition-colors placeholder:font-sans placeholder:text-[11.5px] placeholder:text-foreground/35 focus:border-[color:var(--brand-soft)]"
    />
  );
}

function CambioTexto({ c }: { c: Cambio | null }) {
  const { t } = useIdioma();
  if (!c) return <span className="text-foreground/35">—</span>;
  if (c.tipo === "igual") return <span className="text-muted-foreground">{t("aud.pres.igual")}</span>;
  const peor = c.valor > 0;
  const texto =
    c.tipo === "porcentaje"
      ? `${peor ? "+" : "−"}${Math.abs(Math.round(c.valor))} %`
      : `${peor ? "+" : "−"}${Math.abs(Math.round(c.valor))}`;
  return (
    <span className="font-mono font-semibold tabular-nums" style={{ color: peor ? "#f5a623" : "#3ddc84" }}>
      {texto}
    </span>
  );
}

export default function SeccionPresupuestos({ m }: { m: Metricas }) {
  const { t, idioma } = useIdioma();
  const p = usePresupuesto();
  const { valores, excedidos } = useAuditoria(m);
  const historial = useMemo(() => leerHistorial(), []);
  const base = useMemo(() => medianas(historial), [historial]);
  const filas = evaluar(p, valores);
  const num = (v: number | null, d: number) =>
    v === null ? "—" : v.toLocaleString(idioma === "es" ? "es-ES" : "en-GB", { maximumFractionDigits: d });

  return (
    <div className="mx-auto max-w-[780px]">
      <p className="text-[12.5px] leading-relaxed text-muted-foreground">{t("aud.pres.intro")}</p>

      <p
        role="status"
        className={`mt-3.5 flex items-start gap-2 rounded-[12px] border px-3 py-2.5 text-[12.5px] font-semibold leading-snug ${
          excedidos.length
            ? "border-[#ff5470]/35 bg-[#ff5470]/[0.08] text-foreground"
            : "border-[#3ddc84]/30 bg-[#3ddc84]/[0.07] text-foreground"
        }`}
      >
        {excedidos.length ? (
          <CircleAlert className="mt-[1px] h-4 w-4 shrink-0 text-[#ff5470]" aria-hidden />
        ) : (
          <ShieldCheck className="mt-[1px] h-4 w-4 shrink-0 text-[#3ddc84]" aria-hidden />
        )}
        {excedidos.length ? t("aud.pres.resumen")(excedidos.length) : t("aud.pres.todoOk")}
      </p>

      <div className="mt-3.5 overflow-hidden rounded-[14px] border border-white/[0.08] bg-white/[0.025]">
        <div className="hidden grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.9fr] gap-3 border-b border-white/[0.07] px-3.5 py-2 text-[11px] font-semibold text-muted-foreground @[620px]:grid">
          <span>{t("aud.pres.col.metrica")}</span>
          <span>{t("aud.pres.col.ahora")}</span>
          <span>{t("aud.pres.limite")}</span>
          <span>{t("aud.pres.col.estado")}</span>
          <span title={t("aud.pres.medianaAyuda")(historial.length)}>{t("aud.pres.col.mediana")}</span>
        </div>
        <ul>
          {filas.map((f, i) => (
            <li
              key={f.clave}
              className={`grid grid-cols-2 items-center gap-x-3 gap-y-1.5 px-3.5 py-2.5 text-[12.5px] @[620px]:grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.9fr] ${
                i ? "border-t border-white/[0.06]" : ""
              }`}
            >
              <span className="font-semibold text-foreground">{t(ETIQUETA[f.clave])}</span>
              <span className="font-mono tabular-nums text-foreground/90">
                {num(f.valor, DECIMALES[f.clave])}
                {f.valor !== null && UNIDAD[f.clave] ? <span className="ml-1 text-[10.5px] text-muted-foreground">{UNIDAD[f.clave]}</span> : null}
              </span>
              <Limite clave={f.clave} />
              <span className="flex items-center gap-1.5 text-[11.5px] font-semibold" style={{ color: f.estado === "ok" || f.estado === "excedido" ? ESTADO_COLOR[f.estado] : undefined }}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: ESTADO_COLOR[f.estado] }} />
                <span className={f.estado === "ok" || f.estado === "excedido" ? "" : "text-muted-foreground"}>{t(ESTADO_TEXTO[f.estado])}</span>
              </span>
              <span className="text-[12px]">
                <CambioTexto c={cambio(f.valor, base[f.clave])} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-3">
        <p className="text-[11.5px] leading-snug text-muted-foreground">{t("aud.pres.medianaAyuda")(historial.length)}</p>
        <button
          onClick={() => acciones.restablecer()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] px-3.5 py-1.5 text-[12px] font-semibold text-foreground/80 transition-colors hover:bg-white/[0.07] hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          {t("aud.pres.restablecer")}
        </button>
      </div>
    </div>
  );
}
