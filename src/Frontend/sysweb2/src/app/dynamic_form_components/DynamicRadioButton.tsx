"use client";

import { DynamicDropdownOption } from "./types";

type DynamicRadioButtonProps = {
  name: string;
  label: string;
  value?: string;
  hidden?: boolean;
  options: DynamicDropdownOption[];
  onChange: (value: string) => void;
};

export default function DynamicRadioButton({
  name,
  label,
  value,
  hidden,
  options,
  onChange,
}: Readonly<DynamicRadioButtonProps>) {
  if (hidden) {
    return null;
  }

  return (
    <fieldset className="space-y-2 text-sm">
      <legend className="font-medium">{label}</legend>
      <div className="space-y-1">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(event) => onChange(event.target.value)}
              className="h-4 w-4 cursor-pointer"
            />
            <span className="cursor-pointer text-sm">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
