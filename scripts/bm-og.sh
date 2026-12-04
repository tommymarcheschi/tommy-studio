#!/bin/sh
# Link-preview images for the Bitcoin Magazine demo: a 1200 x 630 JPG for every
# picture a page can use as its og:image (src/lib/bm/BmHead.svelte looks them up
# by file name in /bm-og). Run from the repo root after adding a product shot or
# an event photograph:  sh scripts/bm-og.sh
# Uses sips, which ships with macOS.
set -e
out=static/bm-og
mkdir -p "$out"

# event photographs: fill the frame, crop the overflow
for f in static/b27/*.webp; do
	n=$(basename "$f" .webp)
	sips -s format jpeg -s formatOptions 82 --resampleWidth 1200 "$f" --out "$out/$n.jpg" >/dev/null
	h=$(sips -g pixelHeight "$out/$n.jpg" | awk '/pixelHeight/ {print $2}')
	if [ "$h" -lt 630 ]; then sips --resampleHeight 630 "$out/$n.jpg" >/dev/null; fi
	sips --cropToHeightWidth 630 1200 "$out/$n.jpg" >/dev/null
done

# product shots: the whole piece, centred on white, like the shots themselves
for f in static/bmag/products/*.webp; do
	n=$(basename "$f" .webp)
	sips -s format jpeg -s formatOptions 82 --resampleHeight 630 "$f" --out "$out/$n.jpg" >/dev/null
	sips --padToHeightWidth 630 1200 --padColor FFFFFF "$out/$n.jpg" >/dev/null 2>&1
done
echo "$(ls "$out" | wc -l | tr -d ' ') images in $out"
