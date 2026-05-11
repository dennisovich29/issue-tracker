"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function Pagination({ total, limit, offset }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(total / limit);
  const start = offset + 1;
  const end = Math.min(offset + limit, total);

  const goToPage = (page) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }
    router.replace(`/issues?${params.toString()}`, { scroll: false });
  };

  if (total === 0) return null;

  return (
    <div className="flex items-center justify-between px-8 pb-8 text-sm text-[#6b778c] dark:text-zinc-400">
      <span>
        Showing {start}–{end} of {total}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => goToPage(currentPage - 1)}
          className="rounded-[3px] border border-[#dfe1e6] bg-white px-3 py-1 text-sm font-medium text-[#172b4d] hover:bg-[#f4f5f7] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          ‹ Prev
        </button>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => goToPage(currentPage + 1)}
          className="rounded-[3px] border border-[#dfe1e6] bg-white px-3 py-1 text-sm font-medium text-[#172b4d] hover:bg-[#f4f5f7] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          Next ›
        </button>
      </div>
    </div>
  );
}
