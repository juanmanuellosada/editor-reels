#!/bin/bash
# Uso: parte.sh ID DESDE HASTA  -> renderiza un tramo con Remotion
ID=$1; MAX=$(python3 -c "import json;print(json.load(open('$(dirname "$0")/props_$1.json'))['frames']-1)"); H=$3; [ "$H" -gt "$MAX" ] && H=$MAX; cd "$(dirname "$0")/../remotion" && mkdir -p ../lote/partes_$ID && npx remotion render src/index.ts MarloLote ../lote/partes_$ID/p_$(printf %04d $2).mp4 --props=../lote/props_$ID.json --frames=$2-$H --concurrency=2 --muted --crf=16 --log=error 2>&1 | tail -2
ls ../lote/partes_$ID
