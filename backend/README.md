# RecipeShare FastAPI Backend

Implements the REST API (`/api/v1`) and Supabase PostgreSQL migrations defined in `doc/`.

## Setup Virtual Environment (`venv`)

Using a dedicated virtual environment keeps dependencies isolated from your global Python installation.

### Windows (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### macOS / Linux
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Local Development

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Open interactive OpenAPI docs at `http://localhost:8000/docs`.

## Running Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

## Database Migrations (Supabase)

Run the SQL scripts in `backend/migrations/` in order against your Supabase PostgreSQL instance:

1. `001_initial_schema.sql`
2. `002_rls_and_storage.sql`
