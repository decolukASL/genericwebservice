"use client";

type DynamicCheckboxProps = {
  name: string;
  label: string;
  value?: boolean;
  hidden?: boolean;
  onChange: (value: boolean) => void;
};

export default function DynamicCheckbox({
  name,
  label,
  value,
  hidden,
  onChange,
}: Readonly<DynamicCheckboxProps>) {
  if (hidden) {
    return null;
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        name={name}
        checked={value ?? false}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 cursor-pointer rounded border-zinc-300"
      />
      <span className="cursor-pointer font-medium">{label}</span>
    </label>
  );
}
