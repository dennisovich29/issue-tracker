const PRIORITY_STYLES = {
  low: "bg-[#36b37e] text-white",
  medium: "bg-[#ffab00] text-[#172b4d]",
  high: "bg-[#ff5630] text-white",
  critical: "bg-[#de350b] text-white",
};

const PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export default function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-block rounded-[3px] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${PRIORITY_STYLES[priority] ?? "bg-gray-200 text-gray-700"}`}
    >
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}
