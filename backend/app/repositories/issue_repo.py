from typing import Any, cast

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.models.issue import Issue, IssuePriority, IssueStatus


async def create(db: AsyncSession, issue_data: dict[str, Any]) -> Issue:
    issue = Issue(**issue_data)
    db.add(issue)
    await db.commit()
    reloaded = await get_by_id(db, cast(int, issue.id))
    if reloaded is None:
        raise RuntimeError("Expected issue row after create.")
    return reloaded


async def get_by_id(
    db: AsyncSession,
    issue_id: int,
) -> Issue | None:
    result = await db.execute(
        select(Issue)
        .options(
            joinedload(Issue.owner),
            joinedload(Issue.assignee),
            joinedload(Issue.reviewer),
        )
        .where(Issue.id == issue_id)
    )
    return result.unique().scalar_one_or_none()


async def list_issues(
    db: AsyncSession,
    *,
    status: IssueStatus | None = None,
    priority: IssuePriority | None = None,
    assignee_id: int | None = None,
    reviewer_id: int | None = None,
    q: str | None = None,
    limit: int = 20,
    offset: int = 0,
) -> tuple[list[Issue], int]:
    # Build base filter conditions
    conditions = []
    if status is not None:
        conditions.append(Issue.status == status)
    if priority is not None:
        conditions.append(Issue.priority == priority)
    if assignee_id is not None:
        conditions.append(Issue.assignee_id == assignee_id)
    if reviewer_id is not None:
        conditions.append(Issue.reviewer_id == reviewer_id)
    if q:
        conditions.append(Issue.title.ilike(f"%{q}%"))

    # Count total matching rows
    count_stmt = select(func.count()).select_from(Issue)
    if conditions:
        count_stmt = count_stmt.where(*conditions)
    total_result = await db.execute(count_stmt)
    total = total_result.scalar() or 0

    # Fetch paginated rows with eager-loaded relationships
    query = (
        select(Issue)
        .options(
            joinedload(Issue.owner),
            joinedload(Issue.assignee),
            joinedload(Issue.reviewer),
        )
        .order_by(Issue.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    if conditions:
        query = query.where(*conditions)

    result = await db.execute(query)
    issues = list(result.unique().scalars().all())

    return issues, total


async def update(
    db: AsyncSession,
    issue: Issue,
    update_data: dict[str, Any],
) -> Issue:
    for key, value in update_data.items():
        setattr(issue, key, value)
    await db.commit()
    # Re-fetch instead of partial refresh: refresh(issue, ["owner", ...]) only
    # reloads those relationships and can expire scalars like updated_at, which
    # then lazy-load during Pydantic serialization and raises MissingGreenlet
    # in async mode.
    reloaded = await get_by_id(db, cast(int, issue.id))
    if reloaded is None:
        raise RuntimeError("Expected issue row after update.")
    return reloaded


async def delete(db: AsyncSession, issue: Issue) -> None:
    await db.delete(issue)
    await db.commit()
