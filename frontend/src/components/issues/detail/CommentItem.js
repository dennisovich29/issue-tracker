"use client";

import { useState, useTransition } from "react";
import { deleteCommentAction } from "@/app/actions/comments";

function getInitials(username) {
  if (!username) return "?";
  return username
    .split(/[\s_-]+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_BG = [
  "#5243aa",
  "#0747a6",
  "#00875a",
  "#ff8b00",
  "#6554c0",
  "#de350b",
];

function avatarBg(username) {
  let h = 0;
  for (let i = 0; i < username.length; i += 1) {
    h = (h << 5) - h + username.charCodeAt(i);
  }
  return AVATAR_BG[Math.abs(h) % AVATAR_BG.length];
}

export function formatRelativeTime(iso) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffSec = Math.floor((Date.now() - then) / 1000);
  if (diffSec < 5) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export default function CommentItem({ comment, issueId, meId }) {
  const [err, setErr] = useState(null);
  const [pending, startTransition] = useTransition();
  const isYou = comment.user?.id === meId;
  const canDelete = isYou;

  const handleDelete = () => {
    if (!window.confirm("Delete this comment?")) return;
    setErr(null);
    startTransition(async () => {
      const r = await deleteCommentAction(issueId, comment.id);
      if (r?.message) setErr(r.message);
    });
  };

  const u = comment.user?.username ?? "?";

  return (
    <div className="flex gap-3 border-b border-[#dfe1e6] py-3 last:border-b-0 dark:border-zinc-700">
      <div
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white"
        style={{ backgroundColor: avatarBg(u) }}
      >
        {getInitials(u)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 text-xs text-[#6b778c] dark:text-zinc-400">
          <strong className="mr-1.5 text-[#172b4d] dark:text-zinc-100">
            {u}
          </strong>
          · {formatRelativeTime(comment.created_at)}
          {isYou && (
            <>
              {" "}
              · <em>you</em>
            </>
          )}
        </div>
        <div className="whitespace-pre-wrap text-sm leading-normal text-[#172b4d] dark:text-zinc-100">
          {comment.content}
        </div>
        {canDelete && (
          <div className="mt-1.5">
            <button
              type="button"
              disabled={pending}
              onClick={handleDelete}
              className="border-0 bg-transparent p-0 text-xs font-medium text-[#de350b] hover:underline disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        )}
        {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      </div>
    </div>
  );
}
