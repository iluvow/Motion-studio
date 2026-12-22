# Motion-studio

## musical-intro
Remotion 뮤지컬 등장인물 소개 영상 (1280x720, 60fps, 약 46초).

```sh
cd musical-intro
npm install
npm run dev     # Remotion Studio
npm run render  # out/final.mp4 (ffmpeg 필요)
```

`public/` 에 직접 넣는 파일 (git 제외):

- `reference.mp4` : 배경 음악
- `cast.json` : 제목과 배우 이름 (`cast.example.json` 형식)
- `배역명.jpg` : 캐릭터 원본 그림 (예: `돌로레스.jpg`)
- `배우이름.jpg` : 배우 사진
