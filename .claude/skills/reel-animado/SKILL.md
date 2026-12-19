---
name: reel-animado
description: Hacer un reel animado sin cámara (motion graphics) a partir de un guion de textos, en la estética del cliente, con música y efectos originales. Usar cuando mandan textos/guion para un reel y no hay grabación, o piden "un video de textos", "como este" con una referencia.
---

# Reel animado de textos

1. **Contexto:** leé la ficha del cliente (`clientes/<cliente>.md`).
   - Si mandan una referencia (Instagram o Pinterest), miráala cuadro por cuadro con el navegador para entender el movimiento. Adaptá el estilo al cliente, no copies su marca.
   - Si el perfil del cliente cambió, miralo y actualizá la ficha.
2. **Datos:** verificá los datos sensibles (impuestos, salud, precios, nombres de productos) con una búsqueda y avisá si hay que corregir.
   - Si el guion es de otra marca, adaptá nombres, links y ofertas.
   - **No inventes** testimonios ni regalos.
3. **Arrancar de un proyecto parecido:**
   - `proyectos/belen-monotributo-gastos`: escenas con datos, barras, alerta.
   - `proyectos/rf-audifonos-si-no`: tarjetas SÍ/NO con personaje.
   - `proyectos/rf-disminucion-audicion`: lista de síntomas, gráfico, audiometría.
   - `proyectos/serendipia-soul-reset`: pasos 1-2-3, chat, audio de WhatsApp, cierre con botón.
   - `proyectos/rl-pills`: cápsulas gooey.

   Copialo a `proyectos/<cliente>-<tema>/` y reescribí `index.html`. La página debe:
   - exponer `window.tl = { seek: render, duration: SEGUNDOS }`, con `render(t)` como función pura del tiempo (nada aleatorio sin semilla);
   - medir 1080x1920 (o leer `?fmt=45|11`);
   - tener las fuentes en `fnt/` (bajalas con `npm pack @fontsource/<familia>`).
4. **Tiempos:**
   - Leer cómodo da unas 3 palabras por segundo.
   - Gancho en los primeros 3 s, cada escena de 3 a 6 s, cierre de 5 a 7 s con logo o CTA.
   - El total suele quedar entre 25 y 40 s.
5. **Control:** `node herramientas/render/render.mjs proyectos/X --stills 1,4,8,12,…`. Mirá los PNG (`out/stills/`) y corregí superposiciones, textos que se salen y elementos tapados.
6. **Música:** `python3 herramientas/musica/generar.py --estilo pop --dur 39 --marcas 5,11.6,… --pops … --salida proyectos/X/audio.wav`.
   - Elegí el estilo según el tono: `pop`, `ukulele`, `piano-suave`, `ambiente` o `piano-cuencos`.
   - Pasá los tiempos de las escenas como `--marcas`.
7. **Render y entrega:** `herramientas/render/armar.sh proyectos/X "Reel <Cliente> - <tema>" proyectos/X/audio.wav 916`. Revisá la hoja de control que deja en `salidas/` y entregá los dos MP4 (con y sin audio).
8. **Cierre:** anotá el trabajo en el Historial de `CLAUDE.md`, sumá a la ficha lo que haya pedido el cliente y pusheá el proyecto.
