function getInitials(username) {
  if (!username) return "?";
  return username
    .split(/[\s_-]+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function UserCell({ user }) {
  if (!user) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm italic text-[#6b778c] dark:text-zinc-400">
        — Unassigned
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#5243aa] text-[10px] font-semibold text-white">
        {getInitials(user.username)}
      </span>
      <span className="text-sm text-[#172b4d] dark:text-zinc-100">
        {user.username}
      </span>
    </span>
  );
}
