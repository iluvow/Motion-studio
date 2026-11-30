# Motion-studio — 대체역사 동아시아 아틀라스

- `atlas/index.html` — 지구본 아틀라스 (타임라인 1945–2050, 나라 패널, 한국 도시 레이어, 연표→전선 지도 링크)
- `atlas/war.html` — 일본전쟁(1949–1974) 전선 애니메이션. `?t=1966.88` 처럼 시점을 지정해 열 수 있음
- `atlas/build_war.mjs` — `war_geo.json` 생성 (`npm i shapefile topojson-client topojson-server topojson-simplify jpn-atlas` 후 `GEO_DEPS=<설치 폴더>/ node build_war.mjs`)
- `model/` — 인구 모델. `python3 gen_data.py` → `atlas/data.json` (규슈·시코쿠 붕괴 설정은 `cfg2.py`에 통합)
- 로컬 확인: `cd atlas && python3 -m http.server`
- 설정 문서: `클로드코드_통합의뢰서.md`, `일본전쟁_상세설정_v3.md`
