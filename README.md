# 🌍 세계사 아틀라스

승윤이를 위한 인터랙티브 세계사 학습 앱입니다.

- **🗺️ 세계지도**: 확대·축소(휠·핀치·버튼·더블클릭)와 드래그 이동이 되는 세계지도. 나라를 누르면 국기·인구·면적·수도·대륙 기본 정보와 기원부터 현재까지의 역사가 장면별 애니메이션 + 자막으로 재생됩니다.
- **📜 세계사**: 고대 4대 문명부터 현대까지 큰 사건을 시대순 타임라인으로 정리. 시대·지역 필터와 장면별 애니메이션 + 자막.
- **🔍 통합 검색**: 나라(한글·영문·수도), 세계사 이슈, 인물·키워드로 검색.

수록 내용: 195개국(UN 회원국 193개국 + 바티칸·팔레스타인) 기본 정보와 국가별 역사 장면 745개, 세계사 이슈 56개(장면 238개), 동영상 대신 장면마다 다른 애니메이션 아트 33종. 세계사 이슈 56개 전체와 주요 37개국(한국·미국·중국·일본 등)은 장면마다 배경·전개·의의를 담은 4~5문장(약 260자) 심화 설명으로 보강했습니다.

모든 데이터·지도·국기·글꼴이 저장소 안에 들어 있어 인터넷 없이도 동작합니다.

## 여는 방법
- GitHub Pages: https://jmkimfam-hub.github.io/world-history-atlas/
- 피클 미니앱: `pickle://mini-app?id=...`

## 폴더 구성
- `index.html`, `css/style.css`, `js/app.js` — 화면·지도·검색·재생기
- `js/art.js` — 장면 애니메이션 SVG 아트 33종
- `js/data-countries.js`, `js/data-issues.js` — 195개국·세계사 이슈 데이터
- `js/data-world.js` — 세계 지도 경계(TopoJSON, Natural Earth 1:50m)
- `flags/` — 195개국 국기 SVG (flag-icons, MIT)
- `fonts/` — Pretendard, Jua (OFL)
- `js/d3-array.min.js`, `js/d3-geo.min.js`, `js/topojson-client.min.js` — 지도 투영 (ISC/BSD)

기초 통계: 국가 이름·수도·면적은 mledoze/countries, 인구는 세계은행(World Bank) 2024년 자료를 바탕으로 했습니다.
