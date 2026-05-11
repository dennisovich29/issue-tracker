"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function IssueTabs({ openCount, closedCount }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "open";

  const switchTab = (tab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "open") {
      params.delete("tab");
    } else {
      params.set("tab", tab);
    }
    params.delete("page");
    router.replace(`/issues?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex gap-0 border-b-2 border-[#dfe1e6] px-8 dark:border-zinc-700">
      <button
        type="button"
        onClick={() => switchTab("open")}
        className={`relative top-[2px] border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
          activeTab === "open"
            ? "border-[#0052cc] text-[#0052cc]"
            : "border-transparent text-[#6b778c] hover:text-[#172b4d] dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        Open
        <span
          className={`ml-1.5 inline-block rounded-full px-2 py-px text-xs ${
            activeTab === "open"
              ? "bg-[#deebff] text-[#0052cc]"
              : "bg-[#ebecf0] text-[#6b778c] dark:bg-zinc-700 dark:text-zinc-300"
          }`}
        >
          {openCount}
        </span>
      </button>

      <button
        type="button"
        onClick={() => switchTab("closed")}
        className={`relative top-[2px] border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
          activeTab === "closed"
            ? "border-[#0052cc] text-[#0052cc]"
            : "border-transparent text-[#6b778c] hover:text-[#172b4d] dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        Closed
        <span
          className={`ml-1.5 inline-block rounded-full px-2 py-px text-xs ${
            activeTab === "closed"
              ? "bg-[#deebff] text-[#0052cc]"
              : "bg-[#ebecf0] text-[#6b778c] dark:bg-zinc-700 dark:text-zinc-300"
          }`}
        >
          {closedCount}
        </span>
      </button>
    </div>
  );
}
