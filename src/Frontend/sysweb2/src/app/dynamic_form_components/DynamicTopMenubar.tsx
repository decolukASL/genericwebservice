"use client";

import { ReactNode } from "react";
import LangUtil from "@/utils/lang/LangUtil";
import { useLocale } from "next-intl";

type DynamicTopMenubarProps = {
  actions?: DynamicTopMenubarAction[];
  onNew?: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
  onExit?: () => void;
  className?: string;
};

type DynamicTopMenubarAction = {
  key: string;
  title: string;
  label: string;
  onClick: () => void;
  icon: ReactNode;
  tone?: "default" | "emerald" | "rose" | "slate";
};

function MenuButton({
  title,
  onClick,
  children,
  className,
}: {
  title: string;
  onClick: () => void;
  children: ReactNode;
  className: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  );
}

export default function DynamicTopMenubar({
  actions,
  onNew,
  onEdit,
  onRemove,
  onExit,
  className,
}: Readonly<DynamicTopMenubarProps>) {
  const locale = useLocale();
  const t = (key: string, fallback: string) => LangUtil.getText(key, locale) || fallback || key;

  const fallbackActions: DynamicTopMenubarAction[] = [
      {
        key: "new",
        title: t("New", "New"),
        label: t("New", "New"),
        onClick: onNew ?? (() => {}),
        tone: "default",
        icon: (
          <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] fill-current" aria-hidden="true">
            <path d="M11 5h2v14h-2z" />
            <path d="M5 11h14v2H5z" />
          </svg>
        ),
      },
      {
        key: "edit",
        title: t("Edit", "Edit"),
        label: t("Edit", "Edit"),
        onClick: onEdit ?? (() => {}),
        tone: "default",
        icon: (
          <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] fill-current" aria-hidden="true">
            <path d="m4 20 4.5-1L19 8.5 15.5 5 5 15.5 4 20z" />
          </svg>
        ),
      },
      {
        key: "remove",
        title: t("Remove", "Remove"),
        label: t("Remove", "Remove"),
        onClick: onRemove ?? (() => {}),
        tone: "rose",
        icon: (
          <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] fill-current" aria-hidden="true">
            <path d="M7 6h10l-1 14H8L7 6zm3-3h4l1 2H9l1-2z" />
          </svg>
        ),
      },
      {
        key: "exit",
        title: t("Exit", "Exit"),
        label: t("Exit", "Exit"),
        onClick: onExit ?? (() => {}),
        tone: "default",
        icon: (
          <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] fill-current" aria-hidden="true">
            <path d="M10 4h10v16H10v-2h8V6h-8V4z" />
            <path d="M13 8 6 12l7 4v-3h6v-2h-6V8z" />
          </svg>
        ),
      },
    ];

  const menuActions: DynamicTopMenubarAction[] = actions ?? fallbackActions;

  const toneClassNames: Record<NonNullable<DynamicTopMenubarAction["tone"]>, string> = {
    default:
      "border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-slate-100/70 text-slate-700 shadow-[0_16px_26px_-24px_rgba(15,23,42,0.45)] hover:border-slate-300 hover:shadow-[0_22px_40px_-26px_rgba(15,23,42,0.58)]",
    emerald:
      "border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50 to-emerald-100/70 text-emerald-700 shadow-[0_16px_26px_-24px_rgba(16,185,129,0.45)] hover:border-emerald-300 hover:shadow-[0_22px_40px_-26px_rgba(16,185,129,0.58)]",
    rose:
      "border-rose-200/80 bg-gradient-to-br from-white via-rose-50 to-rose-100/70 text-rose-700 shadow-[0_16px_26px_-24px_rgba(244,63,94,0.45)] hover:border-rose-300 hover:shadow-[0_22px_40px_-26px_rgba(244,63,94,0.6)]",
    slate:
      "border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-slate-100/70 text-slate-700 shadow-[0_16px_26px_-24px_rgba(15,23,42,0.45)] hover:border-slate-300 hover:shadow-[0_22px_40px_-26px_rgba(15,23,42,0.58)]",
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-slate-50/80 p-2.5 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)] backdrop-blur ${className ?? ""}`}
    >
      {menuActions.map((action) => (
        <MenuButton
          key={action.key}
          title={t(action.title, action.title)}
          onClick={action.onClick}
          className={`group inline-flex h-[92px] w-[92px] flex-col items-center justify-between rounded-3xl border px-2 py-2 text-xs font-semibold transition duration-200 hover:-translate-y-1 active:translate-y-[1px] ${toneClassNames[action.tone ?? "default"]}`}
        >
          <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-transparent shadow-none ring-0">
            {action.icon}
          </span>
          <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-[11px] leading-none tracking-wide text-current">
            {t(action.label, action.label)}
          </span>
        </MenuButton>
      ))}
    </div>
  );
}
