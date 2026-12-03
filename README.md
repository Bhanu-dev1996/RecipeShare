# RecipeShare

Full-stack culinary community application organized into separate `frontend/` and `backend/` folders, with planning documentation in `doc/`.

## Workspace Structure

```text
RecipeShare/
├── frontend/     # Next.js web SPA (UI, Supabase Auth/Storage client, API integration)
├── backend/      # Python FastAPI REST API (/api/v1) & Supabase SQL migrations
└── doc/          # Product, UX, schema, API, and architecture documentation
```

## Running Locally

### 1. Backend (`backend/`)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm run dev
```

Open http://localhost:3000 (frontend) and http://localhost:8000/docs (FastAPI OpenAPI docs).
