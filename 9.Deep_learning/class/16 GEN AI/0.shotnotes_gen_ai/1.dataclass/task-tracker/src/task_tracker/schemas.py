from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

TaskTitle = Annotated[
    str,
    StringConstraints(min_length=1, max_length=120, strip_whitespace=True),
]


class TaskCreate(BaseModel):
    title: TaskTitle
    description: str | None = Field(default=None, max_length=2000)


class TaskUpdate(BaseModel):
    completed: bool


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    completed: bool
    created_at: datetime
