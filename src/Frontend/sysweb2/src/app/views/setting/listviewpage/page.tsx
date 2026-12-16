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
  type DynamicDropdownOption,
  type DynamicFormItemListViewColumn,
  type DynamicFormPayload,
  type DynamicFormRegistry,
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

type ListViewColumnResponse = {
  SYS_QLC_ID: number;
  SYS_QLC_FIELD: string;
  rDISPLAY_NAME: string;
  SYS_QLC_WIDTH?: number;
  SYS_QLC_TYPE?: string;
  SYS_QLC_HEIGHT?: number;
  SYS_QLC_IS_HIDDEN?: boolean;
  SYS_QLC_SORT_NO?: number;
};

type ViewListViewPageProps = {
  onExitTab?: () => void;
};

const listViewFormPayload: DynamicFormPayload = {
  df_key: "eListView",
  ITEMS: [
    {
      dfi_field_name: "SYS_QL_ID",
      dfct_name: "NUMERIC",
      dfi_field: "SYS_QL_ID",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
      dfi_is_hidden: true,
    },
    {
      dfi_field_name: "ListView Name",
      dfct_name: "TEXT",
      dfi_field: "SYS_QL_NAME",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 2,
      dfi_length: 100,
    },
    {
      dfi_field_name: "eListViewColumn",
      dfct_name: "COMPONENT",
      dfi_field: "eListViewColumn",
      dfi_row: 2,
      dfi_col: 1,
      dfi_width: 2,
      dfi_seq: 3,
    },
    {
      dfi_field_name: "Submit",
      dfct_name: "BUTTON",
      dfi_field: "submitListView",
      dfi_row: 3,
      dfi_col: 1,
      dfi_seq: 4,
    },
  ],
};

const listViewColumnFormsByKey: DynamicFormRegistry = {
  eListViewColumn: {
    df_key: "eListViewColumn",
    ITEMS: [
      {
        dfi_field_name: "SYS_QLC_ID",
        dfct_name: "NUMERIC",
        dfi_field: "SYS_QLC_ID",
        dfi_row: 1,
        dfi_col: 1,
        dfi_seq: 1,
        dfi_is_hidden: true,
      },
      {
        dfi_field_name: "SYS_QLC_QL_ID",
        dfct_name: "NUMERIC",
        dfi_field: "SYS_QLC_QL_ID",
        dfi_row: 1,
        dfi_col: 2,
        dfi_seq: 2,
        dfi_is_hidden: true,
      },
      {
        dfi_field_name: "Description",
        dfct_name: "TEXT",
        dfi_field: "SYS_QLC_DESC",
        dfi_row: 2,
        dfi_col: 1,
        dfi_seq: 3,
        dfi_length: 100,
      },
      {
        dfi_field_name: "Field",
        dfct_name: "TEXT",
        dfi_field: "SYS_QLC_FIELD",
        dfi_row: 2,
        dfi_col: 2,
        dfi_seq: 4,
        dfi_length: 100,
      },
      {
        dfi_field_name: "Display Name",
        dfct_name: "TEXT",
        dfi_field: "SYS_QLC_DISPLAY_NAME",
        dfi_row: 3,
        dfi_col: 1,
        dfi_seq: 5,
        dfi_length: 100,
      },
      {
        dfi_field_name: "Display CName",
        dfct_name: "TEXTBOX",
        dfi_field: "SYS_QLC_DISPLAY_CNAME",
        dfi_row: 3,
        dfi_col: 2,
        dfi_seq: 6,
        dfi_length: 1000,
        dfi_height: 120,
      },
      {
        dfi_field_name: "Type",
        dfct_name: "DROPDOWN",
        dfi_field: "SYS_QLC_TYPE",
        dfi_row: 4,
        dfi_col: 1,
        dfi_seq: 7,
      },
      {
        dfi_field_name: "Width",
        dfct_name: "NUMERIC",
        dfi_field: "SYS_QLC_WIDTH",
        dfi_row: 4,
        dfi_col: 2,
        dfi_seq: 8,
      },
      {
        dfi_field_name: "Height",
        dfct_name: "NUMERIC",
        dfi_field: "SYS_QLC_HEIGHT",
        dfi_row: 5,
        dfi_col: 1,
        dfi_seq: 9,
      },
      {
        dfi_field_name: "Is Hidden",
        dfct_name: "CHECKBOX",
        dfi_field: "SYS_QLC_IS_HIDDEN",
        dfi_row: 5,
        dfi_col: 2,
        dfi_seq: 10,
      },
      {
        dfi_field_name: "Sort No",
        dfct_name: "NUMERIC",
        dfi_field: "SYS_QLC_SORT_NO",
        dfi_row: 6,
        dfi_col: 1,
        dfi_seq: 11,
      },
      {
        dfi_field_name: "Select Item Key",
        dfct_name: "TEXT",
        dfi_field: "SYS_QLC_SELECTITEM_KEY",
        dfi_row: 6,
        dfi_col: 2,
        dfi_seq: 12,
        dfi_length: 100,
      },
      {
        dfi_field_name: "CDesc",
        dfct_name: "TEXTBOX",
        dfi_field: "SYS_QLC_CDESC",
        dfi_row: 7,
        dfi_col: 1,
        dfi_width: 2,
        dfi_seq: 13,
        dfi_length: 1000,
        dfi_height: 120,
      },
    ],
  },
};

const listViewDropdownOptionsByField: Record<string, DynamicDropdownOption[]> = {
  "eListViewColumn.SYS_QLC_TYPE": [
    { label: "TEXT", value: "TEXT" },
    { label: "NUMERIC", value: "NUMERIC" },
    { label: "TEXTBOX", value: "TEXTBOX" },
    { label: "PASSWORD", value: "PASSWORD" },
    { label: "LABEL", value: "LABEL" },
    { label: "DATETIME", value: "DATETIME" },
    { label: "BUTTON", value: "BUTTON" },
    { label: "LISTVIEW", value: "LISTVIEW" },
    { label: "DROPDOWN", value: "DROPDOWN" },
    { label: "COMBOBOX", value: "COMBOBOX" },
    { label: "CHECKBOX", value: "CHECKBOX" },
    { label: "CHECKBOXLIST", value: "CHECKBOXLIST" },
    { label: "RADIOBUTTON", value: "RADIOBUTTON" },
    { label: "SCROLLBAR", value: "SCROLLBAR" },
    { label: "SLIDER", value: "SLIDER" },
    { label: "PROGRESSBAR", value: "PROGRESSBAR" },
    { label: "TOGGLESWITCH", value: "TOGGLESWITCH" },
    { label: "IMAGE", value: "IMAGE" },
    { label: "HYPERLINK", value: "HYPERLINK" },
    { label: "FILEUPLOAD", value: "FILEUPLOAD" },
    { label: "COMPONENT", value: "COMPONENT" },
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

  return [...(data as ListViewColumnResponse[])]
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
  const bound: Record<string, FormScalar> = {
    SYS_QL_ID: toNumber(record.SYS_QL_ID),
    SYS_QL_NAME: toScalarString(record.SYS_QL_NAME),
  };

  const items = Array.isArray(record.eListViewColumn)
    ? (record.eListViewColumn as Array<Record<string, unknown>>)
    : Array.isArray(record.sys_listview_column)
      ? (record.sys_listview_column as Array<Record<string, unknown>>)
      : Array.isArray(record.SYS_QLC_ITEMS)
        ? (record.SYS_QLC_ITEMS as Array<Record<string, unknown>>)
        : [];

  items.forEach((item, index) => {
    bound[`eListViewColumn[${index}].SYS_QLC_ID`] = toNumber(item.SYS_QLC_ID);
    bound[`eListViewColumn[${index}].SYS_QLC_QL_ID`] = toNumber(item.SYS_QLC_QL_ID ?? record.SYS_QL_ID);
    bound[`eListViewColumn[${index}].SYS_QLC_DESC`] = toScalarString(item.SYS_QLC_DESC);
    bound[`eListViewColumn[${index}].SYS_QLC_FIELD`] = toScalarString(item.SYS_QLC_FIELD);
    bound[`eListViewColumn[${index}].SYS_QLC_DISPLAY_NAME`] = toScalarString(item.SYS_QLC_DISPLAY_NAME);
    bound[`eListViewColumn[${index}].SYS_QLC_TYPE`] = toScalarString(item.SYS_QLC_TYPE);
    bound[`eListViewColumn[${index}].SYS_QLC_WIDTH`] = toNumber(item.SYS_QLC_WIDTH);
    bound[`eListViewColumn[${index}].SYS_QLC_HEIGHT`] = toNumber(item.SYS_QLC_HEIGHT);
    bound[`eListViewColumn[${index}].SYS_QLC_IS_HIDDEN`] = Boolean(item.SYS_QLC_IS_HIDDEN);
    bound[`eListViewColumn[${index}].SYS_QLC_SORT_NO`] = toNumber(item.SYS_QLC_SORT_NO);
    bound[`eListViewColumn[${index}].SYS_QLC_DISPLAY_CNAME`] = toScalarString(item.SYS_QLC_DISPLAY_CNAME);
    bound[`eListViewColumn[${index}].SYS_QLC_CDESC`] = toScalarString(item.SYS_QLC_CDESC);
    bound[`eListViewColumn[${index}].SYS_QLC_SELECTITEM_KEY`] = toScalarString(item.SYS_QLC_SELECTITEM_KEY);
  });

  return bound;
}

export default function ListViewPage({ onExitTab }: Readonly<ViewListViewPageProps>) {
  const locale = useLocale();
  const isLoadedRef = useRef<boolean>(false);
  const [lastResult, setLastResult] = useState<ExecuteResult | null>(null);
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
  const [dropdownOptionsByField] = useState<Record<string, DynamicDropdownOption[]>>(
    listViewDropdownOptionsByField
  );

  const listViewFormDefinition = useMemo(
    () => toDynamicFormDefinition(listViewFormPayload),
    []
  );

  const refreshRows = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "LISTVIEW",
      FUNC_EXEC: "GET_LIST_DATA",
      FUNC_DATA: "",
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    try {
      const nonCredResult = (await callExecute(params)) as ExecuteResult;
      const nonCredRows = normalizeRows(nonCredResult?.FUNC_DATA);

      setLastResult(nonCredResult);
      if (nonCredRows.length > 0) {
        setRows(nonCredRows);
        return;
      }

      const credResult = (await callExecute(params)) as ExecuteResult;
      const credRows = normalizeRows(credResult?.FUNC_DATA);
      setLastResult(credResult);
      setRows(credRows);
    } catch {
      setRows([]);
    }
  }, [locale]);

  async function postListViewAction(funcExec: string, payload: Record<string, unknown>) {
    const params: ExecuteParams = {
      FUNC_TYPE: "LISTVIEW",
      FUNC_EXEC: funcExec,
      FUNC_DATA: JSON.stringify(payload),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    const result = (await callExecute(params)) as ExecuteResult;
    setLastResult(result);
    return result;
  }

  function openNewListViewForm() {
    setActionMode("new");
    setFormValues({
      SYS_QL_ID: 0,
      SYS_QL_NAME: "",
    });
    setIsFormOpen(true);
  }

  async function openEditListViewForm() {
    if (!selectedRow) {
      globalThis.alert("Please select a listview record first.");
      return;
    }

    const listViewId = findValue(selectedRow, ["SYS_QL_ID", "sys_ql_id"]);
    if (!listViewId) {
      globalThis.alert("Selected record does not contain SYS_QL_ID.");
      return;
    }

    const params: ExecuteParams = {
      FUNC_TYPE: "LISTVIEW",
      FUNC_EXEC: "LOAD_DATA",
      FUNC_DATA: JSON.stringify({ SYS_QL_ID: listViewId }),
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    const result = (await callExecute(params)) as ExecuteResult;
    setLastResult(result);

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
      globalThis.alert("Please select a listview record first.");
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
        FUNC_DATA: JSON.stringify({ listViewType: "LISTVIEW" }),
        FUNC_USER_ID: "",
        FUNC_LANG: String(locale).toUpperCase(),
      };

      const result = (await callExecuteNonCred(params)) as ExecuteResult;
      setLastResult(result);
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
    const funcExec = actionMode === "new" ? "NEW_LISTVIEW" : "EDIT_LISTVIEW";
    const payload = {
      mode: actionMode,
      selectedRecord: selectedRow,
      eListView: values,
    };

    await postListViewAction(funcExec, payload);
    setIsFormOpen(false);
    await refreshRows();
  }

  async function handleConfirmRemove() {
    if (!selectedRow) {
      setIsDeleteConfirmOpen(false);
      return;
    }

    await postListViewAction("REMOVE_LISTVIEW", {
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
          title="ListView Form"
          subtitle="Manage list view layouts and maintain list view configuration."
          tagLabel="LISTVIEW"
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            actions={[
            {
              key: "new",
              title: "New ListView",
              label: "New",
              onClick: openNewListViewForm,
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
              title: "Edit ListView",
              label: "Edit",
              onClick: () => {
                void openEditListViewForm();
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
              title: "Remove ListView",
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
              title="ListView List"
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
          title={actionMode === "new" ? "New ListView" : "Edit ListView"}
          onClose={() => setIsFormOpen(false)}
          maxWidthClassName="max-w-6xl"
        >
            <DynamicMainForm
              form={listViewFormDefinition}
              componentFormsByKey={listViewColumnFormsByKey}
              dropdownOptionsByField={dropdownOptionsByField}
              valueStore={formValues}
              setValueStore={setFormValues}
              onSubmit={handleSaveForm}
            />
        </DynamicPopupWindow>
      )}

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Remove ListView</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to remove selected listview?
            </p>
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