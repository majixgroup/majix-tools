// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import type { ReactNode } from "react";
import type { Metricas } from "../metricas";
import { incluye } from "../planes";
import { useSesion } from "../sesion";
import Tarjeta from "./Tarjeta";
import { Errores, Fps, Red, SearchConsole, TiempoReal, Vitals } from "./contenido";
import { ESQUINAS, WIDGETS, acciones, deEsquina, useDisposicion, type Esquina, type WidgetId } from "./estado";

/* ---------------------------------------------------------------------- *
 * LA CAPA DE WIDGETS — cuatro esquinas, ninguna intercepta tu web
 *
 * Una capa a toda la ventana que no recibe clics (`pointer-events: none`):
 * solo las tarjetas reaccionan, así tu web se usa igual con los widgets
 * puestos. Por debajo del panel (que siempre queda encima) y oculta en
 * pantallas estrechas, donde no cabría nada sin tapar lo que se prueba.
 * ---------------------------------------------------------------------- */

const COLOCACION: Record<Esquina, string> = {
  "sup-izq": "left-3 top-3 items-start justify-start",
  "sup-der": "right-3 top-3 items-end justify-start",
  "inf-izq": "bottom-3 left-3 items-start justify-end",
  "inf-der": "bottom-3 right-3 items-end justify-end",
};

export default function Capa({ m }: { m: Metricas }) {
  const disposicion = useDisposicion();
  const { sesion } = useSesion();
  const plan = sesion?.plan ?? null;

  /* Un widget de pago que tu plan no incluye (por ejemplo, tras bajar de plan) no se monta: no pide datos ni se ve.
     Se conserva en lo guardado, así vuelve solo si vuelves a subir. */
  const permitido = (id: WidgetId) => {
    const f = WIDGETS[id].funcion;
    return !f || incluye(plan, f);
  };
  const cuerpo = (id: WidgetId): ReactNode => {
    switch (id) {
      case "vitals":
        return <Vitals m={m} />;
      case "fps":
        return <Fps m={m} />;
      case "errores":
        return <Errores />;
      case "red":
        return <Red />;
      case "searchConsole":
        return <SearchConsole />;
      case "tiempoReal":
        return <TiempoReal />;
    }
  };

  return (
    <div aria-hidden={false} className="pointer-events-none fixed inset-0 z-0 max-sm:hidden">
      {ESQUINAS.map((esquina) => {
        const ids = deEsquina(disposicion, esquina).filter(permitido);
        if (!ids.length) return null;
        return (
          <div key={esquina} className={`absolute flex w-[212px] flex-col gap-2.5 ${COLOCACION[esquina]}`}>
            {ids.map((id) => (
              <Tarjeta
                key={id}
                id={id}
                titulo={WIDGETS[id].titulo}
                esquina={esquina}
                alMover={(e) => acciones.mover(id, e)}
                alQuitar={() => acciones.quitar(id)}
              >
                {cuerpo(id)}
              </Tarjeta>
            ))}
          </div>
        );
      })}
    </div>
  );
}
