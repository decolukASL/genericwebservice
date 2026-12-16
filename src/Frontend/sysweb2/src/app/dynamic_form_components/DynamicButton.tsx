"use client";

type DynamicButtonProps = {
  label: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
};

export default function DynamicButton({
  label,
  type = "button",
  disabled,
  onClick,
}: DynamicButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-2 text-sm font-semibold tracking-wide text-white shadow-[0_12px_24px_-14px_rgba(8,145,178,0.85)] transition duration-200 hover:from-cyan-700 hover:to-blue-700 hover:shadow-[0_16px_28px_-16px_rgba(2,132,199,0.95)] active:translate-y-[1px] active:shadow-[0_8px_18px_-12px_rgba(14,116,144,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
    >
      {label}
    </button>
  );
}
