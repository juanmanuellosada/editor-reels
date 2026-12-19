#!/bin/bash
cd "$(dirname "$0")/../remotion" && timeout 175 npx remotion render src/index.ts Garage ../garage/partes/p_$(printf %04d $1).mp4 --frames=$1-$2 --concurrency=2 --muted --crf=16 --log=error 2>&1 | grep -v "^\s*at " | tail -2; ls ../garage/partes | tr '\n' ' '
