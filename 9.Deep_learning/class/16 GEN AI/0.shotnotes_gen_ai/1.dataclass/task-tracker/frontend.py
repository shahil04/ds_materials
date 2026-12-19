import os

import requests
import streamlit as st


st.set_page_config(page_title="Task Tracker", page_icon="✅")
st.title("Task Tracker")
st.caption("Create, complete, and remove tasks.")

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
        json=payload,
        timeout=10,
    )
    response.raise_for_status()
    return response


with st.form("create_task", clear_on_submit=True):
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
