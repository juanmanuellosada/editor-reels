#!/usr/bin/env bash
# Renderiza un proyecto HTML completo y lo exporta listo para Instagram.
# Uso: herramientas/render/armar.sh <carpeta-o-html> "<Nombre de salida>" [audio.wav|-] [fmt] [partes]
#   audio.wav  música/efectos para mezclar (si se omite o es "-", va una pista de audio muda)
#   fmt        916 (1080x1920, por defecto) · 45 (1080x1350) · 11 (1080x1080)
#   partes     cuántos renders en paralelo (por defecto 2)
# Deja en salidas/: "<Nombre>.mp4", y si hubo audio también "<Nombre> (sin audio).mp4", más una hoja de control .jpg
set -euo pipefail
R="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
source "$R/herramientas/activar.sh"
T="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; NOMBRE="$2"; AUDIO="${3:--}"; FMT="${4:-916}"; NP="${5:-2}"
DIR="$T"; [ -f "$T" ] && DIR="$(dirname "$T")"
OUT="$DIR/out/partes_$FMT"; rm -rf "$OUT"; mkdir -p "$OUT" "$R/salidas"
# total de cuadros
TOTAL=$(node "$R/herramientas/render/render.mjs" "$T" --fmt "$FMT" --desde 0 --hasta 1 --salida "$OUT/_probe.mp4" | tail -1 | python3 -c "import sys,json;print(json.load(sys.stdin)['total'])")
rm -f "$OUT/_probe.mp4"
echo "Cuadros: $TOTAL ($NP partes en paralelo)"
STEP=$(( (TOTAL + NP - 1) / NP )); PIDS=()
for ((i=0; i<NP; i++)); do
  A=$((i*STEP)); B=$(( (i+1)*STEP )); [ $B -gt $TOTAL ] && B=$TOTAL; [ $A -ge $B ] && continue
  node "$R/herramientas/render/render.mjs" "$T" --fmt "$FMT" --desde $A --hasta $B --salida "$OUT/p_$(printf %05d $A).mp4" > "$OUT/log_$i.txt" 2>&1 &
  PIDS+=($!)
done
for p in "${PIDS[@]}"; do wait $p || { echo "Falló un tramo, ver $OUT/log_*.txt"; exit 1; }; done
ls "$OUT"/p_*.mp4 | sort | sed "s/^/file '/; s/$/'/" > "$OUT/lista.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$OUT/lista.txt" -c copy "$OUT/video.mp4"
NF=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$OUT/video.mp4")
[ "$NF" = "$TOTAL" ] || { echo "ERROR: $NF cuadros, se esperaban $TOTAL"; exit 1; }
SAL="$R/salidas/$NOMBRE"
if [ "$AUDIO" != "-" ]; then
  ffmpeg -y -loglevel error -i "$OUT/video.mp4" -i "$AUDIO" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af "loudnorm=I=-15:TP=-1.5" -shortest -movflags +faststart "$SAL.mp4"
  ffmpeg -y -loglevel error -i "$OUT/video.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -c:v copy -c:a aac -shortest -movflags +faststart "$SAL (sin audio).mp4"
else
  ffmpeg -y -loglevel error -i "$OUT/video.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -c:v copy -c:a aac -shortest -movflags +faststart "$SAL.mp4"
fi
ffmpeg -y -loglevel error -i "$SAL.mp4" -vf "fps=0.5,scale=180:-2,tile=8x3" -frames:v 1 "$SAL - hoja.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$SAL.mp4" | xargs -I{} echo "Listo: $SAL.mp4 ({} s, $NF cuadros)"
