#!/bin/sh
# Renderitza les càpsules (cal Chrome). Sortida: ../../assets/video/fonaments-{ca,es}.mp4 i el pòster.
set -e
cd "$(dirname "$0")"
for l in ca es; do
  npx remotion render src/index.ts fonaments-$l out/fonaments-$l.mp4 --browser-executable=/usr/bin/google-chrome --crf=26 --log=error
  ffmpeg -y -loglevel error -i out/fonaments-$l.mp4 -c:v libx264 -preset veryfast -crf 27 -pix_fmt yuv420p -movflags +faststart -an ../../assets/video/fonaments-$l.mp4
done
npx remotion still src/index.ts fonaments-ca ../../assets/video/fonaments-poster.jpg --frame=150 --browser-executable=/usr/bin/google-chrome --log=error
