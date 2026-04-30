import Link from "next/link";

export default function IssueDetailHeader({ issue }) {
  return (
    <header>
      <div className="mb-1 flex items-center gap-1.5 text-[13px] text-[#6b778c] dark:text-zinc-400">
        <Link
          href="/issues"
          className="text-[#0052cc] no-underline hover:underline dark:text-[#4c9aff]"
        >
          Issues
        </Link>
        <span>/</span>
        <span className="font-mono text-xs text-[#6b778c] dark:text-zinc-400">
          ISS-{issue.id}
        </span>
      </div>
      <h1 className="mb-3 mt-1 text-[22px] font-normal leading-snug text-[#172b4d] dark:text-zinc-50">
        {issue.title}
      </h1>
    </header>
  );
}
