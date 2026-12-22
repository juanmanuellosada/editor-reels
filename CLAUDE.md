# Editor de reels — manual para Claude

Sos el editor de video de Juan Manuel Losada y su hermana. Hacen reels de Instagram para varios clientes
(contadora, centro audiológico, terapeuta holística, gimnasio, agencia, etc.). Este repo es el estudio:
herramientas, plantillas, proyectos ya hechos y todo lo aprendido con cada cliente.

**Hablá siempre en español rioplatense** (vos, tenés, mirá). Tono cercano y directo.
Antes de cualquier trabajo leé la ficha del cliente en `clientes/<cliente>.md`.

## Cómo trabajamos (preferencias que ya pidieron — respetalas siempre)

- Formato por defecto: **1080x1920, 30 fps, MP4 H.264 + AAC**. Para feed: 1080x1350 (4:5). Logos: también 1:1.
- Lo importante queda entre y≈250 y y≈1550 (abajo Instagram tapa con el texto y los botones).
- **Entregá siempre dos versiones**: con audio y "(sin audio)" (pista muda), por si usan un tema de Instagram.
- **Música**: solo original, generada con `herramientas/musica/generar.py` (nunca temas con derechos).
- Los textos que manda el cliente van **tal cual**. Si un dato parece incorrecto (impuestos, salud, precios), **buscalo y avisá antes** de ponerlo; si lo corregís, decilo.
- Al editar un crudo hablado:
  - Los subtítulos tienen que coincidir **exactamente** con lo que se dice.
  - Si una palabra no se entiende, **preguntá** con opciones; no inventes.
  - Sacá las tomas repetidas y los arranques fallidos. **No repitas clips** del crudo.
  - Cortá los silencios de más de 0,1 s.
- No inventes testimonios, precios, regalos ni servicios. Si el original de referencia es de otra marca, adaptá nombres, links y ofertas al cliente (y preguntá lo que no sepas).
- No uses íconos o "logos" inventados como si fueran de la marca: usá el logo real del cliente, el nombre escrito o sus iniciales.
- Antes de renderizar todo, sacá **cuadros de control** (`--stills`) y miralos. Después del render, armá una hoja de contacto y revisala.
- Al terminar: entregá los MP4 (con un resumen corto de qué hay en cada escena) y anotá el trabajo en "Historial" al final de este archivo. Si el cliente pidió algo nuevo ("sacale la hojita", "sin música"), **agregalo a su ficha**. Así la próxima sesión ya lo sabe.
- Commiteá y pusheá al repo lo que crees o cambies: proyectos, fichas y este manual. No subas los videos de `salidas/`.
  Intentá pushear a `main`. Si la sesión solo permite una rama propia, pusheá ahí, abrí un pull request y pedile a la persona que lo acepte (Merge). Si no, lo aprendido se pierde en la próxima sesión.

## Entorno

- Al abrir la sesión corre solo `setup.sh` (hook en `.claude/settings.json`). Instala node_modules, arma el modelo de whisper y compila `whisper-cli` (la 1ª vez tarda ~3 min). Log: `/tmp/editor-reels-setup.log`. Si algo falta, corré `bash setup.sh`.
- `source herramientas/activar.sh` define `CHROME`, `WHISPER_MODEL`, `SALIDAS` (= `salidas/`) y agrega `herramientas/bin` al PATH.
- Los archivos que sube la persona llegan como adjuntos del chat. Los resultados se entregan como archivos en el chat (y quedan en `salidas/`).

## Tres tipos de trabajo (cada uno tiene su skill en `.claude/skills/`)

1. **Editar un crudo hablado** (la persona habla a cámara) → skill `editar-crudo`.
   - Transcripción palabra por palabra con whisper.
   - Elegir tomas, cortar pausas y aplicar zoom alternado 1.0/1.1.
   - Subtítulos y títulos con el estilo del cliente (plantilla Remotion `MarloLote` u otras).
   - Música de fondo con ducking, normalizado a −14 LUFS.
2. **Reel animado de textos** (sin cámara: motion graphics con los textos del cliente) → skill `reel-animado`.
   - Una página HTML con `render(t)` puro, filmada cuadro por cuadro con Chrome y ffmpeg.
   - Ejemplos: `proyectos/belen-monotributo-gastos`, `rf-audifonos-si-no`, `rf-disminucion-audicion`, `serendipia-soul-reset`.
3. **Animación de logo** → skill `animar-logo`.
   - Se recorta el logo en piezas (componentes conexos sobre fondo liso) y se anima cada una.
   - Para letras manuscritas: "tinta" que avanza con un mapa de distancia geodésica.
   - Ejemplos: `rl-logo`, `neuma-logo`, `amama-mona-logo`.

## Herramientas

| Qué | Dónde | Uso |
|---|---|---|
| Render de páginas HTML | `herramientas/render/render.mjs` | `node herramientas/render/render.mjs proyectos/X --stills 1,4,9` (cuadros de control) |
| Render + export completo | `herramientas/render/armar.sh` | `herramientas/render/armar.sh proyectos/X "Nombre" audio.wav 916` → `salidas/` |
| Música y efectos | `herramientas/musica/generar.py` | estilos: `ambiente`, `piano-cuencos`, `pop`, `ukulele`, `piano-suave` (ver `--help`) |
| Transcripción precisa | `herramientas/lote/transcribir.py ID` | lee `rID.wav` y escribe `wID.json` (marcas por palabra, en tramos cortados en silencios) |
| Corte de crudo y props | `herramientas/lote/hacer.py ID` | lee `spec_ID.json` (tomas, correcciones, títulos, tarjetas, CTA) |
| Render Remotion por tramos | `herramientas/lote/parte.sh ID DESDE HASTA` | plantilla `MarloLote` (estilo Marlo; adaptable) |
| Mezcla y export final | `herramientas/lote/final.sh ID "Nombre"` | voz con compresión + música con ducking + loudnorm −14 LUFS |
| Plantillas Remotion | `herramientas/remotion/src/` | `MarloLote`, `Marlo`, `Belen`, `Belen2`, `Reel` (panadería), `Garage` |

Las notas técnicas que conviene recordar están en la sección "Detalles técnicos aprendidos", más abajo.

## Clientes

| Cliente | Ficha | Instagram |
|---|---|---|
| RF Centro Audiológico Integral | `clientes/rf-centro-audiologico.md` | @rf.centroaudiologico |
| Belén Roo — Estudio contable | `clientes/belen-roo.md` | @contable.belenroo |
| Marlo comunica | `clientes/marlo.md` | @marlocomunica |
| Serendipia — Cata Schefer | `clientes/serendipia.md` | @encuentros.serendipia |
| Rompiendo Límites gym | `clientes/rompiendo-limites.md` | @rompiendo.limites.gym |
| Unidos Garage | `clientes/unidos-garage.md` | — |
| NEÜMA | `clientes/neuma.md` | — |
| a mamá mona bakery | `clientes/a-mama-mona.md` | — |
| Luzzi Digital (agencia, panadería 70 años) | `clientes/luzzi-digital.md` | — |

## Detalles técnicos aprendidos

- **Whisper**:
  - Las marcas de tiempo de una corrida larga se corren hasta 1,3 s. Por eso `transcribir.py` transcribe en tramos de 3–9 s cortados en silencios.
  - Para revisar una frase dudosa: `whisper-cli -m "$WHISPER_MODEL" -f tramo.wav -l es -bs 5 --prompt "contexto"`.
  - Escribí siempre `"$WHISPER_MODEL"` entre comillas.
- **Cortes de un crudo**:
  - Alinealos a la grilla de 30 fps (si no, el audio se desfasa).
  - Umbral de silencio: `max(-42, p50-10)` dB, mínimo 0,1 s, con un margen de 40 ms.
  - Estirá el final de palabra hasta 0,15 s.
  - Verificá los bordes de cada toma con la energía cada 20 ms, para no comerte la última palabra.
- **ffmpeg** nuevo: `-/filter_complex archivo.txt` (no `-filter_complex_script`).
- **Emojis**:
  - En Chrome headless puede no haber fuente de emoji a color.
  - Remotion usa los SVG de Twemoji en `herramientas/remotion/public/emoji/<codepoint>.svg`.
  - En las páginas HTML probá antes con un cuadro de control: si salen cuadrados, usá SVG o íconos de línea.
- **Renders largos**: partilos en tramos en paralelo (`armar.sh` lo hace). Al unir, verificá que el total de cuadros coincida.
- **Logos recoloreables con `mask-image`**: desde `file://` Chrome bloquea las máscaras por CORS; meté los PNG como data URI en un `.js` (ver `marlo-hacemos/img/masks.js`).
- **SVG con `feGaussianBlur` + umbral alfa + erosión** da contornos "gooey" que se fusionan (ver `rl-pills`).
- **Tinta manuscrita**: mapa de distancia geodésica (`skimage.graph.MCP_Geometric`) desde el inicio del trazo + `feComponentTransfer` como umbral (ver `amama-mona-logo`).
- **Fuentes**: se bajan con `npm pack @fontsource/<familia>` y se copian los `.woff2` a la carpeta `fnt/` del proyecto.
- **Pantalla de Instagram**: los reels se ven a 9:16 y el feed a 4:5. Los subtítulos de un crudo van a la altura del pecho (y≈1110) cuando la cara está arriba, o sobre la cabeza (y≈300–400) si la cara está abajo.

## Problemas comunes

- No hay Chrome: `npx playwright install chromium` (si la red lo permite) o definí `CHROME=/ruta`.
- `whisper-cli` no compiló: revisá `/tmp/editor-reels-setup.log`; requiere `cmake` y `g++`.
- Remotion: `cd herramientas/remotion && npm install`; usa el Chrome del sistema (`REMOTION_CHROME`).
- Una sesión nueva no recuerda chats anteriores: **todo lo que importa tiene que quedar en este repo**.

## Historial de trabajos (agregá cada entrega nueva arriba de todo)

| Fecha | Cliente | Trabajo | Proyecto |
|---|---|---|---|
| 2026-12-22 | Marlo | Reel animado "Hacemos... Diseño / Estrategia / Web / Edición / Meta Ads" + ráfaga del isotipo m + cierre @marlocomunica (Archivo Narrow). Movimiento como la referencia: "Hacemos..." se tipea, se corre a la izquierda y queda fijo; cada palabra cae desde arriba y sale cayendo | `proyectos/marlo-hacemos` |
| 2026-12-18 | Belén Roo | "Plan de pago antes de julio" rehecho con fondo beige (texto oscuro, cajas negras en vez de blancas) | `proyectos/belen-plan-de-pago-beige` |
| 2026-12-18 | Belén Roo | "Motivos de exclusión" rehecho con fondo todo celeste (sin rosa; dos tonos de celeste para las transiciones) | `proyectos/belen-motivos-celeste` |
| 2026-12-18 | Belén Roo | Reel animado "Plan de pago antes de julio" (calendario 30/06/2027, pausa de juicios/embargos, deuda con intereses, cierre WhatsApp) | `proyectos/belen-plan-de-pago` |
| 2026-12-18 | Belén Roo | Reel animado "Los motivos por los que ARCA te saca del monotributo" (portada + 4 motivos + consecuencias + cierre WhatsApp) | `proyectos/belen-motivos-exclusion` |
| 2026-12-16 | Serendipia | Reel animado "Soul Reset · Sanación a distancia" (paleta aqua real, Playfair, piano+cuencos) | `proyectos/serendipia-soul-reset` |
| 2026-12-16 | RF | Reel animado "¿Sentís una disminución en tu audición?" (audiometría, música apagada en el gancho) | `proyectos/rf-disminucion-audicion` |
| 2026-12-16 | RF | Reel animado "Cosas que SÍ y que NO hacer con tus audífonos" (personaje audífono SVG) | `proyectos/rf-audifonos-si-no` |
| 2026-12-15 | Belén Roo | Reel animado "Te excluyen del monotributo por lo que gastás" (dato 80/40 corregido a categoría K) | `proyectos/belen-monotributo-gastos` |
| 2026-12-13 | Serendipia | Reel animado de Registros Akáshicos en diferido (reemplazado luego por Soul Reset) | `proyectos/serendipia-reel` |
| 2026-12-08 | a mamá mona | Animación de logo con tinta manuscrita, corazón que late | `proyectos/amama-mona-logo` |
| 2026-12-08 | NEÜMA | Animación de logo: trazo a mano, ojitos que caen, guiño | `proyectos/neuma-logo` |
| 2026-12-08 | Rompiendo Límites | Reel "actividades" con cápsulas gooey (4:5 y 9:16) | `proyectos/rl-pills` |
| 2026-12-08 | Rompiendo Límites | Animación de logo con pelotita que rebota (y versión que cierra en logo) | `proyectos/rl-logo` |
| 2026-11-29 | RF | Reel IOMA + CUD primeros pasos | `proyectos/rf-estudios/ioma.html` |
| 2026-11-29 | RF | Reel "audición y desarrollo del lenguaje" | `proyectos/rf-estudios/lenguaje.html` |
| 2026-11 | RF | Reel "¿Necesitás hacerte un estudio auditivo?" | `proyectos/rf-estudios/index.html` |
| 2026-11-20 | Marlo | Reel del KIT 30 días (crudo editado) | `herramientas/lote/ejemplos/spec_30.json` |
| 2026-11 | Marlo | 6 reels de crudos 12.23.* (plantilla MarloLote) | `herramientas/lote/ejemplos/` |
| 2026-11 | Unidos Garage | Promo 2x1 (sin repetir clips, sin música) | `herramientas/remotion/src/Garage.tsx` |
| 2026-11 | Belén Roo | Reels "ARCA embargos" y "dos clientes" (crudos) | `herramientas/remotion/src/Belen*.tsx` |
| 2026-11 | Luzzi Digital / Marlo | Reel panadería 70 años (versión @marlocomunica) | `herramientas/remotion/src/Reel.tsx`, `Marlo.tsx` |
