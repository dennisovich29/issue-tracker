import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserSummary


class CommentCreate(BaseModel):
    content: str = Field(min_length=1)


class CommentResponse(BaseModel):
    id: uuid.UUID
    issue_id: uuid.UUID
    user: UserSummary
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
