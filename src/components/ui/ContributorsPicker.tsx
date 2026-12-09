"use client";

import { useId, useState } from "react";

type Option = { id: string; name: string; hint?: string };

type Props = {
  legend: string;
  options: Option[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  emptyLabel?: string;
};

export default function ContributorsPicker({
  legend,
  options,
  selectedIds,
  onChange,
  emptyLabel = "Choisir un ou plusieurs collaborateurs",
}: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((s) => s !== id)
        : [...selectedIds, id]
    );

  const count = selectedIds.length;
  const summary =
    count === 0
      ? emptyLabel
      : `${count} collaborateur${count > 1 ? "s" : ""} sélectionné${
          count > 1 ? "s" : ""
        }`;

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-md border border-gray-300 px-3 py-2 text-left text-sm text-gray-700"
      >
        <span>{summary}</span>
        <svg
          aria-hidden="true"
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.584l3.71-4.354a.75.75 0 111.14.976l-4 4.7a.75.75 0 01-1.14 0l-4-4.7a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <ul
        id={panelId}
        hidden={!open}
        className="mt-2 max-h-40 overflow-auto rounded-md border border-gray-200 bg-white p-2 text-sm text-gray-800 shadow-sm"
      >
        {options.length === 0 && (
          <li className="px-2 py-1 text-gray-600">Aucun utilisateur disponible</li>
        )}
        {options.map((option) => (
          <li key={option.id}>
            <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-gray-100">
              <input
                type="checkbox"
                checked={selectedIds.includes(option.id)}
                onChange={() => toggle(option.id)}
                className="h-4 w-4 accent-(--color-principal)"
              />
              <span>
                {option.name}
                {option.hint && (
                  <span className="text-gray-600"> ({option.hint})</span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
