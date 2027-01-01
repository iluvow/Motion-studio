# 가사 영상 제작 틀 (4:3)
- page.html : 화면 틀. `step(t)`로 한 프레임을 그림. 설정은 data.js의 `CFG` (글꼴, 배경색, 자리 바꾸는 시각 `SW`)
- r.js      : `E=길이 node r.js page.html 시작 간격 fps 출력폴더 [시각,...]`  (2K는 DSF=1.4222)
- mk.py     : sync.json + 음원 → data.js, g*.html
- al.py     : 보컬 단어 정렬 / asr.py : 음성 인식 / gap.js : 글자-CD 간격 검사
- build_disc.py 커버 → cd/disc.png, cd/rim.png + case.png = CD 케이스
- cam.json  : 이전 작품에서 추적한 카메라 흔들림

곡마다 필요한 것: full.wav(demucs로 보컬 분리), sync.json, cd/disc.png
