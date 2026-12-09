"use client";

import { useId } from "react";
import { STATUS_LABELS, TaskStatus } from "@/types";
import { STATUS_STYLES } from "@/components/ui/StatusBadge";

const OPTIONS: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

type Props = {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
};

export default function StatusPicker({ value, onChange }: Props) {
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">Statut</legend>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((status) => (
          <label
            key={status}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--color-principal) ${
              STATUS_STYLES[status]
            } ${value === status ? "ring-2 ring-current" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={status}
              checked={value === status}
              onChange={() => onChange(status)}
              className="sr-only"
            />
            {value === status && (
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor">
                <path d="M7.6 13.2L4.4 10l-1.1 1.1 4.3 4.3 9-9-1.1-1.1z" />
              </svg>
            )}
            {STATUS_LABELS[status]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
