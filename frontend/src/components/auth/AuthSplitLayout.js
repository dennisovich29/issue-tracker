import ThemeToggle from "@/components/theme/ThemeToggle";

export default function AuthSplitLayout({
  sideTitle,
  sideDescription,
  children,
}) {
  return (
    <div className="relative flex flex-1 items-center justify-center bg-[#f4f5f7] px-4 py-8 dark:bg-[#0d1117]">
      <div className="absolute right-4 top-4 z-10 md:right-8 md:top-8">
        <ThemeToggle />
      </div>
      <div className="grid w-full max-w-[1280px] min-h-[560px] overflow-hidden rounded-md border border-[#dfe1e6] bg-white shadow-[0_1px_2px_rgba(9,30,66,0.08),0_0_1px_rgba(9,30,66,0.12)] dark:border-[#30363d] dark:bg-[#161b22] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)] md:grid-cols-2">
        {/* ── Branding side ── */}
        <section className="hidden bg-gradient-to-br from-[#0052cc] to-[#2684ff] p-12 text-white md:flex md:flex-col md:justify-center">
          <h1 className="text-[32px] font-bold leading-tight">{sideTitle}</h1>
          <p className="mt-3 text-[15px] leading-relaxed opacity-90">
            {sideDescription}
          </p>
        </section>

        {/* ── Form side ── */}
        <section className="flex flex-col justify-center bg-white p-8 sm:p-12 dark:bg-[#161b22]">
          {children}
        </section>
      </div>
    </div>
  );
}
