import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { apiFetch } from "@/lib/api";
import { computeIssuePermissions } from "@/lib/issuePermissions";
import IssueDetailHeader from "@/components/issues/detail/IssueDetailHeader";
import IssueActions from "@/components/issues/detail/IssueActions";
import IssueDescription from "@/components/issues/detail/IssueDescription";
import IssueSidePanel from "@/components/issues/detail/IssueSidePanel";
import CommentList from "@/components/issues/detail/CommentList";
import NewCommentForm from "@/components/issues/detail/NewCommentForm";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `ISS-${id} — Issue Tracker` };
}

export default async function IssueDetailPage({ params }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const issueId = Number.parseInt(id, 10);
  if (Number.isNaN(issueId)) notFound();

  const [issueRes, commentsRes, meRes, usersRes] = await Promise.all([
    apiFetch(`/api/v1/issues/${issueId}`),
    apiFetch(`/api/v1/issues/${issueId}/comments`),
    apiFetch("/api/v1/users/me"),
    apiFetch("/api/v1/users"),
  ]);

  if (issueRes.status === 404) notFound();
  if (!issueRes.ok) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#f4f5f7] p-8 dark:bg-zinc-950">
        <p className="text-sm text-[#6b778c] dark:text-zinc-400">
          Failed to load issue. Please try again.
        </p>
      </div>
    );
  }

  if (!meRes.ok) redirect("/login");

  const issue = await issueRes.json();
  const comments = commentsRes.ok ? await commentsRes.json() : [];
  const me = await meRes.json();
  const users = usersRes.ok ? await usersRes.json() : [];

  const permissions = computeIssuePermissions(issue, me.id);

  return (
    <div className="flex-1 bg-[#f4f5f7] dark:bg-zinc-950">
      <div className="mx-auto max-w-[1280px] bg-white shadow-[0_1px_2px_rgba(9,30,66,0.08),0_0_1px_rgba(9,30,66,0.12)] dark:bg-zinc-900">
        <div className="grid grid-cols-1 gap-6 p-6 px-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
            <IssueDetailHeader issue={issue} />
            <IssueActions
              issue={issue}
              permissions={permissions}
              users={users}
            />
            <IssueDescription description={issue.description} />
            <CommentList comments={comments} issueId={issueId} meId={me.id} />
            {issue.status !== "closed" && (
              <NewCommentForm
                issueId={issueId}
                username={session.username ?? me.username}
              />
            )}
          </div>
          <IssueSidePanel issue={issue} />
        </div>
      </div>
    </div>
  );
}
