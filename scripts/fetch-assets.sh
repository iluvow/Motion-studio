#!/usr/bin/env bash
# Downloads third-party media (not redistributed in this repo — see CREDITS.md)
# and generates the treated plates the Manifesto composition uses.
#
#   bash scripts/fetch-assets.sh
#
# Needs: curl, ffmpeg. Output: public/assets/** and public/songs/driving-ambition/audio.mp3
set -euo pipefail
cd "$(dirname "$0")/.."

UA="Mozilla/5.0"
SONG_DIR=public/songs/driving-ambition
CLIPS=public/assets/clips
PLATES=public/assets/plates
mkdir -p "$SONG_DIR" "$CLIPS/src" "$PLATES"

# ---------- Music: "Driving Ambition" by Arulo — Mixkit Stock Music Free License ----------
if [ ! -s "$SONG_DIR/audio.mp3" ]; then
  echo "↓ music"
  curl -sSfL -A "$UA" -o "$SONG_DIR/audio.mp3" https://assets.mixkit.co/music/614/614.mp3
fi

# ---------- Footage: Mixkit Stock Video Free License (boxing gym series) ----------
CLIP_IDS="40964 40255 40270 40253 40264 40968 40967 40948 45874 40276 40969 40962 40265 40256 40957 40961"
for id in $CLIP_IDS; do
  f="$CLIPS/src/$id.mp4"
  if [ ! -s "$f" ]; then
    echo "↓ clip $id"
    curl -sSfL -A "$UA" -o "$f" "https://assets.mixkit.co/videos/$id/$id-1080.mp4" ||
      curl -sSfL -A "$UA" -o "$f" "https://assets.mixkit.co/videos/$id/$id-720.mp4"
  fi
done

# 2-colour palette for 1-bit ordered (Bayer) dithering
PAL=$(mktemp --suffix=.png)
# (paletteuse needs a 16x16 = 256-entry palette; duplicates are fine)
ffmpeg -loglevel error -y -f lavfi -i "color=c=black:s=8x16" -f lavfi -i "color=c=white:s=8x16" \
  -filter_complex "[0:v][1:v]hstack=inputs=2,format=rgb24" -frames:v 1 "$PAL"

for id in $CLIP_IDS; do
  src="$CLIPS/src/$id.mp4"
  # landscape vs portrait source → always fill 1920x1080 (portrait gets a centred crop)
  FIT="scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080"
  # Monochrome grade: lifted-black-free, punchy S-curve, slight sharpen
  if [ ! -s "$CLIPS/${id}_bw.mp4" ]; then
    echo "◐ grade $id"
    ffmpeg -loglevel error -y -i "$src" -an -vf "$FIT,format=gray,curves=m='0/0 0.18/0.06 0.5/0.5 0.82/0.95 1/1',unsharp=5:5:0.6,format=yuv420p" \
      -c:v libx264 -crf 17 -preset slow -r 24 "$CLIPS/${id}_bw.mp4"
  fi
  # 1-bit Bayer dither at 1/3 resolution, nearest-neighbour upscaled (chunky print dots)
  if [ ! -s "$CLIPS/${id}_dith.mp4" ]; then
    echo "▦ dither $id"
    ffmpeg -loglevel error -y -i "$src" -i "$PAL" -an -filter_complex \
      "[0:v]$FIT,scale=640:360:flags=area,format=gray,curves=m='0/0 0.25/0.12 0.6/0.7 1/1',format=rgb24[v];[v][1:v]paletteuse=dither=bayer:bayer_scale=2[d];[d]scale=1920:1080:flags=neighbor,format=yuv420p" \
      -c:v libx264 -crf 14 -preset slow -r 24 "$CLIPS/${id}_dith.mp4"
  fi
done
rm -f "$PAL"

# ---------- Generated plates ----------
# Film grain: 4 s loop at 24 fps, mid-grey based (use with mix-blend-mode: overlay / soft-light)
if [ ! -s "$PLATES/grain.mp4" ]; then
  echo "✶ grain"
  ffmpeg -loglevel error -y -f lavfi -i "color=c=0x808080:s=960x540:r=24:d=4" \
    -vf "noise=alls=38:allf=t,gblur=sigma=0.55,scale=1920:1080:flags=bicubic,format=yuv420p" \
    -c:v libx264 -crf 20 -preset slow "$PLATES/grain.mp4"
fi
# Paper: low-frequency mottling + fine fibre noise, neutral grey (multiply onto any paper colour)
if [ ! -s "$PLATES/paper.png" ]; then
  echo "▤ paper"
  ffmpeg -loglevel error -y -f lavfi -i "color=c=0xF4F4F4:s=1920x1080" -f lavfi -i "color=c=0x808080:s=240x135" \
    -filter_complex "[1:v]noise=alls=60:allf=0,gblur=sigma=6,scale=1920:1080:flags=bicubic[m];[0:v]noise=alls=10:allf=0,gblur=sigma=0.6[f];[f][m]blend=all_mode=softlight:all_opacity=0.55,format=gray" \
    -frames:v 1 "$PLATES/paper.png"
fi

# ---------- Sync data ----------
if [ ! -s "$SONG_DIR/analysis.json" ]; then
  node scripts/analyze.mjs driving-ambition --bpm 139.99
fi
echo "✔ assets ready"
