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
- (선택) Docker Desktop — 백엔드·DB까지 같이 띄울 때

백엔드 API를 쓰려면 backend(`:5000`)가 떠 있어야 합니다.  
로컬 개발 시 Vite가 `/api`를 `http://localhost:5000`으로 프록시합니다.  
백엔드가 없으면 맵은 mock 데이터로 동작합니다.

---

## Install (프론트만)

```bat
cd c:\Users\epslk\Desktop\szll_way\frontend
npm install
npm run dev
```

브라우저: [http://localhost:4000](http://localhost:4000)

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | 개발 서버 (`http://localhost:4000`, host `0.0.0.0`) |
| `npm run build` | 프로덕션 빌드 → `dist/` |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint |

---

## Docker (모노레포 전체)

루트에 `.env.development`가 있어야 합니다. (`docker-compose.yml`이 이 파일을 읽음)

### 실행한 명령 (정리)

```bat
cd c:\Users\epslk\Desktop\szll_way
docker compose up -d --build
```

의미:

| 부분 | 설명 |
|------|------|
| `docker compose` | Docker Compose v2 (띄어쓰기). 예전은 `docker-compose` |
| `up` | 컨테이너 기동 |
| `-d` | 백그라운드 실행 |
| `--build` | 이미지 다시 빌드 후 기동 |

기동되는 서비스:

| 컨테이너 | 포트 | 역할 |
|----------|------|------|
| `szll_db` | `5001` → 5432 | PostgreSQL |
| `szll_backend` | `5000` | FastAPI |
| `szll_frontend` | `4000` | Vite 프론트 |

확인:

- 프론트: [http://localhost:4000](http://localhost:4000)
- API 문서: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)
- 헬스: [http://localhost:5000/health](http://localhost:5000/health)

상태 / 중지:

```bat
cd c:\Users\epslk\Desktop\szll_way
docker compose ps
docker compose down
```

### Windows에서 `docker`를 못 찾을 때

Docker Desktop은 켜져 있는데 CMD에 `docker`가 없다고 나오면, **새 터미널**을 열거나 PATH에 아래를 넣으세요.

```bat
C:\Program Files\Docker\Docker\resources\bin
```

또는 한 세션만:

```bat
set PATH=C:\Program Files\Docker\Docker\resources\bin;%PATH%
cd c:\Users\epslk\Desktop\szll_way
docker compose up -d --build
```

> 참고: DB에 `db_backup/backup.sql`을 넣는 작업은 백엔드/데이터 담당 영역입니다. 프론트 README에서는 다루지 않습니다.

---

## Main routes

| Path | 화면 |
|------|------|
| `/szll-app` | 모바일 사용자 앱 (있을 경우) |
| `/` | → `/dashboard/map` |
| `/dashboard/map` | **접근** — 접근성 사각지대 250m 격자 |
| `/dashboard/priorities` | 우선순위 (준비 중) |
| `/citizen` | **맵** — 편의시설·지역 필터 Leaflet 맵 |
| `/verify` | 현장 검증 입력 UI |

## Project layout

```text
frontend/
├── src/
│   ├── api/              # mapGridApi(mock) · placesApi(백엔드 연동)
│   ├── components/       # UI · 맵 · 시민(맵) · 검증
│   ├── data/             # mock 데이터 (API 실패 시 폴백)
│   ├── i18n/             # KO / EN
│   ├── layouts/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

## Env / proxy

루트 `.env.development` 예시:

- `VITE_API_URL=http://localhost:5000/`
- `VITE_BACKEND_TARGET=http://localhost:5000/`

`vite.config.js`:

- Dev port: **4000**
- Proxy: `/api` → `VITE_BACKEND_TARGET` 또는 `http://localhost:5000`

맵 페이지는 `GET /api/infrastructure`, `GET /api/trips/replay`를 호출합니다.

## Notes

- 격자 맵(`mapGridApi`)은 아직 mock입니다.
- 언어는 UI에서 KO/EN 전환 가능하며 `localStorage` 키 `szll-locale`에 저장됩니다.
