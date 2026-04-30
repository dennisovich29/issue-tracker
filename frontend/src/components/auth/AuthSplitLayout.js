export default function AuthSplitLayout({
  sideTitle,
  sideDescription,
  children,
}) {
  return (
    <div className="flex flex-1 items-center justify-center bg-[#f4f5f7] px-4 py-8 dark:bg-black">
      <div className="grid w-full max-w-[1280px] min-h-[560px] overflow-hidden rounded-md border border-[#dfe1e6] bg-white shadow-[0_1px_2px_rgba(9,30,66,0.08),0_0_1px_rgba(9,30,66,0.12)] md:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
        {/* ── Branding side ── */}
        <section className="hidden bg-gradient-to-br from-[#0052cc] to-[#2684ff] p-12 text-white md:flex md:flex-col md:justify-center">
          <h1 className="text-[32px] font-bold leading-tight">{sideTitle}</h1>
          <p className="mt-3 text-[15px] leading-relaxed opacity-90">
            {sideDescription}
          </p>
        </section>

        {/* ── Form side ── */}
        <section className="flex flex-col justify-center p-8 sm:p-12">
          {children}
        </section>
      </div>
    </div>
  );
}
