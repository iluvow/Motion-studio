#!/bin/bash
cd /home/user/Motion-studio/demo
B=/opt/pw-browsers/chromium; F="--browser-executable=$B --chrome-mode=chrome-for-testing --gl=swangle --concurrency=4 --crf=20"
npx remotion render src/index.ts Bitter11 out/bitter-11.mp4 $F 2>&1 | tail -1
npx remotion render src/index.ts Bitter11 out/bitter-11-silent.mp4 --props='{"variant":"bitter","silent":true,"cover":true}' $F 2>&1 | tail -1
npx remotion render src/index.ts BitterV out/bitter-V.mp4 $F 2>&1 | tail -1
npx remotion render src/index.ts Bitter11 out/bitter-11-nocover.mp4 --props='{"variant":"bitter","silent":false,"cover":false}' $F 2>&1 | tail -1
echo ALLDONE
