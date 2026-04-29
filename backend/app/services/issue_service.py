import uuid
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.issue import Issue, IssuePriority, IssueStatus
from app.repositories import issue_repo
from app.schemas.issue import IssueCreate, IssueUpdate


async def create_issue(
    db: AsyncSession,
    data: IssueCreate,
    current_user_id: uuid.UUID,
) -> Issue:
    issue_data = data.model_dump(exclude_unset=True)
    issue_data["owner_id"] = current_user_id
    issue_data["status"] = IssueStatus.OPEN
    return await issue_repo.create(db, issue_data)


async def get_issue(
    db: AsyncSession,
    issue_id: uuid.UUID,
) -> Issue:
    issue = await issue_repo.get_by_id(db, issue_id)
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found.",
        )
    return issue


async def list_issues(
    db: AsyncSession,
    *,
    status_filter: IssueStatus | None = None,
    priority: IssuePriority | None = None,
    assignee_id: uuid.UUID | None = None,
    reviewer_id: uuid.UUID | None = None,
    q: str | None = None,
    limit: int = 20,
    offset: int = 0,
) -> tuple[list[Issue], int]:
    return await issue_repo.list_issues(
        db,
        status=status_filter,
        priority=priority,
        assignee_id=assignee_id,
        reviewer_id=reviewer_id,
        q=q,
        limit=limit,
        offset=offset,
    )


async def update_issue(
    db: AsyncSession,
    issue_id: uuid.UUID,
    data: IssueUpdate,
    current_user_id: uuid.UUID,
) -> Issue:
    issue = await get_issue(db, issue_id)
    update_data = data.model_dump(exclude_unset=True)

    # Handle status transition separately
    new_status = update_data.pop("status", None)

    # Closed issues cannot be edited (only reopened via status change)
    if issue.status == IssueStatus.CLOSED:
        if new_status is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Closed issues cannot be edited.",
            )
        if new_status != IssueStatus.IN_PROGRESS:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Closed issues can only be reopened.",
            )
        _validate_transition(issue, new_status, current_user_id)
        update_data["status"] = new_status
        return await issue_repo.update(db, issue, update_data)

    # Field edits (title, description, priority): owner only
    field_edits = {
        k: v
        for k, v in update_data.items()
        if k in ("title", "description", "priority")
    }
    if field_edits and current_user_id != issue.owner_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the owner can edit issue details.",
        )

    # Assignment rules
    _validate_assignment(issue, update_data, current_user_id)

    # Status transition
    if new_status is not None:
        _validate_transition(issue, new_status, current_user_id)
        update_data["status"] = new_status

    return await issue_repo.update(db, issue, update_data)


async def delete_issue(
    db: AsyncSession,
    issue_id: uuid.UUID,
    current_user_id: uuid.UUID,
) -> None:
    issue = await get_issue(db, issue_id)

    if current_user_id != issue.owner_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the owner can delete an issue.",
        )

    if issue.status != IssueStatus.CLOSED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only closed issues can be deleted.",
        )

    await issue_repo.delete(db, issue)


# ── Assignment validation ────────────────────────────────────────────────


def _validate_assignment(
    issue: Issue,
    update_data: dict[str, Any],
    current_user_id: uuid.UUID,
) -> None:
    if "assignee_id" in update_data:
        new_assignee = update_data["assignee_id"]
        is_owner = current_user_id == issue.owner_id
        is_self_assign = new_assignee == current_user_id
        is_self_remove = new_assignee is None and current_user_id == issue.assignee_id
        if not (is_owner or is_self_assign or is_self_remove):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not allowed to change assignee.",
            )

    if "reviewer_id" in update_data:
        new_reviewer = update_data["reviewer_id"]
        is_owner = current_user_id == issue.owner_id
        is_self_assign = new_reviewer == current_user_id
        is_self_remove = new_reviewer is None and current_user_id == issue.reviewer_id
        if not (is_owner or is_self_assign or is_self_remove):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not allowed to change reviewer.",
            )


# ── Status transition validation ─────────────────────────────────────────

# Valid transitions and who can perform them:
#   open → in_progress          (assignee)
#   in_progress → in_review     (assignee, reviewer must exist)
#   in_review → closed          (reviewer)
#   in_review → in_progress     (reviewer)
#   closed → in_progress        (owner OR reviewer)
_TRANSITIONS: dict[tuple[IssueStatus, IssueStatus], str] = {
    (IssueStatus.OPEN, IssueStatus.IN_PROGRESS): "assignee",
    (IssueStatus.IN_PROGRESS, IssueStatus.IN_REVIEW): "assignee",
    (IssueStatus.IN_REVIEW, IssueStatus.CLOSED): "reviewer",
    (IssueStatus.IN_REVIEW, IssueStatus.IN_PROGRESS): "reviewer",
    (IssueStatus.CLOSED, IssueStatus.IN_PROGRESS): "owner_or_reviewer",
}


def _validate_transition(
    issue: Issue,
    new_status: IssueStatus,
    current_user_id: uuid.UUID,
) -> None:
    if new_status == issue.status:
        return  # no-op

    current_status = IssueStatus(issue.status)
    key = (current_status, new_status)
    allowed_role = _TRANSITIONS.get(key)

    if allowed_role is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                f"Invalid status transition: "
                f"{current_status.value} → {new_status.value}"
            ),
        )

    if allowed_role == "assignee":
        if current_user_id != issue.assignee_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only the assignee can perform this transition.",
            )
        # in_progress → in_review requires a reviewer
        if new_status == IssueStatus.IN_REVIEW and issue.reviewer_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A reviewer must be assigned before moving to in_review.",
            )

    elif allowed_role == "reviewer":
        if current_user_id != issue.reviewer_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only the reviewer can perform this transition.",
            )

    elif allowed_role == "owner_or_reviewer":
        if current_user_id != issue.owner_id and current_user_id != issue.reviewer_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only the owner or reviewer can reopen this issue.",
            )
