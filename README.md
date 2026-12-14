# 장사각 (JANGSAGAK)

소상공인과 예비 창업자를 위한 공공데이터 기반 수출입·시장·상권 분석 서비스.

운영 사이트: https://www.jangsagak.com/ (Cloudflare Pages 프로젝트 `jangsagak`, 직접 업로드 배포)

## 저장소 상태 (2026-12-15)
**운영 중인 사이트의 원본 소스(화면 파일, `/api/` 서버 코드)는 아직 이 저장소에 없다.** 운영 배포는 Git과 연결되어 있지 않고, 직접 업로드한 배포본은 Cloudflare에서 소스를 내려받을 수 없다. 원본 폴더(작업 PC)를 찾는 대로 등록한다. 자세한 점검 결과는 [`docs/status-2026-12-11.md`](docs/status-2026-12-11.md).

## 폴더 구조
| 경로 | 내용 |
|---|---|
| `prototype/hs-chat/` | 대화형 HS코드 찾기 시제품(화면·검색 로직·품목 데이터). 운영 사이트와 별개이며 아직 배포되지 않았다. |
| `data/hsk/` | 관세청 HSK 공식 품목표 원본(엑셀, 2026-01-01 기준). 출처는 [`data/hsk/README.md`](data/hsk/README.md). |
| `tools/build_hs_data.py` | 공식 엑셀 → `prototype/hs-chat/hs-data.json` 변환 스크립트(결과가 재현됨). |
| `tests/search-smoke.js` | 대표 상품 20종의 검색 결과를 눈으로 확인하는 점검 스크립트(`node tests/search-smoke.js`). |
| `docs/` | 점검 기록과 시제품 설계 메모. |
| `.github/workflows/deploy-pages.yml` | 테스트 배포(`github-preview` 브랜치)용 수동 워크플로. 원본 검증 전에는 실행되지 않도록 잠겨 있다. |

## 원칙
- 기존 운영 환경과 도메인을 유지한다.
- 원본 프론트엔드·서버 코드, 데이터, 배포 설정을 확보해 등록한 뒤에만 이 저장소에서 배포한다.
- 인증키, 토큰, 비밀번호, 개인정보는 공개 저장소에 올리지 않는다. (운영 환경변수: `CUSTOMS_SERVICE_KEY`, `KAKAO_REST_API_KEY`는 Cloudflare 비밀값, `KAKAO_JS_APP_KEY`는 일반 변수)
- 테스트 환경 검증 전에는 운영 배포를 연결하지 않는다.
- 원본 전체를 검증한 뒤 `v1.0-baseline` 태그를 만든다.

## 해야 할 일
1. 원본 소스 복구 후 등록(화면 파일, `functions/api/`, D1 스키마 `trade_cache`).
2. 이용약관·개인정보처리방침·푸터 추가.
3. 대화형 HS코드 찾기를 운영 사이트의 「내 제품 준비」에 통합.
4. 국세청 사업자 현황(`/district-tax.json`, 현재 2026-09 기준) 최신 월로 갱신.
