---
name: editar-crudo
description: Editar un video crudo donde alguien habla a cámara (WhatsApp, celular) para Instagram. Corta pausas y tomas repetidas, agrega subtítulos exactos, títulos y tarjetas con el estilo del cliente, música con ducking. Usar cuando adjuntan un video hablado para editar.
---

# Editar un crudo hablado

Antes de nada, leé la ficha del cliente (`clientes/<cliente>.md`) y `CLAUDE.md`. Trabajá en `herramientas/lote/trabajo/` (está ignorada por git).

## 1. Preparar
```bash
source herramientas/activar.sh; mkdir -p herramientas/lote/trabajo && cd herramientas/lote
ID=61                                   # número libre (mirá ejemplos/ para no repetir)
cp "/ruta/al/adjunto.mp4" trabajo/ && ln -sf "trabajo/<archivo>.mp4" r$ID.mp4
ffmpeg -y -loglevel error -i r$ID.mp4 -ac 1 -ar 16000 r$ID.wav
ffprobe -v error -show_entries stream=width,height:format=duration -of compact r$ID.mp4
ffmpeg -y -loglevel error -i r$ID.mp4 -vf "fps=1/2,scale=160:-2,tile=8x3" -frames:v 1 hoja$ID.jpg   # mirala: encuadre, dónde está la cara
```

## 2. Transcribir con marcas por palabra
```bash
python3 transcribir.py $ID          # → w$ID.json
python3 -c "import json;W=json.load(open('w$ID.json'))['transcription'];print(' '.join(f'{i}:{w[\"text\"].strip()}' for i,w in enumerate(W)))"
```
- Leé la lista indexada.
- Detectá las tomas repetidas (frases que se reinician) y elegí la última toma buena.
- Si una palabra es dudosa, re-transcribí ese tramo: `ffmpeg -ss A -to B -i r$ID.wav t.wav && whisper-cli -m "$WHISPER_MODEL" -f t.wav -l es -bs 5 --prompt "contexto"`. Si sigue la duda, **preguntá con opciones**.
- Verificá los bordes de cada toma con la energía cada 20 ms, para no comerte palabras.

## 3. Escribir `spec_$ID.json`
```json
{"keep":[[0,99]], "fix":{"12":"hacen.", "31":null},
 "titles":[[0,4,"¿Cuánto tardo en ver resultados?"]],
 "cards":[{"from":36,"to":66,"kicker":"Con el kit","rows":["15 días: …","30 días: …"],"checks":[39,54]}],
 "cta":{"from":112,"pill":"Línea 1\nLínea 2","big":"TEXTO\nGRANDE"}, "linea":1110}
```
- `keep`: rangos en **segundos** del crudo a conservar.
- `fix`: índice de palabra → texto corregido (`null` la borra).
- `titles`: índices de palabras [desde, hasta] y el texto en caja.
- `cards`: tarjetas crema entre palabras, con tildes en las palabras de `checks`.
- `cta`: cierre.
- `linea`: altura de los subtítulos (1110 = pecho; 300–400 = sobre la cabeza).

Mirá `ejemplos/spec_*.json`.

## 4. Armar, renderizar y exportar
```bash
python3 hacer.py $ID                  # corta pausas (>0,1 s), zoom alternado, arma props_$ID.json y la base
(cd ../remotion && [ -d node_modules ] || npm install --no-audit --no-fund)
F=$(python3 -c "import json;print(json.load(open('props_$ID.json'))['frames'])"); echo $F
# cuadros de control antes del render completo:
(cd ../remotion && npx remotion still src/index.ts MarloLote ../lote/st_$ID.png --props=../lote/props_$ID.json --frame=60)
./parte.sh $ID 0 299 & ./parte.sh $ID 300 599 & wait     # tramos de ~300 cuadros (en paralelo de a 2)
./final.sh $ID "Reel <Cliente> - <tema>"                  # mezcla voz+música, −14 LUFS → salidas/
```
- `final.sh` verifica que no falten cuadros ni haya tramos viejos.
- La plantilla `MarloLote` tiene el estilo de Marlo. Para otro cliente, copiala a una composición nueva en `src/` con sus colores y registrala en `Root.tsx`. Ver `Belen.tsx` y `Belen2.tsx` como ejemplos.

## 5. Revisar y entregar
- Re-transcribí el MP4 final y compará con los subtítulos. Armá una hoja de contacto y mirala.
- Entregá el MP4 con un resumen de las escenas y listá las dudas que quedaron.
- Anotá el trabajo en el Historial de `CLAUDE.md`. Guardá el `spec_$ID.json` en `ejemplos/` y pusheá.
