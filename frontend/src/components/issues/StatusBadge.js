const STATUS_STYLES = {
  open: "bg-[#0052cc] text-white",
  in_progress: "bg-[#ff8b00] text-white",
  in_review: "bg-[#6554c0] text-white",
  closed: "bg-[#36b37e] text-white",
};

const STATUS_LABELS = {
  open: "Open",
  in_progress: "In Progress",
  in_review: "In Review",
  closed: "Closed",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-[3px] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[status] ?? "bg-gray-200 text-gray-700"}`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
