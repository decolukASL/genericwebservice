"use client";

import { DynamicDropdownOption } from "./types";

type DynamicComboBoxProps = {
  name: string;
  label: string;
  value?: string;
  hidden?: boolean;
  options: DynamicDropdownOption[];
  onChange: (value: string) => void;
  onCustomInput?: (text: string) => void;
};

export default function DynamicComboBox({
  name,
  label,
  value,
  hidden,
  options,
  onChange,
  onCustomInput,
}: Readonly<DynamicComboBoxProps>) {
  if (hidden) {
    return null;
  }

  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <input
        type="text"
        name={name}
        list={`${name}-options`}
        value={value ?? ""}
        onChange={(event) => {
          onChange(event.target.value);
          onCustomInput?.(event.target.value);
        }}
        placeholder="Select or type..."
        className="h-10 rounded-md border border-zinc-300 bg-transparent px-3 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
      />
      <datalist id={`${name}-options`}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </datalist>
    </label>
  );
}
