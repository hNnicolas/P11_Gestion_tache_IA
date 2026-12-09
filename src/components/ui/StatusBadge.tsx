import { STATUS_LABELS, TaskStatus } from "@/types";

export const STATUS_STYLES: Record<TaskStatus, string> = {
  TODO: "bg-(--color-tag1-bg) text-(--color-tag1)",
  IN_PROGRESS: "bg-(--color-tag2-bg) text-(--color-tag2)",
  DONE: "bg-(--color-tag3-bg) text-(--color-tag3)",
  CANCELLED: "bg-gray-100 text-gray-700",
};

export default function StatusBadge({
  status,
  className = "",
}: {
  status: TaskStatus;
  className?: string;
}) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-[10px] px-3 py-1 text-xs font-medium ${STATUS_STYLES[status]} ${className}`}
    >
      <span className="sr-only">Statut : </span>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function getInitials(name?: string | null) {
  if (!name?.trim()) return "?";
  const parts = name.trim().split(/\s+/);
  return parts.length === 1
    ? parts[0].slice(0, 2).toUpperCase()
    : (parts[0][0] + parts[1][0]).toUpperCase();
}
