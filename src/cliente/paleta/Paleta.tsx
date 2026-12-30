// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { useIdioma } from "../idioma";
import { filtrar, mover, type ComandoBase } from "./filtrar";

/* ---------------------------------------------------------------------- *
 * LA PALETA — ir a cualquier pestaña o acción escribiendo
 *
 * Se abre con Alt+Mayús+K (a propósito NO con ⌘K: casi toda web ya lo usa
 * para su propio buscador y MAJIX Tools no debe pisarlo). Flechas para
 * moverse, Intro para elegir, Esc para cerrarla sin cerrar el panel.
 * ---------------------------------------------------------------------- */

export type Comando = ComandoBase & { grupo: string; icono: ReactNode; accion: () => void };

export default function Paleta({ comandos, onCerrar }: { comandos: Comando[]; onCerrar: () => void }) {
  const { t } = useIdioma();
  const [consulta, setConsulta] = useState("");
  const [sel, setSel] = useState(0);
  const entrada = useRef<HTMLInputElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const resultados = useMemo(() => filtrar(comandos, consulta), [comandos, consulta]);

  useEffect(() => entrada.current?.focus(), []);
  useEffect(() => {
    lista.current?.children[sel]?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const elegir = (c: Comando | undefined) => {
    if (!c) return;
    onCerrar();
    c.accion();
  };

  const alPulsar = (e: React.KeyboardEvent) => {
    /* Todo lo que se pulsa aquí es de la paleta: ni la web ni el panel (Esc cierra el panel) deben enterarse. */
    e.stopPropagation();
    if (e.key === "Escape") return onCerrar();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => mover(s, resultados.length, e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      elegir(resultados[sel]);
    }
  };

  let grupoAnterior = "";
  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[2147483001] flex items-start justify-center bg-black/55 px-3 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("pal.titulo")}
        onKeyDown={alPulsar}
        className="w-full max-w-[520px] overflow-hidden rounded-[18px] border border-white/[0.12] bg-[#12101a] shadow-[0_30px_80px_-20px_rgb(0_0_0/90%)]"
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3 transition-colors focus-within:border-[color:var(--brand-soft)]">
          <Search className="h-4 w-4 shrink-0 text-foreground/45" aria-hidden />
          <input
            ref={entrada}
            value={consulta}
            onChange={(e) => {
              setConsulta(e.target.value);
              setSel(0);
            }}
            placeholder={t("pal.placeholder")}
            aria-label={t("pal.placeholder")}
            role="combobox"
            aria-expanded
            aria-controls="mt-paleta-lista"
            aria-activedescendant={resultados[sel] ? `mt-pal-${resultados[sel]!.id}` : undefined}
            /* El anillo global de :focus-visible queda feo dentro de la propia caja: aquí el foco lo marca el borde de la fila. */
            style={{ outline: "none" }}
            className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground placeholder:text-foreground/35"
          />
          <kbd className="rounded-md border border-white/[0.14] px-1.5 py-0.5 font-mono text-[10.5px] text-foreground/50">Esc</kbd>
        </div>
        <ul id="mt-paleta-lista" ref={lista} role="listbox" className="max-h-[320px] overflow-y-auto p-1.5">
          {resultados.length === 0 && <li className="px-3 py-6 text-center text-[12.5px] text-muted-foreground">{t("pal.sinResultados")}</li>}
          {resultados.map((c, i) => {
            const cabecera = c.grupo !== grupoAnterior && !consulta;
            grupoAnterior = c.grupo;
            return (
              <li key={c.id} role="presentation">
                {cabecera && <p className="px-3 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-foreground/35">{c.grupo}</p>}
                <button
                  id={`mt-pal-${c.id}`}
                  role="option"
                  aria-selected={i === sel}
                  onMouseMove={() => setSel(i)}
                  onClick={() => elegir(c)}
                  className={`flex w-full items-center gap-3 rounded-[11px] px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                    i === sel ? "bg-white/[0.09] text-foreground" : "text-foreground/75"
                  }`}
                >
                  <span className="grid h-5 w-5 shrink-0 place-items-center text-[color:var(--brand-soft)]">{c.icono}</span>
                  {c.texto}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-white/[0.08] px-4 py-2 text-[11px] text-foreground/40">{t("pal.ayuda")}</p>
      </div>
    </div>
  );
}
