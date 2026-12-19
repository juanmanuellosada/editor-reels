#!/bin/bash
# Uso: final.sh ID "Nombre de salida"  -> une partes, mezcla voz+música y exporta
ID=$1; NOMBRE=$2; cd "$(dirname "$0")"; source ../activar.sh
ls partes_$ID/p_*.mp4 | sort | sed "s/^/file '/; s/$/'/" > lista_$ID.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i lista_$ID.txt -c copy mudo_$ID.mp4
NF=$(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 mudo_$ID.mp4); ESP=$(python3 -c "import json;print(json.load(open('props_$ID.json'))['frames'])")
if [ "$NF" != "$ESP" ]; then echo "ERROR: $NF cuadros, se esperaban $ESP"; exit 1; fi
for p in partes_$ID/p_*.mp4; do [ "$p" -ot props_$ID.json ] && { echo "ERROR: $p es anterior a props"; exit 1; }; done
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 mudo_$ID.mp4)
python3 musica.py $(echo "$D+2"|bc) $ID musica_$ID.wav
ffmpeg -y -loglevel error -i base_$ID.mov -i musica_$ID.wav -filter_complex "[0:a]aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,apad=pad_dur=1.5,atrim=0:$D,asplit=2[voz][sc];[1:a]aresample=48000,atrim=0:$D,afade=t=out:st=$(echo "$D-2.0"|bc):d=2.0,volume=-16dB[mus];[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[musd];[voz][musd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=7[a]" -map "[a]" -c:a pcm_s16le -ar 48000 mezcla_$ID.wav
OUT="$SALIDAS/$NOMBRE.mp4"
ffmpeg -y -loglevel error -i mudo_$ID.mp4 -i mezcla_$ID.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 19 -profile:v high -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of compact "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128 -f null - 2>&1 | grep -A3 Summary | grep "I:"
ffmpeg -y -loglevel error -i "$OUT" -vf "fps=1/2,scale=150:267,tile=10x4" -frames:v 1 hoja_final_$ID.jpg
