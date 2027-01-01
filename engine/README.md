# 가사 영상 제작 틀 (4:3)
- page.html : 화면 틀. `step(t)`로 한 프레임을 그림. 설정은 data.js의 `CFG` (글꼴, 배경색, 자리 바꾸는 시각 `SW`)
- r.js      : `E=길이 node r.js page.html 시작 간격 fps 출력폴더 [시각,...]`  (2K는 DSF=1.4222)
- mk.py     : sync.json + 음원 → data.js, g*.html
- al.py     : 보컬 단어 정렬 / asr.py : 음성 인식 / gap.js : 글자-CD 간격 검사
- build_disc.py 커버 → cd/disc.png, cd/rim.png + case.png = CD 케이스
- loop.json : 참고 영상에서 잰 카메라 한 바퀴(위치·크기·기울기). 가사와 CD가 함께 가까워졌다 멀어지고 기울기만 따로. 세기 `AMP`, 주기 `TC`
- analysis/ : 케이스 틀 추적과 움직임 비교 도구

곡마다 필요한 것: full.wav(demucs로 보컬 분리), sync.json, cd/disc.png
