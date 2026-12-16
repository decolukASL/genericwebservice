"use client";

type DynamicToggleSwitchProps = {
  name: string;
  label: string;
  value?: boolean;
  hidden?: boolean;
  onChange: (value: boolean) => void;
};

export default function DynamicToggleSwitch({
  name,
  label,
  value,
  hidden,
  onChange,
}: Readonly<DynamicToggleSwitchProps>) {
  if (hidden) {
    return null;
  }

  const isEnabled = value ?? false;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(!isEnabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          isEnabled
            ? "bg-zinc-900 dark:bg-zinc-100"
            : "bg-zinc-300 dark:bg-zinc-600"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            isEnabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
      <label
        htmlFor={name}
        className="cursor-pointer text-sm font-medium"
        onClick={() => onChange(!isEnabled)}
      >
        {label}
      </label>
      <input type="hidden" name={name} value={isEnabled ? "true" : "false"} />
    </div>
  );
}
