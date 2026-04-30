import Link from "next/link";
import StatusBadge from "./StatusBadge";
import PriorityBadge from "./PriorityBadge";
import UserCell from "./UserCell";

const thClass =
  "border-b border-[#dfe1e6] bg-[#fafbfc] px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-[#6b778c] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400";

const tdClass = "border-b border-[#dfe1e6] px-3 py-2.5 dark:border-zinc-700";

export default function IssueTable({ issues }) {
  if (issues.length === 0) {
    return (
      <div className="px-8 py-16 text-center text-sm text-[#6b778c] dark:text-zinc-400">
        No issues found.
      </div>
    );
  }

  return (
    <div className="px-8 pb-4 pt-4">
      <div className="overflow-x-auto rounded border border-[#dfe1e6] dark:border-zinc-700">
        <table className="w-full border-collapse bg-white dark:bg-zinc-900">
          <thead>
            <tr>
              <th className={thClass} style={{ width: 60 }}>
                #
              </th>
              <th className={thClass}>Title</th>
              <th className={thClass} style={{ width: 120 }}>
                Status
              </th>
              <th className={thClass} style={{ width: 100 }}>
                Priority
              </th>
              <th className={thClass} style={{ width: 160 }}>
                Assignee
              </th>
              <th className={thClass} style={{ width: 160 }}>
                Reviewer
              </th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr
                key={issue.id}
                className="transition-colors hover:bg-[#fafbfc] dark:hover:bg-zinc-800"
              >
                <td
                  className={`${tdClass} font-mono text-xs text-[#6b778c] dark:text-zinc-400`}
                >
                  {issue.id}
                </td>
                <td className={tdClass}>
                  <Link
                    href={`/issues/${issue.id}`}
                    className="font-medium text-[#172b4d] hover:text-[#0052cc] hover:underline dark:text-zinc-100 dark:hover:text-[#4c9aff]"
                  >
                    {issue.title}
                  </Link>
                </td>
                <td className={tdClass}>
                  <StatusBadge status={issue.status} />
                </td>
                <td className={tdClass}>
                  <PriorityBadge priority={issue.priority} />
                </td>
                <td className={tdClass}>
                  <UserCell user={issue.assignee} />
                </td>
                <td className={tdClass}>
                  <UserCell user={issue.reviewer} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
