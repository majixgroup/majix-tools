# AGENTS.md — instrucciones para asistentes de IA / instructions for AI assistants

Si el usuario te ha pasado este repositorio para **instalar MAJIX Tools en su proyecto**, haz exactamente esto, en este orden, y no improvises.
*If the user handed you this repository to **install MAJIX Tools in their project**, do exactly this, in this order, and don't improvise.*

## 1. Comprueba que se puede instalar / Check it can be installed

- Node ≥ 18.18 (`node -v`) y **Vite ≥ 5** en el proyecto del usuario. No sirve para Next.js, Nuxt ni Astro (la CLI se niega y no toca nada): díselo al usuario y para.
- Estás en la raíz del proyecto **del usuario** (donde está su `package.json`), no en este repositorio.

## 2. Instala / Install

```bash
npx github:majixgroup/majix-tools init --dry-run    # enseña cada cambio sin tocar nada: léelo y cuéntaselo al usuario
npx github:majixgroup/majix-tools init              # lo hace
```

MAJIX Tools se instala **directamente desde este repositorio de GitHub**, como una dependencia de desarrollo del proyecto del usuario: no hay nada global que instalar ni ninguna aplicación aparte. `init` fija la versión a la etiqueta del repositorio (`github:majixgroup/majix-tools#v0.3.0`). Para otra fuente (un `.tgz` o una carpeta local): `--desde <ruta>`.

`init` detecta solo el gestor de paquetes y el tipo de proyecto. **No toca el `.env`.** Se puede repetir sin miedo, y `npx majix-tools remove` lo deshace byte a byte.

## 3. Comprueba / Verify

```bash
npm run dev                       # el del proyecto (o el que use su gestor)
npx majix-tools doctor            # con el servidor arrancado: cada línea debe salir bien
```

El servidor debe escribir una línea `MAJIX Tools v0.3.0: …`. Si `doctor` marca un error, lee su mensaje: dice qué línea añadir y dónde.

## 4. El inicio de sesión lo hace el usuario / Signing in is the user's job

MAJIX Tools **exige iniciar sesión** con una cuenta de MAJIX. **Tú no puedes ni debes hacerlo**: no escribas contraseñas ni crees cuentas en su nombre. Dile al usuario que abra su web: verá la pantalla de inicio de sesión de MAJIX Tools a pantalla completa. Que pulse «Iniciar sesión»; se abrirá sola majixlab.com/devtool/conectar con el código, y allí que inicie sesión y apruebe el código. `doctor` dirá «Sesión de MAJIX iniciada» cuando esté hecho.

## Reglas / Rules

- **Nunca** leas, imprimas ni subas a git el `.env` del usuario ni el fichero `sesiones.json` de su carpeta de configuración (contiene su token).
- **Nunca** pagues ni compres un plan: los pagos son solo en <https://majixlab.com/open-source/majix-tools/planes>, a mano, por el usuario. La herramienta no tiene pagos.
- Search Console es opcional y de pago (Plus/Pro). Si el usuario lo quiere, sigue <https://majixlab.com/open-source/majix-tools/docs/conectores/google-search-console> y recuerda que las credenciales van **solo en su `.env`**, nunca en el repositorio.
- No envía a MAJIX código, archivos, claves, URLs completas ni IP: solo lo que lista el README (sección «Qué se envía»). No lo cambies.
- Documentación completa y legible por máquinas: [llms.txt](llms.txt).

## Si trabajas en ESTE repositorio / If you work in THIS repository

```bash
npm install && npm run build && npm run typecheck && npm test && npm run test:integracion
```

- Estructura: `src/cliente` (navegador: arranque, medidor, panel y pestañas), `src/servidor` (endpoints, cuenta, Search Console), `src/vite` (plugin), `src/cli` (init/doctor/remove), `test/`, `scripts/` (build).
- Reglas del proyecto: nunca una cifra inventada; **cero bytes en producción** (lo comprueba la prueba de integración); todo lo que escribe la CLI es reversible byte a byte; cada texto del panel y de la CLI, en español e inglés (si falta uno, no compila); el token nunca llega al navegador (lo comprueba la prueba de integración).
- Lo que se envía a MAJIX está en `src/servidor/muestras.ts` y debe decir lo mismo que `web/src/lib/herramientas.ts` del sitio de MAJIX.
