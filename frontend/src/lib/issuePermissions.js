/**
 * Client-safe permission helpers mirroring backend issue_service rules.
 * @param {object} issue — API issue shape (owner, assignee, reviewer nested)
 * @param {number} meId — current user id
 */
export function computeIssuePermissions(issue, meId) {
  const ownerId = issue.owner?.id;
  const assigneeId = issue.assignee?.id ?? null;
  const reviewerId = issue.reviewer?.id ?? null;
  const { status } = issue;

  const canDeleteIssue = meId === ownerId && status === "closed";
  const canEditDetails = meId === ownerId && status !== "closed";

  /** @type {string[]} */
  const allowedStatusTargets = [];
  if (status === "open" && meId === assigneeId) {
    allowedStatusTargets.push("in_progress");
  }
  if (status === "in_progress" && meId === assigneeId && reviewerId != null) {
    allowedStatusTargets.push("in_review");
  }
  if (status === "in_review" && meId === reviewerId) {
    allowedStatusTargets.push("closed", "in_progress");
  }
  if (status === "closed" && (meId === ownerId || meId === reviewerId)) {
    allowedStatusTargets.push("in_progress");
  }

  return {
    canDeleteIssue,
    canEditDetails,
    canChangeStatus: allowedStatusTargets.length > 0,
    allowedStatusTargets,
    isOwner: meId === ownerId,
    isAssignee: meId === assigneeId,
    isReviewer: meId === reviewerId,
  };
}
