# Uso: source herramientas/activar.sh   (lo hacen solos los scripts; no hace falta correrlo a mano)
H="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export REPO="$(cd "$H/.." && pwd)"
export PATH="$H/bin:$PATH"
export WHISPER_MODEL="$H/whisper/ggml-base.bin"
export SALIDAS="${SALIDAS:-$REPO/salidas}"
if [ -z "${CHROME:-}" ]; then
  for c in /usr/bin/google-chrome /usr/bin/google-chrome-stable /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && export CHROME="$c" && break; done
  [ -z "${CHROME:-}" ] && CHROME="$(ls -d $HOME/.cache/ms-playwright/chromium*/chrome-linux*/chrome 2>/dev/null | head -1)" && export CHROME
fi
export PUPPETEER_EXECUTABLE_PATH="$CHROME" REMOTION_CHROME="$CHROME"
mkdir -p "$SALIDAS"
