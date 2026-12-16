"use client";

type DynamicSliderProps = {
  name: string;
  label: string;
  value?: number;
  hidden?: boolean;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
};

export default function DynamicSlider({
  name,
  label,
  value,
  hidden,
  min = 0,
  max = 100,
  step = 1,
  onChange,
}: Readonly<DynamicSliderProps>) {
  if (hidden) {
    return null;
  }

  const numValue = value ?? min;

  return (
    <div className="space-y-2 text-sm">
      <label htmlFor={name} className="flex items-center justify-between">
        <span className="font-medium">{label}</span>
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          {numValue}
        </span>
      </label>
      <input
        id={name}
        type="range"
        name={name}
        min={min}
        max={max}
        step={step}
        value={numValue}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 cursor-pointer rounded-lg bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-zinc-100"
      />
    </div>
  );
}
