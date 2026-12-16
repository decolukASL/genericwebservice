"use client";

import { type ReactNode, useMemo, useState } from "react";
import LangUtil from '@/utils/lang/LangUtil';
import { useLocale } from "next-intl";

export type MenuSubItem = {
  subitem_key: string;
  subitem_display: string;
  icon?: ReactNode;
};

export type MenuMainItem = {
  mainitem_key: string;
  mainitem_display: string;
  icon?: ReactNode;
  subitem: MenuSubItem[];
};

type MenuBarProps = {
  items: MenuMainItem[];
  onSubItemClick?: (mainItem: MenuMainItem, subItem: MenuSubItem) => void;
  onExit?: () => void;
  currentLocale?: string;
  onLanguageSwitch?: () => void;
  exitIcon?: ReactNode;
  languageSwitchIcon?: ReactNode;
  className?: string;
};

export default function MenuBar({
  items,
  onSubItemClick,
  onExit,
  currentLocale,
  onLanguageSwitch,
  exitIcon,
  languageSwitchIcon,
  className,
}: Readonly<MenuBarProps>) {
  const locale = useLocale();

  const [openMainItemKey, setOpenMainItemKey] = useState<string | null>(null);

  const menuItems = useMemo(() => items ?? [], [items]);
  const exitLabel = LangUtil.getText("Exit", locale) || "Exit";
  const languageLabel = locale.toLowerCase() === "tc"
    ? LangUtil.getText("English", locale) || "EN"
    : LangUtil.getText("繁體中文", locale) || "中文";

  function handleMainItemClick(mainitemKey: string) {
    setOpenMainItemKey((prev) => (prev === mainitemKey ? null : mainitemKey));
  }

  function closeSubMenu() {
    setOpenMainItemKey(null);
  }

  return (
    <nav
      className={`relative z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-slate-100/70 p-2.5 shadow-[0_20px_45px_-28px_rgba(15,23,42,0.55)] backdrop-blur ${className ?? ""}`}
      onMouseLeave={closeSubMenu}
      aria-label="Main menu"
    >
      {menuItems.map((mainItem) => {
        const isOpen = openMainItemKey === mainItem.mainitem_key;

        return (
          <div key={mainItem.mainitem_key} className="relative">
            <button
              type="button"
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold tracking-wide transition duration-200 ${
                isOpen
                  ? "bg-slate-900 text-white shadow-[0_10px_24px_-14px_rgba(15,23,42,0.9)]"
                  : "text-slate-700 hover:bg-white hover:text-slate-900"
              }`}
              onClick={() => handleMainItemClick(mainItem.mainitem_key)}
              aria-expanded={isOpen}
              aria-controls={`submenu-${mainItem.mainitem_key}`}
              aria-current={isOpen ? "page" : undefined}
            >
              {mainItem.icon}
              {LangUtil.getText(mainItem.mainitem_display, locale)}
            </button>

            {isOpen && mainItem.subitem.length > 0 && (
              <div
                id={`submenu-${mainItem.mainitem_key}`}
                className="absolute left-0 top-full mt-2 min-w-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 py-1.5 shadow-[0_26px_55px_-28px_rgba(15,23,42,0.7)] backdrop-blur"
              >
                {mainItem.subitem.map((subItem) => (
                  <button
                    key={subItem.subitem_key}
                    type="button"
                    className="inline-flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100/80 hover:text-slate-900"
                    onClick={() => {
                      onSubItemClick?.(mainItem, subItem);
                      closeSubMenu();
                    }}
                  >
                    {subItem.icon}
                    {LangUtil.getText(subItem.subitem_display, locale)}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-3.5 py-2 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(239,68,68,0.85)] transition duration-200 hover:from-rose-600 hover:to-red-600"
        onClick={onExit}
      >
        {exitIcon}
        {exitLabel}
      </button>

      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-700 to-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:from-slate-800 hover:to-black"
        onClick={onLanguageSwitch}
      >
        {languageSwitchIcon}
        {languageLabel}
      </button>
    </nav>
  );
}
