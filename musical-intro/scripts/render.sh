#!/bin/sh
# 480fps 렌더 → tmix 모션 블러 → 60fps + 원본 음악
set -e
cd "$(dirname "$0")/.."
mkdir -p out
npx remotion render src/index.jsx Render out/raw480.mp4 --muted --crf=12 "$@"
ffmpeg -y -v error -i out/raw480.mp4 -i public/reference.mp4 -map 0:v -map 1:a -vf tmix=frames=5,fps=60 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out/final.mp4
