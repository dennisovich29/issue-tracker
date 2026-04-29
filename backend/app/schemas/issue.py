import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.issue import IssuePriority, IssueStatus
from app.schemas.user import UserSummary


class IssueCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    priority: IssuePriority = IssuePriority.MEDIUM
    assignee_id: uuid.UUID | None = None
    reviewer_id: uuid.UUID | None = None


class IssueUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    priority: IssuePriority | None = None
    assignee_id: uuid.UUID | None = None
    reviewer_id: uuid.UUID | None = None
    status: IssueStatus | None = None


class IssueResponse(BaseModel):
    id: uuid.UUID
    title: str
    description: str | None
    status: IssueStatus
    priority: IssuePriority
    owner: UserSummary
    assignee: UserSummary | None = None
    reviewer: UserSummary | None = None
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class IssueListResponse(BaseModel):
    items: list[IssueResponse]
    total: int
    limit: int
    offset: int
