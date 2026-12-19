#!/usr/bin/env bash
# Instala/verifica todo lo necesario. Lo corre solo el hook de inicio de sesión (.claude/settings.json).
# Es idempotente: si ya está todo, termina en segundos. Log: /tmp/editor-reels-setup.log
R="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$R"
LOG=/tmp/editor-reels-setup.log; exec > >(tee -a "$LOG") 2>&1
ok(){ echo "  ✓ $*"; }; warn(){ echo "  ⚠ $*"; }
echo "== editor-reels: preparando herramientas =="
source herramientas/activar.sh
# 1) básicos del sistema
for b in ffmpeg ffprobe node npm python3; do command -v $b >/dev/null && ok "$b" || warn "falta $b"; done
[ -n "${CHROME:-}" ] && ok "navegador: $CHROME" || warn "no hay Chrome/Chromium (ver CLAUDE.md > Problemas)"
# 2) python
python3 -c "import numpy, scipy" 2>/dev/null && ok "numpy/scipy" || { pip install -q --break-system-packages numpy scipy || pip install -q --user numpy scipy; }
python3 -c "import skimage, PIL" 2>/dev/null && ok "scikit-image/Pillow" || pip install -q --break-system-packages scikit-image pillow 2>/dev/null || pip install -q --user scikit-image pillow
# 3) node: playwright-core + gsap + fuentes (raíz) y proyecto rf-estudios
if [ ! -d node_modules/playwright-core ]; then PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-audit --no-fund --silent && ok "node_modules" || warn "npm install falló"; else ok "node_modules"; fi
if [ ! -d proyectos/rf-estudios/node_modules/gsap ]; then (cd proyectos/rf-estudios && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-audit --no-fund --silent) && ok "rf-estudios node_modules" || warn "rf-estudios npm falló"; fi
# 4) modelo de whisper (partido en 2 por el límite de GitHub)
if [ ! -f "$WHISPER_MODEL" ]; then cat herramientas/whisper/ggml-base.bin.part-* > "$WHISPER_MODEL"; fi
[ "$(sha1sum "$WHISPER_MODEL" | cut -d' ' -f1)" = "$(cat herramientas/whisper/ggml-base.bin.sha1)" ] && ok "modelo whisper" || warn "modelo whisper corrupto"
# 5) whisper-cli (se compila una vez, ~2-4 min)
if ! command -v whisper-cli >/dev/null; then
  echo "  … compilando whisper.cpp"
  rm -rf /tmp/whisper.cpp && git clone -q --depth 1 https://github.com/ggml-org/whisper.cpp /tmp/whisper.cpp \
   && cmake -S /tmp/whisper.cpp -B /tmp/whisper.cpp/build -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DWHISPER_BUILD_TESTS=OFF >/dev/null \
   && cmake --build /tmp/whisper.cpp/build -j"$(nproc)" --target whisper-cli >/dev/null \
   && mkdir -p herramientas/bin && cp /tmp/whisper.cpp/build/bin/whisper-cli herramientas/bin/ && ok "whisper-cli compilado" || warn "no se pudo compilar whisper-cli"
else ok "whisper-cli"; fi
# 6) Remotion (solo para editar crudos con la plantilla MarloLote/Belen; se instala la 1ª vez que hace falta)
[ -d herramientas/remotion/node_modules/remotion ] && ok "remotion" || echo "  · remotion: se instala al usarlo (cd herramientas/remotion && npm install)"
echo "== listo =="
