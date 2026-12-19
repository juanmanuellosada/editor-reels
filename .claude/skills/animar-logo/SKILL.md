---
name: animar-logo
description: Animar el logo de un cliente (intro/outro para reels o feed) a partir de una imagen del logo, opcionalmente imitando una animación de referencia. Usar cuando mandan un logo y piden animarlo o "un video del logo".
---

# Animación de logo

1. **Recortar piezas** (Python + scipy):
   - Clave de fondo: `d = max|color − fondo|`; componentes conexos con `ndimage.label(d>60)`.
   - Por cada pieza, un PNG con alfa = `clip((d−umbral)/ref)` dentro del componente dilatado 3 px, y el color des-premultiplicado o plano.
   - Guardá en `parts/` las posiciones relativas (x, y, w, h). Revisá una composición de control.
2. **Elegir el movimiento** según la personalidad de la marca (si hay referencia, miráala cuadro por cuadro):
   - Rebotes con *squash & stretch*, una pelotita que explota en letras y trazos en arco: `proyectos/rl-logo`.
   - Escritura a mano de trazo parejo, con máscara SVG de `stroke-dashoffset` siguiendo la línea media: `proyectos/neuma-logo`.
   - Manuscrita gruesa: mapa geodésico (`skimage.graph.MCP_Geometric` desde el inicio del trazo) más un umbral con `feComponentTransfer`: `proyectos/amama-mona-logo`.
   - Elementos de carácter (ojitos que caen, corazón que late, rayo con flash): dales vida con un saltito, un parpadeo o un guiño.
3. **Página:** `index.html` con `render(t)` puro y `window.tl = { seek, duration }`, entre 6 y 8 s.
   - Si el logo es apaisado, hacé versiones 1:1 o 4:5 y 9:16.
   - Ofrecé una versión que termine en el logo quieto (para cierre) y otra en loop.
4. **Control:** `node herramientas/render/render.mjs proyectos/X --fmt 11 --stills …`. Revisá en tamaño real que no queden bordes sin revelar.
5. **Render:** `herramientas/render/armar.sh proyectos/X "Logo <Marca> - animacion" - 11` (y `916`). Por defecto, sin audio. Ofrecé efectos de sonido.
6. **Cierre:** anotá el trabajo en el Historial de `CLAUDE.md`, creá la ficha del cliente si no existe, guardá el logo original en `clientes/logos/` y pusheá.
