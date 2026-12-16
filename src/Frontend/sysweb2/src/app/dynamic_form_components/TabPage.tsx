"use client";

import { ReactNode } from "react";
import LangUtil from '@/utils/lang/LangUtil';
import { useLocale } from "next-intl";

export type TabPageItem = {
  key: string;
  title: string;
  content: ReactNode;
  closable?: boolean;
};

type TabPageProps = {
  items: TabPageItem[];
  activeKey: string | null;
  onTabChange: (key: string) => void;
  onTabClose?: (key: string) => void;
  emptyMessage?: string;
};

export default function TabPage({
  items,
  activeKey,
  onTabChange,
  onTabClose,
  emptyMessage,
}: Readonly<TabPageProps>) {
  const activeTab = items.find((item) => item.key === activeKey) ?? null;
  const locale = useLocale();

  const translatedEmptyMessage = LangUtil.getText("No tab opened yet.", locale) || emptyMessage || "No tab opened yet.";

  if (items.length === 0) {
    return (
      <div className="w-full max-w-full rounded-2xl border border-dashed border-slate-300/80 bg-gradient-to-br from-white to-slate-100 p-10 text-center text-sm text-slate-600 shadow-[0_12px_40px_-28px_rgba(15,23,42,0.45)]">
        {translatedEmptyMessage}
      </div>
    );
  }

  return (
    <section className="flex h-full min-h-[420px] w-full max-w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50/40 shadow-[0_26px_65px_-38px_rgba(15,23,42,0.55)]">
      <div className="flex w-full max-w-full min-w-0 flex-wrap items-center gap-1.5 overflow-x-auto border-b border-sky-300/40 bg-gradient-to-r from-cyan-700 via-sky-700 to-blue-800 p-2">
        {items.map((tab) => {
          const isActive = tab.key === activeKey;
          const translatedTabTitle = LangUtil.getText(tab.title, locale) || tab.title;

          return (
            <div key={tab.key} className="group flex items-center">
              <button
                type="button"
                className={`rounded-xl px-3.5 py-2 text-sm tracking-wide transition duration-200 ${
                  isActive
                    ? "bg-white/95 font-semibold text-sky-900 shadow-[0_10px_24px_-12px_rgba(12,74,110,0.45)]"
                    : "text-white/85 hover:bg-white/20 hover:text-white"
                }`}
                onClick={() => onTabChange(tab.key)}
                aria-current={isActive ? "page" : undefined}
              >
                 {translatedTabTitle}
              </button>
              {tab.closable !== false && (
                <button
                  type="button"
                  className={`ml-1 rounded-lg px-2 py-1 text-xs leading-none transition ${
                    isActive
                      ? "text-sky-900/80 hover:bg-white/80 hover:text-sky-950"
                      : "text-white/70 hover:bg-white/20 hover:text-white"
                  }`}
                  aria-label={`Close ${tab.title}`}
                  onClick={() => onTabClose?.(tab.key)}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="h-full w-full max-w-full min-w-0 flex-1 overflow-auto">
        {activeTab?.content}
      </div>
    </section>
  );
}
