"use client";

import DynamicMainForm from "@/dynamic_form_components/DynamicMainForm";
import DynamicPopupWindow from "@/dynamic_form_components/DynamicPopupWindow";
import DynamicTopMenubar from "@/dynamic_form_components/DynamicTopMenubar";
import DynamicWindowHeader from "@/dynamic_form_components/DynamicWindowHeader";
import DynamicListView from "@/dynamic_form_components/DynamicListView";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import LangUtil from "@/utils/lang/LangUtil";
import { callExecute, callExecuteNonCred } from "@/dal/DataAccessLayer";
import type { ExecuteResult } from "@/models/interface/GlobalInterface";
import {
  type DynamicFormItemListViewColumn,
  type DynamicFormPayload,
  toDynamicFormDefinition,
} from "@/dynamic_form_components/types";

type ExecuteParams = {
  FUNC_TYPE: string;
  FUNC_EXEC: string;
  FUNC_DATA: unknown;
  FUNC_USER_ID: string;
  FUNC_LANG: string;
};

type RowData = Record<string, string | number | null>;
type FormScalar = string | boolean | number;

type PayrollListViewColumnResponse = {
  SYS_QLC_ID: number;
  SYS_QLC_FIELD: string;
  rDISPLAY_NAME: string;
  SYS_QLC_WIDTH?: number;
  SYS_QLC_TYPE?: string;
  SYS_QLC_HEIGHT?: number;
  SYS_QLC_IS_HIDDEN?: boolean;
  SYS_QLC_SORT_NO?: number;
};

type ViewPayrollPageProps = {
  onExitTab?: () => void;
};

const payrollFormPayload: DynamicFormPayload = {
  df_key: "ePayroll",
  ITEMS: [
    { dfi_field_name: "RowID", dfct_name: "NUMERIC", dfi_field: "RowID", dfi_row: 1, dfi_col: 1, dfi_seq: 1, dfi_is_hidden: true },
    { dfi_field_name: "stName", dfct_name: "TEXT", dfi_field: "stName", dfi_row: 1, dfi_col: 1, dfi_seq: 2, dfi_length: 10 },
    { dfi_field_name: "stCode", dfct_name: "TEXT", dfi_field: "stCode", dfi_row: 1, dfi_col: 2, dfi_seq: 3, dfi_length: 10 },
    { dfi_field_name: "wkPeriod", dfct_name: "TEXT", dfi_field: "wkPeriod", dfi_row: 2, dfi_col: 1, dfi_seq: 5, dfi_length: 8 },
    { dfi_field_name: "wkDay", dfct_name: "NUMERIC", dfi_field: "wkDay", dfi_row: 3, dfi_col: 1, dfi_seq: 6, dfi_output_format: "4" },
    { dfi_field_name: "wkHour", dfct_name: "NUMERIC", dfi_field: "wkHour", dfi_row: 3, dfi_col: 2, dfi_seq: 7, dfi_output_format: "4" },
    { dfi_field_name: "wkMonth", dfct_name: "NUMERIC", dfi_field: "wkMonth", dfi_row: 4, dfi_col: 1, dfi_seq: 8, dfi_output_format: "4" },
    { dfi_field_name: "wkWageAmt", dfct_name: "NUMERIC", dfi_field: "wkWageAmt", dfi_row: 4, dfi_col: 2, dfi_seq: 9, dfi_output_format: "4" },
    { dfi_field_name: "wkWageType", dfct_name: "TEXT", dfi_field: "wkWageType", dfi_row: 5, dfi_col: 1, dfi_seq: 10, dfi_length: 1 },
    { dfi_field_name: "wkTransport", dfct_name: "NUMERIC", dfi_field: "wkTransport", dfi_row: 5, dfi_col: 2, dfi_seq: 11, dfi_output_format: "4" },
    { dfi_field_name: "wkFund", dfct_name: "NUMERIC", dfi_field: "wkFund", dfi_row: 6, dfi_col: 1, dfi_seq: 12, dfi_output_format: "4" },
    { dfi_field_name: "wkOT", dfct_name: "NUMERIC", dfi_field: "wkOT", dfi_row: 6, dfi_col: 2, dfi_seq: 13, dfi_output_format: "4" },
    { dfi_field_name: "wkOther", dfct_name: "NUMERIC", dfi_field: "wkOther", dfi_row: 7, dfi_col: 1, dfi_seq: 14, dfi_output_format: "4" },
    { dfi_field_name: "wkHoliday", dfct_name: "NUMERIC", dfi_field: "wkHoliday", dfi_row: 7, dfi_col: 2, dfi_seq: 15, dfi_output_format: "4" },
    { dfi_field_name: "Submit", dfct_name: "BUTTON", dfi_field: "submitPayroll", dfi_row: 9, dfi_col: 1, dfi_seq: 17 },
  ],
};

function findValue(row: RowData, candidates: string[]): string {
  const rowEntries = Object.entries(row);
  for (const field of candidates) {
    const found = rowEntries.find(([key]) => key.toLowerCase() === field.toLowerCase());
    if (found?.[1] != null) {
      return String(found[1]);
    }
  }
  return "";
}

function normalizeRows(data: unknown): RowData[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is RowData => typeof item === "object" && item !== null);
  }

  if (typeof data === "string") {
    try {
      return normalizeRows(JSON.parse(data));
    } catch {
      return [];
    }
  }

  if (data && typeof data === "object") {
    const objectData = data as Record<string, unknown>;
    const preferredKeys = ["rows", "data", "DATA", "FUNC_DATA", "items", "ITEMS"];
    for (const key of preferredKeys) {
      if (key in objectData) {
        const rows = normalizeRows(objectData[key]);
        if (rows.length > 0) {
          return rows;
        }
      }
    }
  }

  return [];
}

function toScalarString(value: unknown): string {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

function toNumber(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toDateTimeLocal(value: unknown): string {
  if (value == null || value === "") {
    return "";
  }

  const text = toScalarString(value);
  if (!text) {
    return "";
  }
  if (text.includes("T")) {
    return text.slice(0, 16);
  }

  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toISOString().slice(0, 16);
}

function toListViewColumns(data: unknown): DynamicFormItemListViewColumn[] {
  if (!Array.isArray(data)) {
    return [];
  }

  return [...(data as PayrollListViewColumnResponse[])]
    .sort((a, b) => (a.SYS_QLC_SORT_NO ?? 0) - (b.SYS_QLC_SORT_NO ?? 0))
    .map((item) => ({
      dfilc_code: String(item.SYS_QLC_ID),
      dfi_code: item.SYS_QLC_FIELD,
      dfilc_name: item.rDISPLAY_NAME,
      dfilc_type: item.SYS_QLC_TYPE,
      dfilc_field_key: item.SYS_QLC_FIELD,
      dfilc_width: item.SYS_QLC_WIDTH,
      dfilc_height: item.SYS_QLC_HEIGHT,
      dfilc_is_hidden: item.SYS_QLC_IS_HIDDEN,
    }));
}

function toFormValues(record: Record<string, unknown>): Record<string, FormScalar> {
  return {
    RowID: toNumber(record.RowID),
    coCode: toScalarString(record.coCode),
    stName: toScalarString(record.stName),
    stCode: toScalarString(record.stCode),
    wkDate: toDateTimeLocal(record.wkDate),
    wkPeriod: toScalarString(record.wkPeriod),
    wkDay: toNumber(record.wkDay),
    wkHour: toNumber(record.wkHour),
    wkMonth: toNumber(record.wkMonth),
    wkWageAmt: toNumber(record.wkWageAmt),
    wkWageType: toScalarString(record.wkWageType),
    wkTransport: toNumber(record.wkTransport),
    wkFund: toNumber(record.wkFund),
    wkOT: toNumber(record.wkOT),
    wkOther: toNumber(record.wkOther),
    wkHoliday: toNumber(record.wkHoliday),
    wkMPFLimit: toNumber(record.wkMPFLimit),
  };
}

export default function ViewPayrollPage({ onExitTab }: Readonly<ViewPayrollPageProps>) {
  const locale = useLocale();
  const t = (key: string, fallback?: string) => LangUtil.getText(key, locale) || fallback || key;
  const isLoadedRef = useRef<boolean>(false);
  const [columns, setColumns] = useState<DynamicFormItemListViewColumn[]>([]);
  const [rows, setRows] = useState<RowData[]>([]);
  const [isColumnsLoaded, setIsColumnsLoaded] = useState(false);
  const [isLayoutReady, setIsLayoutReady] = useState(false);
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);
  const [actionMode, setActionMode] = useState<"new" | "edit">("new");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string | boolean | number>>({});

  const payrollFormDefinition = useMemo(
    () => toDynamicFormDefinition(payrollFormPayload),
    []
  );

  const refreshRows = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "PAYROLL",
      FUNC_EXEC: "GET_LIST_DATA",
      FUNC_DATA: "",
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    try {
      const nonCredResult = (await callExecute(params)) as ExecuteResult;
      const nonCredRows = normalizeRows(nonCredResult?.FUNC_DATA);

      if (nonCredRows.length > 0) {
        setRows(nonCredRows);
        return;
      }

      const credResult = (await callExecute(params)) as ExecuteResult;
      const credRows = normalizeRows(credResult?.FUNC_DATA);
      setRows(credRows);
    } catch {
      setRows([]);
    }
  }, [locale]);

  async function postPayrollAction(funcExec: string, payload: Record<string, unknown>) {
    const params: ExecuteParams = {
      FUNC_TYPE: "PAYROLL",
      FUNC_EXEC: funcExec,
      FUNC_DATA: JSON.stringify(payload),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    return (await callExecute(params)) as ExecuteResult;
  }

  function openNewPayrollForm() {
    setActionMode("new");
    setFormValues({});
    setIsFormOpen(true);
  }

  async function openEditPayrollForm() {
    if (!selectedRow) {
      globalThis.alert(t("Please select a payroll record first.", "Please select a payroll record first."));
      return;
    }

    const staffCode = findValue(selectedRow, ["stCode", "STCODE", "st_code"]);
    if (!staffCode) {
      globalThis.alert(t("Selected record does not contain stCode.", "Selected record does not contain stCode."));
      return;
    }

    const wkPeriod = findValue(selectedRow, ["wkPeriod", "WKPERIOD", "wk_period"]);
    if (!wkPeriod) {
      globalThis.alert(t("Selected record does not contain wkPeriod.", "Selected record does not contain wkPeriod."));
      return;
    }

    const params: ExecuteParams = {
      FUNC_TYPE: "PAYROLL",
      FUNC_EXEC: "LOAD_DATA",
      FUNC_DATA: JSON.stringify({ stCode: staffCode,wkPeriod: wkPeriod }),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    const result = (await callExecute(params)) as ExecuteResult;
    const loadedRows = normalizeRows(result?.FUNC_DATA);
    const loadedRecord = loadedRows[0] as Record<string, unknown> | undefined;

    if (!loadedRecord) {
      globalThis.alert(t("No data returned from LOAD_DATA.", "No data returned from LOAD_DATA."));
      return;
    }

    setActionMode("edit");
    setFormValues(toFormValues(loadedRecord));
    setIsFormOpen(true);
  }

  function openRemoveConfirm() {
    if (!selectedRow) {
      globalThis.alert(t("Please select a payroll record first.", "Please select a payroll record first."));
      return;
    }
    setIsDeleteConfirmOpen(true);
  }

  function handleExit() {
    if (onExitTab) {
      onExitTab();
      return;
    }

    globalThis.history.back();
  }

  useEffect(() => {
    const loadColumns = async () => {
      setRows([]);
      setColumns([]);
      setIsColumnsLoaded(false);
      setIsLayoutReady(false);

      const params: ExecuteParams = {
        FUNC_TYPE: "SETTING",
        FUNC_EXEC: "GET_LIST_VIEW",
        FUNC_DATA: JSON.stringify({ listViewType: "PAYROLL" }),
        FUNC_USER_ID: "",
        FUNC_LANG: String(locale).toUpperCase(),
      };

      const result = (await callExecuteNonCred(params)) as ExecuteResult;
      setColumns(toListViewColumns(result?.FUNC_DATA));
      setIsColumnsLoaded(true);
    };

    if (!isLoadedRef.current) {
      void loadColumns();
      isLoadedRef.current = true;
    }
  }, [locale]);

  useEffect(() => {
    if (!isColumnsLoaded) {
      return;
    }

    const frameId = globalThis.requestAnimationFrame(() => {
      setIsLayoutReady(true);
    });

    return () => globalThis.cancelAnimationFrame(frameId);
  }, [isColumnsLoaded]);

  useEffect(() => {
    if (!isColumnsLoaded || !isLayoutReady) {
      return;
    }

    const loadRowsSourceData = async () => {
      await refreshRows();
    };

    void loadRowsSourceData();
  }, [isColumnsLoaded, isLayoutReady, refreshRows]);

  async function handleSaveForm(values: Record<string, unknown>) {
    const funcExec = actionMode === "new" ? "NEW_PAYROLL" : "EDIT_PAYROLL";
    await postPayrollAction(funcExec, {
      mode: actionMode,
      selectedRecord: selectedRow,
      ePayroll: values,
    });

    setIsFormOpen(false);
    await refreshRows();
  }

  async function handleConfirmRemove() {
    if (!selectedRow) {
      setIsDeleteConfirmOpen(false);
      return;
    }

    await postPayrollAction("REMOVE_PAYROLL", {
      selectedRecord: selectedRow,
    });

    setSelectedRow(null);
    setSelectedRowIndex(null);
    setIsDeleteConfirmOpen(false);
    await refreshRows();
  }

  return (
    <main className="flex h-full w-full flex-col gap-3 bg-slate-100 p-3">
      <div className="flex min-h-0 flex-1 w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <DynamicWindowHeader
          title={t("Payroll Form", "Payroll Form")}
          subtitle={t("Manage payroll records and maintain employee payroll data.", "Manage payroll records and maintain employee payroll data.")}
          tagLabel={t("PAYROLL", "PAYROLL")}
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            actions={[
            {
              key: "new",
              title: t("New Payroll", "New Payroll"),
              label: t("New", "New"),
              onClick: openNewPayrollForm,
              tone: "default",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M11 5h2v14h-2z" />
                  <path d="M5 11h14v2H5z" />
                </svg>
              ),
            },
            {
              key: "edit",
              title: t("Edit Payroll", "Edit Payroll"),
              label: t("Edit", "Edit"),
              onClick: () => {
                void openEditPayrollForm();
              },
              tone: "default",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="m4 20 4.5-1L19 8.5 15.5 5 5 15.5 4 20z" />
                </svg>
              ),
            },
            {
              key: "remove",
              title: t("Remove Payroll", "Remove Payroll"),
              label: t("Remove", "Remove"),
              onClick: openRemoveConfirm,
              tone: "rose",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M7 6h10l-1 14H8L7 6zm3-3h4l1 2H9l1-2z" />
                </svg>
              ),
            },
            {
              key: "exit",
              title: t("Exit", "Exit"),
              label: t("Exit", "Exit"),
              onClick: handleExit,
              tone: "default",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M10 4h10v16H10v-2h8V6h-8V4z" />
                  <path d="M13 8 6 12l7 4v-3h6v-2h-6V8z" />
                </svg>
              ),
            },
            ]}
          />

          <div className="mt-4 min-h-0 flex-1">
            <DynamicListView
              title={t("Payroll List", "Payroll List")}
              columns={columns}
              rows={rows}
              onRowClick={(row, rowIndex) => {
                setSelectedRow(row);
                setSelectedRowIndex(rowIndex);
              }}
              selectedRowIndex={selectedRowIndex}
            />
          </div>
        </div>
      </div>

      {isFormOpen && (
        <DynamicPopupWindow
          title={actionMode === "new" ? t("New Payroll", "New Payroll") : t("Edit Payroll", "Edit Payroll")}
          onClose={() => setIsFormOpen(false)}
          maxWidthClassName="max-w-6xl"
        >
            <DynamicMainForm
              form={payrollFormDefinition}
              valueStore={formValues}
              setValueStore={setFormValues}
              onSubmit={handleSaveForm}
            />
        </DynamicPopupWindow>
      )}

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">{t("Remove Payroll", "Remove Payroll")}</h3>
            <p className="mt-2 text-sm text-slate-600">{t("Are you sure you want to remove selected payroll?", "Are you sure you want to remove selected payroll?")}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                onClick={() => setIsDeleteConfirmOpen(false)}
              >
                {t("No", "No")}
              </button>
              <button
                type="button"
                className="rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                onClick={() => {
                  void handleConfirmRemove();
                }}
              >
                {t("Yes", "Yes")}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}