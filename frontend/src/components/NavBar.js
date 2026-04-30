import Link from "next/link";
import { getSession } from "@/lib/session";
import { logoutAction } from "@/app/actions/auth";
import ThemeToggle from "@/components/theme/ThemeToggle";

function getInitials(username) {
  if (!username) return "?";
  return username
    .split(/[\s_-]+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function NavBar() {
  const session = await getSession();

  return (
    <header className="border-b border-[#dfe1e6] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
      <div className="mx-auto flex h-14 items-center gap-6 px-6">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-[#0052cc]"
        >
          <span className="grid h-7 w-7 place-items-center rounded bg-[#0052cc] text-xs font-bold text-white">
            IT
          </span>
          <span className="text-base font-bold text-[#0052cc]">
            Issue Tracker
          </span>
        </Link>

        {/* Nav links (visible when logged in) */}
        {session && (
          <nav className="flex gap-1">
            <Link
              href="/issues"
              className="rounded-[3px] px-3 py-1.5 text-sm font-medium text-[#172b4d] hover:bg-[#ebecf0] dark:text-[#e6edf3] dark:hover:bg-[#21262d]"
            >
              Issues
            </Link>
          </nav>
        )}

        <div className="flex-1" />

        {/* Right side */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {session ? (
            <>
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#5243aa] text-xs font-semibold text-white">
                  {getInitials(session.username)}
                </span>
                <span className="text-sm text-[#6b778c] dark:text-[#8b949e]">
                  {session.username}
                </span>
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-sm font-medium text-[#6b778c] hover:text-[#172b4d] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-[#0052cc] hover:underline dark:text-[#4c9aff]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
