"""
Issue model with issue-level RBAC.

Roles (per issue, one user each):
----------------------------------
- owner (owner_id) — creator of the issue:
    * Can edit title, description, priority
    * Can assign/change reviewer and assignee
    * Can delete the issue
    * Can close approved issues (approved → closed)
    * Can delete any comment on this issue

- reviewer (reviewer_id) — reviews the issue:
    * Can change status: in_review → approved / rejected
    * Cannot edit issue details or reassign roles

- assignee (assignee_id) — works on the issue:
    * Can change status: open → in_progress,
      in_progress → in_review, rejected → in_progress
    * Cannot edit issue details or reassign roles

Comments:
    * Any authenticated user can add comments on any issue
    * Any authenticated user can delete their own comments
    * Issue owner can delete any comment on their issue

Status flow:
    open → in_progress          (assignee)
    in_progress → in_review     (assignee)
    in_review → approved        (reviewer)
    in_review → rejected        (reviewer)
    rejected → in_progress      (assignee)
    approved → closed           (owner)
"""

import enum

from sqlalchemy import Column, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.database_base import Base
from app.models.base import TimestampMixin


class IssueStatus(str, enum.Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    IN_REVIEW = "in_review"
    APPROVED = "approved"
    REJECTED = "rejected"
    CLOSED = "closed"


class IssuePriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class Issue(Base, TimestampMixin):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    status: Column[Enum] = Column(
        Enum(IssueStatus), default=IssueStatus.OPEN, nullable=False
    )
    priority: Column[Enum] = Column(
        Enum(IssuePriority), default=IssuePriority.MEDIUM, nullable=False
    )

    # Issue-level RBAC — all FKs point to users table
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    assignee_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Relationships — foreign_keys explicit due to multiple FKs to same table
    owner = relationship("User", back_populates="owned_issues", foreign_keys=[owner_id])
    reviewer = relationship(
        "User", back_populates="reviewing_issues", foreign_keys=[reviewer_id]
    )
    assignee = relationship(
        "User", back_populates="assigned_issues", foreign_keys=[assignee_id]
    )
    comments = relationship(
        "Comment", back_populates="issue", cascade="all, delete-orphan"
    )
