// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import { useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { GripHorizontal, X } from "lucide-react";
import { useIdioma, type ClaveTexto } from "../idioma";
import { esquinaMasCercana, esquinaVecina, type Esquina, type WidgetId } from "./estado";

/* ---------------------------------------------------------------------- *
 * LA TARJETA DE UN WIDGET — el marco común: cabecera para arrastrar y cerrar
 *
 * Arrastrar NO pasa por React: mientras se mueve, solo se cambia el
 * `transform` de la tarjeta (compuesto por la tarjeta gráfica, sin recalcular
 * la página). Al soltar se calcula la esquina más cercana y se anima desde
 * donde se soltó hasta su sitio nuevo (técnica FLIP). Sin ratón también se
 * puede: con la cabecera enfocada, las flechas del teclado la cambian de esquina.
 * ---------------------------------------------------------------------- */

/** Dónde se soltó cada tarjeta, para animar desde ahí hasta su nuevo sitio (aunque la tarjeta se vuelva a crear en otra esquina). */
const DESDE = new Map<WidgetId, DOMRect>();

const reducido = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const CURVA = "cubic-bezier(0.16, 1, 0.3, 1)";

export default function Tarjeta({
  id,
  titulo,
  esquina,
  alMover,
  alQuitar,
  children,
}: {
  id: WidgetId;
  titulo: ClaveTexto;
  alMover: (esquina: Esquina) => void;
  alQuitar: () => void;
  esquina: Esquina;
  children: ReactNode;
}) {
  const { t } = useIdioma();
  const ref = useRef<HTMLDivElement>(null);

  /* Cada vez que se pinta: si venía de un arrastre, se anima desde donde se soltó; si es nueva, aparece suave. */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducido()) {
      DESDE.delete(id);
      return;
    }
    const desde = DESDE.get(id);
    if (desde) {
      DESDE.delete(id);
      const ahora = el.getBoundingClientRect();
      const dx = desde.left - ahora.left;
      const dy = desde.top - ahora.top;
      if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 240, easing: CURVA });
    }
  });
  useLayoutEffect(() => {
    if (!DESDE.has(id) && !reducido()) {
      ref.current?.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: CURVA });
    }
    // solo al aparecer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const arrastrar = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    const cabecera = e.currentTarget;
    cabecera.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const y0 = e.clientY;
    el.style.zIndex = "2";
    el.style.cursor = "grabbing";
    const mover = (ev: globalThis.PointerEvent) => {
      el.style.transform = `translate(${ev.clientX - x0}px, ${ev.clientY - y0}px)`;
    };
    const terminar = (ev: globalThis.PointerEvent) => {
      cabecera.removeEventListener("pointermove", mover);
      cabecera.removeEventListener("pointerup", terminar);
      cabecera.removeEventListener("pointercancel", terminar);
      if (cabecera.hasPointerCapture(ev.pointerId)) cabecera.releasePointerCapture(ev.pointerId);
      const r = el.getBoundingClientRect();
      el.style.transform = "";
      el.style.zIndex = "";
      el.style.cursor = "";
      if (ev.type === "pointercancel" || (Math.abs(ev.clientX - x0) < 3 && Math.abs(ev.clientY - y0) < 3)) return;
      DESDE.set(id, r);
      alMover(esquinaMasCercana(r.left + r.width / 2, r.top + r.height / 2, window.innerWidth, window.innerHeight));
    };
    cabecera.addEventListener("pointermove", mover);
    cabecera.addEventListener("pointerup", terminar);
    cabecera.addEventListener("pointercancel", terminar);
  };

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = ({ ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "arr", ArrowDown: "aba" } as const)[e.key as "ArrowLeft"];
    if (!dir) return;
    e.preventDefault();
    const r = ref.current?.getBoundingClientRect();
    if (r) DESDE.set(id, r);
    alMover(esquinaVecina(esquina, dir));
  };
  return (
    <div
      ref={ref}
      role="group"
      aria-label={t(titulo)}
      data-widget={id}
      className="tarjeta-huella pointer-events-auto w-[212px] rounded-[16px]"
      style={{ willChange: "transform" }}
    >
      <div
        onPointerDown={arrastrar}
        onKeyDown={teclas}
        tabIndex={0}
        title={t("wid.mover")}
        aria-label={`${t(titulo)}. ${t("wid.mover")}`}
        className="flex cursor-grab touch-none select-none items-center gap-2 rounded-t-[16px] px-3.5 pb-1 pt-3 outline-offset-[-2px]"
      >
        <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-foreground/35" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold tracking-[0.01em] text-foreground/85">{t(titulo)}</span>
        <button
          onClick={alQuitar}
          aria-label={t("wid.quitar")}
          title={t("wid.quitar")}
          className="-mr-1.5 grid h-6 w-6 place-items-center rounded-full text-foreground/45 transition-colors hover:bg-white/[0.09] hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
      <div className="px-3.5 pb-3.5 pt-1.5">{children}</div>
    </div>
  );
}
