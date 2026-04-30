"use client";

import { useActionState, useEffect, useRef, useCallback } from "react";
import { addCommentAction } from "@/app/actions/comments";

function getInitials(username) {
  if (!username) return "?";
  return username
    .split(/[\s_-]+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const btnSecondary =
  "inline-flex items-center rounded-[3px] border border-[#dfe1e6] bg-white px-3.5 py-2 text-sm font-medium text-[#172b4d] hover:bg-[#f4f5f7] disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export default function NewCommentForm({ issueId, username }) {
  const taRef = useRef(null);
  const boundAction = useCallback(
    (prev, formData) => addCommentAction(issueId, prev, formData),
    [issueId],
  );
  const [state, formAction, isPending] = useActionState(boundAction, null);

  useEffect(() => {
    if (state?.success && taRef.current) {
      taRef.current.value = "";
    }
  }, [state?.success]);

  const displayName = username ?? "?";

  return (
    <div className="mt-4 flex gap-3 rounded border border-[#dfe1e6] bg-[#fafbfc] p-3 dark:border-zinc-700 dark:bg-zinc-800/40">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#5243aa] text-xs font-semibold text-white">
        {getInitials(displayName)}
      </div>
      <form action={formAction} className="min-w-0 flex-1">
        <textarea
          ref={taRef}
          name="content"
          rows={3}
          placeholder="Add a comment..."
          className="min-h-[70px] w-full resize-y rounded-[3px] border border-[#dfe1e6] bg-white px-2 py-2 font-inherit text-sm text-[#172b4d] outline-none focus:border-[#0052cc] focus:shadow-[0_0_0_2px_#deebff] dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            className={btnSecondary}
            onClick={() => {
              if (taRef.current) taRef.current.value = "";
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center rounded-[3px] border border-[#0052cc] bg-[#0052cc] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#0747a6] disabled:opacity-50"
          >
            {isPending ? "Posting…" : "Comment"}
          </button>
        </div>
        {state?.message && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            {state.message}
          </p>
        )}
      </form>
    </div>
  );
}
