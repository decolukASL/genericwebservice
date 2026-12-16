"use client";

import DynamicMainForm from "@/dynamic_form_components/DynamicMainForm";
import DynamicListView from "@/dynamic_form_components/DynamicListView";
import DynamicPopupWindow from "@/dynamic_form_components/DynamicPopupWindow";
import DynamicTopMenubar from "@/dynamic_form_components/DynamicTopMenubar";
import DynamicWindowHeader from "@/dynamic_form_components/DynamicWindowHeader";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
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

type StaffListViewColumnResponse = {
  SYS_QLC_ID: number;
  SYS_QLC_FIELD: string;
  rDISPLAY_NAME: string;
  SYS_QLC_WIDTH?: number;
  SYS_QLC_TYPE?: string;
  SYS_QLC_HEIGHT?: number;
  SYS_QLC_IS_HIDDEN?: boolean;
  SYS_QLC_SORT_NO?: number;
};

type ViewStaffPageProps = {
  onExitTab?: () => void;
};

const STAFF_FUNC_TYPE = "STAFF";

const staffFormPayload: DynamicFormPayload = {
  df_key: "eStaff",
  ITEMS: [
    {
      dfi_field_name: "RowID",
      dfi_field_display_name: "Row ID",
      dfct_name: "NUMERIC",
      dfi_field: "RowID",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
      dfi_is_hidden: true,
    },
    { dfi_field_name: "coCode", dfi_field_display_name: "Company Code", dfct_name: "TEXT", dfi_field: "coCode", dfi_row: 1, dfi_col: 1, dfi_seq: 2, dfi_length: 10 },
    { dfi_field_name: "stCode", dfi_field_display_name: "Staff Code", dfct_name: "TEXT", dfi_field: "stCode", dfi_row: 1, dfi_col: 2, dfi_seq: 3, dfi_length: 10 },
    { dfi_field_name: "stRefID", dfi_field_display_name: "Reference ID", dfct_name: "TEXT", dfi_field: "stRefID", dfi_row: 2, dfi_col: 1, dfi_seq: 4, dfi_length: 50 },
    { dfi_field_name: "stName", dfi_field_display_name: "Staff Name", dfct_name: "TEXT", dfi_field: "stName", dfi_row: 2, dfi_col: 2, dfi_seq: 5, dfi_length: 50 },
    { dfi_field_name: "stAddress", dfi_field_display_name: "Address", dfct_name: "TEXTBOX", dfi_field: "stAddress", dfi_row: 3, dfi_col: 1, dfi_width: 2, dfi_seq: 6, dfi_length: 250, dfi_height: 120 },
    { dfi_field_name: "stSex", dfi_field_display_name: "Sex", dfct_name: "TEXT", dfi_field: "stSex", dfi_row: 4, dfi_col: 1, dfi_seq: 7, dfi_length: 1 },
    { dfi_field_name: "stWageType", dfi_field_display_name: "Wage Type", dfct_name: "TEXT", dfi_field: "stWageType", dfi_row: 4, dfi_col: 2, dfi_seq: 8, dfi_length: 1 },
    { dfi_field_name: "stWageAmt", dfi_field_display_name: "Wage Amount", dfct_name: "NUMERIC", dfi_field: "stWageAmt", dfi_row: 5, dfi_col: 1, dfi_seq: 9, dfi_output_format: "4" },
    { dfi_field_name: "stTel", dfi_field_display_name: "Telephone", dfct_name: "TEXT", dfi_field: "stTel", dfi_row: 5, dfi_col: 2, dfi_seq: 10, dfi_length: 20 },
    { dfi_field_name: "stMobile", dfi_field_display_name: "Mobile", dfct_name: "TEXT", dfi_field: "stMobile", dfi_row: 6, dfi_col: 1, dfi_seq: 11, dfi_length: 20 },
    { dfi_field_name: "stEmail", dfi_field_display_name: "Email", dfct_name: "TEXT", dfi_field: "stEmail", dfi_row: 6, dfi_col: 2, dfi_seq: 12, dfi_length: 250 },
    { dfi_field_name: "stHKID", dfi_field_display_name: "HKID", dfct_name: "TEXT", dfi_field: "stHKID", dfi_row: 7, dfi_col: 1, dfi_seq: 13, dfi_length: 20 },
    { dfi_field_name: "stBankID", dfi_field_display_name: "Bank ID", dfct_name: "TEXT", dfi_field: "stBankID", dfi_row: 7, dfi_col: 2, dfi_seq: 14, dfi_length: 30 },
    { dfi_field_name: "stFundID", dfi_field_display_name: "Fund ID", dfct_name: "TEXT", dfi_field: "stFundID", dfi_row: 8, dfi_col: 1, dfi_seq: 15, dfi_length: 30 },
    { dfi_field_name: "stStatus", dfi_field_display_name: "Status", dfct_name: "TEXT", dfi_field: "stStatus", dfi_row: 8, dfi_col: 2, dfi_seq: 16, dfi_length: 1 },
    { dfi_field_name: "stInDate", dfi_field_display_name: "In Date", dfct_name: "TEXT", dfi_field: "stInDate", dfi_row: 9, dfi_col: 1, dfi_seq: 17, dfi_length: 20 },
    { dfi_field_name: "stOutDate", dfi_field_display_name: "Out Date", dfct_name: "TEXT", dfi_field: "stOutDate", dfi_row: 9, dfi_col: 2, dfi_seq: 18, dfi_length: 20 },
    { dfi_field_name: "stBirthday", dfi_field_display_name: "Birthday", dfct_name: "TEXT", dfi_field: "stBirthday", dfi_row: 10, dfi_col: 1, dfi_seq: 19, dfi_length: 20 },
    { dfi_field_name: "stStaffType", dfi_field_display_name: "Staff Type", dfct_name: "TEXT", dfi_field: "stStaffType", dfi_row: 10, dfi_col: 2, dfi_seq: 20, dfi_length: 10 },
    { dfi_field_name: "stChinaID", dfi_field_display_name: "China ID", dfct_name: "TEXT", dfi_field: "stChinaID", dfi_row: 11, dfi_col: 1, dfi_seq: 21, dfi_length: 30 },
    { dfi_field_name: "Submit", dfi_field_display_name: "Submit", dfct_name: "BUTTON", dfi_field: "submitStaff", dfi_row: 12, dfi_col: 1, dfi_seq: 22 },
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

function toListViewColumns(data: unknown): DynamicFormItemListViewColumn[] {
  if (!Array.isArray(data)) {
    return [];
  }

  return [...(data as StaffListViewColumnResponse[])]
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
    stCode: toScalarString(record.stCode),
    stRefID: toScalarString(record.stRefID),
    stName: toScalarString(record.stName),
    stAddress: toScalarString(record.stAddress),
    stSex: toScalarString(record.stSex),
    stWageType: toScalarString(record.stWageType),
    stWageAmt: toNumber(record.stWageAmt),
    stTel: toScalarString(record.stTel),
    stMobile: toScalarString(record.stMobile),
    stEmail: toScalarString(record.stEmail),
    stHKID: toScalarString(record.stHKID),
    stBankID: toScalarString(record.stBankID),
    stFundID: toScalarString(record.stFundID),
    stStatus: toScalarString(record.stStatus),
    stInDate: toScalarString(record.stInDate),
    stOutDate: toScalarString(record.stOutDate),
    stBirthday: toScalarString(record.stBirthday),
    stStaffType: toScalarString(record.stStaffType),
    stChinaID: toScalarString(record.stChinaID),
  };
}

export default function StaffListPage({ onExitTab }: Readonly<ViewStaffPageProps>) {
  const locale = useLocale();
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

  const staffFormDefinition = useMemo(
    () => toDynamicFormDefinition(staffFormPayload),
    []
  );

  const refreshRows = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "STAFF",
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

  async function postStaffAction(funcExec: string, payload: Record<string, unknown>) {
    const params: ExecuteParams = {
      FUNC_TYPE: STAFF_FUNC_TYPE,
      FUNC_EXEC: funcExec,
      FUNC_DATA: JSON.stringify(payload),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    return (await callExecute(params)) as ExecuteResult;
  }

  function openNewStaffForm() {
    setActionMode("new");
    setFormValues({});
    setIsFormOpen(true);
  }

  async function openEditStaffForm() {
    if (!selectedRow) {
      globalThis.alert("Please select a staff record first.");
      return;
    }

    const staffCode = findValue(selectedRow, ["stCode", "STCODE", "st_code"]);
    if (!staffCode) {
      globalThis.alert("Selected record does not contain stCode.");
      return;
    }

    const params: ExecuteParams = {
      FUNC_TYPE: STAFF_FUNC_TYPE,
      FUNC_EXEC: "LOAD_DATA",
      FUNC_DATA: JSON.stringify({ stCode: staffCode }),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    const result = (await callExecute(params)) as ExecuteResult;
    const loadedRows = normalizeRows(result?.FUNC_DATA);
    const loadedRecord = loadedRows[0] as Record<string, unknown> | undefined;

    if (!loadedRecord) {
      globalThis.alert("No data returned from LOAD_DATA.");
      return;
    }

    setActionMode("edit");
    setFormValues(toFormValues(loadedRecord));
    setIsFormOpen(true);
  }

  function openRemoveConfirm() {
    if (!selectedRow) {
      globalThis.alert("Please select a staff record first.");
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
        FUNC_DATA: JSON.stringify({ listViewType: "STAFF" }),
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
    const funcExec = actionMode === "new" ? "NEW_STAFF" : "EDIT_STAFF";
    await postStaffAction(funcExec, {
      mode: actionMode,
      selectedRecord: selectedRow,
      eStaff: values,
    });

    setIsFormOpen(false);
    await refreshRows();
  }

  async function handleConfirmRemove() {
    if (!selectedRow) {
      setIsDeleteConfirmOpen(false);
      return;
    }

    await postStaffAction("REMOVE_STAFF", {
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
          title="Staff Form"
          subtitle="Maintain staff profiles and update employee information."
          tagLabel="STAFF"
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            onNew={openNewStaffForm}
            onEdit={() => {
              void openEditStaffForm();
            }}
            onRemove={openRemoveConfirm}
            onExit={handleExit}
          />

          <div className="mt-4 min-h-0 flex-1">
            <DynamicListView
              title="Staff List"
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
          title={actionMode === "new" ? "New Staff" : "Edit Staff"}
          onClose={() => setIsFormOpen(false)}
          maxWidthClassName="max-w-6xl"
        >
            <DynamicMainForm
              form={staffFormDefinition}
              valueStore={formValues}
              setValueStore={setFormValues}
              onSubmit={handleSaveForm}
            />
        </DynamicPopupWindow>
      )}

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Remove Staff</h3>
            <p className="mt-2 text-sm text-slate-600">Are you sure you want to remove selected staff?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                onClick={() => setIsDeleteConfirmOpen(false)}
              >
                No
              </button>
              <button
                type="button"
                className="rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                onClick={() => {
                  void handleConfirmRemove();
                }}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}