"use client";

import { DynamicCheckboxListOption } from "./types";

type DynamicCheckboxListProps = {
  name: string;
  label: string;
  value?: string;
  hidden?: boolean;
  optionListSource: DynamicCheckboxListOption[];
  onChange: (value: string) => void;
};

function parseCsvValue(value?: string): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export default function DynamicCheckboxList({
  name,
  label,
  value,
  hidden,
  optionListSource,
  onChange,
}: Readonly<DynamicCheckboxListProps>) {
  if (hidden) {
    return null;
  }

  const selectedValues = new Set(parseCsvValue(value));

  function toggleValue(optionValue: string, checked: boolean) {
    const nextSelected = new Set(selectedValues);

    if (checked) {
      nextSelected.add(optionValue);
    } else {
      nextSelected.delete(optionValue);
    }

    const orderedValues = optionListSource
      .map((item) => item.FIELD_KEY_VALUE)
      .filter((item) => nextSelected.has(item));

    onChange(orderedValues.join(","));
  }

  return (
    <fieldset className="space-y-2 text-sm">
      <legend className="font-medium">{label}</legend>
      <div className="space-y-1 rounded-md border border-zinc-200 p-2 dark:border-zinc-700">
        {optionListSource.map((item) => (
          <label key={item.FIELD_KEY_VALUE} className="flex items-center gap-2">
            <input
              type="checkbox"
              name={name}
              checked={selectedValues.has(item.FIELD_KEY_VALUE)}
              onChange={(event) => toggleValue(item.FIELD_KEY_VALUE, event.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-zinc-300"
            />
            <span className="cursor-pointer text-sm">{item.DISPLAY_TEXT}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
