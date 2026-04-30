import StatusBadge from "../StatusBadge";
import PriorityBadge from "../PriorityBadge";
import UserCell from "../UserCell";

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

function MetaRow({ label, children }) {
  return (
    <div className="grid grid-cols-[110px_1fr] items-center border-b border-dashed border-[#dfe1e6] py-2 last:border-b-0 dark:border-zinc-600">
      <span className="text-xs font-semibold uppercase tracking-wide text-[#6b778c] dark:text-zinc-400">
        {label}
      </span>
      <div className="min-w-0 text-sm text-[#172b4d] dark:text-zinc-100">
        {children}
      </div>
    </div>
  );
}

export default function IssueSidePanel({ issue }) {
  return (
    <aside className="rounded border border-[#dfe1e6] bg-[#fafbfc] p-4 lg:self-start dark:border-zinc-700 dark:bg-zinc-800/40">
      <h3 className="mb-0 mt-0 text-[13px] font-bold uppercase tracking-[0.5px] text-[#6b778c] dark:text-zinc-400">
        Details
      </h3>
      <div className="mt-3">
        <MetaRow label="Status">
          <StatusBadge status={issue.status} />
        </MetaRow>
        <MetaRow label="Priority">
          <PriorityBadge priority={issue.priority} />
        </MetaRow>
        <MetaRow label="Assignee">
          <UserCell user={issue.assignee} />
        </MetaRow>
        <MetaRow label="Reviewer">
          <UserCell user={issue.reviewer} />
        </MetaRow>
        <MetaRow label="Reporter">
          <UserCell user={issue.owner} />
        </MetaRow>
        <MetaRow label="Created">{formatDate(issue.created_at)}</MetaRow>
        <MetaRow label="Updated">{formatDate(issue.updated_at)}</MetaRow>
      </div>
    </aside>
  );
}
