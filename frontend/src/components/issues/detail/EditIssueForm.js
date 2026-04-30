"use client";

import { useActionState, useEffect, useMemo } from "react";
import { updateIssueAction } from "@/app/actions/issues";

const fieldLabel =
  "mb-1 block text-xs font-semibold uppercase tracking-wide text-[#6b778c] dark:text-zinc-400";
const inputClass =
  "w-full rounded-[3px] border border-[#dfe1e6] bg-[#fafbfc] px-2.5 py-2 text-sm text-[#172b4d] outline-none focus:border-[#0052cc] focus:bg-white focus:shadow-[0_0_0_2px_#deebff] dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-[#4c9aff]";

export default function EditIssueForm({ issue, users, onCancel }) {
  const boundUpdate = useMemo(
    () => updateIssueAction.bind(null, issue.id),
    [issue.id],
  );
  const [state, formAction, isPending] = useActionState(boundUpdate, null);

  useEffect(() => {
    if (state?.success) onCancel();
  }, [state?.success, onCancel]);

  return (
    <div className="mb-6 rounded border border-[#dfe1e6] bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <h3 className="mb-4 mt-0 text-[13px] font-bold uppercase tracking-[0.5px] text-[#6b778c] dark:text-zinc-400">
        Edit issue
      </h3>
      <form action={formAction} className="flex flex-col gap-4">
        <div>
          <label htmlFor="edit-title" className={fieldLabel}>
            Title *
          </label>
          <input
            id="edit-title"
            name="title"
            type="text"
            required
            defaultValue={issue.title}
            maxLength={255}
            className={inputClass}
          />
          {state?.errors?.title?.[0] && (
            <p className="mt-1 text-xs text-red-600">{state.errors.title[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="edit-description" className={fieldLabel}>
            Description
          </label>
          <textarea
            id="edit-description"
            name="description"
            rows={6}
            defaultValue={issue.description ?? ""}
            className={`${inputClass} min-h-[120px] resize-y`}
          />
        </div>

        <div>
          <label htmlFor="edit-priority" className={fieldLabel}>
            Priority
          </label>
          <select
            id="edit-priority"
            name="priority"
            defaultValue={issue.priority}
            className={inputClass}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div>
          <label htmlFor="edit-assignee" className={fieldLabel}>
            Assignee
          </label>
          <select
            id="edit-assignee"
            name="assignee_id"
            defaultValue={issue.assignee?.id ?? ""}
            className={inputClass}
          >
            <option value="">— Unassigned —</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.username}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="edit-reviewer" className={fieldLabel}>
            Reviewer
          </label>
          <select
            id="edit-reviewer"
            name="reviewer_id"
            defaultValue={issue.reviewer?.id ?? ""}
            className={inputClass}
          >
            <option value="">— Unassigned —</option>
            {users.map((u) => (
              <option key={`r-${u.id}`} value={u.id}>
                {u.username}
              </option>
            ))}
          </select>
        </div>

        {state?.message && (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            {state.message}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-[#dfe1e6] pt-4 dark:border-zinc-700">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center rounded-[3px] border border-[#dfe1e6] bg-white px-3.5 py-2 text-sm font-medium text-[#172b4d] hover:bg-[#f4f5f7] dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center rounded-[3px] border border-[#0052cc] bg-[#0052cc] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#0747a6] disabled:opacity-50"
          >
            {isPending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
