# GEN AI Software Engineering Lessons: Complete Notebook Guide

This guide is the index and practical companion for the lessons in `1.dataclass/`. It describes what each lesson currently covers, identifies files students can create, and connects the topics through one small Task Tracker API.

> **Notebook status:** Some lesson files currently contain only an outline, are empty, or are unfinished. The descriptions below distinguish existing lesson material from suggested student practicals; the suggested exercises are not claims about existing notebook cells.

## Learning outcomes

By the end of the sequence, students should be able to:

- Explain object-oriented programming, data validation, synchronous and asynchronous execution.
- Create and test Python code in an isolated environment.
- Understand HTTP and JSON, and build a documented REST API.
- Build a simple interactive frontend with Streamlit that consumes the API.
- Persist application data in PostgreSQL.
- Use Git and GitHub to collaborate and review changes.
- Use AI coding assistants responsibly, checking generated changes themselves.
- Package an application with Docker, configure it safely, and deploy it.
- Describe and apply the software development lifecycle (SDLC).

## Lesson file index

| File | Topic | What the file currently contains | Student practice |
|---|---|---|---|
| [`0.oop.ipynb`](./0.oop.ipynb) | Object-oriented programming | A few short code cells; one cell is unfinished, so the notebook needs repair before it can run top to bottom. | Define a `Task` class with attributes and methods; create and inspect a few instances. |
| [`1.Pydantic.ipynb`](./1.Pydantic.ipynb) | Pydantic data validation | Empty file. | Create input and output models, validate valid and invalid task data. |
| [`2.synchronous_asynchronous_execution.ipynb`](./2.synchronous_asynchronous_execution.ipynb) | Sync and async execution | A short learning objective and an empty code cell. | Compare sequential work with concurrent asynchronous I/O. |
| [`3.uv_Env.md`](./3.uv_Env.md) | Python environment and `uv` | Empty file. | Create a project environment, install dependencies, and run tests. |
| [`4.unit_testing.py`](./4.unit_testing.py) | Unit tests and debugging | A discount-function example, pytest examples, and a description of diagnosing a failing assertion. | Run and extend the tests; add tests for invalid discount values. |
| [`5.web_http_terms.py`](./5.web_http_terms.py) | HTTP, REST, and JSON | A topic outline covering requests, methods, status codes, headers, JSON, authentication, and API tools. | Make requests to the local Task API and inspect status codes and JSON responses. |
| [`6.BuildingAPIswithFastAPI.ipynb`](./6.BuildingAPIswithFastAPI.ipynb) | FastAPI | A topic outline covering routes, Pydantic, dependency injection, errors, docs, async, config, and tests. | Implement and test task CRUD endpoints. |
| [`7.Data_&_Persistence_postgres_sql.ipynb`](./7.Data_&_Persistence_postgres_sql.ipynb) | PostgreSQL and persistence | A topic outline covering relational modeling, SQL CRUD, indexes, app connections, and credentials. | Store tasks in PostgreSQL so they survive a service restart. |
| [`8.git_github.ipynb`](./8.git_github.ipynb) | Git and GitHub | A topic outline covering branches, commits, pull requests, conflicts, `.gitignore`, README files, and review. | Deliver the practical through a feature branch and reviewed pull request. |
| [`9.ai_assistant_use_in_software_development.ipynb`](./9.ai_assistant_use_in_software_development.ipynb) | AI-assisted development | A topic outline on context, specifications, planning, agent workflows, tools, hooks, and verification. | Ask an assistant for a bounded change, review its diff, run checks, and record one mistake it made. |
| [`10.docker.ipynb`](./10.docker.ipynb) | Containers, deployment, and capstone | A topic outline for Docker, deployment, production configuration, and a full REST-service capstone. | Containerize, deploy, and verify the Task API. |

## Practical project: Task Tracker API and Streamlit UI

Build the same small application across the lessons rather than starting an unrelated example in each notebook. It will manage tasks with an ID, title, completion state, and optional description.

The complete runnable version, including PostgreSQL, Docker Compose, tests, and Streamlit, is in [`task-tracker/`](./task-tracker/). Start with its [README](./task-tracker/README.md) for an overview or [step-by-step run instructions](./task-tracker/steps_to_run.md) to launch the full stack. The incremental examples below introduce the concepts before students inspect the complete implementation.

### Suggested project files

Create these files as the practical grows; not every file is needed in the first lesson.

```text
task-tracker/
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── compose.yaml
├── README.md
├── frontend.py
├── pyproject.toml
├── src/
│   └── task_tracker/
│       ├── __init__.py
│       ├── database.py
│       ├── main.py
│       ├── models.py
│       └── schemas.py
└── tests/
    └── test_api.py
```

Build the project incrementally as lessons introduce each concept; an early OOP exercise can use a small `test_models.py`, while the complete starter project includes API integration tests in `tests/test_api.py`.

### 1. OOP: represent a task

Create `src/task_tracker/models.py`:

```python
from dataclasses import dataclass


@dataclass
class Task:
    id: int
    title: str
    completed: bool = False
    description: str | None = None

    def mark_complete(self) -> None:
        self.completed = True
```

In a notebook cell or Python shell, create a task, print it, call `mark_complete()`, and print it again. Discuss how the class groups related state and behavior. Avoid naming a function or variable `print`; that would shadow Python's built-in `print()` function.

### 2. Pydantic: validate data at the boundary

Create `src/task_tracker/schemas.py`:

```python
from pydantic import BaseModel, ConfigDict, Field


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str | None = None


class TaskRead(TaskCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    completed: bool
```

Try creating `TaskCreate(title="Prepare demo")`, then try an empty title and a title longer than 120 characters. Observe that invalid input raises a validation error rather than silently entering the application.

### 3. `uv`: create and use an isolated environment

From the project directory, create the project and install the first dependencies:

```powershell
uv init --package --name task-tracker
uv add fastapi "uvicorn[standard]" pydantic
uv add --dev pytest httpx
uv run python --version
uv run pytest
```

Keep the generated `pyproject.toml` and lock file under version control. Do not commit the virtual environment folder. Add appropriate exclusions to `.gitignore`.

### 4. Unit testing: test behavior, including edge cases

Create `tests/test_models.py`:

```python
from task_tracker.models import Task


def test_task_starts_incomplete() -> None:
    task = Task(id=1, title="Write tests")
    assert task.completed is False


def test_mark_complete_changes_state() -> None:
    task = Task(id=1, title="Write tests")
    task.mark_complete()
    assert task.completed is True
```

Run `uv run pytest`. Add a test for any new behavior before or alongside implementing it. When a test fails, read the assertion and traceback, inspect the relevant values, correct the behavior, and run the test again.

### 5. HTTP and JSON: inspect the API contract

When the API is running, try these requests from PowerShell:

```powershell
curl.exe -i http://127.0.0.1:8000/health
curl.exe -i http://127.0.0.1:8000/tasks
curl.exe -i -X POST http://127.0.0.1:8000/tasks `
  -H "Content-Type: application/json" `
  -d '{"title":"Prepare the practical"}'
```

For each request, identify the method, URL, headers, optional JSON body, response status, and response JSON. Compare a successful create response with a validation error. Do not put passwords, API keys, or other secrets in URLs.

### 6. FastAPI: add routes and test them

Create an initial `src/task_tracker/main.py`:

```python
from fastapi import FastAPI, HTTPException, status

from task_tracker.schemas import TaskCreate, TaskRead

app = FastAPI(title="Task Tracker API")
tasks: dict[int, TaskRead] = {}
next_id = 1


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post(
    "/tasks",
    response_model=TaskRead,
    status_code=status.HTTP_201_CREATED,
)
def create_task(data: TaskCreate) -> TaskRead:
    global next_id
    task = TaskRead(
        id=next_id,
        title=data.title,
        description=data.description,
        completed=False,
    )
    tasks[next_id] = task
    next_id += 1
    return task


@app.get("/tasks", response_model=list[TaskRead])
def list_tasks() -> list[TaskRead]:
    return list(tasks.values())


@app.get("/tasks/{task_id}", response_model=TaskRead)
def get_task(task_id: int) -> TaskRead:
    task = tasks.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task
```

Run the app:

```powershell
uv run uvicorn task_tracker.main:app --reload --app-dir src
```

Open `http://127.0.0.1:8000/docs` to explore the generated OpenAPI interface. This first version uses in-memory storage, so its tasks disappear when the process restarts; that is intentional for the first API lesson.

Create `tests/test_api.py`:

```python
from fastapi.testclient import TestClient

from task_tracker.main import app

client = TestClient(app)


def test_health_check() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_task_returns_created_task() -> None:
    response = client.post("/tasks", json={"title": "Check the API"})
    assert response.status_code == 201
    assert response.json()["title"] == "Check the API"
    assert response.json()["completed"] is False


def test_create_task_rejects_empty_title() -> None:
    response = client.post("/tasks", json={"title": ""})
    assert response.status_code == 422
```

Students should add update and delete endpoints, and tests for a missing task, before moving on.

For the Streamlit actions below, add a completion schema in `schemas.py`:

```python
class TaskUpdate(BaseModel):
    completed: bool
```

Then add these routes to `main.py` (and import `TaskUpdate` and `Response`):

```python
@app.patch("/tasks/{task_id}", response_model=TaskRead)
def update_task(task_id: int, data: TaskUpdate) -> TaskRead:
    task = tasks.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    updated = task.model_copy(update={"completed": data.completed})
    tasks[task_id] = updated
    return updated


@app.delete(
    "/tasks/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_task(task_id: int) -> Response:
    if task_id not in tasks:
        raise HTTPException(status_code=404, detail="Task not found")
    del tasks[task_id]
    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

Test a successful PATCH (200) and DELETE (204), and verify that requesting a missing task returns 404.

### 7. Streamlit: build a frontend for the API

The Streamlit app is a separate frontend process: it displays forms and task data, then sends HTTP requests to FastAPI. It does not connect directly to PostgreSQL. The following UI uses `GET /tasks`, `POST /tasks`, `PATCH /tasks/{task_id}`, and `DELETE /tasks/{task_id}`. Add and test the PATCH and DELETE endpoints in FastAPI before using the corresponding buttons.

Install the frontend dependencies:

```powershell
uv add streamlit requests
```

Create `frontend.py` in the project root:

```python
import os

import requests
import streamlit as st


st.set_page_config(page_title="Task Tracker", page_icon="✅")
st.title("Task Tracker")
st.caption("A Streamlit frontend connected to the Task Tracker API.")

api_url = st.sidebar.text_input(
    "FastAPI base URL",
    value=os.getenv("TASK_API_URL", "http://127.0.0.1:8000"),
).rstrip("/")


def api_request(
    method: str,
    path: str,
    payload: dict[str, str | bool | None] | None = None,
) -> requests.Response:
    response = requests.request(
        method,
        f"{api_url}{path}",
        timeout=10,
        json=payload,
    )
    response.raise_for_status()
    return response


with st.form("create_task"):
    st.subheader("Add a task")
    title = st.text_input("Title", max_chars=120)
    description = st.text_area("Description")
    submitted = st.form_submit_button("Create task")

if submitted:
    try:
        api_request(
            "POST",
            "/tasks",
            payload={"title": title, "description": description or None},
        )
        st.success("Task created.")
        st.rerun()
    except requests.RequestException as exc:
        st.error(f"Could not create the task: {exc}")

st.subheader("Tasks")
try:
    response = api_request("GET", "/tasks")
except requests.RequestException as exc:
    st.error(f"Could not reach the Task API at {api_url}: {exc}")
    st.stop()

try:
    tasks = response.json()
except ValueError as exc:
    st.error(f"The Task API returned invalid JSON: {exc}")
    st.stop()

if not tasks:
    st.info("No tasks yet. Add one using the form above.")

for task in tasks:
    task_id = task["id"]
    title_col, status_col, complete_col, delete_col = st.columns([4, 2, 1, 1])
    title_col.write(f"**{task['title']}**")
    if task.get("description"):
        title_col.caption(task["description"])
    status_col.write("Complete" if task["completed"] else "Open")

    if not task["completed"] and complete_col.button(
        "Complete",
        key=f"complete-{task_id}",
    ):
        try:
            api_request(
                "PATCH",
                f"/tasks/{task_id}",
                payload={"completed": True},
            )
            st.rerun()
        except requests.RequestException as exc:
            st.error(f"Could not complete task {task_id}: {exc}")

    if delete_col.button("Delete", key=f"delete-{task_id}"):
        try:
            api_request("DELETE", f"/tasks/{task_id}")
            st.rerun()
        except requests.RequestException as exc:
            st.error(f"Could not delete task {task_id}: {exc}")
```

Run the API and frontend in separate PowerShell terminals from the project directory:

```powershell
# Terminal 1
uv run uvicorn task_tracker.main:app --reload --app-dir src
```

```powershell
# Terminal 2
uv run streamlit run frontend.py
```

Open the local Streamlit URL printed in the second terminal (usually `http://localhost:8501`). Create a task, reload the page, complete it, and delete it. Confirm the API responses in FastAPI's `/docs` or terminal logs. The API URL can be configured with the `TASK_API_URL` environment variable; when the frontend runs inside a container, `127.0.0.1` refers to that container, so configure the backend's reachable service name instead.

The task list is fetched on each Streamlit rerun. Forms batch input until submission; `st.session_state` can preserve UI-only state across reruns, but it is not a replacement for database persistence. Handle connection and HTTP errors visibly instead of displaying a success message when the API call fails.

### 8. PostgreSQL: persist tasks

Create `sql/schema.sql`:

```sql
CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
    description TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Practice the SQL operations in a local PostgreSQL database:

```sql
INSERT INTO tasks (title) VALUES ('Practice SQL') RETURNING id, title, completed;
SELECT id, title, completed FROM tasks ORDER BY id;
UPDATE tasks SET completed = TRUE WHERE id = 1;
DELETE FROM tasks WHERE id = 1;
```

Next, replace the in-memory dictionary with a repository that talks to PostgreSQL. Keep SQL/database operations out of route functions where practical. Read the database URL from an environment variable, for example `DATABASE_URL`; never hard-code real credentials or commit a populated `.env` file. Use parameterized queries or a reputable ORM rather than building SQL by concatenating user input.

### 9. Sync and async: use async for I/O that supports it

Use this small standard-library example to see concurrent waiting:

```python
import asyncio


async def simulated_request(name: str) -> str:
    await asyncio.sleep(1)
    return f"{name} finished"


async def main() -> None:
    results = await asyncio.gather(
        simulated_request("request A"),
        simulated_request("request B"),
    )
    print(results)


asyncio.run(main())
```

Compare this with awaiting each `simulated_request` sequentially. The concurrent version overlaps waiting time; it does not make CPU-bound work automatically faster. In a real FastAPI route, use an async HTTP client when calling an external service asynchronously. Do not call blocking I/O directly from an `async def` route.

### 10. Git and GitHub: collaborate safely

Use a feature branch and inspect changes before committing:

```powershell
git status
git switch -c feature/task-crud
git add src tests sql frontend.py
git diff --cached
git commit -m "Add task CRUD API"
git push -u origin feature/task-crud
```

Open a pull request, describe the change and its tests, review the diff, respond to review comments, and merge according to the class workflow. Create `.gitignore` entries for `.venv/`, `.env`, `__pycache__/`, `.pytest_cache/`, and generated files as appropriate. Commit `.env.example` with placeholder values, never real secrets.

### 11. AI-assisted development: specify, inspect, verify

Give a coding assistant a narrow task with context, constraints, and acceptance criteria. For example:

> Add `DELETE /tasks/{task_id}` to the existing FastAPI app. Return 204 when a task is deleted and 404 when it does not exist. Add focused tests for both cases. Do not change the database layer or unrelated files. Show me the diff and test results.

Before accepting the result:

1. Check that the implementation matches the requested behavior.
2. Read every changed line in the diff.
3. Run the tests and any project checks.
4. Manually try both success and failure requests.
5. Record one incorrect or incomplete suggestion, how it was found, and how it was corrected.

The assistant can help produce code; the student remains responsible for correctness, security, and being able to explain the code.

### 12. Docker and deployment: package and verify

Create a minimal `Dockerfile` after the app works locally:

```dockerfile
FROM python:3.12-slim

WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN pip install --no-cache-dir uv \
    && uv sync --frozen --no-dev --no-install-project
COPY src ./src
EXPOSE 8000
CMD ["uv", "run", "--no-sync", "uvicorn", "task_tracker.main:app", "--host", "0.0.0.0", "--port", "8000", "--app-dir", "src"]
```

Build and run locally:

```powershell
docker build -t task-tracker .
docker run --rm -p 8000:8000 task-tracker
```

Check `/health` and `/docs` from the host. For a database-backed deployment, configure the database connection and other secrets through the platform's environment/secrets settings; do not bake them into the image. Verify the deployed URL, logs, API behavior, and failure cases. Add a `.dockerignore` that excludes `.git`, `.venv`, `.env`, caches, and test artifacts.

For a deployed Streamlit frontend, deploy it as a separate service and set `TASK_API_URL` to the reachable FastAPI URL. The shown Dockerfile packages only the API; do not point a deployed frontend at `127.0.0.1` unless both processes genuinely share the same network namespace.

## Software Development Lifecycle (SDLC)

The SDLC is the repeatable process used to take a need from an idea to supported software. In practice, teams revisit stages as requirements and feedback evolve.

| Stage | What the team does | Task Tracker example | Evidence / deliverable |
|---|---|---|---|
| 1. Discovery and planning | Identify users, problem, scope, risks, and success measures. | Students need a simple way to track work. Agree on a small first release. | Problem statement, scope, backlog, and milestone plan. |
| 2. Requirements and specification | Define user-visible behavior and acceptance criteria. | A user can create, list, retrieve, complete, and delete a task. Invalid titles are rejected. | Requirements and testable acceptance criteria. |
| 3. Design | Choose architecture, data model, interfaces, and deployment approach. | FastAPI routes, Pydantic schemas, a task repository, and PostgreSQL table. | API contract, data model, and design notes. |
| 4. Implementation | Build small changes using project conventions and version control. | Implement one endpoint at a time; make changes on a feature branch. | Source code and focused commits. |
| 5. Verification and testing | Check behavior at unit, API/integration, and manual levels. | Test valid/invalid input, CRUD behavior, persistence, and error responses. | Passing tests, review feedback, and recorded verification. |
| 6. Release and deployment | Package and release a known version with configuration managed safely. | Build a Docker image and deploy the API with production environment variables. | Versioned image/release and deployed service. |
| 7. Operations and maintenance | Monitor behavior, investigate failures, update dependencies, and fix defects. | Inspect logs, verify health, restore service, and address reported API problems. | Logs, incident/bug records, fixes, and updated documentation. |
| 8. Feedback and iteration | Learn from users and operational evidence; reprioritize work. | Add pagination or search only after identifying a real need. | Updated backlog and next release plan. |

### The everyday development loop

For each small requirement, use this loop:

1. Clarify the user problem and write acceptance criteria.
2. Plan the smallest change that satisfies them.
3. Implement on a branch.
4. Run automated tests and inspect the diff.
5. Review the change (with a teammate or AI assistant, if useful).
6. Fix issues and repeat verification.
7. Merge, release, and check the deployed behavior.

Testing is not a single SDLC phase that happens only at the end: tests and reviews should inform design and implementation throughout.

## Student completion checklist

- [ ] Can explain each lesson's core idea in their own words.
- [ ] Can create and validate a task, and write tests for its behavior.
- [ ] Can call the API and explain the request and response.
- [ ] Can run the Streamlit frontend and explain how it communicates with FastAPI.
- [ ] Can explain the difference between in-memory and persistent storage.
- [ ] Can run the project and tests from the documented environment.
- [ ] Can show a branch, commit, pull request, and reviewed diff.
- [ ] Can explain one AI-generated mistake they found and fixed.
- [ ] Can build and verify the containerized service.
- [ ] Can describe the SDLC stages and where testing and feedback occur.
- [ ] Can explain the architecture and important code paths without relying on an AI assistant.

## Streamlit references

- [Forms](https://docs.streamlit.io/develop/concepts/architecture/forms)
- [Session State](https://docs.streamlit.io/develop/api-reference/caching-and-state/st.session_state)
