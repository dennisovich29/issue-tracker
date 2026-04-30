import CommentItem from "./CommentItem";

export default function CommentList({ comments, issueId, meId }) {
  return (
    <section className="issue-comments">
      <h3 className="mb-0 mt-6 text-[13px] font-bold uppercase tracking-[0.5px] text-[#6b778c] dark:text-zinc-400">
        Comments ({comments.length})
      </h3>
      <div className="mt-1">
        {comments.map((c) => (
          <CommentItem key={c.id} comment={c} issueId={issueId} meId={meId} />
        ))}
      </div>
    </section>
  );
}
