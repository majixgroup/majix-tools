# Seguridad / Security

## Cómo informar de una vulnerabilidad

**Por favor, no abras una incidencia pública para una vulnerabilidad.** Usa el informe privado de GitHub (pestaña **Security → Report a vulnerability** de este repositorio) o escribe a <contact@majixlab.com> con el asunto «Seguridad MAJIX Tools».

Incluye, si puedes: la versión, los pasos para reproducirlo y el impacto que crees que tiene. Te responderemos lo antes posible, te mantendremos informado de la corrección y, si lo deseas, te mencionaremos al publicarla.

## Qué consideramos en el alcance

- Que el token de sesión (`mjxt_…`) llegue al navegador, a un registro o a un fichero del proyecto.
- Que el plugin responda a peticiones de otra web, de otro equipo o sin la cabecera exigida.
- Que se envíe a MAJIX algo que no figure en la lista de «Privacidad» del README.
- Que quede cualquier rastro de MAJIX Tools en una compilación de producción.
- Cualquier lectura de ficheros fuera de la raíz del proyecto.

## Cómo se protege la cadena de suministro

La herramienta se instala desde este repositorio, con `dist/` ya compilado. Para que nadie pueda colar código en ese camino:

- **`main` está protegida:** solo se cambia con un PR que pase todas las comprobaciones y la revisión del equipo; no se admiten empujes directos, reescrituras de historial ni borrados.
- **Las versiones no se pueden mover:** las etiquetas `v*` no se pueden reescribir ni borrar una vez publicadas, así que `#v0.3.0` siempre es el mismo código.
- **`dist/` solo cambia en el PR de una versión, y tiene que coincidir byte a byte con lo que sale de compilar `src/`:** lo comprueba la integración continua, así que no se puede esconder nada en el código compilado.
- **Análisis automático:** CodeQL en cada PR y cada semana, revisión de dependencias en cada PR, Dependabot con espera de 7 días, y detección de secretos con bloqueo al subir (push protection).
- **Las acciones de GitHub están fijadas por su hash**, no por una etiqueta que se pueda mover.
- **Sin dependencias en tiempo de ejecución:** el paquete que se instala no arrastra ningún paquete de terceros.
- **Pruebas de seguridad** (`test/seguridad.test.mjs`): quién puede hablar con el plugin, direcciones privadas prohibidas, secretos que nunca salen en el árbol de archivos.

Copiar el código no da ningún acceso a MAJIX: lo que de verdad depende del plan (monitorización en tiempo real, contraste con el dominio publicado, historial) está en los servidores de MAJIX, detrás de una sesión con token que se guarda solo como hash. La marca está protegida aparte: [TRADEMARKS.md](TRADEMARKS.md).

## How to report a vulnerability

**Please do not open a public issue for a vulnerability.** Use GitHub's private report (**Security → Report a vulnerability** tab of this repository) or write to <contact@majixlab.com> with the subject “MAJIX Tools security”.

Include, if you can: the version, the steps to reproduce it and the impact you believe it has. We will answer as soon as possible, keep you informed of the fix and, if you wish, credit you when it is published.

## How the supply chain is protected

The tool is installed from this repository, with `dist/` already built. So that nobody can slip code into that path:

- **`main` is protected:** it only changes through a PR that passes every check and the team's review; direct pushes, history rewrites and deletions are not allowed.
- **Versions cannot be moved:** `v*` tags cannot be rewritten or deleted once published, so `#v0.3.0` is always the same code.
- **`dist/` only changes in a version's PR, and must match byte for byte what building `src/` produces:** continuous integration checks it, so nothing can be hidden in the built code.
- **Automated analysis:** CodeQL on every PR and weekly, dependency review on every PR, Dependabot with a 7-day wait, and secret detection with push protection.
- **GitHub Actions are pinned by hash**, not by a tag that can be moved.
- **No runtime dependencies:** the installed package pulls in no third-party package.
- **Security tests** (`test/seguridad.test.mjs`): who may talk to the plugin, private addresses forbidden, secrets that never appear in the file tree.

Copying the code gives no access to MAJIX: what truly depends on the plan (real-time monitoring, comparison with the published domain, history) lives on MAJIX's servers, behind a token session stored only as a hash. The trademark is protected separately: [TRADEMARKS.md](TRADEMARKS.md).
