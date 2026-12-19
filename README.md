# Editor de reels 🎬

Estudio de edición de reels para Instagram que maneja **Claude**: editar crudos hablados, reels animados de textos y animaciones de logos, con la estética de cada cliente.

Todo lo aprendido trabajando con cada cliente está en [`CLAUDE.md`](CLAUDE.md) (el manual) y en [`clientes/`](clientes/): colores, tipografías, logos, datos fijos y lo que no les gusta. Claude lo lee solo al abrir cada sesión.

## Cómo usarlo

1. **Cuenta de Claude con plan Pro o superior** (las sesiones en la nube no están en el plan Free).
2. Entrá a **[claude.ai/code](https://claude.ai/code)** y conectá GitHub cuando lo pida. La cuenta de GitHub tiene que tener acceso a este repo: el dueño la invita en *Settings → Collaborators*.
3. Elegí el repo **juanmanuellosada/editor-reels** y escribí el pedido. Podés adjuntar el video crudo, un logo o una captura de referencia.
4. La primera vez que arranca una sesión, se instalan las herramientas solas (~1 minuto).
5. Claude te devuelve los MP4 en el chat para descargar: uno con audio y otro "(sin audio)".

### Ejemplos de pedidos
- *"Editame este video para Belén Roo"* (adjuntás el crudo).
- *"Hacé un reel animado para RF con estos textos: …"*.
- *"Hacé un video como este https://www.instagram.com/p/… pero para Serendipia, con estos textos"*.
- *"Animame este logo"* (adjuntás la imagen); también podés sumar una referencia de Pinterest.
- *"Al de Soul Reset cambiale la música y sacale la escena 4"*.

### Para que no se pierda lo aprendido
Cada sesión arranca sin acordarse de las anteriores: la memoria es **este repo**. Cuando un cliente pide algo nuevo ("sin música", "más grande el logo"), Claude lo anota en su ficha y en el historial de `CLAUDE.md`, y sube los cambios. Si Claude abre un *pull request*, aceptalo (Merge) para que la próxima sesión ya lo sepa.

## Qué hay adentro
- `CLAUDE.md`: el manual completo, con las preferencias, herramientas, detalles técnicos e historial.
- `clientes/`: una ficha por cliente, con sus logos y referencias.
- `.claude/skills/`: el paso a paso de cada tipo de trabajo (`editar-crudo`, `reel-animado`, `animar-logo`).
- `herramientas/`:
  - `render/`: renderizador de páginas animadas.
  - `musica/`: generador de música original.
  - `lote/`: corte y subtítulos de crudos.
  - `remotion/`: plantillas de crudos.
  - `whisper/`: modelo de transcripción.
- `proyectos/`: todos los reels y logos animados ya hechos, listos para retocar.
- `setup.sh`: lo corre solo un hook al iniciar la sesión.
