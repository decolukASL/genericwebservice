"use client";

type DynamicProgressBarProps = {
  label: string;
  value: number;
  max?: number;
  hidden?: boolean;
  showLabel?: boolean;
};

export default function DynamicProgressBar({
  label,
  value,
  max = 100,
  hidden,
  showLabel,
}: Readonly<DynamicProgressBarProps>) {
  if (hidden) {
    return null;
  }

  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className="space-y-1 text-sm">
      <div className="flex items-center justify-between">
        <span className="font-medium">{label}</span>
        {showLabel && (
          <span className="text-xs text-zinc-600 dark:text-zinc-400">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
        <div
          className="h-full bg-gradient-to-r from-zinc-600 to-zinc-900 dark:from-zinc-400 dark:to-zinc-200 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
