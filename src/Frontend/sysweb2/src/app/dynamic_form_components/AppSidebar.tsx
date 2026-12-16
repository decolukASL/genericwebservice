"use client";

import { useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import LangUtil from "@/utils/lang/LangUtil";
import type { MenuMainItem, MenuSubItem } from "./MenuBar";

type AppSidebarProps = {
  items: MenuMainItem[];
  activeModuleKey?: string | null;
  onModuleChange?: (mainItem: MenuMainItem) => void;
  onSubItemClick?: (mainItem: MenuMainItem, subItem: MenuSubItem) => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  currentUser?: string;
  systemDate?: string;
  brandName?: string;
  brandSubtitle?: string;
};

const Icon = {
  Menu: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  ChevronDown: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  Payroll: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="9" y1="14" x2="15" y2="14" />
      <line x1="9" y1="18" x2="15" y2="18" />
    </svg>
  ),
  Payment: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  Staff: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Setting: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Home: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  SubItem: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  ),
};

const MODULE_ICON_MAP: Record<string, (p: any) => ReactNode> = {
  Payroll: Icon.Payroll,
  Payment: Icon.Payment,
  Staff: Icon.Staff,
  Setting: Icon.Setting,
};

export default function AppSidebar({
  items,
  activeModuleKey,
  onModuleChange,
  onSubItemClick,
  collapsed = false,
  onToggleCollapsed,
  currentUser,
  systemDate,
  brandName = "SysWeb",
  brandSubtitle = "Wai Tong Co",
}: Readonly<AppSidebarProps>) {
  const locale = useLocale();
  const [openKey, setOpenKey] = useState<string | null>(activeModuleKey ?? items[0]?.mainitem_key ?? null);

  function toggleModule(key: string, mainItem: MenuMainItem) {
    setOpenKey((prev) => (prev === key ? null : key));
    onModuleChange?.(mainItem);
  }

  function handleSubClick(mainItem: MenuMainItem, subItem: MenuSubItem) {
    onSubItemClick?.(mainItem, subItem);
  }

  const sidebarWidthClass = collapsed ? "w-20 md:w-20" : "w-72 md:w-72";

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          collapsed ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        onClick={onToggleCollapsed}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 ease-in-out
          ${sidebarWidthClass}
          ${collapsed ? "-translate-x-full md:translate-x-0 md:w-20" : "translate-x-0"}
          border-r border-slate-200 bg-white shadow-xl md:shadow-sm`}
      >
        {/* Brand header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 px-5 py-4 text-white">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
            <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.2L19.5 8 12 11.8 4.5 8 12 4.2zM4 9.5l7 3.5v7l-7-3.5v-7zm9 10.5v-7l7-3.5v7l-7 3.5z" />
            </svg>
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-bold leading-tight">{brandSubtitle}</div>
              <div className="truncate text-[11.5px] font-medium text-white/80 leading-tight">{brandName}</div>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/20 hover:text-white md:flex"
            aria-label="Toggle sidebar"
          >
            <Icon.Menu width="18" height="18" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
          {/* Home / Dashboard shortcut */}
          <button
            type="button"
            onClick={() => {
              setOpenKey(null);
              onModuleChange?.({ mainitem_key: "__home", mainitem_display: "Dashboard", subitem: [] });
            }}
            className={`mb-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              !activeModuleKey || activeModuleKey === "__home"
                ? "bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-700 shadow-sm ring-1 ring-indigo-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                !activeModuleKey || activeModuleKey === "__home"
                  ? "bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <Icon.Home width="18" height="18" />
            </span>
            {!collapsed && <span className="whitespace-nowrap">{LangUtil.getText("Dashboard", locale) || "Dashboard"}</span>}
          </button>

          {!collapsed && (
            <div className="mb-2 mt-5 px-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {LangUtil.getText("Modules", locale) || "Modules"}
            </div>
          )}

          {/* Module groups */}
          <div className="space-y-1.5">
            {items.map((mainItem) => {
              const IconComp = MODULE_ICON_MAP[mainItem.mainitem_key] ?? Icon.Staff;
              const isOpen = openKey === mainItem.mainitem_key;
              const isActive = activeModuleKey === mainItem.mainitem_key;

              return (
                <div key={mainItem.mainitem_key}>
                  <button
                    type="button"
                    onClick={() => toggleModule(mainItem.mainitem_key, mainItem)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive && !isOpen
                        ? "bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-700 shadow-sm ring-1 ring-indigo-100"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                        isActive
                          ? "bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
                      }`}
                    >
                      <IconComp width="18" height="18" />
                    </span>
                    {!collapsed && (
                      <>
                        <span className="min-w-0 flex-1 truncate text-left">
                          {LangUtil.getText(mainItem.mainitem_display, locale)}
                        </span>
                        <Icon.ChevronDown
                          width="15"
                          height="15"
                          className={`shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        />
                      </>
                    )}
                  </button>

                  {/* Sub items dropdown */}
                  {!collapsed && isOpen && mainItem.subitem.length > 0 && (
                    <div className="mt-1 mb-1.5 ml-3 space-y-0.5 border-l-2 border-indigo-100 pl-3">
                      {mainItem.subitem.map((subItem) => (
                        <button
                          type="button"
                          key={subItem.subitem_key}
                          onClick={() => handleSubClick(mainItem, subItem)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300 transition group-hover:bg-indigo-400" />
                          <span className="min-w-0 flex-1 truncate">
                            {LangUtil.getText(subItem.subitem_display, locale)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* Sidebar footer: user info */}
        {!collapsed && (
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/60 px-4 py-3">
            <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-slate-200">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-[13px] font-bold text-white shadow-sm">
                {(currentUser ?? "U").toString().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-semibold text-slate-800">{currentUser ?? "Guest"}</div>
                <div className="truncate text-[11px] text-slate-500">{systemDate ?? ""}</div>
              </div>
            </div>
            <div className="text-[10.5px] text-center text-slate-400">
              SysWeb · Premium Accounting
            </div>
          </div>
        )}
      </aside>

      {/* Mobile hamburger button */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="fixed bottom-5 left-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-xl shadow-indigo-500/30 transition hover:scale-105 active:scale-95 md:hidden"
        aria-label="Open menu"
      >
        <Icon.Menu width="22" height="22" />
      </button>
    </>
  );
}
