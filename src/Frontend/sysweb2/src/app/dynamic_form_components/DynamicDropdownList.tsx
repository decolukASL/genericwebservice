"use client";

import { useMemo, useState } from "react";
import { DynamicDropdownOption } from "./types";

type DynamicDropdownListProps = {
  name: string;
  label: string;
  value?: string;
  hidden?: boolean;
  options: DynamicDropdownOption[];
  onChange: (value: string) => void;
};

export default function DynamicDropdownList({
  name,
  label,
  value,
  hidden,
  options,
  onChange,
}: Readonly<DynamicDropdownListProps>) {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [filterText, setFilterText] = useState("");

  const filteredOptions = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) {
      return options;
    }

    return options.filter((option) => {
      const labelText = option.label.toLowerCase();
      const valueText = option.value.toLowerCase();
      return labelText.includes(query) || valueText.includes(query);
    });
  }, [filterText, options]);

  if (hidden) {
    return null;
  }

  return (
    <label className="flex flex-col gap-1 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">{label}</span>
        <button
          type="button"
          className="inline-flex h-6 w-6 items-center justify-center rounded border border-zinc-300 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          aria-label={`Toggle filter for ${label}`}
          onClick={() => {
            setIsSearchVisible((current) => !current);
            if (isSearchVisible) {
              setFilterText("");
            }
          }}
        >
          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current" aria-hidden="true">
            <path d="M10 2a8 8 0 1 0 5.293 14L21 21.707 22.707 20l-5.707-5.707A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z" />
          </svg>
        </button>
      </div>

      {isSearchVisible && (
        <input
          type="text"
          value={filterText}
          placeholder="Filter options"
          onChange={(event) => setFilterText(event.target.value)}
          className="h-8 rounded-md border border-zinc-300 bg-transparent px-2 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
        />
      )}

      <select
        name={name}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-md border border-zinc-300 bg-transparent px-3 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
      >
        <option value="">Select</option>
        {filteredOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
