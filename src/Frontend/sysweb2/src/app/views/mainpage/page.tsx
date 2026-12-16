"use client";

import { type ReactNode, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import TabPage from "@/dynamic_form_components/TabPage";
import AppSidebar from "@/dynamic_form_components/AppSidebar";
import type { MenuMainItem, MenuSubItem } from "@/dynamic_form_components/MenuBar";
import { clearLogin, isLoggedIn } from "@/app/views/auth-client";
import { toLocalePath } from "@/app/i18n/locale";
import menuConfig from "@/app/views/mainpage/menuConfig.json";
import { CONFIG } from "@/app/config";
import LangUtil from "@/utils/lang/LangUtil";
import { callExecute } from "@/dal/DataAccessLayer";
import type { ExecuteResult } from "@/models/interface/GlobalInterface";
import ViewPayrollPanel from "@/app/views/payroll/viewpayrollpage/page";
import ViewInvoicePage from "@/app/views/invoice/viewinvoicepage/page";
import ViewPaymentPanel from "@/app/views/payment/viewpaymentpage/page";
import OutstandingPanel from "@/app/views/payment/outstandingpage/page";
import ReportPage from "@/app/views/payment/reportpage/page";
import StaffListPanel from "@/app/views/staff/stafflistpage/page";
import LanguageSettingPanel from "@/app/views/setting/languagepage/page";
import ListViewSettingPanel from "@/app/views/setting/listviewpage/page";
import ConfigSettingPanel from "@/app/views/setting/configpage/page";

type UnknownPanelProps = {
  name: string;
};

type PersistedTab = {
  key: string;
  title: string;
  subitemKey: string;
  subitemDisplay: string;
  closable?: boolean;
};

const TABS_STORAGE_KEY = "sysweb:mainpage:tabs";
const ACTIVE_TAB_STORAGE_KEY = "sysweb:mainpage:active-tab";
const SIDEBAR_COLLAPSE_KEY = "sysweb:mainpage:sidebar-collapsed";

function readStoredTabs(): PersistedTab[] {
  if (globalThis.window === undefined) return [];
  const storedTabs = globalThis.window.sessionStorage.getItem(TABS_STORAGE_KEY);
  if (!storedTabs) return [];
  try {
    return JSON.parse(storedTabs) as PersistedTab[];
  } catch {
    globalThis.window.sessionStorage.removeItem(TABS_STORAGE_KEY);
    return [];
  }
}

function readStoredActiveKey(): string | null {
  if (globalThis.window === undefined) return null;
  return globalThis.window.sessionStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
}

function readStoredSidebarCollapsed(): boolean {
  if (globalThis.window === undefined) return false;
  const val = globalThis.window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
  return val === "1";
}

function UnknownPanel({ name }: Readonly<UnknownPanelProps>) {
  return (
    <section className="space-y-2 p-6">
      <h3 className="text-lg font-semibold text-slate-900">{name}</h3>
      <p className="text-sm text-slate-600">This page is not configured yet.</p>
    </section>
  );
}

const tabContentBySubItemKey: Record<string, ReactNode> = {
  "view payroll": <ViewPayrollPanel />,
  "view invoice": <ViewInvoicePage />,
  "view payment": <ViewPaymentPanel />,
  "view outstanding": <OutstandingPanel />,
  REPORT: <ReportPage />,
  "view Staff List": <StaffListPanel />,
  "Language Setting": <LanguageSettingPanel />,
  "ListView Setting": <ListViewSettingPanel />,
  "Config Setting": <ConfigSettingPanel />,
};

function buildTabContent(subitemKey: string, subitemDisplay: string, onExitTab?: () => void): ReactNode {
  if (subitemKey === "Language Setting") return <LanguageSettingPanel onExitTab={onExitTab} />;
  if (subitemKey === "ListView Setting") return <ListViewSettingPanel onExitTab={onExitTab} />;
  if (subitemKey === "Config Setting") return <ConfigSettingPanel onExitTab={onExitTab} />;
  if (subitemKey === "view invoice") return <ViewInvoicePage onExitTab={onExitTab} />;
  if (subitemKey === "view payment") return <ViewPaymentPanel onExitTab={onExitTab} />;
  if (subitemKey === "REPORT") return <ReportPage onExitTab={onExitTab} />;
  if (subitemKey === "view payroll") return <ViewPayrollPanel onExitTab={onExitTab} />;
  if (subitemKey === "view Staff List") return <StaffListPanel onExitTab={onExitTab} />;
  return tabContentBySubItemKey[subitemKey] ?? <UnknownPanel name={subitemDisplay} />;
}

/* ========== Icons ========== */
const Icon = {
  Home: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Bell: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Calendar: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Logout: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Refresh: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  Chevron: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  User: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Lang: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M5 8l6 6" />
      <path d="M4 14l6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="M22 22l-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  ),
  Menu: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Invoice: (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" opacity="0.95" />
      <polyline points="14 2 14 8 20 8" stroke="white" strokeWidth="1.5" fill="none" />
      <path d="M16 13H8M16 17H8M10 9H8" stroke="white" strokeWidth="1.5" fill="none" />
    </svg>
  ),
  Money: (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M12 1v22" opacity="0.95" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="white" strokeWidth="1.8" fill="none" />
    </svg>
  ),
  Payroll: (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" opacity="0.95" />
      <polyline points="14 2 14 8 20 8" stroke="white" strokeWidth="1.5" fill="none" />
      <circle cx="12" cy="15" r="2.5" fill="white" />
    </svg>
  ),
  People: (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" opacity="0.9" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" opacity="0.8" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" opacity="0.8" />
    </svg>
  ),
  Config: (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <circle cx="12" cy="12" r="3" opacity="0.2" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" opacity="0.95" />
    </svg>
  ),
  Report: (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M3 3v18h18" opacity="0.95" />
      <path d="M7 15l4-4 3 3 5-6" stroke="white" strokeWidth="2" fill="none" />
    </svg>
  ),
};

/* ========== Modern Dashboard (Home View) ========== */
type CustomerRow = { id: string; name: string; tel: string; balance: number };
type DashboardRowData = Record<string, string | number | null>;

function findDashValue(row: DashboardRowData, candidates: string[]): string {
  const rowEntries = Object.entries(row);
  for (const field of candidates) {
    const found = rowEntries.find(([key]) => key.toLowerCase() === field.toLowerCase());
    if (found?.[1] != null) {
      return String(found[1]);
    }
  }
  return "";
}

function toDashNumber(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrencyNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function normalizeDashRows(data: unknown): DashboardRowData[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is DashboardRowData => typeof item === "object" && item !== null);
  }

  if (typeof data === "string") {
    try {
      return normalizeDashRows(JSON.parse(data));
    } catch {
      return [];
    }
  }

  if (data && typeof data === "object") {
    const objectData = data as Record<string, unknown>;
    const preferredKeys = ["rows", "data", "DATA", "FUNC_DATA", "items", "ITEMS"];
    for (const key of preferredKeys) {
      if (key in objectData) {
        const rows = normalizeDashRows(objectData[key]);
        if (rows.length > 0) return rows;
      }
    }
  }

  return [];
}

function Dashboard({ onOpenTab, menuCfg }: { onOpenTab: (m: any, s: any) => void; menuCfg: any }) {
  const locale = useLocale();
  const t = (key: string) => LangUtil.getText(key, locale) || key;
  const today = new Date().toLocaleDateString();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [customersLoading, setCustomersLoading] = useState<boolean>(true);
  const [customersError, setCustomersError] = useState<string | null>(null);
  const [invoiceRows, setInvoiceRows] = useState<Array<{ month: string; total: number }>>([]);
  const [paymentRows, setPaymentRows] = useState<Array<{ month: string; total: number }>>([]);
  const [dashboardSummary, setDashboardSummary] = useState({
    totalOutstanding: 0,
    invoiceTotal: 0,
    invoiceCount: 0,
    customerCount: 0,
  });

  const fetchCustomers = useCallback(async () => {
    setCustomersLoading(true);
    setCustomersError(null);
    try {
      const params = {
        FUNC_TYPE: "CLIENT",
        FUNC_EXEC: "GET_LIST_DATA",
        FUNC_DATA: "",
        FUNC_USER_ID: "",
        FUNC_LANG: String(locale).toUpperCase(),
      };

      const result = (await callExecute(params)) as ExecuteResult;
      const rawRows = normalizeDashRows(result?.FUNC_DATA);

      if (rawRows.length === 0) {
        const nonCredParams = { ...params, FUNC_TOKEN: "", FUNC_USER_ID: "" };
        const nonCredResult = (await (async () => {
          try {
            const { callExecuteNonCred } = await import("@/dal/DataAccessLayer");
            return (await callExecuteNonCred(nonCredParams)) as ExecuteResult;
          } catch {
            return { FUNC_DATA: null } as ExecuteResult;
          }
        })());
        const nonCredRows = normalizeDashRows(nonCredResult?.FUNC_DATA);
        const source = nonCredRows.length > 0 ? nonCredRows : rawRows;

        const parsed: CustomerRow[] = source.slice(0, 20).map((r, idx) => ({
          id: findDashValue(r, ["cli_no", "CLI_NO", "clientCode", "client_code", "clientNo", "cliCode", "CliCode", "id", "ID", "RowID", "row_id"]) || String(idx + 1).padStart(3, "0"),
          name: findDashValue(r, ["cli_name", "CLI_NAME", "clientName", "client_name", "cliFullName", "ClientName", "name", "Name"]) || "-",
          tel: findDashValue(r, ["cli_tel", "CLI_TEL", "clientTel", "tel", "Tel", "telephone", "Telephone", "phone", "Phone", "cliPhone", "cli_mobile"]) || "-",
          balance: toDashNumber(
            findDashValue(r, ["balance", "Balance", "cli_balance", "CLI_BALANCE", "clientBalance", "outstanding", "Outstanding", "amount", "Amount", "cli_amt", "Amt"]) || 0
          ),
        }));
        setCustomers(parsed);
      } else {
        const parsed: CustomerRow[] = rawRows.slice(0, 20).map((r, idx) => ({
          id: findDashValue(r, ["cli_no", "CLI_NO", "clientCode", "client_code", "clientNo", "cliCode", "CliCode", "id", "ID", "RowID", "row_id"]) || String(idx + 1).padStart(3, "0"),
          name: findDashValue(r, ["cli_name", "CLI_NAME", "clientName", "client_name", "cliFullName", "ClientName", "name", "Name"]) || "-",
          tel: findDashValue(r, ["cli_tel", "CLI_TEL", "clientTel", "tel", "Tel", "telephone", "Telephone", "phone", "Phone", "cliPhone", "cli_mobile"]) || "-",
          balance: toDashNumber(
            findDashValue(r, ["balance", "Balance", "cli_balance", "CLI_BALANCE", "clientBalance", "outstanding", "Outstanding", "amount", "Amount", "cli_amt", "Amt"]) || 0
          ),
        }));
        setCustomers(parsed);
      }
    } catch (err) {
      setCustomersError(err instanceof Error ? err.message : "Failed to load client list.");
      setCustomers([]);
    } finally {
      setCustomersLoading(false);
    }
  }, [locale]);

  const fetchDashboardSummary = useCallback(async () => {
    setCustomersLoading(true);
    setCustomersError(null);
    try {
      const params = {
        FUNC_TYPE: "DASHBOARD",
        FUNC_EXEC: "GET_DATA",
        FUNC_DATA: "",
        FUNC_USER_ID: "",
        FUNC_LANG: String(locale).toUpperCase(),
      };

      const result = (await callExecute(params)) as ExecuteResult;
      const payload = Array.isArray(result?.FUNC_DATA) ? result.FUNC_DATA[0] : result?.FUNC_DATA ?? {};
      const clientList = Array.isArray(payload?.rClientOutstandingPayment) ? payload.rClientOutstandingPayment : [];
      const invoiceList = Array.isArray(payload?.rInvDetail) ? payload.rInvDetail : [];
      const outstandingByMonthList = Array.isArray(payload?.rOutstandingPaymentByMth)
        ? payload.rOutstandingPaymentByMth
        : invoiceList;
      const paymentByMonthList = Array.isArray(payload?.rPaymentByMth)
        ? payload.rPaymentByMth
        : [];
      const outstandingTotal = toDashNumber(payload?.rOutstandingPayment);

      const invoiceMap = new Map<string, number>();
      for (const entry of outstandingByMonthList as Record<string, unknown>[]) {
        const rawMonth = String(findDashValue(entry as DashboardRowData, ["rYrMth", "rMth", "yrMth", "yearMonth", "month", "mth"]) ?? "").trim();
        if (!rawMonth) continue;

        const monthKey = rawMonth.length >= 6 ? `${rawMonth.slice(0, 4)}-${rawMonth.slice(4, 6)}` : rawMonth;
        const monthValue = toDashNumber(findDashValue(entry as DashboardRowData, ["rTotal", "rOutstanding", "amount", "total", "amt", "TOTAL"]));
        invoiceMap.set(monthKey, (invoiceMap.get(monthKey) ?? 0) + monthValue);
      }

      const parsedInvoiceRows = Array.from(invoiceMap.entries())
        .map(([month, total]) => ({ month, total }))
        .sort((a, b) => b.month.localeCompare(a.month));

      setInvoiceRows(parsedInvoiceRows);

      const paymentMap = new Map<string, number>();
      for (const entry of paymentByMonthList as Record<string, unknown>[]) {
        const rawMonth = String(findDashValue(entry as DashboardRowData, ["rYrMth", "rMth", "yrMth", "yearMonth", "month", "mth"]) ?? "").trim();
        if (!rawMonth) continue;

        const monthKey = rawMonth.length >= 6 ? `${rawMonth.slice(0, 4)}-${rawMonth.slice(4, 6)}` : rawMonth;
        const monthValue = toDashNumber(findDashValue(entry as DashboardRowData, ["rTotal", "rPayment", "amount", "total", "amt", "TOTAL"]));
        paymentMap.set(monthKey, (paymentMap.get(monthKey) ?? 0) + monthValue);
      }

      const parsedPaymentRows = Array.from(paymentMap.entries())
        .map(([month, total]) => ({ month, total }))
        .sort((a, b) => b.month.localeCompare(a.month));

      setPaymentRows(parsedPaymentRows);

      const mappedCustomers = clientList.slice(0, 20).map((row: Record<string, unknown>, idx: number) => ({
        id: String(row.cli_no ?? idx + 1),
        name: String(row.cli_name ?? "-"),
        tel: "-",
        balance: toDashNumber(row.rTotal),
      }));

      if (mappedCustomers.length > 0) {
        setCustomers(mappedCustomers);
        setCustomersLoading(false);
      } else {
        setCustomers([]);
        setCustomersLoading(false);
        void fetchCustomers();
      }

      setDashboardSummary({
        totalOutstanding: outstandingTotal,
        invoiceTotal: invoiceList.reduce((sum: number, entry: Record<string, unknown>) => sum + toDashNumber(entry.rTotal), 0),
        invoiceCount: invoiceList.length,
        customerCount: clientList.length,
      });
    } catch {
      setCustomersLoading(false);
      setPaymentRows([]);
      setDashboardSummary({ totalOutstanding: 0, invoiceTotal: 0, invoiceCount: 0, customerCount: 0 });
      void fetchCustomers();
    }
  }, [fetchCustomers, locale]);

  useEffect(() => {
    void fetchDashboardSummary();
  }, [fetchDashboardSummary]);

  const find = (mainKey: string, subKey: string) => {
    const m = menuCfg.find((x: any) => x.mainitem_key === mainKey);
    if (!m) return null;
    const s =
      m.subitem.find((x: any) => x.subitem_key === subKey) ||
      m.subitem.find((x: any) => String(x.subitem_display).toLowerCase().includes(String(subKey).toLowerCase()));
    return s ? { m, s } : null;
  };

  const go = (mainKey: string, subKey: string) => {
    const found = find(mainKey, subKey);
    if (found) onOpenTab(found.m, found.s);
  };

  /* Data */
  const customerCount = dashboardSummary.customerCount || customers.length;

  const stats = [
    {
      label: t("Total Customers"),
      value: String(customerCount),
      change: dashboardSummary.customerCount > 0 ? `${dashboardSummary.customerCount} active clients` : "0 active clients",
      changeType: "up" as const,
      icon: <Icon.People width="22" height="22" />,
      gradient: "from-indigo-500 via-purple-500 to-pink-500",
      onClick: () => go("Payment", "view outstanding"),
    },
    {
      label: t("Outstanding Amount"),
      value: formatCurrencyNumber(dashboardSummary.totalOutstanding || 0),
      change: dashboardSummary.totalOutstanding > 0 ? `${formatCurrencyNumber(Math.max(dashboardSummary.totalOutstanding * 0.18, 0))} due soon` : "$0 due soon",
      changeType: "warn" as const,
      icon: <Icon.Money width="22" height="22" />,
      gradient: "from-amber-500 via-orange-500 to-red-500",
      onClick: () => go("Payment", "view outstanding"),
    },
    {
      label: t("Active Invoices"),
      value: String(dashboardSummary.invoiceCount || 0),
      change: dashboardSummary.invoiceTotal > 0 ? `${formatCurrencyNumber(dashboardSummary.invoiceTotal)} total` : "$0 total",
      changeType: "down" as const,
      icon: <Icon.Invoice width="22" height="22" />,
      gradient: "from-sky-500 via-cyan-500 to-blue-500",
      onClick: () => go("Payment", "view invoice"),
    },
    {
      label: t("Active Staff"),
      value: "36",
      change: "2 on leave",
      changeType: "up" as const,
      icon: <Icon.Payroll width="22" height="22" />,
      gradient: "from-emerald-500 via-teal-500 to-green-500",
      onClick: () => go("Staff", "view Staff List"),
    },
  ];

  const agedData = [
    { label: "0-30", amount: 0, color: "#10b981", pct: 0 },
    { label: "31-60", amount: 0, color: "#f59e0b", pct: 0 },
    { label: "61-90", amount: 0, color: "#d87a23", pct: 0 },
    { label: "Over 90 days", amount: 5521, color: "#ef4444", pct: 100 },
  ];
  const totalAmt = agedData.reduce((s, x) => s + x.amount, 0);
  const circumference = totalAmt || 1;
  let cumulative = 0;
  const segments = agedData
    .map((x) => {
      const startPct = (cumulative / circumference) * 100;
      cumulative += x.amount;
      const endPct = (cumulative / circumference) * 100;
      return `${x.color} ${startPct}% ${endPct}%`;
    })
    .join(", ");

  /* Quick actions (task nodes) */
  const quickActions = [
    { label: t("New Invoice"), icon: <Icon.Invoice width="22" height="22" />, onClick: () => go("Payment", "view invoice") },
    { label: t("Receive Payment"), icon: <Icon.Money width="22" height="22" />, onClick: () => go("Payment", "view payment") },
    { label: t("Run Payroll"), icon: <Icon.Payroll width="22" height="22" />, onClick: () => go("Payroll", "view payroll") },
    { label: t("Staff List"), icon: <Icon.People width="22" height="22" />, onClick: () => go("Staff", "view Staff List") },
    { label: t("Reports"), icon: <Icon.Report width="22" height="22" />, onClick: () => go("Payment", "REPORT") },
    { label: t("System Config"), icon: <Icon.Config width="22" height="22" />, onClick: () => go("Setting", "Config Setting") },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6 xl:p-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 text-[12.5px] font-medium uppercase tracking-[0.12em] text-indigo-600">
            {today}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[28px]">
            {t("Welcome back")}, 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("Here's what's happening in your business today")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className="app-btn"
            onClick={() => go("Payment", "REPORT")}
          >
            <Icon.Report width="16" height="16" />
            {t("Reports")}
          </button>
          <button
            className="app-btn app-btn-primary"
            onClick={() => go("Payment", "view invoice")}
          >
            <Icon.Invoice width="16" height="16" />
            {t("New Invoice")}
          </button>
        </div>
      </div>

      {/* Stat cards (RWD grid) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={s.onClick}
            className="group app-stat-card flex items-start gap-4 text-left"
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${s.gradient} text-white shadow-md transition-transform group-hover:scale-105`}>
              {s.icon}
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <div className="text-[12.5px] font-medium text-slate-500">{s.label}</div>
              <div className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
                {s.value}
              </div>
              <div
                className={`mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold ${
                  s.changeType === "up"
                    ? "text-emerald-600"
                    : s.changeType === "warn"
                    ? "text-amber-600"
                    : "text-slate-500"
                }`}
              >
                {s.changeType === "up" && "▲ "}
                {s.changeType === "warn" && "⚠ "}
                {s.changeType === "down" && "● "}
                {s.change}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Quick actions */}
      <div className="app-card">
        <div className="app-card-header">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 text-white">
              <Icon.Home width="16" height="16" />
            </div>
            <span className="app-card-title">{t("Quick Actions")}</span>
          </div>
        </div>
        <div className="app-card-body p-4 md:p-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {quickActions.map((a, i) => (
              <button
                key={i}
                type="button"
                onClick={a.onClick}
                className="app-task-node"
              >
                <div className="app-task-node-icon">{a.icon}</div>
                <div className="app-task-node-label">{a.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        {/* Customers table */}
        <div className="app-card xl:col-span-3">
          <div className="app-card-header">
            <span className="app-card-title">{t("Recent Customers")}</span>
            <button
              type="button"
              onClick={() => go("Payment", "view outstanding")}
              className="app-btn app-btn-ghost h-8 !px-3 text-[12.5px]"
            >
              {t("View Detailed List")} →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="app-table min-w-[520px]">
              <thead>
                <tr>
                  <th style={{ width: "18%" }}>{t("Customer ID")}</th>
                  <th style={{ width: "42%" }}>{t("Customer Name")}</th>
                  <th style={{ width: "20%" }}>{t("Telephone")}</th>
                  <th style={{ width: "20%", textAlign: "right" }}>{t("Balance")}</th>
                </tr>
              </thead>
              <tbody>
                {customersLoading && (
                  <>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <tr key={`skeleton-${i}`}>
                        <td>
                          <div className="h-4 w-14 animate-pulse rounded bg-slate-200" />
                        </td>
                        <td>
                          <div className="h-4 w-48 animate-pulse rounded bg-slate-200 sm:w-72" />
                        </td>
                        <td>
                          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div className="ml-auto h-5 w-24 animate-pulse rounded bg-slate-200" />
                        </td>
                      </tr>
                    ))}
                  </>
                )}
                {!customersLoading && customersError && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center">
                      <div className="mx-auto inline-flex flex-col items-center gap-2 text-[12.5px] text-rose-600">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <span className="font-medium">{customersError}</span>
                        <button
                          type="button"
                          className="mt-1 inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 py-1 text-[11.5px] font-semibold text-rose-700 transition hover:bg-rose-100"
                          onClick={() => void fetchCustomers()}
                        >
                          <Icon.Refresh width="12" height="12" />
                          Retry
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                {!customersLoading && !customersError && customers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center">
                      <div className="mx-auto inline-flex flex-col items-center gap-1.5 text-[12.5px] text-slate-500">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-slate-300">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                          <line x1="12" y1="22.08" x2="12" y2="12" />
                        </svg>
                        <span className="font-medium">{t("No customer records yet")}</span>
                      </div>
                    </td>
                  </tr>
                )}
                {!customersLoading && !customersError && customers.map((c) => (
                  <tr key={c.id} onClick={() => go("Payment", "view outstanding")} className="cursor-pointer">
                    <td className="app-table-link">{c.id}</td>
                    <td>{c.name}</td>
                    <td>{c.tel}</td>
                    <td style={{ textAlign: "right", fontFamily: "JetBrains Mono, Consolas, monospace" }}>
                      <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[12px] font-semibold ${
                        c.balance > 5000 ? "bg-rose-50 text-rose-600" :
                        c.balance > 0 ? "bg-amber-50 text-amber-700" :
                        "bg-emerald-50 text-emerald-600"
                      }`}>
                        {c.balance.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="app-card xl:col-span-2">
          <div className="app-card-header">
            <span className="app-card-title">{t("Monthly Outstanding Summary")}</span>
            <span className="app-badge app-badge-info">{invoiceRows.length} {t("months")}</span>
          </div>
          <div className="app-card-body">
            <div className="overflow-x-auto">
              <table className="app-table min-w-[220px]">
                <thead>
                  <tr>
                    <th>{t("Year-Month")}</th>
                    <th style={{ textAlign: "right" }}>{t("Amount")}</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceRows.length === 0 && (
                    <tr>
                      <td colSpan={2} className="py-6 text-center text-[12.5px] text-slate-500">
                        {t("No invoice data")}
                      </td>
                    </tr>
                  )}
                  {invoiceRows.slice(0, 8).map((row) => (
                    <tr key={row.month}>
                      <td className="font-medium text-slate-700">{row.month}</td>
                      <td style={{ textAlign: "right", fontFamily: "JetBrains Mono, Consolas, monospace" }}>
                        {formatCurrencyNumber(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="app-card xl:col-span-3">
          <div className="app-card-header">
            <span className="app-card-title">{t("Monthly Payment Summary")}</span>
            <span className="app-badge app-badge-info">{paymentRows.length} {t("months")}</span>
          </div>
          <div className="app-card-body">
            <div className="max-h-96 overflow-y-auto">
              <table className="app-table min-w-[220px]">
                <thead className="sticky top-0 z-10 bg-white">
                  <tr>
                    <th>{t("Year-Month")}</th>
                    <th style={{ textAlign: "right" }}>{t("Amount")}</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentRows.length === 0 && (
                    <tr>
                      <td colSpan={2} className="py-6 text-center text-[12.5px] text-slate-500">
                        {t("No payment data")}
                      </td>
                    </tr>
                  )}
                  {paymentRows.map((row) => (
                    <tr key={row.month}>
                      <td className="font-medium text-slate-700">{row.month}</td>
                      <td style={{ textAlign: "right", fontFamily: "JetBrains Mono, Consolas, monospace" }}>
                        {formatCurrencyNumber(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ========== Main Page Root ========== */
export default function MainPage() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [tabs, setTabs] = useState<PersistedTab[]>(readStoredTabs);
  const [activeKey, setActiveKey] = useState<string | null>(readStoredActiveKey);
  const loggedIn = isLoggedIn();
  const [activeModuleKey, setActiveModuleKey] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readStoredSidebarCollapsed);

  const systemDate = new Date().toLocaleDateString("en-GB", {
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).replaceAll("/", "-");

  const currentUser = (() => {
    try {
      const raw = globalThis.window?.sessionStorage?.getItem(
        CONFIG?.storage?.session?.USER_INFO || "__user_info__"
      );
      if (raw) return (JSON.parse(raw) as any)?.username || "admin";
    } catch {}
    return "admin";
  })();

  useEffect(() => {
    globalThis.window?.sessionStorage?.setItem(TABS_STORAGE_KEY, JSON.stringify(tabs));
    if (activeKey) {
      globalThis.window?.sessionStorage?.setItem(ACTIVE_TAB_STORAGE_KEY, activeKey);
    } else {
      globalThis.window?.sessionStorage?.removeItem(ACTIVE_TAB_STORAGE_KEY);
    }
  }, [activeKey, tabs]);

  useEffect(() => {
    globalThis.window?.localStorage?.setItem(SIDEBAR_COLLAPSE_KEY, sidebarCollapsed ? "1" : "0");
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!loggedIn) router.replace(toLocalePath(locale, "/views/loginpage"));
  }, [locale, loggedIn, router]);

  useEffect(() => {
    LangUtil.initLangList(true, "", "", locale);
  }, [locale]);

  function handleOpenTab(mainItem: MenuMainItem, subItem: MenuSubItem) {
    const tabKey = `${mainItem.mainitem_key}::${subItem.subitem_key}`;
    setTabs((currentTabs) => {
      const exists = currentTabs.some((item) => item.key === tabKey);
      if (exists) {
        setActiveKey(tabKey);
        setActiveModuleKey(mainItem.mainitem_key);
        return currentTabs;
      }
      const translatedMain = LangUtil.getText(mainItem.mainitem_display, locale) || mainItem.mainitem_display;
      const translatedSub = LangUtil.getText(subItem.subitem_display, locale) || subItem.subitem_display;
      const tabTitle = `${translatedMain} - ${translatedSub}`;
      const nextTabs = [
        ...currentTabs,
        {
          key: tabKey,
          title: tabTitle,
          subitemKey: subItem.subitem_key,
          subitemDisplay: subItem.subitem_display,
          closable: true,
        } satisfies PersistedTab,
      ];
      setActiveKey(tabKey);
      setActiveModuleKey(mainItem.mainitem_key);
      return nextTabs;
    });
  }

  function handleCloseTab(closeKey: string) {
    setTabs((currentTabs) => {
      const closingIndex = currentTabs.findIndex((tab) => tab.key === closeKey);
      const nextTabs = currentTabs.filter((tab) => tab.key !== closeKey);
      if (nextTabs.length === 0) {
        setActiveKey(null);
        setActiveModuleKey(null);
        return nextTabs;
      }
      if (activeKey === closeKey) {
        const nextIndex = Math.max(0, closingIndex - 1);
        setActiveKey(nextTabs[nextIndex].key);
      }
      return nextTabs;
    });
  }

  function handleExit() {
    clearLogin();
    setTabs([]);
    setActiveKey(null);
    globalThis.window?.sessionStorage?.removeItem(TABS_STORAGE_KEY);
    globalThis.window?.sessionStorage?.removeItem(ACTIVE_TAB_STORAGE_KEY);
    router.push(toLocalePath(locale, "/views/loginpage"));
  }

  function handleLanguageSwitch() {
    const nextLocale = locale === "tc" ? "en" : "tc";
    const segments = pathname.split("/").filter(Boolean);
    const tail = segments.length > 1 ? `/${segments.slice(1).join("/")}` : "/views/mainpage";
    router.push(toLocalePath(nextLocale, tail));
  }

  function handleModuleChange(mainItem: MenuMainItem) {
    // If clicking "Dashboard" placeholder or a module with no sub, clear tabs
    if ((mainItem as any).mainitem_key === "__home") {
      setActiveKey(null);
      setActiveModuleKey(null);
      return;
    }
    setActiveModuleKey(mainItem.mainitem_key);
    // Auto-open first subitem for that module
    const sub = (menuConfig as MenuMainItem[]).find(
      (m) => m.mainitem_key === mainItem.mainitem_key
    )?.subitem?.[0];
    if (sub) handleOpenTab(mainItem, sub);
  }

  function toggleSidebar() {
    setSidebarCollapsed((c) => !c);
  }

  if (!loggedIn) return null;

  const t = (key: string) => LangUtil.getText(key, locale) || key;

  const SIDEBAR_EXPANDED_WIDTH = "18rem";
  const SIDEBAR_COLLAPSED_WIDTH = "5rem";

  return (
    <div className="min-h-screen" style={{ background: "#f8fafc" }}>
      {/* ===== Responsive Sidebar ===== */}
      <AppSidebar
        items={menuConfig as MenuMainItem[]}
        activeModuleKey={activeKey ? activeModuleKey : "__home"}
        onModuleChange={handleModuleChange}
        onSubItemClick={handleOpenTab}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={toggleSidebar}
        currentUser={currentUser}
        systemDate={systemDate}
        brandName="SysWeb"
        brandSubtitle="Wai Tong Co"
      />

      {/* ===== Content Wrapper (offset for sidebar on desktop) ===== */}
      <div
        className="flex min-h-screen flex-col transition-[margin] duration-300"
        style={
          {
            "--sidebar-offset": sidebarCollapsed
              ? SIDEBAR_COLLAPSED_WIDTH
              : SIDEBAR_EXPANDED_WIDTH,
          } as React.CSSProperties
        }
      >
        {/* ===== Topbar ===== */}
        <header
          className="app-topbar sticky top-0 z-30 flex h-16 items-center gap-3 px-4 md:px-6 md:ml-[var(--sidebar-offset)] transition-[margin] duration-300"
        >
          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Toggle sidebar"
          >
            <Icon.Menu width="20" height="20" />
          </button>

          {/* Title breadcrumb */}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
              {t("Accounting Management")}
            </div>
            <h2 className="truncate text-[15px] font-bold tracking-tight text-slate-900">
              {activeKey
                ? (() => {
                    const activeTab = tabs.find((x) => x.key === activeKey);
                    if (!activeTab) return t("Workbench");
                    const rawTitle = activeTab.title;
                    const translatedTitle = LangUtil.getText(rawTitle, locale) || rawTitle;
                    return translatedTitle || t("Workbench");
                  })()
                : t("Dashboard")}
            </h2>
          </div>

          {/* Right actions */}
          <div className="hidden items-center gap-2 sm:flex">
            <span className="app-badge app-badge-primary flex items-center gap-1">
              <Icon.Calendar width="12" height="12" />
              {systemDate}
            </span>
            <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
              <Icon.Bell width="18" height="18" />
            </button>
          </div>

          <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />

          {/* Language switcher */}
          <button
            type="button"
            onClick={handleLanguageSwitch}
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 h-10 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
          >
            <Icon.Lang width="15" height="15" />
            {locale === "tc" ? "繁體中文" : "English"}
          </button>

          {/* Refresh */}
          <button
            type="button"
            onClick={() => router.refresh()}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 md:inline-flex"
            title={t("Refresh")}
          >
            <Icon.Refresh width="18" height="18" />
          </button>

          {/* User Avatar + Exit */}
          <div className="flex items-center gap-2 rounded-2xl bg-slate-50 p-1 pr-1 ring-1 ring-slate-200">
            <div className="flex items-center gap-2 rounded-xl px-2 py-1">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-[12px] font-bold text-white shadow-sm">
                {currentUser.toString().charAt(0).toUpperCase()}
              </div>
              <div className="hidden min-w-0 lg:block">
                <div className="truncate text-[12.5px] font-bold text-slate-800 leading-tight">
                  {currentUser}
                </div>
                <div className="truncate text-[10.5px] text-slate-500 leading-tight">
                  {t("Administrator")}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExit}
              className="flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-3 text-[12px] font-bold text-white shadow-sm transition hover:from-rose-600 hover:to-red-600"
              title={t("Logout")}
            >
              <Icon.Logout width="14" height="14" />
              <span className="hidden sm:inline">{t("Exit")}</span>
            </button>
          </div>
        </header>

        {/* ===== Content Area ===== */}
        <main className="flex-1 min-w-0 md:ml-[var(--sidebar-offset)] transition-[margin] duration-300">
          <div className="w-full min-w-0">
            {activeKey ? (
              <TabPage
                items={tabs.map((tab) => ({
                  key: tab.key,
                  title: tab.title,
                  content: buildTabContent(tab.subitemKey, tab.subitemDisplay, () => handleCloseTab(tab.key)),
                  closable: tab.closable,
                }))}
                activeKey={activeKey}
                onTabChange={setActiveKey}
                onTabClose={handleCloseTab}
                emptyMessage="Open a sub menu item to create a new tab page."
              />
            ) : (
              <Dashboard onOpenTab={handleOpenTab} menuCfg={menuConfig} />
            )}
          </div>
        </main>

        {/* ===== Footer ===== */}
        <footer className="shrink-0 border-t border-slate-200 bg-white/60 px-4 py-3 text-[11.5px] text-slate-500 backdrop-blur md:px-6 md:ml-[var(--sidebar-offset)] transition-[margin] duration-300">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col items-start justify-between gap-1 sm:flex-row sm:items-center">
            <div>
              © {new Date().getFullYear()} Wai Tong Co · SysWeb Accounting · Version 2.0.0
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>DB: <span className="font-semibold text-slate-700">WAITONGCO</span></span>
              <span className="text-slate-300">|</span>
              <span>{t("User")}: <span className="font-semibold text-slate-700">{currentUser}</span></span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
