"use client";

import DynamicMainForm from "@/dynamic_form_components/DynamicMainForm";
import DynamicPopupWindow from "@/dynamic_form_components/DynamicPopupWindow";
import DynamicTopMenubar from "@/dynamic_form_components/DynamicTopMenubar";
import DynamicWindowHeader from "@/dynamic_form_components/DynamicWindowHeader";
import DynamicListView from "@/dynamic_form_components/DynamicListView";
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

type LanguageListViewColumnResponse = {
  SYS_QLC_ID: number;
  SYS_QLC_FIELD: string;
  rDISPLAY_NAME: string;
  SYS_QLC_WIDTH?: number;
  SYS_QLC_TYPE?: string;
  SYS_QLC_HEIGHT?: number;
  SYS_QLC_IS_HIDDEN?: boolean;
  SYS_QLC_SORT_NO?: number;
};

type ViewLanguagePageProps = {
  onExitTab?: () => void;
};

const languageFormPayload: DynamicFormPayload = {
  df_key: "eLanguage",
  ITEMS: [
    {
      dfi_field_name: "SYS_SQLO_ID",
      dfct_name: "NUMERIC",
      dfi_field: "SYS_SQLO_ID",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
      dfi_is_hidden: true,
    },
    {
      dfi_field_name: "Language",
      dfct_name: "TEXT",
      dfi_field: "SYS_SQLO_LANG",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 2,
      dfi_length: 10,
    },
    {
      dfi_field_name: "Key",
      dfct_name: "TEXT",
      dfi_field: "SYS_SQLO_KEY",
      dfi_row: 1,
      dfi_col: 2,
      dfi_seq: 3,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Value",
      dfct_name: "TEXTBOX",
      dfi_field: "SYS_SQLO_VALUE",
      dfi_row: 2,
      dfi_col: 1,
      dfi_width: 2,
      dfi_height: 140,
      dfi_seq: 4,
      dfi_length: 2000,
    },
    {
      dfi_field_name: "Submit",
      dfct_name: "BUTTON",
      dfi_field: "submitLanguage",
      dfi_row: 3,
      dfi_col: 1,
      dfi_seq: 5,
    },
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

function toListViewColumns(data: unknown): DynamicFormItemListViewColumn[] {
  if (!Array.isArray(data)) {
    return [];
  }

  return [...(data as LanguageListViewColumnResponse[])]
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
    SYS_SQLO_ID: Number(record.SYS_SQLO_ID ?? 0),
    SYS_SQLO_LANG: toScalarString(record.SYS_SQLO_LANG),
    SYS_SQLO_KEY: toScalarString(record.SYS_SQLO_KEY),
    SYS_SQLO_VALUE: toScalarString(record.SYS_SQLO_VALUE),
  };
}

export default function LanguagePage({ onExitTab }: Readonly<ViewLanguagePageProps>) {
  const locale = useLocale();
  const isLoadedRef = useRef<boolean>(false);
  const [columns, setColumns] = useState<DynamicFormItemListViewColumn[]>([]);
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);
  const [actionMode, setActionMode] = useState<"new" | "edit">("new");
  const [rows, setRows] = useState<RowData[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string | boolean | number>>({});

  const languageFormDefinition = useMemo(
    () => toDynamicFormDefinition(languageFormPayload),
    []
  );

  const refreshRows = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "LANG",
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

  useEffect(() => {
    const loadColumns = async () => {
      setRows([]);
      setColumns([]);

      const params: ExecuteParams = {
        FUNC_TYPE: "SETTING",
        FUNC_EXEC: "GET_LIST_VIEW",
        FUNC_DATA: JSON.stringify({ listViewType: "LANGUAGE" }),
        FUNC_USER_ID: "",
        FUNC_LANG: String(locale).toUpperCase(),
      };

      const result = (await callExecuteNonCred(params)) as ExecuteResult;
      setColumns(toListViewColumns(result?.FUNC_DATA));
    };

    if (!isLoadedRef.current) {
      void loadColumns();
      isLoadedRef.current = true;
    }
  }, [locale]);

  useEffect(() => {
    if (columns.length === 0) {
      return;
    }

    const loadRowsSourceData = async () => {
      await refreshRows();
    };

    void loadRowsSourceData();
  }, [columns, refreshRows]);

  async function postLanguageAction(funcExec: string, payload: Record<string, unknown>) {
    const params: ExecuteParams = {
      FUNC_TYPE: "LANG",
      FUNC_EXEC: funcExec,
      FUNC_DATA: JSON.stringify(payload),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    return (await callExecute(params)) as ExecuteResult;
  }

  function openNewLanguageForm() {
    setActionMode("new");
    setFormValues({
      SYS_SQLO_ID: 0,
      SYS_SQLO_LANG: String(locale).toUpperCase(),
      SYS_SQLO_KEY: "",
      SYS_SQLO_VALUE: "",
    });
    setIsFormOpen(true);
  }

  async function openEditLanguageForm() {
    if (!selectedRow) {
      globalThis.alert("Please select a language record first.");
      return;
    }

    const langId = findValue(selectedRow, ["SYS_SQLO_ID", "sys_sqlo_id"]);
    if (!langId) {
      globalThis.alert("Selected record does not contain SYS_SQLO_ID.");
      return;
    }

    const params: ExecuteParams = {
      FUNC_TYPE: "LANG",
      FUNC_EXEC: "LOAD_DATA",
      FUNC_DATA: JSON.stringify({ SYS_SQLO_ID: langId }),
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
      globalThis.alert("Please select a language record first.");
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

  async function handleSaveForm(values: Record<string, unknown>) {
    const funcExec = actionMode === "new" ? "NEW_LANG" : "EDIT_LANG";
    await postLanguageAction(funcExec, {
      mode: actionMode,
      selectedRecord: selectedRow,
      eLanguage: values,
    });

    setIsFormOpen(false);
    await refreshRows();
  }

  async function handleConfirmRemove() {
    if (!selectedRow) {
      setIsDeleteConfirmOpen(false);
      return;
    }

    await postLanguageAction("REMOVE_LANG", {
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
          title="Language Form"
          subtitle="Maintain available languages and update locale-related settings."
          tagLabel="LANGUAGE"
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            actions={[
            {
              key: "new",
              title: "New Language",
              label: "New",
              onClick: openNewLanguageForm,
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
              title: "Edit Language",
              label: "Edit",
              onClick: () => {
                void openEditLanguageForm();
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
              title: "Remove Language",
              label: "Remove",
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
              title: "Exit",
              label: "Exit",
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
              title="Language List"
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
          title={actionMode === "new" ? "New Language" : "Edit Language"}
          onClose={() => setIsFormOpen(false)}
          maxWidthClassName="max-w-5xl"
        >
            <DynamicMainForm
              form={languageFormDefinition}
              valueStore={formValues}
              setValueStore={setFormValues}
              onSubmit={handleSaveForm}
            />
        </DynamicPopupWindow>
      )}

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Remove Language</h3>
            <p className="mt-2 text-sm text-slate-600">Are you sure you want to remove selected language?</p>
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
