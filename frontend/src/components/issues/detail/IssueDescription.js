export default function IssueDescription({ description }) {
  const hasText = description != null && String(description).trim() !== "";

  return (
    <section className="issue-description">
      <h3 className="mb-3 mt-0 text-[13px] font-bold uppercase tracking-[0.5px] text-[#6b778c] dark:text-zinc-400">
        Description
      </h3>
      <div className="mb-6 rounded border border-[#dfe1e6] bg-[#fafbfc] p-4 text-sm leading-normal text-[#172b4d] dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-100">
        {hasText ? (
          <div className="whitespace-pre-wrap">{description}</div>
        ) : (
          <span className="italic text-[#6b778c] dark:text-zinc-400">
            No description provided.
          </span>
        )}
      </div>
    </section>
  );
}
