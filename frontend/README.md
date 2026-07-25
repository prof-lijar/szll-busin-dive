# SZLL Way Frontend

부산 접근성 격차 대시보드의 React 프론트엔드입니다.  
모노레포 전체 안내(Docker, DB, 백엔드)는 루트 [`../README.md`](../README.md)를 보세요.

## Tech stack

- React 18 + Vite 5
- Tailwind CSS 3
- Leaflet / react-leaflet
- lucide-react (아이콘)
- 커스텀 해시/경로 라우터 (`src/components/router`)

## Requirements

- Node.js 18+ (권장 20+)
- npm

백엔드 API를 쓰려면 루트에서 backend(`127.0.0.1:5000`)가 떠 있어야 합니다.  
로컬 개발 시 Vite가 `/api`를 `http://127.0.0.1:5000`으로 프록시합니다.

> **macOS note:** AirPlay Receiver도 포트 5000을 씁니다. `localhost:5000`은 AirTunes(403)로 갈 수 있으니 프록시는 `127.0.0.1`을 사용합니다. 충돌 시 시스템 설정 → 일반 → AirPlay Receiver를 끄거나 백엔드 포트를 바꾸세요.

## Install

```bash
cd frontend
npm install
```

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | 개발 서버 (`http://localhost:4000`, host `0.0.0.0`) |
| `npm run build` | 프로덕션 빌드 → `dist/` |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint |

```bash
npm run dev
```

브라우저: [http://localhost:4000](http://localhost:4000)

## Main routes

| Path | 화면 |
|------|------|
| `/` | → `/dashboard/map` |
| `/dashboard/map` | **접근** — 접근성 사각지대 250m 격자 |
| `/dashboard/priorities` | 우선순위 (준비 중) |
| `/citizen` | **맵** — 편의시설·지역 필터 Leaflet 맵 |
| `/verify` | 현장 검증 입력 UI |

## Project layout

```text
frontend/
├── src/
│   ├── api/              # 지도 격자 API (현재 mock)
│   ├── components/       # UI · 맵 · 시민(맵) · 검증
│   ├── data/             # mock 데이터
│   ├── i18n/             # KO / EN
│   ├── layouts/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

## Env / proxy

`vite.config.js`:

- Dev port: **4000**
- Proxy: `/api` → `VITE_BACKEND_TARGET` 또는 `http://127.0.0.1:5000` (not `localhost` — macOS AirPlay)

## Notes

- 격자·장소 데이터는 대부분 mock입니다. API 연동 지점은 `src/api/mapGridApi.js`입니다.
- 언어는 UI에서 KO/EN 전환 가능하며 `localStorage` 키 `szll-locale`에 저장됩니다.
