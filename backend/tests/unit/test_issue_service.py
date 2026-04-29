"""
Unit tests for issue service — status transitions + permissions.

Uses mocks for the repository layer to test business logic in isolation.
"""

from unittest.mock import AsyncMock, patch

import pytest
from fastapi import HTTPException

from app.models.issue import Issue, IssuePriority, IssueStatus
from app.schemas.issue import IssueUpdate
from app.services import issue_service

# ── Helpers ──────────────────────────────────────────────────────────────


def _make_issue(
    *,
    owner_id: int = 1,
    assignee_id: int | None = 2,
    reviewer_id: int | None = 3,
    status: IssueStatus = IssueStatus.OPEN,
) -> Issue:
    """Create a fake Issue object for testing."""
    issue = Issue(
        id=100,
        title="Test issue",
        description="desc",
        status=status,
        priority=IssuePriority.MEDIUM,
        owner_id=owner_id,
        assignee_id=assignee_id,
        reviewer_id=reviewer_id,
    )
    return issue


# ── Valid Status Transitions ─────────────────────────────────────────────


class TestValidTransitions:
    """All 5 valid status transitions succeed when performed by authorized user."""

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_open_to_in_progress_by_assignee(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, assignee_id=2)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)

        data = IssueUpdate(status=IssueStatus.IN_PROGRESS)
        db = AsyncMock()

        await issue_service.update_issue(db, 100, data, current_user_id=2)

        mock_repo.update.assert_called_once()
        update_data = mock_repo.update.call_args[0][2]
        assert update_data["status"] == IssueStatus.IN_PROGRESS

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_in_progress_to_in_review_by_assignee(self, mock_repo):
        issue = _make_issue(
            status=IssueStatus.IN_PROGRESS, assignee_id=2, reviewer_id=3
        )
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)

        data = IssueUpdate(status=IssueStatus.IN_REVIEW)
        db = AsyncMock()

        await issue_service.update_issue(db, 100, data, current_user_id=2)

        mock_repo.update.assert_called_once()
        update_data = mock_repo.update.call_args[0][2]
        assert update_data["status"] == IssueStatus.IN_REVIEW

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_in_review_to_closed_by_reviewer(self, mock_repo):
        issue = _make_issue(status=IssueStatus.IN_REVIEW, reviewer_id=3)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)

        data = IssueUpdate(status=IssueStatus.CLOSED)
        db = AsyncMock()

        await issue_service.update_issue(db, 100, data, current_user_id=3)

        mock_repo.update.assert_called_once()
        update_data = mock_repo.update.call_args[0][2]
        assert update_data["status"] == IssueStatus.CLOSED

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_in_review_to_in_progress_by_reviewer(self, mock_repo):
        issue = _make_issue(status=IssueStatus.IN_REVIEW, reviewer_id=3)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)

        data = IssueUpdate(status=IssueStatus.IN_PROGRESS)
        db = AsyncMock()

        await issue_service.update_issue(db, 100, data, current_user_id=3)

        mock_repo.update.assert_called_once()
        update_data = mock_repo.update.call_args[0][2]
        assert update_data["status"] == IssueStatus.IN_PROGRESS

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_closed_to_in_progress_by_owner(self, mock_repo):
        issue = _make_issue(status=IssueStatus.CLOSED, owner_id=1, reviewer_id=3)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)

        data = IssueUpdate(status=IssueStatus.IN_PROGRESS)
        db = AsyncMock()

        await issue_service.update_issue(db, 100, data, current_user_id=1)

        mock_repo.update.assert_called_once()
        update_data = mock_repo.update.call_args[0][2]
        assert update_data["status"] == IssueStatus.IN_PROGRESS

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_closed_to_in_progress_by_reviewer(self, mock_repo):
        issue = _make_issue(status=IssueStatus.CLOSED, owner_id=1, reviewer_id=3)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)

        data = IssueUpdate(status=IssueStatus.IN_PROGRESS)
        db = AsyncMock()

        await issue_service.update_issue(db, 100, data, current_user_id=3)

        mock_repo.update.assert_called_once()
        update_data = mock_repo.update.call_args[0][2]
        assert update_data["status"] == IssueStatus.IN_PROGRESS


# ── Invalid Status Transitions ───────────────────────────────────────────


class TestInvalidTransitions:
    """Invalid transitions and unauthorized attempts are rejected."""

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_update_issue_not_found(self, mock_repo):
        mock_repo.get_by_id = AsyncMock(return_value=None)
        db = AsyncMock()

        data = IssueUpdate(status=IssueStatus.IN_PROGRESS)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 999, data, current_user_id=1)
        assert exc_info.value.status_code == 404

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_invalid_transition_open_to_in_review(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, assignee_id=2)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(status=IssueStatus.IN_REVIEW)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=2)
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_invalid_transition_open_to_closed(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(status=IssueStatus.CLOSED)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=1)
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_non_assignee_cannot_transition_open_to_in_progress(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, assignee_id=2)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(status=IssueStatus.IN_PROGRESS)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=99)
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_non_reviewer_cannot_close(self, mock_repo):
        issue = _make_issue(status=IssueStatus.IN_REVIEW, reviewer_id=3)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(status=IssueStatus.CLOSED)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=99)
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_in_progress_to_in_review_without_reviewer(self, mock_repo):
        issue = _make_issue(
            status=IssueStatus.IN_PROGRESS, assignee_id=2, reviewer_id=None
        )
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(status=IssueStatus.IN_REVIEW)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=2)
        assert exc_info.value.status_code == 400


# ── Field Edit Permissions ───────────────────────────────────────────────


class TestFieldEditPermissions:
    """Only the owner can edit title, description, priority."""

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_non_owner_cannot_edit_title(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(title="Hacked title")

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=99)
        assert exc_info.value.status_code == 403
        assert "owner" in exc_info.value.detail.lower()

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_owner_can_edit_title(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(title="New title")

        await issue_service.update_issue(db, 100, data, current_user_id=1)
        mock_repo.update.assert_called_once()

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_non_owner_cannot_edit_priority(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(priority=IssuePriority.HIGH)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=99)
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_assignee_can_unassign_themselves(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, owner_id=1, assignee_id=2)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.update = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(assignee_id=None)

        await issue_service.update_issue(db, 100, data, current_user_id=2)
        mock_repo.update.assert_called_once()

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_non_owner_non_self_cannot_change_reviewer(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, owner_id=1, reviewer_id=3)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(reviewer_id=5)

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=99)
        assert exc_info.value.status_code == 403
        assert "reviewer" in exc_info.value.detail.lower()

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_closed_issue_rejects_field_edits(self, mock_repo):
        issue = _make_issue(status=IssueStatus.CLOSED, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        data = IssueUpdate(title="Try edit closed")

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.update_issue(db, 100, data, current_user_id=1)
        assert exc_info.value.status_code == 403
        assert "closed" in exc_info.value.detail.lower()


# ── Delete Guards ────────────────────────────────────────────────────────


class TestDeleteGuards:
    """Delete is owner-only and only on closed issues."""

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_delete_issue_not_found(self, mock_repo):
        mock_repo.get_by_id = AsyncMock(return_value=None)
        db = AsyncMock()

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.delete_issue(db, 999, current_user_id=1)
        assert exc_info.value.status_code == 404

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_cannot_delete_in_progress_issue(self, mock_repo):
        issue = _make_issue(status=IssueStatus.IN_PROGRESS, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.delete_issue(db, 100, current_user_id=1)
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_non_owner_cannot_delete(self, mock_repo):
        issue = _make_issue(status=IssueStatus.CLOSED, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.delete_issue(db, 100, current_user_id=99)
        assert exc_info.value.status_code == 403
        assert "owner" in exc_info.value.detail.lower()

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_cannot_delete_non_closed_issue(self, mock_repo):
        issue = _make_issue(status=IssueStatus.OPEN, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        db = AsyncMock()

        with pytest.raises(HTTPException) as exc_info:
            await issue_service.delete_issue(db, 100, current_user_id=1)
        assert exc_info.value.status_code == 403
        assert "closed" in exc_info.value.detail.lower()

    @pytest.mark.asyncio
    @patch("app.services.issue_service.issue_repo")
    async def test_owner_can_delete_closed_issue(self, mock_repo):
        issue = _make_issue(status=IssueStatus.CLOSED, owner_id=1)
        mock_repo.get_by_id = AsyncMock(return_value=issue)
        mock_repo.delete = AsyncMock()
        db = AsyncMock()

        await issue_service.delete_issue(db, 100, current_user_id=1)
        mock_repo.delete.assert_called_once_with(db, issue)
