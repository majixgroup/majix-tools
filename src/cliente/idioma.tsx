// © MAJIX — MAJIX Tools · MIT · https://majixlab.com/open-source/majix-tools
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/* ---------------------------------------------------------------------- *
 * LOS IDIOMAS DEL PANEL
 *
 * Español e inglés. El panel elige solo, en este orden:
 *   1. lo que eligieras con el botón ES/EN de la barra de abajo (se recuerda
 *      en este navegador);
 *   2. el idioma de tu web (`<html lang="…">`);
 *   3. el idioma de tu navegador.
 *
 * `en` se declara con el MISMO tipo que `es`: si falta un texto en inglés,
 * el paquete no compila. Un panel medio traducido no llega a publicarse.
 * ---------------------------------------------------------------------- */

export type Idioma = "es" | "en";

const es = {
  locale: "es-ES",

  // ── Panel ──
  "panel.abrir": "Abrir MAJIX Tools",
  "panel.cerrarPanel": "Cerrar MAJIX Tools",
  "panel.herramientas": "Herramientas",
  "panel.irDocs": "MAJIX Tools — documentación",
  "panel.documentacion": "Documentación",
  "panel.ampliar": "Pantalla completa",
  "panel.reducir": "Reducir",
  "panel.cerrar": "Cerrar",
  "panel.soloDesarrollo": "Solo en desarrollo · 0 bytes en la web publicada",
  "panel.idioma": "Idioma del panel",
  "panel.enX": "MAJIX en X",
  "panel.enLinkedin": "MAJIX en LinkedIn",

  "tab.dashboard": "Dashboard",
  "tab.dashboard.desc":
    "Vista general: puntuaciones, evolución y rendimiento por página",
  "tab.rendimiento": "Rendimiento",
  "tab.rendimiento.desc":
    "Core Web Vitals y fotogramas de esta página, en vivo",
  "tab.searchConsole": "Search Console",
  "tab.searchConsole.desc":
    "Clics, impresiones, CTR y posición de tu web en Google",
  "tab.archivos": "Archivos",
  "tab.archivos.desc": "El árbol del proyecto con el peso real de cada fichero",
  "tab.consola": "Consola y red",
  "tab.consola.desc": "Errores, avisos y peticiones capturados en esta página",
  "tab.rutas": "Rutas",
  "tab.rutas.desc": "Enlaces internos de la página y el sitemap.xml",
  "tab.otrasWebs": "Otras webs",
  "tab.otrasWebs.desc":
    "Informe HTTP real de cualquier web: respuesta, seguridad, peso",

  // ── Niveles ──
  "nivel.bien": "Bueno",
  "nivel.mejorable": "Mejorable",
  "nivel.mal": "Malo",
  "nivel.esperando": "Esperando…",
  "nivel.noSoportado": "No disponible",
  noSoportado: "Tu navegador no lo mide (prueba en Chrome o Edge)",

  // ── Comunes ──
  actualizar: "Actualizar",
  limpiar: "Limpiar",
  reintentar: "Reintentar",
  ahora: "Ahora",
  copiar: "Copiar",

  // ── Dashboard ──
  "dash.titulo": "Dashboard",
  "dash.soloEsta": "Esta carga",
  "dash.conAnteriores": (n: number) =>
    n === 1
      ? "Esta carga y la anterior, guardadas en este navegador"
      : `Esta carga y las ${n} anteriores, guardadas en este navegador`,
  "dash.conAnterioresRecorte": (visibles: number, total: number) =>
    `Esta carga y las ${visibles} anteriores (de ${total} guardadas en este navegador)`,
  "dash.curva": "puntuación con la curva de Lighthouse",
  "dash.borrar": "Borrar historial",
  "dash.kpi.lcp": "LCP · carga",
  "dash.kpi.cls": "CLS · estabilidad",
  "dash.kpi.inp": "INP · respuesta",
  "dash.kpi.ttfb": "TTFB · servidor",
  "dash.rendimientoWeb": "Rendimiento web",
  "dash.redPorCarga": "Red por carga",
  "dash.peticiones": "Peticiones",
  "dash.errores": "Errores",
  "dash.cantidad": "cantidad",
  "dash.vacio":
    "Cada carga de página deja una muestra cuando la ocultas: al recargar, al cambiar de pestaña o al cerrarla. Recarga un par de veces y la evolución aparece aquí.",
  "dash.trafico": "Tráfico",
  "dash.porPagina": "Rendimiento por página",
  "dash.porPagina.nota":
    "LCP medio por página de entrada, de tu historial local.",
  "dash.ga4.titulo": "Conecta Google Analytics",
  "dash.ga4.texto":
    "Usuarios, sesiones y canales (orgánico, directo, social, de pago) de tu propiedad GA4.",
  "dash.proximamente": "Llega en la próxima versión",

  // ── Rendimiento ──
  "rend.veredicto": "Core Web Vitals de esta página",
  "rend.veredicto.desc":
    "LCP, CLS e INP — las tres que usa Google para puntuar la experiencia.",
  "rend.lcp": "Pintado del contenido principal",
  "rend.cls": "Peor ráfaga de saltos de maquetación",
  "rend.inp": "Interacción más lenta (p98)",
  "rend.inp.sin": "Sin interacciones todavía",
  "rend.ttfb": "Primer byte del servidor",
  "rend.fps": "Fotogramas por segundo, en vivo",
  "rend.largos": "Fotogramas largos",
  "rend.bloqueo": (ms: number) => `${ms} ms de bloqueo del hilo principal`,
  "rend.nota":
    "Umbrales oficiales de web.dev: LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms, TTFB ≤ 800 ms. El LCP solo cuenta mientras la pestaña está visible, el CLS es la peor ráfaga de saltos (ventanas de hasta 5 s) y el INP no existe hasta la primera interacción.",

  // ── Search Console ──
  "gsc.consultando": "Consultando Search Console…",
  "gsc.conecta": "Conecta Search Console",
  "gsc.faltan": "Faltan",
  "gsc.lasCredenciales": "las credenciales",
  "gsc.intro":
    "Son cuatro pasos y solo se hacen una vez. Las credenciales se quedan en tu ordenador: la clave privada no llega nunca al navegador.",
  "gsc.paso1":
    "En Google Cloud Console, crea un proyecto (o usa uno) y activa la «Google Search Console API».",
  "gsc.paso2":
    "En «IAM y administración → Cuentas de servicio», crea una cuenta de servicio y descarga una clave en formato JSON.",
  "gsc.paso3":
    "En Search Console, abre tu propiedad → Ajustes → Usuarios y permisos → Añadir usuario, y pega el correo de la cuenta de servicio (con permiso «Restringido» basta: solo lee).",
  "gsc.paso4":
    "Copia client_email y private_key del JSON a tu .env, junto con tu propiedad, y reinicia el servidor de desarrollo.",
  "gsc.comprobar": "Comprobar de nuevo",
  "gsc.titulo": "Rendimiento en Google",
  "gsc.provisional": (fecha: string) => `provisional desde el ${fecha}`,
  "gsc.7": "7 días",
  "gsc.28": "28 días",
  "gsc.90": "3 meses",
  "gsc.clics": "Clics totales",
  "gsc.impresiones": "Impresiones totales",
  "gsc.ctr": "CTR medio",
  "gsc.posicion": "Posición media",
  "gsc.col.clics": "Clics",
  "gsc.col.impresiones": "Impresiones",
  "gsc.col.ctr": "CTR",
  "gsc.col.posicion": "Posición",
  "gsc.consultas": "Consultas",
  "gsc.paginas": "Páginas",
  "gsc.paises": "Países",
  "gsc.dispositivos": "Dispositivos",
  "gsc.DESKTOP": "Ordenador",
  "gsc.MOBILE": "Móvil",
  "gsc.TABLET": "Tablet",
  "gsc.sinDatosPropiedad":
    "Google todavía no tiene datos de esta propiedad para este periodo.",
  "gsc.sinDatos": "Sin datos en este periodo.",
  "gsc.nota":
    "Datos de la API oficial de Search Console, incluidos los más recientes: Google tarda unos días en consolidarlos, así que los últimos pueden cambiar todavía. El periodo termina ayer.",
  "gsc.err.servidor":
    "El servidor de desarrollo no respondió con datos. Comprueba que sigue arrancado y vuelve a intentarlo.",
  "gsc.err.clave":
    "La clave privada no tiene un formato válido. Copia el valor de private_key del JSON tal cual, entre comillas y con sus \\n, incluidas las líneas BEGIN y END.",
  "gsc.err.credenciales": (detalle: string) =>
    `Google no aceptó las credenciales (${detalle}). Revisa el correo y la clave privada de la cuenta de servicio.`,
  "gsc.err.acceso": (sitio: string) =>
    `La cuenta de servicio no tiene acceso a «${sitio}». Añádela como usuario de la propiedad en Search Console (Ajustes → Usuarios y permisos). Si es una propiedad de dominio, el valor debe empezar por sc-domain:.`,
  "gsc.err.google": (estado: number, detalle: string) =>
    `Search Console respondió ${estado}: ${detalle}`,
  "gsc.err.red":
    "No se pudo contactar con Google. Comprueba tu conexión a internet.",

  // ── Archivos ──
  "arch.ficheros": (n: number) => `${n.toLocaleString("es-ES")} ficheros`,
  "arch.porNombre": "Ordenar por nombre",
  "arch.porPeso": "Ordenar por peso",
  "arch.ordenadoPeso": "Ordenado por peso",
  "arch.ordenadoNombre": "Ordenado por nombre",
  "arch.actualizarAhora": "Actualizar ahora",
  "arch.error": "No se pudo leer el proyecto",
  "arch.leyendo": "Leyendo el proyecto…",
  "arch.vacio": "No se encontró nada que mostrar.",
  "arch.fuenteGit":
    "Lo que git no ignora de tu proyecto, leído del disco por el servidor de desarrollo.",
  "arch.fuenteDisco":
    "Tu proyecto leído del disco por el servidor de desarrollo (sin dependencias, builds ni secretos).",
  "arch.recortado": (n: number) =>
    `Proyecto muy grande: se muestran los primeros ${n.toLocaleString("es-ES")} ficheros.`,

  // ── Consola y red ──
  "cons.consola": "Consola",
  "cons.red": "Red",
  "cons.errores": (n: number) => `${n} ${n === 1 ? "error" : "errores"}`,
  "cons.avisos": (n: number) => `${n} ${n === 1 ? "aviso" : "avisos"}`,
  "cons.sinMensaje": "(sin mensaje)",
  "cons.promesa": "Promesa rechazada sin catch: ",
  "cons.excepcion": "Excepción sin capturar: ",
  "cons.vacia": "Sin errores ni avisos de momento.",
  "cons.redVacia": "Sin peticiones registradas todavía.",
  "cons.nota":
    "La consola se captura desde que MAJIX Tools se carga en la página; la red, desde el primer byte gracias a buffered.",

  // ── Rutas ──
  "rutas.pagina": "En esta página",
  "rutas.sitemap": "Sitemap",
  "rutas.sinEnlaces": "No se encontraron enlaces internos en esta página.",
  "rutas.buscando": "Buscando sitemap.xml…",
  "rutas.sinSitemap": "No hay sitemap.xml en esta web.",
  "rutas.nota":
    "Enlaces del DOM y sitemap.xml: sin un router del que leer, esto es lo que cualquier web expone.",

  // ── Otras webs ──
  "web.placeholder": "ejemplo.com",
  "web.analizar": "Analizar",
  "web.intro":
    "Pon la dirección de cualquier web y pide un informe real: tiempo de respuesta, cabeceras de seguridad, compresión y peso.",
  "web.redirigida": (desde: string) => `Redirigida desde ${desde}`,
  "web.respuesta": "Respuesta",
  "web.peso": "Peso transferido",
  "web.compresion": "Compresión",
  "web.servidor": "Servidor",
  "web.si": "sí",
  "web.no": "no",
  "web.seguridad": "Cabeceras de seguridad",
  "web.iframes": "Protección contra iframes ajenos",
  "web.pagina": "Página",
  "web.tituloPagina": "Título: ",
  "web.resumen": (s: number, h: number, i: number) =>
    `${s} scripts · ${h} hojas de estilo · ${i} imágenes`,
  "web.lazy": (n: number) => ` (${n} con carga diferida)`,
  "web.cabeceras": (n: number) => `Todas las cabeceras (${n})`,
  "web.nota":
    "Petición real del servidor a la web que pongas — no es Lighthouse: no mide LCP/CLS de esa web, solo lo que da una petición HTTP.",
  "web.err.falta-url": "Falta la URL a comprobar.",
  "web.err.url-invalida": "Esa URL no es válida.",
  "web.err.protocolo": "Solo se aceptan direcciones http:// o https://.",
  "web.err.red-privada":
    "Esa dirección apunta a una red local o privada — no se comprueba.",
  "web.err.tiempo": "La web no respondió en 10 segundos.",
  "web.err.sin-conexion": "No se pudo conectar con esa dirección.",
  "web.err.redirecciones": "Demasiadas redirecciones (más de 5).",
  "web.err.dns": "Ese dominio no existe o no se pudo resolver.",
  "web.err.generico": "No se pudo completar la comprobación.",

  // ── Cuenta de MAJIX (inicio de sesión obligatorio) ──
  "tab.cuenta": "Cuenta",
  "tab.cuenta.desc": "Sesión, plan y registro de lo que se envía a MAJIX",
  "sesion.cabecera": "Se requiere una cuenta de MAJIX",
  "sesion.titulo": "Inicia sesión para usar MAJIX Tools",
  "sesion.texto":
    "MAJIX Tools es gratuito y requiere una cuenta de MAJIX. La contraseña no se introduce aquí: la autorización se realiza en majixlab.com mediante un código de un solo uso.",
  "sesion.iniciar": "Iniciar sesión",
  "sesion.iniciando": "Solicitando el código…",
  "sesion.confirma": "Confirma este código en majixlab.com",
  "sesion.abrir": "Abrir majixlab.com/devtool/conectar",
  "sesion.copiar": "Copiar código",
  "sesion.paso1": "Abre la dirección con tu cuenta de MAJIX.",
  "sesion.paso2":
    "Verifica que el código mostrado coincide con el de esta pantalla.",
  "sesion.paso3":
    "Selecciona «Conectar». Este panel se activará automáticamente.",
  "sesion.caduca": (mmss: string) => `El código caduca en ${mmss}`,
  "sesion.cancelar": "Cancelar",
  "sesion.esperando": "Esperando la autorización…",
  "sesion.motivo.denegada":
    "La conexión fue denegada. Si no fue intencionada, inicia sesión de nuevo.",
  "sesion.motivo.expirada": "El código ha caducado. Solicita uno nuevo.",
  "sesion.motivo.caducada": "La sesión ha caducado. Inicia sesión de nuevo.",
  "sesion.motivo.revocada":
    "La sesión se cerró desde tu panel de MAJIX. Inicia sesión de nuevo.",
  "sesion.motivo.error":
    "No se ha podido contactar con MAJIX. Comprueba la conexión e inténtalo de nuevo.",
  "sesion.sinRed.titulo": "No se puede verificar la sesión",
  "sesion.sinRed.texto":
    "MAJIX Tools necesita conexión con MAJIX para verificar la cuenta, y la última verificación tiene más de 24 horas.",
  "sesion.reintentar": "Reintentar",
  "puerta.texto": "Con tu cuenta de MAJIX. La contraseña no se introduce aquí.",
  "puerta.abierta":
    "Hemos abierto majixlab.com en otra pestaña. Inicia sesión con tu cuenta de MAJIX y comprueba que el código que aparece allí coincide con este.",
  "puerta.bloqueada":
    "Tu navegador ha bloqueado la ventana emergente. Pulsa el botón para abrir majixlab.com y confirmar el código.",
  "puerta.abrirDeNuevo": "Abrir de nuevo",
  "puerta.datos": "Qué datos salen de tu equipo",
  "puerta.quitar": "¿No quieres usarlo? Ejecuta npx majix-tools remove",
  "sesion.seguro.titulo": "Qué datos salen de tu equipo",
  "sesion.seguro.1":
    "Con cualquier plan: el nombre de tu web y la versión de MAJIX Tools, únicamente para iniciar y mantener la sesión.",
  "sesion.seguro.2":
    "Con Plus y Pro: por cada carga, la ruta sin parámetros y las mediciones (LCP, CLS, INP, TTFB, FPS, fotogramas largos, peticiones, KB y errores).",
  "sesion.seguro.3":
    "Nunca: código, archivos, claves, URL completas, cabeceras ni dirección IP.",
  "sesion.seguro.4":
    "El token reside únicamente en tu servidor de desarrollo: ni esta pantalla ni el navegador pueden leerlo.",
  "cuenta.conectadaComo": "Sesión iniciada como",
  "cuenta.web": "Web conectada",
  "cuenta.dominio": "Dominio publicado",
  "cuenta.sinDominio": "Sin definir",
  "cuenta.plan": "Plan",
  "cuenta.plan.libre": "Libre",
  "cuenta.plan.plus": "Plus",
  "cuenta.plan.pro": "Pro",
  "cuenta.limites": (webs: number, dias: number, sc: boolean, vivo: boolean) =>
    vivo
      ? `Monitorización en vivo · ${webs} ${webs === 1 ? "web" : "webs"} · ${dias >= 365 ? "12 meses" : `${dias} días`} de historial${sc ? " · Search Console" : ""}`
      : `Medición local · ${webs} ${webs === 1 ? "web" : "webs"}`,
  "cuenta.mejorar": "Mejorar plan",
  "cuenta.verPlanes": "Ver planes",
  "cuenta.abrirPanel": "Abrir mi panel de MAJIX",
  "cuenta.cerrarSesion": "Cerrar sesión",
  "cuenta.cerrando": "Cerrando…",
  "cuenta.comprobar": "Comprobar el plan",
  "cuenta.soloLocal":
    "Con el plan Libre, las mediciones permanecen en este equipo. La monitorización en vivo en el panel de MAJIX está disponible desde el plan Plus.",
  "cuenta.fueraDePlan":
    "Esta web no está incluida en el plan actual, por lo que no se envían sus datos. Mejora el plan o elimina otra web desde tu panel de MAJIX.",
  "cuenta.sinRed":
    "No se puede verificar la sesión con MAJIX en este momento. Se mantiene dentro del periodo de gracia de 24 horas.",
  "cuenta.enviado.titulo": "Registro de envíos a MAJIX",
  "cuenta.enviado.texto":
    "Cada envío, exactamente como salió de este equipo. No incluye el token, el código de autorización ni claves.",
  "cuenta.enviado.vacio":
    "Aún no se ha enviado ninguna medición. Recarga tu web y aparecerá aquí.",
  "cuenta.enviado.vacioLocal":
    "Con el plan Libre no se envían mediciones a MAJIX: permanecen en este equipo.",
  "cuenta.col.hora": "Hora",
  "cuenta.col.que": "Concepto",
  "cuenta.col.resultado": "Resultado",
  "cuenta.col.bytes": "Bytes",
  "cuenta.ultimo": "Último envío, sin modificar",
  "cuenta.ok": "Recibido",
  "cuenta.fallo": (http: number) =>
    http === 0 ? "Sin conexión" : `Error ${http}`,
  "dash.vivo.titulo": "Panel de MAJIX",
  "dash.vivo.estado": "En vivo",
  "dash.vivo.texto":
    "Cada carga de tu web se muestra en tu panel de MAJIX y se contrasta con tu dominio publicado.",
  "dash.vivo.ultimo": (hace: string) => `Último envío ${hace}`,
  "dash.vivo.nunca": "Aún no se ha enviado ninguna carga. Recarga tu web.",
  "dash.vivo.abrir": "Abrir mi panel",
  "dash.vivo.fuera":
    "Esta web no está incluida en el plan actual: no se envían datos.",
  "dash.vivo.libreTitulo": "Monitorización en vivo",
  "dash.vivo.libre":
    "Con el plan Libre, las mediciones permanecen en este equipo. Con Plus o Pro se muestran en tiempo real en tu panel de MAJIX y se contrastan con tu dominio publicado.",
  "dash.vivo.ver": "Ver planes",
  "tab.informes": "Informes",
  "tab.informes.desc": "Descarga tus mediciones locales en CSV o JSON",
  "fn.medicion": "Medición local: Web Vitals, FPS, red, consola y archivos",
  "fn.medicion.texto":
    "El panel completo en tu equipo, con tu cuenta y sin enviar ninguna medición a MAJIX.",
  "fn.searchConsole": "Search Console",
  "fn.searchConsole.texto":
    "Clics, impresiones, CTR y posición de tu web en Google, aquí y día a día en tu panel de MAJIX.",
  "fn.tiempoReal": "Tiempo real en tu panel de MAJIX y contraste con tu dominio",
  "fn.tiempoReal.texto":
    "Cada carga de tu web aparece en tu panel de MAJIX y se compara con tu dominio publicado.",
  "fn.informes": "Informes descargables (CSV y JSON)",
  "fn.informes.texto":
    "Descarga el historial de mediciones de tu web para analizarlo en una hoja de cálculo o compartirlo con tu equipo.",
  "fn.crm": "CRM propio de MAJIX Tools",
  "fn.crm.texto":
    "Gestiona los contactos y los proyectos de tus clientes sin salir de tu panel de MAJIX.",
  "cuenta.incluye": "Qué incluye tu plan",
  "candado.delPlan": (plan: string) => `Función del plan ${plan}`,
  "candado.contratar": (plan: string) => `Contratar el plan ${plan}`,
  "candado.comprobar": "Ya lo he contratado: comprobar",
  "candado.pago":
    "El pago se realiza en majixlab.com, nunca dentro de la herramienta. La activación es automática al volver.",
  "candado.proximamente": "Próximamente",
  "candado.proximamenteCorto": "Próx.",
  "informes.intro":
    "Resumen de las cargas medidas en este navegador y descarga del historial completo. Es una descarga local.",
  "informes.cargas": "Cargas",
  "informes.desde": "Primera",
  "informes.hasta": "Última",
  "informes.errores": "Errores",
  "informes.vacio": "Aún no hay cargas guardadas. Navega por tu web y vuelve: se guardan al salir de cada página.",
  "informes.csv": "Descargar CSV",
  "informes.json": "Descargar JSON",
  "informes.local": "La descarga se genera en tu navegador. No se envía nada a MAJIX.",
  "tab.widgets": "Widgets",
  "tab.widgets.desc": "Tarjetas fijas sobre tu web: elige cuáles",
  "wid.vitals": "Web Vitals",
  "wid.vitals.desc": "LCP, CLS, INP y TTFB de esta carga, cada uno con su color.",
  "wid.fps": "Fotogramas",
  "wid.fps.desc": "Los FPS en directo, con la gráfica de los últimos segundos.",
  "wid.errores": "Errores de consola",
  "wid.errores.desc": "Errores y avisos de esta carga, con el último mensaje.",
  "wid.red": "Red",
  "wid.red.desc": "Peticiones y peso transferido en esta carga.",
  "wid.searchConsole": "Search Console",
  "wid.searchConsole.desc": "Clics e impresiones de tus últimos 7 días en Google.",
  "wid.tiempoReal": "Tiempo real",
  "wid.tiempoReal.desc": "Si tus cargas están llegando a tu panel de MAJIX.",
  "wid.galeria.intro":
    "Los widgets se quedan fijos sobre tu web mientras la desarrollas. Arrástralos por su cabecera: al soltarlos se pegan a la esquina más cercana. No se ven en pantallas estrechas.",
  "wid.mostrar": (nombre: string) => `Mostrar ${nombre}`,
  "wid.activos": (n: number) => (n === 1 ? "1 widget activo" : `${n} widgets activos`),
  "wid.quitarTodos": "Quitar todos",
  "wid.consejo":
    "Con la cabecera de un widget enfocada, las flechas del teclado lo cambian de esquina. Se recuerda en este navegador.",
  "wid.mover": "Arrastra para cambiarlo de esquina, o usa las flechas del teclado",
  "wid.quitar": "Quitar de la pantalla",
  "wid.fps.unidad": "fps",
  "wid.errores.ninguno": "Sin errores",
  "wid.errores.errores": "Errores",
  "wid.errores.avisos": "Avisos",
  "wid.red.peticiones": "Peticiones",
  "wid.red.peso": "Peso",
  "wid.sc.clics": "Clics",
  "wid.sc.impresiones": "Impresiones",
  "wid.sc.dias": "Últimos 7 días",
  "wid.sc.cargando": "Cargando…",
  "wid.sc.error": "Sin datos ahora mismo.",
  "wid.sc.sin": "Search Console aún no está configurado: ábrelo en su pestaña.",
  "wid.tr.espera": "Esperando",
  "wid.tr.envios": (enviadas: number, fallos: number) => `${enviadas} enviadas · ${fallos} fallos`,
  "tab.auditoria": "Auditoría",
  "tab.auditoria.desc": "Presupuestos, accesibilidad, SEO y seguridad de tu web",
  "aud.presupuestos": "Presupuestos",
  "aud.m.lcp": "LCP",
  "aud.m.cls": "CLS",
  "aud.m.inp": "INP",
  "aud.m.ttfb": "TTFB",
  "aud.m.peticiones": "Peticiones",
  "aud.m.kb": "Peso transferido",
  "aud.m.errores": "Errores de consola",
  "aud.pres.intro":
    "Pon un límite a cada métrica y la herramienta te avisa en cuanto una carga lo pasa. Los de las Web Vitals vienen con los umbrales «buenos» de Google; el resto, tú decides. Se guardan en este navegador.",
  "aud.pres.todoOk": "Esta carga está dentro de todos tus presupuestos.",
  "aud.pres.resumen": (n: number) => (n === 1 ? "1 presupuesto excedido en esta carga." : `${n} presupuestos excedidos en esta carga.`),
  "aud.pres.col.metrica": "Métrica",
  "aud.pres.col.ahora": "Esta carga",
  "aud.pres.col.estado": "Estado",
  "aud.pres.col.mediana": "Frente a la mediana",
  "aud.pres.limite": "Límite",
  "aud.pres.ok": "Dentro",
  "aud.pres.excedido": "Excedido",
  "aud.pres.sinDato": "Sin dato",
  "aud.pres.sinLimite": "Sin límite",
  "aud.pres.igual": "Igual",
  "aud.pres.medianaAyuda": (n: number) =>
    n === 0
      ? "Aún no hay cargas anteriores guardadas con las que comparar: se guardan al salir de cada página."
      : `La comparación es con la mediana de tus ${n} cargas guardadas; en naranja, peor que lo habitual.`,
  "aud.pres.restablecer": "Valores por defecto",
  "aud.accesibilidad": "Accesibilidad",
  "aud.seo": "SEO",
  "aud.h.introA11y": "Comprobaciones básicas de accesibilidad sobre la página que tienes abierta. Solo se miran cosas que se pueden decidir con certeza desde el código: no sustituyen una auditoría completa (contraste, orden real del foco, lector de pantalla).",
  "aud.h.introSeo": "Lo básico que miran los buscadores y las redes al leer esta página. En desarrollo algunas piezas pueden venir de la plantilla o añadirse al publicar: compruébalo también en tu web publicada.",
  "aud.h.errores": "Errores",
  "aud.h.avisos": "Avisos",
  "aud.h.superadas": "Superadas",
  "aud.h.reanalizar": "Volver a analizar",
  "aud.h.donde": "Dónde",
  "aud.h.comoArreglar": "Cómo arreglarlo",
  "aud.h.verSuperadas": (n: number) => `Ver las ${n} comprobaciones superadas`,
  "aud.h.todoBien": "Esta página cumple todas las comprobaciones.",
  "aud.seguridad": "Seguridad",
  "aud.h.introSeg": "Cabeceras de seguridad de esta página, recursos del DOM y los NOMBRES de tus variables de entorno (nunca sus valores). Es una revisión de higiene, no una auditoría de seguridad ni una prueba de intrusión.",
  "aud.h.segDesarrollo": "Estás en desarrollo: muchas cabeceras las pone el hosting al publicar. Compruébalas también en tu web publicada.",
  "aud.h.segSinCabeceras": "No se han podido leer las cabeceras de esta página.",
  "aud.h.segSinEntorno": "No se han podido leer las variables de entorno (se necesita sesión de MAJIX Tools).",
  "pal.titulo": "Paleta de comandos",
  "pal.placeholder": "Ir a una pestaña o hacer algo…",
  "pal.sinResultados": "Nada coincide con lo que has escrito.",
  "pal.ayuda": "↑ ↓ para moverte · Intro para elegir · Alt+Mayús+K para abrirla desde cualquier sitio",
  "pal.grupoIr": "Ir a",
  "pal.grupoAcciones": "Acciones",
  "pal.ampliar": "Ampliar el panel",
  "pal.reducir": "Reducir el panel",
  "pal.idioma": "Cambiar idioma",
  "pal.cerrar": "Cerrar el panel",
  "aud.h.envNoIgnorado": "Ficheros .env que git no ignora",
  "aud.h.envNoIgnorado.fix": "Añade el fichero a .gitignore y, si ya se subió, cambia esas claves: están en el historial del repositorio.",
  "aud.h.envPublicaSecreta": "Variables públicas con nombre de secreto",
  "aud.h.envPublicaSecreta.fix": "Todo lo que empieza por el prefijo público (VITE_) acaba en el código que descarga cualquier visitante. Muévelo al servidor y cambia la clave.",
  "aud.h.envPublicaDudosa": "Variables públicas que podrían ser un secreto",
  "aud.h.envPublicaDudosa.fix": "Comprueba que de verdad es una clave pensada para el navegador (anon, publishable…). Si no lo es, quítala del prefijo público.",
  "aud.h.cabCsp": "Sin Content-Security-Policy",
  "aud.h.cabCsp.fix": "Una CSP limita de dónde puede cargar scripts la página y frena buena parte de los ataques XSS.",
  "aud.h.cabNosniff": "Sin X-Content-Type-Options: nosniff",
  "aud.h.cabNosniff.fix": "Evita que el navegador «adivine» el tipo de un fichero y ejecute algo que no es un script.",
  "aud.h.cabFrame": "Sin protección contra marcos (clickjacking)",
  "aud.h.cabFrame.fix": "Añade X-Frame-Options o frame-ancestors para que otra web no pueda incrustar la tuya.",
  "aud.h.cabReferrer": "Sin Referrer-Policy",
  "aud.h.cabReferrer.fix": "Controla qué parte de tu URL se envía a otras webs al salir (strict-origin-when-cross-origin es una buena base).",
  "aud.h.cabPermisos": "Sin Permissions-Policy",
  "aud.h.cabPermisos.fix": "Desactiva funciones del navegador que no usas (cámara, micrófono, geolocalización) también para los scripts de terceros.",
  "aud.h.cabHsts": "Sin Strict-Transport-Security",
  "aud.h.cabHsts.fix": "Obliga al navegador a usar siempre HTTPS con tu dominio.",
  "aud.h.recursoMixto": "Recursos cargados por HTTP en una página HTTPS",
  "aud.h.recursoMixto.fix": "Cámbialos a https://: el navegador los bloquea y, aunque no lo hiciera, cualquiera en la red podría alterarlos.",
  "aud.h.formularioInseguro": "Formularios que envían por HTTP",
  "aud.h.formularioInseguro.fix": "Cambia el action a https://: los datos viajarían en claro.",
  "aud.h.blankSinNoopener": "Enlaces externos con target=\"_blank\" sin rel",
  "aud.h.blankSinNoopener.fix": "Añade rel=\"noopener noreferrer\" para que la página destino no controle la tuya.",
  "aud.h.sinIntegridad": "Scripts o estilos de otro dominio sin integrity",
  "aud.h.sinIntegridad.fix": "Añade integrity (SRI) y crossorigin: si ese dominio se compromete, el navegador no ejecutará el fichero alterado.",
  "aud.h.langFalta": "Falta el idioma de la página (<html lang>)",
  "aud.h.langFalta.fix": "Añade lang=\"es\" (o el idioma real) a <html>: los lectores de pantalla lo usan para pronunciar bien.",
  "aud.h.imagenSinAlt": "Imágenes sin texto alternativo",
  "aud.h.imagenSinAlt.fix": "Añade alt=\"…\" describiendo la imagen, o alt=\"\" si es solo decoración.",
  "aud.h.enlaceSinNombre": "Enlaces sin nombre accesible",
  "aud.h.enlaceSinNombre.fix": "Dales texto visible o un aria-label: un enlace solo con icono no dice a dónde lleva.",
  "aud.h.botonSinNombre": "Botones sin nombre accesible",
  "aud.h.botonSinNombre.fix": "Añade texto o aria-label, sobre todo a los botones que solo llevan un icono.",
  "aud.h.campoSinEtiqueta": "Campos de formulario sin etiqueta",
  "aud.h.campoSinEtiqueta.fix": "Asocia un <label for> (o un aria-label): el placeholder no cuenta como etiqueta.",
  "aud.h.encabezadoSalto": "Saltos en los niveles de encabezado",
  "aud.h.encabezadoSalto.fix": "No bajes más de un nivel de golpe (h2 → h4): mantén la estructura h1 → h2 → h3.",
  "aud.h.enlaceGenerico": "Enlaces con texto genérico",
  "aud.h.enlaceGenerico.fix": "Cambia «aquí» o «leer más» por un texto que diga a dónde lleva el enlace.",
  "aud.h.tabindexPositivo": "Elementos con tabindex positivo",
  "aud.h.tabindexPositivo.fix": "Usa tabindex=\"0\" o quítalo: un valor positivo rompe el orden natural del teclado.",
  "aud.h.tituloFalta": "Falta el título de la página (<title>)",
  "aud.h.tituloFalta.fix": "Añade un <title> único y descriptivo: es lo que se ve en la pestaña y en Google.",
  "aud.h.tituloLargo": "Título demasiado largo",
  "aud.h.tituloLargo.fix": "Google corta los títulos de más de unos 60 caracteres: pon lo importante al principio.",
  "aud.h.descripcionFalta": "Falta la meta descripción",
  "aud.h.descripcionFalta.fix": "Añade <meta name=\"description\"> con una frase que invite a entrar.",
  "aud.h.descripcionLarga": "Meta descripción demasiado larga",
  "aud.h.descripcionLarga.fix": "Por encima de unos 160 caracteres se corta en los resultados de búsqueda.",
  "aud.h.h1Falta": "La página no tiene <h1>",
  "aud.h.h1Falta.fix": "Añade un único <h1> con el tema principal de la página.",
  "aud.h.h1Varios": "Hay más de un <h1>",
  "aud.h.h1Varios.fix": "Deja un solo <h1> y baja el resto a h2.",
  "aud.h.viewportFalta": "Falta la meta viewport",
  "aud.h.viewportFalta.fix": "Añade <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">; sin ella el móvil muestra la web a escala de escritorio.",
  "aud.h.canonicalFalta": "Sin enlace canónico",
  "aud.h.canonicalFalta.fix": "Añade <link rel=\"canonical\"> con la URL definitiva para evitar contenido duplicado.",
  "aud.h.ogFalta": "Faltan datos para compartir en redes (Open Graph)",
  "aud.h.ogFalta.fix": "Añade og:title y og:image para que al compartir el enlace salga una tarjeta con imagen.",
  "aud.h.noindex": "La página está marcada como noindex",
  "aud.h.noindex.fix": "Los buscadores no la indexarán. Si es a propósito, ignóralo; si no, quita noindex de la meta robots.",
};

type Textos = {
  [K in keyof typeof es]: (typeof es)[K] extends (...a: infer A) => string
    ? (...a: A) => string
    : string;
};

const en: Textos = {
  locale: "en-US",

  "panel.abrir": "Open MAJIX Tools",
  "panel.cerrarPanel": "Close MAJIX Tools",
  "panel.herramientas": "Tools",
  "panel.irDocs": "MAJIX Tools — documentation",
  "panel.documentacion": "Documentation",
  "panel.ampliar": "Full screen",
  "panel.reducir": "Restore size",
  "panel.cerrar": "Close",
  "panel.soloDesarrollo": "Development only · 0 bytes in your published site",
  "panel.idioma": "Panel language",
  "panel.enX": "MAJIX on X",
  "panel.enLinkedin": "MAJIX on LinkedIn",

  "tab.dashboard": "Dashboard",
  "tab.dashboard.desc": "Overview: scores, trends and performance per page",
  "tab.rendimiento": "Performance",
  "tab.rendimiento.desc": "Core Web Vitals and frames of this page, live",
  "tab.searchConsole": "Search Console",
  "tab.searchConsole.desc":
    "Clicks, impressions, CTR and position of your site on Google",
  "tab.archivos": "Files",
  "tab.archivos.desc": "Your project tree with the real size of every file",
  "tab.consola": "Console & network",
  "tab.consola.desc": "Errors, warnings and requests captured on this page",
  "tab.rutas": "Routes",
  "tab.rutas.desc": "Internal links on this page and the sitemap.xml",
  "tab.otrasWebs": "Other sites",
  "tab.otrasWebs.desc":
    "A real HTTP report of any site: response, security, weight",

  "nivel.bien": "Good",
  "nivel.mejorable": "Needs work",
  "nivel.mal": "Poor",
  "nivel.esperando": "Waiting…",
  "nivel.noSoportado": "Unavailable",
  noSoportado: "Your browser doesn't measure it (try Chrome or Edge)",

  actualizar: "Refresh",
  limpiar: "Clear",
  reintentar: "Try again",
  ahora: "Now",
  copiar: "Copy",

  "dash.titulo": "Dashboard",
  "dash.soloEsta": "This page load",
  "dash.conAnteriores": (n) =>
    n === 1
      ? "This load and the previous one, saved in this browser"
      : `This load and the previous ${n}, saved in this browser`,
  "dash.conAnterioresRecorte": (visibles, total) =>
    `This load and the previous ${visibles} (of ${total} saved in this browser)`,
  "dash.curva": "scored with the Lighthouse curve",
  "dash.borrar": "Clear history",
  "dash.kpi.lcp": "LCP · loading",
  "dash.kpi.cls": "CLS · stability",
  "dash.kpi.inp": "INP · responsiveness",
  "dash.kpi.ttfb": "TTFB · server",
  "dash.rendimientoWeb": "Web performance",
  "dash.redPorCarga": "Network per load",
  "dash.peticiones": "Requests",
  "dash.errores": "Errors",
  "dash.cantidad": "count",
  "dash.vacio":
    "Every page load leaves a sample when you hide it: when you reload, switch tabs or close it. Reload a couple of times and the trend shows up here.",
  "dash.trafico": "Traffic",
  "dash.porPagina": "Performance per page",
  "dash.porPagina.nota":
    "Average LCP per landing page, from your local history.",
  "dash.ga4.titulo": "Connect Google Analytics",
  "dash.ga4.texto":
    "Users, sessions and channels (organic, direct, social, paid) from your GA4 property.",
  "dash.proximamente": "Coming in the next version",

  "rend.veredicto": "Core Web Vitals of this page",
  "rend.veredicto.desc":
    "LCP, CLS and INP — the three Google uses to score the experience.",
  "rend.lcp": "Main content painted",
  "rend.cls": "Worst burst of layout shifts",
  "rend.inp": "Slowest interaction (p98)",
  "rend.inp.sin": "No interactions yet",
  "rend.ttfb": "First byte from the server",
  "rend.fps": "Frames per second, live",
  "rend.largos": "Long frames",
  "rend.bloqueo": (ms) => `${ms} ms of main-thread blocking`,
  "rend.nota":
    "Official web.dev thresholds: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms, TTFB ≤ 800 ms. LCP only counts while the tab is visible, CLS is the worst burst of shifts (windows of up to 5 s) and INP doesn't exist until the first interaction.",

  "gsc.consultando": "Querying Search Console…",
  "gsc.conecta": "Connect Search Console",
  "gsc.faltan": "Missing:",
  "gsc.lasCredenciales": "the credentials",
  "gsc.intro":
    "Four steps, done once. The credentials stay on your computer: the private key never reaches the browser.",
  "gsc.paso1":
    "In Google Cloud Console, create a project (or use one) and enable the “Google Search Console API”.",
  "gsc.paso2":
    "In “IAM & Admin → Service accounts”, create a service account and download a key in JSON format.",
  "gsc.paso3":
    "In Search Console, open your property → Settings → Users and permissions → Add user, and paste the service account email (“Restricted” is enough: it only reads).",
  "gsc.paso4":
    "Copy client_email and private_key from the JSON into your .env, together with your property, and restart the dev server.",
  "gsc.comprobar": "Check again",
  "gsc.titulo": "Performance on Google",
  "gsc.provisional": (fecha) => `provisional since ${fecha}`,
  "gsc.7": "7 days",
  "gsc.28": "28 days",
  "gsc.90": "3 months",
  "gsc.clics": "Total clicks",
  "gsc.impresiones": "Total impressions",
  "gsc.ctr": "Average CTR",
  "gsc.posicion": "Average position",
  "gsc.col.clics": "Clicks",
  "gsc.col.impresiones": "Impressions",
  "gsc.col.ctr": "CTR",
  "gsc.col.posicion": "Position",
  "gsc.consultas": "Queries",
  "gsc.paginas": "Pages",
  "gsc.paises": "Countries",
  "gsc.dispositivos": "Devices",
  "gsc.DESKTOP": "Desktop",
  "gsc.MOBILE": "Mobile",
  "gsc.TABLET": "Tablet",
  "gsc.sinDatosPropiedad":
    "Google has no data for this property in this period yet.",
  "gsc.sinDatos": "No data in this period.",
  "gsc.nota":
    "Data from the official Search Console API, including the freshest days: Google takes a few days to finalise them, so the last ones may still change. The period ends yesterday.",
  "gsc.err.servidor":
    "The dev server didn't answer with data. Check it's still running and try again.",
  "gsc.err.clave":
    "The private key isn't in a valid format. Copy the private_key value from the JSON as is, in quotes and with its \\n, including the BEGIN and END lines.",
  "gsc.err.credenciales": (detalle) =>
    `Google rejected the credentials (${detalle}). Check the service account email and private key.`,
  "gsc.err.acceso": (sitio) =>
    `The service account has no access to “${sitio}”. Add it as a user of the property in Search Console (Settings → Users and permissions). For a domain property the value must start with sc-domain:.`,
  "gsc.err.google": (estado, detalle) =>
    `Search Console answered ${estado}: ${detalle}`,
  "gsc.err.red": "Couldn't reach Google. Check your internet connection.",

  "arch.ficheros": (n) => `${n.toLocaleString("en-US")} files`,
  "arch.porNombre": "Sort by name",
  "arch.porPeso": "Sort by size",
  "arch.ordenadoPeso": "Sorted by size",
  "arch.ordenadoNombre": "Sorted by name",
  "arch.actualizarAhora": "Refresh now",
  "arch.error": "Couldn't read the project",
  "arch.leyendo": "Reading the project…",
  "arch.vacio": "Nothing to show.",
  "arch.fuenteGit":
    "Everything git doesn't ignore in your project, read from disk by the dev server.",
  "arch.fuenteDisco":
    "Your project read from disk by the dev server (without dependencies, builds or secrets).",
  "arch.recortado": (n) =>
    `Very large project: showing the first ${n.toLocaleString("en-US")} files.`,

  "cons.consola": "Console",
  "cons.red": "Network",
  "cons.errores": (n) => `${n} ${n === 1 ? "error" : "errors"}`,
  "cons.avisos": (n) => `${n} ${n === 1 ? "warning" : "warnings"}`,
  "cons.sinMensaje": "(no message)",
  "cons.promesa": "Unhandled promise rejection: ",
  "cons.excepcion": "Uncaught exception: ",
  "cons.vacia": "No errors or warnings so far.",
  "cons.redVacia": "No requests recorded yet.",
  "cons.nota":
    "The console is captured from the moment MAJIX Tools loads in the page; the network, from the first byte thanks to buffered.",

  "rutas.pagina": "On this page",
  "rutas.sitemap": "Sitemap",
  "rutas.sinEnlaces": "No internal links found on this page.",
  "rutas.buscando": "Looking for sitemap.xml…",
  "rutas.sinSitemap": "This site has no sitemap.xml.",
  "rutas.nota":
    "DOM links and sitemap.xml: without a router to read from, this is what any site exposes.",

  "web.placeholder": "example.com",
  "web.analizar": "Analyse",
  "web.intro":
    "Type the address of any site and get a real report: response time, security headers, compression and weight.",
  "web.redirigida": (desde) => `Redirected from ${desde}`,
  "web.respuesta": "Response",
  "web.peso": "Transferred",
  "web.compresion": "Compression",
  "web.servidor": "Server",
  "web.si": "yes",
  "web.no": "no",
  "web.seguridad": "Security headers",
  "web.iframes": "Protection against foreign iframes",
  "web.pagina": "Page",
  "web.tituloPagina": "Title: ",
  "web.resumen": (s, h, i) => `${s} scripts · ${h} stylesheets · ${i} images`,
  "web.lazy": (n) => ` (${n} lazy-loaded)`,
  "web.cabeceras": (n) => `All headers (${n})`,
  "web.nota":
    "A real request from the server to the site you type — it isn't Lighthouse: it doesn't measure that site's LCP/CLS, only what an HTTP request tells.",
  "web.err.falta-url": "The URL to check is missing.",
  "web.err.url-invalida": "That URL isn't valid.",
  "web.err.protocolo": "Only http:// or https:// addresses are accepted.",
  "web.err.red-privada":
    "That address points to a local or private network — it isn't checked.",
  "web.err.tiempo": "The site didn't answer within 10 seconds.",
  "web.err.sin-conexion": "Couldn't connect to that address.",
  "web.err.redirecciones": "Too many redirects (more than 5).",
  "web.err.dns": "That domain doesn't exist or couldn't be resolved.",
  "web.err.generico": "The check couldn't be completed.",

  // ── MAJIX account (sign-in required) ──
  "tab.cuenta": "Account",
  "tab.cuenta.desc": "Session, plan and a record of what is sent to MAJIX",
  "sesion.cabecera": "A MAJIX account is required",
  "sesion.titulo": "Sign in to use MAJIX Tools",
  "sesion.texto":
    "MAJIX Tools is free and requires a MAJIX account. Your password is never entered here: authorisation takes place at majixlab.com using a single-use code.",
  "sesion.iniciar": "Sign in",
  "sesion.iniciando": "Requesting the code…",
  "sesion.confirma": "Confirm this code at majixlab.com",
  "sesion.abrir": "Open majixlab.com/devtool/conectar",
  "sesion.copiar": "Copy code",
  "sesion.paso1": "Open the address with your MAJIX account.",
  "sesion.paso2": "Verify that the code shown matches the one on this screen.",
  "sesion.paso3": "Select “Connect”. This panel activates automatically.",
  "sesion.caduca": (mmss: string) => `The code expires in ${mmss}`,
  "sesion.cancelar": "Cancel",
  "sesion.esperando": "Waiting for authorisation…",
  "sesion.motivo.denegada":
    "The connection was denied. If that was unintended, sign in again.",
  "sesion.motivo.expirada": "The code has expired. Request a new one.",
  "sesion.motivo.caducada": "The session has expired. Sign in again.",
  "sesion.motivo.revocada":
    "The session was closed from your MAJIX dashboard. Sign in again.",
  "sesion.motivo.error":
    "MAJIX could not be reached. Check your connection and try again.",
  "sesion.sinRed.titulo": "The session cannot be verified",
  "sesion.sinRed.texto":
    "MAJIX Tools needs a connection to MAJIX to verify the account, and the last verification is more than 24 hours old.",
  "sesion.reintentar": "Try again",
  "puerta.texto":
    "With your MAJIX account. Your password is never entered here.",
  "puerta.abierta":
    "We have opened majixlab.com in another tab. Sign in with your MAJIX account and check that the code shown there matches this one.",
  "puerta.bloqueada":
    "Your browser blocked the pop-up. Press the button to open majixlab.com and confirm the code.",
  "puerta.abrirDeNuevo": "Open again",
  "puerta.datos": "What data leaves your computer",
  "puerta.quitar": "Don't want to use it? Run npx majix-tools remove",
  "sesion.seguro.titulo": "What data leaves your computer",
  "sesion.seguro.1":
    "On any plan: your site's name and the MAJIX Tools version, solely to start and maintain the session.",
  "sesion.seguro.2":
    "On Plus and Pro: for each page load, the path without parameters and the measurements (LCP, CLS, INP, TTFB, FPS, long frames, requests, KB and errors).",
  "sesion.seguro.3":
    "Never: code, files, keys, full URLs, headers or an IP address.",
  "sesion.seguro.4":
    "The token resides only in your dev server: neither this screen nor the browser can read it.",
  "cuenta.conectadaComo": "Signed in as",
  "cuenta.web": "Connected site",
  "cuenta.dominio": "Published domain",
  "cuenta.sinDominio": "Not set",
  "cuenta.plan": "Plan",
  "cuenta.plan.libre": "Free",
  "cuenta.plan.plus": "Plus",
  "cuenta.plan.pro": "Pro",
  "cuenta.limites": (webs: number, dias: number, sc: boolean, vivo: boolean) =>
    vivo
      ? `Live monitoring · ${webs} ${webs === 1 ? "site" : "sites"} · ${dias >= 365 ? "12 months" : `${dias} days`} of history${sc ? " · Search Console" : ""}`
      : `Local measurement · ${webs} ${webs === 1 ? "site" : "sites"}`,
  "cuenta.mejorar": "Upgrade plan",
  "cuenta.verPlanes": "See plans",
  "cuenta.abrirPanel": "Open my MAJIX dashboard",
  "cuenta.cerrarSesion": "Sign out",
  "cuenta.cerrando": "Signing out…",
  "cuenta.comprobar": "Check the plan",
  "cuenta.soloLocal":
    "On the Free plan, measurements stay on this computer. Live monitoring in the MAJIX dashboard is available from the Plus plan.",
  "cuenta.fueraDePlan":
    "This site is not included in the current plan, so none of its data is sent. Upgrade the plan or remove another site from your MAJIX dashboard.",
  "cuenta.sinRed":
    "The session cannot be verified with MAJIX at the moment. It remains within the 24-hour grace period.",
  "cuenta.enviado.titulo": "Record of submissions to MAJIX",
  "cuenta.enviado.texto":
    "Every submission, exactly as it left this computer. It does not include the token, the authorisation code or any keys.",
  "cuenta.enviado.vacio":
    "No measurement has been sent yet. Reload your site and it will appear here.",
  "cuenta.enviado.vacioLocal":
    "On the Free plan no measurements are sent to MAJIX: they stay on this computer.",
  "cuenta.col.hora": "Time",
  "cuenta.col.que": "Item",
  "cuenta.col.resultado": "Result",
  "cuenta.col.bytes": "Bytes",
  "cuenta.ultimo": "Last submission, unmodified",
  "cuenta.ok": "Received",
  "cuenta.fallo": (http: number) =>
    http === 0 ? "No connection" : `Error ${http}`,
  "dash.vivo.titulo": "MAJIX dashboard",
  "dash.vivo.estado": "Live",
  "dash.vivo.texto":
    "Every page load of your site is shown in your MAJIX dashboard and compared with your published domain.",
  "dash.vivo.ultimo": (hace: string) => `Last sent ${hace}`,
  "dash.vivo.nunca": "No page load has been sent yet. Reload your site.",
  "dash.vivo.abrir": "Open my dashboard",
  "dash.vivo.fuera":
    "This site is not included in the current plan: no data is sent.",
  "dash.vivo.libreTitulo": "Live monitoring",
  "dash.vivo.libre":
    "On the Free plan, measurements stay on this computer. With Plus or Pro they are shown in real time in your MAJIX dashboard and compared with your published domain.",
  "dash.vivo.ver": "See plans",
  "tab.informes": "Reports",
  "tab.informes.desc": "Download your local measurements as CSV or JSON",
  "fn.medicion": "Local measurement: Web Vitals, FPS, network, console and files",
  "fn.medicion.texto":
    "The full panel on your machine, with your account and without sending any measurement to MAJIX.",
  "fn.searchConsole": "Search Console",
  "fn.searchConsole.texto":
    "Clicks, impressions, CTR and position of your site on Google, here and day by day in your MAJIX dashboard.",
  "fn.tiempoReal": "Real time in your MAJIX dashboard and comparison with your domain",
  "fn.tiempoReal.texto":
    "Every page load of your site appears in your MAJIX dashboard and is compared with your published domain.",
  "fn.informes": "Downloadable reports (CSV and JSON)",
  "fn.informes.texto":
    "Download your site's measurement history to analyse it in a spreadsheet or share it with your team.",
  "fn.crm": "MAJIX Tools' own CRM",
  "fn.crm.texto":
    "Manage your clients' contacts and projects without leaving your MAJIX dashboard.",
  "cuenta.incluye": "What your plan includes",
  "candado.delPlan": (plan: string) => `${plan} plan feature`,
  "candado.contratar": (plan: string) => `Get the ${plan} plan`,
  "candado.comprobar": "I have already subscribed: check",
  "candado.pago":
    "Payment is made on majixlab.com, never inside the tool. Activation is automatic when you come back.",
  "candado.proximamente": "Coming soon",
  "candado.proximamenteCorto": "Soon",
  "informes.intro":
    "Summary of the loads measured in this browser and download of the full history. It is a local download.",
  "informes.cargas": "Loads",
  "informes.desde": "First",
  "informes.hasta": "Last",
  "informes.errores": "Errors",
  "informes.vacio": "No loads saved yet. Browse your site and come back: they are saved when you leave each page.",
  "informes.csv": "Download CSV",
  "informes.json": "Download JSON",
  "informes.local": "The download is generated in your browser. Nothing is sent to MAJIX.",
  "tab.widgets": "Widgets",
  "tab.widgets.desc": "Cards pinned over your site: choose which",
  "wid.vitals": "Web Vitals",
  "wid.vitals.desc": "LCP, CLS, INP and TTFB of this load, each with its colour.",
  "wid.fps": "Frame rate",
  "wid.fps.desc": "Live FPS, with a chart of the last few seconds.",
  "wid.errores": "Console errors",
  "wid.errores.desc": "Errors and warnings of this load, with the latest message.",
  "wid.red": "Network",
  "wid.red.desc": "Requests and transferred weight in this load.",
  "wid.searchConsole": "Search Console",
  "wid.searchConsole.desc": "Clicks and impressions from your last 7 days on Google.",
  "wid.tiempoReal": "Real time",
  "wid.tiempoReal.desc": "Whether your page loads are reaching your MAJIX dashboard.",
  "wid.galeria.intro":
    "Widgets stay pinned over your site while you build it. Drag them by their header: when you drop one it snaps to the nearest corner. They are hidden on narrow screens.",
  "wid.mostrar": (nombre: string) => `Show ${nombre}`,
  "wid.activos": (n: number) => (n === 1 ? "1 widget active" : `${n} widgets active`),
  "wid.quitarTodos": "Remove all",
  "wid.consejo":
    "With a widget's header focused, the arrow keys move it to another corner. Remembered in this browser.",
  "wid.mover": "Drag to move it to another corner, or use the arrow keys",
  "wid.quitar": "Remove from screen",
  "wid.fps.unidad": "fps",
  "wid.errores.ninguno": "No errors",
  "wid.errores.errores": "Errors",
  "wid.errores.avisos": "Warnings",
  "wid.red.peticiones": "Requests",
  "wid.red.peso": "Weight",
  "wid.sc.clics": "Clicks",
  "wid.sc.impresiones": "Impressions",
  "wid.sc.dias": "Last 7 days",
  "wid.sc.cargando": "Loading…",
  "wid.sc.error": "No data right now.",
  "wid.sc.sin": "Search Console is not set up yet: open its tab.",
  "wid.tr.espera": "Waiting",
  "wid.tr.envios": (enviadas: number, fallos: number) => `${enviadas} sent · ${fallos} failed`,
  "tab.auditoria": "Audit",
  "tab.auditoria.desc": "Budgets, accessibility, SEO and security of your site",
  "aud.presupuestos": "Budgets",
  "aud.m.lcp": "LCP",
  "aud.m.cls": "CLS",
  "aud.m.inp": "INP",
  "aud.m.ttfb": "TTFB",
  "aud.m.peticiones": "Requests",
  "aud.m.kb": "Transferred weight",
  "aud.m.errores": "Console errors",
  "aud.pres.intro":
    "Set a limit for each metric and the tool warns you as soon as a load goes over it. The Web Vitals come with Google's \"good\" thresholds; the rest is up to you. Saved in this browser.",
  "aud.pres.todoOk": "This load is within all your budgets.",
  "aud.pres.resumen": (n: number) => (n === 1 ? "1 budget exceeded in this load." : `${n} budgets exceeded in this load.`),
  "aud.pres.col.metrica": "Metric",
  "aud.pres.col.ahora": "This load",
  "aud.pres.col.estado": "Status",
  "aud.pres.col.mediana": "Versus the median",
  "aud.pres.limite": "Limit",
  "aud.pres.ok": "Within",
  "aud.pres.excedido": "Exceeded",
  "aud.pres.sinDato": "No data",
  "aud.pres.sinLimite": "No limit",
  "aud.pres.igual": "Same",
  "aud.pres.medianaAyuda": (n: number) =>
    n === 0
      ? "There are no earlier loads saved to compare with yet: they are saved when you leave each page."
      : `The comparison is with the median of your ${n} saved loads; orange means worse than usual.`,
  "aud.pres.restablecer": "Default values",
  "aud.accesibilidad": "Accessibility",
  "aud.seo": "SEO",
  "aud.h.introA11y": "Basic accessibility checks on the page you have open. Only things that can be decided with certainty from the code are looked at: they do not replace a full audit (contrast, real focus order, screen reader).",
  "aud.h.introSeo": "The basics search engines and social networks read on this page. In development some pieces may come from the template or be added on publish: check your published site too.",
  "aud.h.errores": "Errors",
  "aud.h.avisos": "Warnings",
  "aud.h.superadas": "Passed",
  "aud.h.reanalizar": "Analyze again",
  "aud.h.donde": "Where",
  "aud.h.comoArreglar": "How to fix it",
  "aud.h.verSuperadas": (n: number) => `Show the ${n} passed checks`,
  "aud.h.todoBien": "This page passes every check.",
  "aud.seguridad": "Security",
  "aud.h.introSeg": "This page's security headers, DOM resources and the NAMES of your environment variables (never their values). It is a hygiene check, not a security audit or a penetration test.",
  "aud.h.segDesarrollo": "You are in development: many headers are set by the host on publish. Check your published site too.",
  "aud.h.segSinCabeceras": "This page's headers could not be read.",
  "aud.h.segSinEntorno": "Environment variables could not be read (a MAJIX Tools session is required).",
  "pal.titulo": "Command palette",
  "pal.placeholder": "Go to a tab or do something…",
  "pal.sinResultados": "Nothing matches what you typed.",
  "pal.ayuda": "↑ ↓ to move · Enter to choose · Alt+Shift+K to open it from anywhere",
  "pal.grupoIr": "Go to",
  "pal.grupoAcciones": "Actions",
  "pal.ampliar": "Expand the panel",
  "pal.reducir": "Shrink the panel",
  "pal.idioma": "Change language",
  "pal.cerrar": "Close the panel",
  "aud.h.envNoIgnorado": "`.env` files that git does not ignore",
  "aud.h.envNoIgnorado.fix": "Add the file to .gitignore and, if it was already committed, rotate those keys: they are in the repository history.",
  "aud.h.envPublicaSecreta": "Public variables with a secret-looking name",
  "aud.h.envPublicaSecreta.fix": "Anything with the public prefix (VITE_) ends up in the code every visitor downloads. Move it to the server and rotate the key.",
  "aud.h.envPublicaDudosa": "Public variables that might be a secret",
  "aud.h.envPublicaDudosa.fix": "Check it really is a key meant for the browser (anon, publishable…). If not, remove it from the public prefix.",
  "aud.h.cabCsp": "No Content-Security-Policy",
  "aud.h.cabCsp.fix": "A CSP limits where the page may load scripts from and stops many XSS attacks.",
  "aud.h.cabNosniff": "No X-Content-Type-Options: nosniff",
  "aud.h.cabNosniff.fix": "Stops the browser from guessing a file's type and running something that is not a script.",
  "aud.h.cabFrame": "No clickjacking protection",
  "aud.h.cabFrame.fix": "Add X-Frame-Options or frame-ancestors so another site cannot embed yours.",
  "aud.h.cabReferrer": "No Referrer-Policy",
  "aud.h.cabReferrer.fix": "Controls how much of your URL is sent to other sites when users leave (strict-origin-when-cross-origin is a good baseline).",
  "aud.h.cabPermisos": "No Permissions-Policy",
  "aud.h.cabPermisos.fix": "Turns off browser features you do not use (camera, microphone, geolocation), also for third-party scripts.",
  "aud.h.cabHsts": "No Strict-Transport-Security",
  "aud.h.cabHsts.fix": "Forces the browser to always use HTTPS for your domain.",
  "aud.h.recursoMixto": "Resources loaded over HTTP on an HTTPS page",
  "aud.h.recursoMixto.fix": "Switch them to https://: browsers block them, and even if they did not, anyone on the network could tamper with them.",
  "aud.h.formularioInseguro": "Forms that submit over HTTP",
  "aud.h.formularioInseguro.fix": "Change the action to https://: the data would travel in the clear.",
  "aud.h.blankSinNoopener": "External target=\"_blank\" links without rel",
  "aud.h.blankSinNoopener.fix": "Add rel=\"noopener noreferrer\" so the destination page cannot control yours.",
  "aud.h.sinIntegridad": "Third-party scripts or styles without integrity",
  "aud.h.sinIntegridad.fix": "Add integrity (SRI) and crossorigin: if that domain is compromised the browser will not run the tampered file.",
  "aud.h.langFalta": "The page language is missing (<html lang>)",
  "aud.h.langFalta.fix": "Add lang=\"en\" (or the real language) to <html>: screen readers use it to pronounce text correctly.",
  "aud.h.imagenSinAlt": "Images without alternative text",
  "aud.h.imagenSinAlt.fix": "Add alt=\"…\" describing the image, or alt=\"\" if it is purely decorative.",
  "aud.h.enlaceSinNombre": "Links without an accessible name",
  "aud.h.enlaceSinNombre.fix": "Give them visible text or an aria-label: an icon-only link does not say where it goes.",
  "aud.h.botonSinNombre": "Buttons without an accessible name",
  "aud.h.botonSinNombre.fix": "Add text or an aria-label, especially to buttons that only have an icon.",
  "aud.h.campoSinEtiqueta": "Form fields without a label",
  "aud.h.campoSinEtiqueta.fix": "Associate a <label for> (or an aria-label): a placeholder does not count as a label.",
  "aud.h.encabezadoSalto": "Skipped heading levels",
  "aud.h.encabezadoSalto.fix": "Do not drop more than one level at once (h2 → h4): keep the h1 → h2 → h3 structure.",
  "aud.h.enlaceGenerico": "Links with generic text",
  "aud.h.enlaceGenerico.fix": "Replace “here” or “read more” with text that says where the link goes.",
  "aud.h.tabindexPositivo": "Elements with a positive tabindex",
  "aud.h.tabindexPositivo.fix": "Use tabindex=\"0\" or remove it: a positive value breaks the natural keyboard order.",
  "aud.h.tituloFalta": "The page title is missing (<title>)",
  "aud.h.tituloFalta.fix": "Add a unique, descriptive <title>: it is what shows in the tab and on Google.",
  "aud.h.tituloLargo": "Title too long",
  "aud.h.tituloLargo.fix": "Google cuts titles over about 60 characters: put the important part first.",
  "aud.h.descripcionFalta": "The meta description is missing",
  "aud.h.descripcionFalta.fix": "Add <meta name=\"description\"> with a sentence that invites the click.",
  "aud.h.descripcionLarga": "Meta description too long",
  "aud.h.descripcionLarga.fix": "Above about 160 characters it is cut off in search results.",
  "aud.h.h1Falta": "The page has no <h1>",
  "aud.h.h1Falta.fix": "Add a single <h1> with the main topic of the page.",
  "aud.h.h1Varios": "More than one <h1>",
  "aud.h.h1Varios.fix": "Keep a single <h1> and turn the rest into h2.",
  "aud.h.viewportFalta": "The meta viewport is missing",
  "aud.h.viewportFalta.fix": "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">; without it phones render the desktop layout.",
  "aud.h.canonicalFalta": "No canonical link",
  "aud.h.canonicalFalta.fix": "Add <link rel=\"canonical\"> with the definitive URL to avoid duplicate content.",
  "aud.h.ogFalta": "Social sharing data is missing (Open Graph)",
  "aud.h.ogFalta.fix": "Add og:title and og:image so sharing the link shows a card with an image.",
  "aud.h.noindex": "The page is marked noindex",
  "aud.h.noindex.fix": "Search engines will not index it. If that is intended, ignore this; otherwise remove noindex from the robots meta.",
};

export type Clave = keyof typeof es;
type Valor<K extends Clave> = Textos[K];
/** Las claves cuyo texto es una cadena (las que se pueden pintar directamente). */
export type ClaveTexto = { [K in Clave]: Textos[K] extends string ? K : never }[Clave];

const DICCIONARIOS: Record<Idioma, Textos> = { es: es as Textos, en };
const CLAVE_ALMACEN = "majix-tools:idioma";

function detectar(): Idioma {
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACEN);
    if (guardado === "es" || guardado === "en") return guardado;
  } catch {
    /* sin almacenamiento: se detecta cada vez */
  }
  const web = document.documentElement.lang?.toLowerCase() ?? "";
  if (web) return web.startsWith("es") ? "es" : "en";
  return (navigator.language ?? "").toLowerCase().startsWith("es")
    ? "es"
    : "en";
}

type Contexto = {
  idioma: Idioma;
  cambiar: (i: Idioma) => void;
  t: <K extends Clave>(clave: K) => Valor<K>;
};

const Ctx = createContext<Contexto | null>(null);

export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(detectar);
  const cambiar = useCallback((i: Idioma) => {
    setIdioma(i);
    try {
      localStorage.setItem(CLAVE_ALMACEN, i);
    } catch {
      /* se cambia igual, solo no se recuerda */
    }
  }, []);
  const valor = useMemo<Contexto>(
    () => ({ idioma, cambiar, t: (clave) => DICCIONARIOS[idioma][clave] }),
    [idioma, cambiar],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useIdioma(): Contexto {
  const c = useContext(Ctx);
  if (!c) throw new Error("useIdioma fuera de <ProveedorIdioma>");
  return c;
}
