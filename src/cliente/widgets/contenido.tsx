// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { COLOR_NIVEL, UMBRALES, nivelDe, nivelFps, type Metricas, type Nivel } from "../metricas";
import { instantaneaConsola, instantaneaRed, resumenCarga, suscribirse } from "../monitor";
import { useIdioma } from "../idioma";
import { useSesion } from "../sesion";
import { API } from "../proyecto";

/* ---------------------------------------------------------------------- *
 * EL CONTENIDO DE CADA WIDGET
 *
 * Todos leen lo que el panel ya mide (nada nuevo se observa por ellos): las
 * métricas llegan por propiedad —un único bucle de FPS para todos— y la
 * consola y la red salen del grabador compartido.
 * ---------------------------------------------------------------------- */

const Punto = ({ nivel }: { nivel: Nivel | null }) => (
  <span
    aria-hidden
    className="h-1.5 w-1.5 shrink-0 rounded-full"
    style={nivel ? { background: COLOR_NIVEL[nivel], boxShadow: `0 0 6px ${COLOR_NIVEL[nivel]}` } : { background: "rgb(255 255 255 / 18%)" }}
  />
);

function Dato({ etiqueta, valor, nivel }: { etiqueta: string; valor: string; nivel?: Nivel | null }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
        {nivel !== undefined && <Punto nivel={nivel} />}
        {etiqueta}
      </p>
      <p className="mt-0.5 truncate font-mono text-[15px] font-bold tabular-nums text-foreground">{valor}</p>
    </div>
  );
}

export function Vitals({ m }: { m: Metricas }) {
  const ms = (v: number | null, ok: boolean) => (!ok || v == null ? "—" : `${v} ms`);
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
      <Dato etiqueta="LCP" valor={ms(m.lcp, m.soporte.lcp)} nivel={m.soporte.lcp ? nivelDe(m.lcp, UMBRALES.lcp) : null} />
      <Dato etiqueta="CLS" valor={!m.soporte.cls || m.cls == null ? "—" : m.cls.toFixed(3)} nivel={m.soporte.cls ? nivelDe(m.cls, UMBRALES.cls) : null} />
      <Dato etiqueta="INP" valor={ms(m.inp, m.soporte.inp)} nivel={m.soporte.inp ? nivelDe(m.inp, UMBRALES.inp) : null} />
      <Dato etiqueta="TTFB" valor={ms(m.ttfb, true)} nivel={nivelDe(m.ttfb, UMBRALES.ttfb)} />
    </div>
  );
}

/** Los últimos FPS en una línea: la escala va de 0 a 60 (o al máximo visto si lo supera). */
function Linea({ valores, color }: { valores: number[]; color: string }) {
  const W = 184;
  const H = 30;
  const tope = Math.max(60, ...valores);
  const puntos = valores.map((v, i) => `${(i / Math.max(1, 39)) * W},${H - (v / tope) * (H - 2) - 1}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block h-[30px] w-full" role="img" aria-hidden preserveAspectRatio="none">
      <line x1="0" x2={W} y1={H - (60 / tope) * (H - 2) - 1} y2={H - (60 / tope) * (H - 2) - 1} stroke="rgb(255 255 255 / 10%)" strokeDasharray="3 3" />
      {valores.length > 1 && <polyline points={puntos} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

export function Fps({ m }: { m: Metricas }) {
  const { t } = useIdioma();
  const [serie, setSerie] = useState<number[]>([]);
  useEffect(() => {
    if (m.fps > 0) setSerie((s) => [...s.slice(-39), m.fps]);
  }, [m.fps]);
  const nivel = nivelFps(m.fps);
  const color = nivel ? COLOR_NIVEL[nivel] : "rgb(255 255 255 / 35%)";
  return (
    <div>
      <p className="flex items-baseline gap-1.5">
        <span className="font-mono text-[26px] font-bold leading-none tabular-nums text-foreground">{m.fps || "—"}</span>
        <span className="text-[11px] text-muted-foreground">{t("wid.fps.unidad")}</span>
        <span className="ml-auto" />
        <Punto nivel={nivel} />
      </p>
      <Linea valores={serie} color={color} />
    </div>
  );
}

export function Errores() {
  const { t } = useIdioma();
  const consola = useSyncExternalStore(suscribirse, instantaneaConsola, instantaneaConsola);
  const errores = consola.filter((e) => e.nivel === "error").length;
  const avisos = consola.length - errores;
  const ultimo = consola[0];
  return (
    <div>
      {consola.length === 0 ? (
        <p className="flex items-center gap-2 text-[13px] font-semibold text-[#3ddc84]">
          <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
          {t("wid.errores.ninguno")}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-3">
            <Dato etiqueta={t("wid.errores.errores")} valor={String(errores)} nivel={errores ? "mal" : "bien"} />
            <Dato etiqueta={t("wid.errores.avisos")} valor={String(avisos)} nivel={avisos ? "mejorable" : "bien"} />
          </div>
          {ultimo && <p className="mt-2 line-clamp-2 break-words font-mono text-[10.5px] leading-snug text-foreground/60">{ultimo.mensaje}</p>}
        </>
      )}
    </div>
  );
}

export function Red() {
  const { t } = useIdioma();
  useSyncExternalStore(suscribirse, instantaneaRed, instantaneaRed);
  const r = resumenCarga();
  return (
    <div className="grid grid-cols-2 gap-x-3">
      <Dato etiqueta={t("wid.red.peticiones")} valor={r.peticiones.toLocaleString(t("locale"))} />
      <Dato etiqueta={t("wid.red.peso")} valor={`${r.kb.toLocaleString(t("locale"))} KB`} />
    </div>
  );
}

type ResumenGsc = { clics: number; impresiones: number; ctr: number };

/** Search Console (plan Plus): los últimos 7 días, refrescado cada 10 minutos. Solo existe montado si el plan lo incluye. */
export function SearchConsole() {
  const { t } = useIdioma();
  const [estado, setEstado] = useState<"cargando" | "sin-configurar" | "error" | ResumenGsc>("cargando");
  useEffect(() => {
    const control = new AbortController();
    const pedir = async () => {
      try {
        const res = await fetch(`${API}/search-console?dias=7`, { signal: control.signal });
        const j = (await res.json()) as { configurado?: boolean; error?: unknown; totales?: { clics: number; impresiones: number; ctr: number } };
        if (control.signal.aborted) return;
        if (j.configurado === false) setEstado("sin-configurar");
        else if (j.error || !j.totales) setEstado((e) => (typeof e === "object" ? e : "error"));
        else setEstado({ clics: j.totales.clics, impresiones: j.totales.impresiones, ctr: j.totales.ctr });
      } catch {
        if (!control.signal.aborted) setEstado((e) => (typeof e === "object" ? e : "error"));
      }
    };
    void pedir();
    const id = window.setInterval(() => void pedir(), 600_000);
    return () => {
      control.abort();
      window.clearInterval(id);
    };
  }, []);
  if (typeof estado === "string") {
    return <p className="text-[12px] leading-snug text-muted-foreground">{t(estado === "cargando" ? "wid.sc.cargando" : estado === "error" ? "wid.sc.error" : "wid.sc.sin")}</p>;
  }
  const n = (v: number) => v.toLocaleString(t("locale"));
  return (
    <div>
      <div className="grid grid-cols-2 gap-x-3">
        <Dato etiqueta={t("wid.sc.clics")} valor={n(estado.clics)} />
        <Dato etiqueta={t("wid.sc.impresiones")} valor={n(estado.impresiones)} />
      </div>
      <p className="mt-2 text-[10.5px] text-muted-foreground">
        {t("wid.sc.dias")} · CTR {(estado.ctr * 100).toLocaleString(t("locale"), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %
      </p>
    </div>
  );
}

/** Tiempo real (plan Plus): si tus cargas están llegando a tu panel de MAJIX. */
export function TiempoReal() {
  const { t, idioma } = useIdioma();
  const { sesion } = useSesion();
  const [ahora, setAhora] = useState(() => Date.now());
  const id = useRef(0);
  useEffect(() => {
    id.current = window.setInterval(() => setAhora(Date.now()), 5000);
    return () => window.clearInterval(id.current);
  }, []);
  const envio = sesion?.envio;
  const vivo = envio?.ultimo != null && ahora - envio.ultimo < 120_000 && !envio.fueraDePlan;
  const hace = (ms: number) => {
    const seg = Math.max(0, Math.round((ahora - ms) / 1000));
    const f = new Intl.RelativeTimeFormat(idioma, { numeric: "auto" });
    return seg < 60 ? f.format(-seg, "second") : seg < 3600 ? f.format(-Math.round(seg / 60), "minute") : f.format(-Math.round(seg / 3600), "hour");
  };
  return (
    <div>
      <p className="flex items-center gap-2 text-[13px] font-bold text-foreground">
        <Punto nivel={vivo ? "bien" : "mejorable"} />
        {vivo ? t("dash.vivo.estado") : t("wid.tr.espera")}
      </p>
      <p className="mt-1.5 text-[11.5px] leading-snug text-foreground/70">
        {envio?.ultimo != null ? t("dash.vivo.ultimo")(hace(envio.ultimo)) : t("dash.vivo.nunca")}
      </p>
      {envio && <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">{t("wid.tr.envios")(envio.enviadas, envio.fallos)}</p>}
      {sesion?.dominio && <p className="mt-1 truncate font-mono text-[10.5px] text-foreground/55">{sesion.dominio}</p>}
    </div>
  );
}
