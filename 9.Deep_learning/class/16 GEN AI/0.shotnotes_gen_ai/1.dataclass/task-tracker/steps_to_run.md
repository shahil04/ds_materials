# Steps to Run the Task Tracker

These instructions use Docker Compose to start PostgreSQL, the FastAPI backend, and the Streamlit frontend together.

## Requirements

- Install and start Docker Desktop.
- Use PowerShell from the `task-tracker` project directory.

## Start the application

1. In VS Code, open the `task-tracker` folder or change to it in PowerShell:

   ```powershell
   Set-Location 'C:\path\to\1.dataclass\task-tracker'
   ```

2. Create your local environment file from the example:

   ```powershell
   Copy-Item .env.example .env
   ```

   The example credentials are for local learning only. Do not use them in a public deployment.

3. Build the application images and start all services:

   ```powershell
   docker compose up --build
   ```

   The API starts after PostgreSQL reports healthy, and Streamlit starts after the API reports healthy. Keep this terminal open to see service logs.

4. Open these addresses in a browser:

   - Streamlit frontend: <http://localhost:8501>
   - FastAPI interactive documentation: <http://localhost:8000/docs>
   - API and database health check: <http://localhost:8000/health>

5. In Streamlit, create a task, mark it complete, and delete it. Use `/docs` to inspect the HTTP requests and responses.

## Run the tests

Open another PowerShell terminal in the project folder and run:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install ".[test]"
python -m pytest
```

The tests use a temporary SQLite database, so they do not need the Compose PostgreSQL service.

## Stop the application

Press `Ctrl+C` in the terminal running Docker Compose, then run:

```powershell
docker compose down
```

This stops and removes the containers but preserves PostgreSQL data in its named volume. Removing that volume with `docker compose down -v` permanently deletes the locally stored tasks.

## Troubleshooting

- **Docker daemon unavailable:** Start Docker Desktop, wait until its engine is ready, then retry `docker compose up --build`.
- **Port already in use:** Stop the other service using port `8501` or `8000`, then run Compose again.
- **Services are still starting:** Check the Compose terminal logs; the API waits for PostgreSQL and the frontend waits for the API.
- **API connection error in Streamlit:** Confirm all services are running. Inside Compose, the frontend reaches the backend at `http://api:8000`; do not change this to `localhost`.
