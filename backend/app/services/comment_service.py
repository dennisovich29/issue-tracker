import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.comment import Comment
from app.models.issue import IssueStatus
from app.models.user import User
from app.repositories import comment_repo, issue_repo
from app.schemas.comment import CommentCreate


async def add_comment(
    db: AsyncSession,
    user: User,
    issue_id: uuid.UUID,
    data: CommentCreate,
) -> Comment:
    issue = await issue_repo.get_by_id(db, issue_id)
    if issue is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found.",
        )
    if issue.status == IssueStatus.CLOSED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot add comments to a closed issue.",
        )
    return await comment_repo.create(
        db,
        content=data.content,
        issue_id=issue_id,
        user_id=user.id,  # type: ignore[arg-type]
    )


async def list_comments(
    db: AsyncSession,
    issue_id: uuid.UUID,
) -> list[Comment]:
    return await comment_repo.list_by_issue(db, issue_id)


async def delete_comment(
    db: AsyncSession,
    user: User,
    comment_id: uuid.UUID,
) -> None:
    comment = await comment_repo.get_by_id(db, comment_id)
    if comment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found.",
        )
    if comment.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own comments.",
        )
    await comment_repo.delete(db, comment)
