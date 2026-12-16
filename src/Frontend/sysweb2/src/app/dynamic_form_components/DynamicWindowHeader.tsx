"use client";

import { useLocale } from "next-intl";
import LangUtil from "@/utils/lang/LangUtil";

type DynamicWindowHeaderProps = {
  title: string;
  subtitle?: string;
  tagLabel?: string;
  className?: string;
};

export default function DynamicWindowHeader({
  title,
  subtitle,
  tagLabel,
  className,
}: Readonly<DynamicWindowHeaderProps>) {
  const locale = useLocale();
  const translatedTitle = LangUtil.getText(title, locale) || title;
  const translatedSubtitle = subtitle ? LangUtil.getText(subtitle, locale) || subtitle : "";
  const translatedTagLabel = tagLabel ? LangUtil.getText(tagLabel, locale) || tagLabel : "";

  return (
    <header
      className={`shrink-0 border-b border-sky-300/50 bg-gradient-to-r from-cyan-700 via-sky-700 to-blue-800 px-4 py-3 shadow-[0_16px_34px_-22px_rgba(3,105,161,0.7)] ${className ?? ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-semibold tracking-wide text-white">{translatedTitle}</h1>
          {translatedSubtitle ? <p className="mt-1 text-xs text-white/80">{translatedSubtitle}</p> : null}
        </div>
        {translatedTagLabel ? (
          <span className="hidden rounded-full border border-white/35 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-[0.1em] text-white/90 sm:inline-flex">
            {translatedTagLabel}
          </span>
        ) : null}
      </div>
    </header>
  );
}
