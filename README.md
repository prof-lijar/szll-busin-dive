# DIVE BUSAN x SZLL Way

An urban mobility accessibility dashboard and dynamic traffic replay simulation for transportation-vulnerable tourists in Songjeong-dong, Busan.

The app visualizes **dynamic mobility demand** (special transit "Duribal" taxi drop-offs) alongside **static barrier-free infrastructure** (accessible toilets, parking, elevators, charging stations, accessible stores, accessible restaurants) to identify accessibility blind spots.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TailwindCSS, Leaflet / React-Leaflet, PWA (Progressive Web App).
- **Backend**: FastAPI (Python 3.11), SQLAlchemy 2.0 ORM, Pydantic v2.
- **Database**: PostgreSQL 15 (Docker container `szll_db`).
- **Data Ingestion**: Python 3.11, Pandas, OpenPyXL.
- **Orchestration**: Docker Compose.

---

## 📁 Monorepo Structure

```text
/
├── docker-compose.yml          # Container orchestration (szll_db, szll_backend, szll_frontend)
├── .env.example                # Global environment template
├── .env.development            # Local development environment configuration
├── .env.production             # Hardened production template
├── db_backup/                  # Pre-processed database dump for team deployment
│   └── backup.sql              # Clean SQL database dump (1,264 trips & 364 POIs)
├── backend/                    # FastAPI modular backend application
│   ├── app/
│   │   ├── main.py             # FastAPI entrypoint
│   │   ├── core/config.py     # Environment loader & security validation
│   │   ├── db/                 # DB Session & Base
│   │   └── modules/            # Feature-isolated domains (infrastructure, trips)
│   └── docs/agent_workflow/    # Backend AI Agent guidelines
├── frontend/                   # React + TailwindCSS + PWA frontend
│   ├── src/                    # Dashboard UI (Header, MapView, Timeline, Stats)
│   └── docs/agent_workflow/    # Frontend AI Agent guidelines
├── scripts/                    # Data ingestion scripts
│   └── seed_db.py              # Ingests raw Excel datasets into PostgreSQL
└── datasets/                   # Raw Excel dataset files (Ignored in Git)
```

---

## 🚀 Quick Start & Database Import Workflow

### 1. Start Docker Containers
Run all containers in background mode:
```bash
docker-compose up -d --build
```

### 2. Import Database Backup (Team Members)
> 💡 **Note**: Team members do **NOT** need to process or seed raw Excel datasets. The raw `/datasets` folder is ignored by git. Simply import the pre-processed SQL dump from `db_backup/backup.sql`.

#### Option A: Docker Compose Import
```bash
docker exec -i szll_db psql -U postgres -d accessibility_db < db_backup/backup.sql
```

#### Option B: Windows CMD / PowerShell Import
```powershell
cmd /c "docker exec -i szll_db psql -U postgres -d accessibility_db < db_backup\backup.sql"
```

### 3. Service Access Points
- 🎨 **Frontend Web App**: [http://localhost:4000](http://localhost:4000) (Proxies `/api` -> `http://localhost:5000`)
- ⚡ **Backend API Docs (Swagger UI)**: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)
- 🗄️ **PostgreSQL DB**: `localhost:5001` (`user: postgres`, `password: postgres`, `db: accessibility_db`)

---

## 🛠️ Data Processing & Ingestion (Data Lead Admin Only)

If data leads update raw Excel datasets locally:

```bash
# 1. Parse raw Excel datasets into PostgreSQL
python scripts/seed_db.py

# 2. Re-export updated database dump for team distribution
cmd /c "docker exec -i szll_db pg_dump -U postgres -d accessibility_db > db_backup\backup.sql"
```

---

## 💻 Manual Local Development (Hybrid Setup)

If developing backend or frontend code locally on your host machine:

### 1. Start Only PostgreSQL Database Container (Port 5001)
```bash
docker-compose up -d db
```

### 2. Import Database Dump
```bash
docker exec -i szll_db psql -U postgres -d accessibility_db < db_backup/backup.sql
```

### 3. Run Backend (Port 5000)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 5000
```

### 4. Run Frontend (Port 4000)
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Environment & Security Settings

- Development settings are controlled by `.env.development`.
- Production deployment should copy `.env.production` to `.env.production.local` (automatically ignored by `.gitignore`).

---

## 🤖 AI Agent Engineering Workflows

- [Backend AI Agent Workflow](./backend/docs/agent_workflow/ai_agent_rules.md)
- [Frontend AI Agent Workflow](./frontend/docs/agent_workflow/ai_agent_rules.md)
- [Frontend Design System Specs](./frontend/docs/agent_workflow/design.md)
