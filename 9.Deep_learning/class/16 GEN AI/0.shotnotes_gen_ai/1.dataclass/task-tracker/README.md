# Student Task Tracker

A small teaching project that combines Python, FastAPI, Pydantic, SQLAlchemy, PostgreSQL, Streamlit, Docker Compose, and pytest.

## What it does

- **Streamlit frontend:** create tasks, see saved tasks, mark tasks complete, and delete tasks.
- **FastAPI backend:** provides validated REST endpoints and interactive API docs.
- **PostgreSQL database:** stores tasks persistently in a Docker volume.
- **pytest tests:** exercise API behavior using a temporary SQLite database.

## Requirements

- Docker Desktop with Docker Compose v2.
- Optional for running tests outside Docker: Python 3.10 or later.

## Run the full stack

From this directory, copy the example development environment file and start the services:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open:

- Streamlit UI: <http://localhost:8501>
- FastAPI docs: <http://localhost:8000/docs>
- API health: <http://localhost:8000/health>

The Compose setup waits for PostgreSQL to pass its health check before starting the API, then waits for the API before starting Streamlit. PostgreSQL data is kept in the named `postgres_data` volume, including when containers are recreated.

Stop the services with `Ctrl+C`, then run:

```powershell
docker compose down
```

To delete the local database contents as well, run `docker compose down -v`. This is destructive and removes the database volume.

## Run tests locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install ".[test]"
python -m pytest
```

The tests use an in-memory SQLite database and do not require Docker or PostgreSQL.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Check API and database connectivity |
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks` | List tasks |
| `GET` | `/tasks/{task_id}` | Get one task |
| `PATCH` | `/tasks/{task_id}` | Update its completion state |
| `DELETE` | `/tasks/{task_id}` | Delete a task |

## Configuration and security notes

- `.env.example` contains **local development credentials only**. Never reuse them in production.
- `.env` is ignored by Git. Do not commit credentials or add secrets to the Docker image.
- For deployment, use the platform's secret manager, strong database credentials, TLS, and restricted network access.
- The example calls `create_all()` at API startup to keep the practical self-contained. Use a migration tool such as Alembic for schema changes in a production application.

## Suggested student extensions

1. Add task title editing and filtering.
2. Add pagination and ordering.
3. Add database migrations and additional integration tests.
4. Deploy the API and frontend as separate services and configure the frontend's `TASK_API_URL`.
