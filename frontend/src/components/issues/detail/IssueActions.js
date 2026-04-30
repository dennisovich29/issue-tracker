"use client";

import { useState, useTransition, useCallback } from "react";
import {
  transitionIssueStatusAction,
  deleteIssueAction,
} from "@/app/actions/issues";
import EditIssueForm from "./EditIssueForm";

const STATUS_LABELS = {
  open: "Open",
  in_progress: "In Progress",
  in_review: "In Review",
  closed: "Closed",
};

const btnBase =
  "inline-flex items-center gap-1.5 rounded-[3px] border border-[#dfe1e6] bg-white px-3.5 py-2 text-sm font-medium text-[#172b4d] hover:bg-[#f4f5f7] disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export default function IssueActions({ issue, permissions, users }) {
  const [isEditing, setIsEditing] = useState(false);
  const [statusError, setStatusError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [isPending, startTransition] = useTransition();
  const closeEdit = useCallback(() => setIsEditing(false), []);

  const handleStatusChange = (e) => {
    const v = e.target.value;
    if (!v) return;
    setStatusError(null);
    const el = e.target;
    startTransition(async () => {
      const result = await transitionIssueStatusAction(issue.id, v);
      if (result?.message) setStatusError(result.message);
      el.value = "";
    });
  };

  return (
    <div className="issue-actions">
      <div className="mb-4 flex flex-wrap gap-2">
        {permissions.canEditDetails && (
          <button
            type="button"
            onClick={() => setIsEditing((x) => !x)}
            className={btnBase}
          >
            {isEditing ? "Close editor" : "Edit"}
          </button>
        )}
        {permissions.canChangeStatus && (
          <select
            disabled={isPending}
            defaultValue=""
            onChange={handleStatusChange}
            className="rounded-[3px] border border-[#dfe1e6] bg-white px-2.5 py-2 text-sm font-medium text-[#172b4d] dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            aria-label="Move issue to status"
          >
            <option value="" disabled>
              Move to…
            </option>
            {permissions.allowedStatusTargets.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s] ?? s}
              </option>
            ))}
          </select>
        )}
        {permissions.canDeleteIssue && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (
                !window.confirm(
                  "Permanently delete this issue? This cannot be undone.",
                )
              ) {
                return;
              }
              setDeleteError(null);
              startTransition(async () => {
                try {
                  const result = await deleteIssueAction(issue.id);
                  if (result?.message) setDeleteError(result.message);
                } catch {
                  /* redirect on success throws in Next.js */
                }
              });
            }}
            className={`${btnBase} text-[#de350b] hover:bg-red-50 dark:hover:bg-red-950/30`}
          >
            Delete
          </button>
        )}
      </div>
      {statusError && (
        <p className="mb-2 text-sm text-red-600 dark:text-red-400">
          {statusError}
        </p>
      )}
      {deleteError && (
        <p className="mb-2 text-sm text-red-600 dark:text-red-400">
          {deleteError}
        </p>
      )}
      {isEditing && permissions.canEditDetails && (
        <EditIssueForm issue={issue} users={users} onCancel={closeEdit} />
      )}
    </div>
  );
}
