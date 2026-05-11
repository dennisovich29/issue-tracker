"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

const selectClass =
  "min-w-[140px] rounded-[3px] border border-[#dfe1e6] bg-white px-2.5 py-1.5 text-sm text-[#172b4d] outline-none focus:border-[#0052cc] focus:ring-2 focus:ring-[#deebff] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";

export default function IssueFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key, value) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      router.replace(`/issues?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const handleReset = useCallback(() => {
    router.replace("/issues", { scroll: false });
  }, [router]);

  return (
    <div className="flex flex-wrap items-center gap-2 px-8 py-4">
      <input
        type="text"
        placeholder="Search by title or description…"
        defaultValue={searchParams.get("q") ?? ""}
        className="min-w-[220px] flex-1 rounded-[3px] border border-[#dfe1e6] bg-white px-2.5 py-1.5 text-sm text-[#172b4d] outline-none focus:border-[#0052cc] focus:ring-2 focus:ring-[#deebff] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        onKeyDown={(e) => {
          if (e.key === "Enter") updateParam("q", e.target.value.trim());
        }}
      />

      <select
        defaultValue={searchParams.get("priority") ?? ""}
        onChange={(e) => updateParam("priority", e.target.value)}
        className={selectClass}
      >
        <option value="">Priority: Any</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="critical">Critical</option>
      </select>

      <button
        type="button"
        onClick={handleReset}
        className="rounded-[3px] border border-[#dfe1e6] bg-white px-3.5 py-1.5 text-sm font-medium text-[#172b4d] hover:bg-[#f4f5f7] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
      >
        Reset
      </button>
    </div>
  );
}
