#!/usr/bin/env bash
# Builds assets/img from the untouched original logo in assets/src.
# The JPEG has a white background: alpha = 1 - min(R,G,B), then colors are
# un-premultiplied against white so the logo composites cleanly on any tint.
set -euo pipefail
cd "$(dirname "$0")/assets"
magick src/logo.jpeg -strip -channel RGB -separate -evaluate-sequence Min -negate -level 6%,88% +channel tmp-alpha.png
# color version
magick src/logo.jpeg -negate tmp-alpha.png -fx "1 - u/max(v,0.004)" \
  tmp-alpha.png -alpha off -compose CopyOpacity -composite -trim +repage -strip PNG32:img/logo-color.png
# white monochrome version
magick src/logo.jpeg -fill white -colorize 100 \
  tmp-alpha.png -alpha off -compose CopyOpacity -composite -trim +repage -strip PNG32:img/logo-white.png
rm -f tmp-alpha.png
identify img/*.png
