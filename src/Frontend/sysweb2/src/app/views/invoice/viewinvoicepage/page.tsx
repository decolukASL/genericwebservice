"use client";

import DynamicMainForm from "@/dynamic_form_components/DynamicMainForm";
import DynamicPopupWindow from "@/dynamic_form_components/DynamicPopupWindow";
import DynamicTopMenubar from "@/dynamic_form_components/DynamicTopMenubar";
import DynamicWindowHeader from "@/dynamic_form_components/DynamicWindowHeader";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { callExecute, callExecuteNonCred, callGenerateReport } from "@/dal/DataAccessLayer";
import type { ExecuteResult } from "@/models/interface/GlobalInterface";
import DynamicListView from "@/dynamic_form_components/DynamicListView";
import {
  type DynamicFormItemListViewColumn,
  type DynamicDropdownOption,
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

type InvoiceListViewColumnResponse = {
  SYS_QLC_ID: number;
  SYS_QLC_FIELD: string;
  rDISPLAY_NAME: string;
  SYS_QLC_WIDTH?: number;
  SYS_QLC_TYPE?: string;
  SYS_QLC_HEIGHT?: number;
  SYS_QLC_IS_HIDDEN?: boolean;
  SYS_QLC_SORT_NO?: number;
};

type RowData = Record<string, string | number | null>;
type FormScalar = string | boolean | number;

const invoiceListViewFields: string[] = ["inv_no", "cli_no", "inv_date", "inv_crt_date", "r_total"];

const invoiceFormPayload: DynamicFormPayload = {
  df_key: "eInvoice",
  ITEMS: [
    {
      dfi_field_name: "Invoice No",
      dfct_name: "TEXT",
      dfi_field: "inv_no",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Client No",
      dfct_name: "TEXT",
      dfi_field: "cli_no",
      dfi_row: 1,
      dfi_col: 2,
      dfi_seq: 2,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Invoice Date",
      dfct_name: "DATETIME",
      dfi_field: "inv_date",
      dfi_row: 2,
      dfi_col: 1,
      dfi_seq: 3,
    },
    {
      dfi_field_name: "eInvoiceItem",
      dfct_name: "COMPONENT",
      dfi_field: "eInvoiceItem",
      dfi_row: 3,
      dfi_col: 1,
      dfi_width: 2,
      dfi_seq: 4,
    },
    {
      dfi_field_name: "Submit",
      dfct_name: "BUTTON",
      dfi_field: "submitInvoice",
      dfi_row: 4,
      dfi_col: 1,
      dfi_seq: 5,
    },
    {
      dfi_field_name: "inv_crt_date",
      dfct_name: "DATETIME",
      dfi_field: "inv_crt_date",
      dfi_row: 5,
      dfi_col: 1,
      dfi_seq: 6,
      dfi_is_hidden: true,
    },
    {
      dfi_field_name: "inv_upt_date",
      dfct_name: "DATETIME",
      dfi_field: "inv_upt_date",
      dfi_row: 5,
      dfi_col: 2,
      dfi_seq: 7,
      dfi_is_hidden: true,
    },
  ],
};

const invoiceComponentFormsByKey: DynamicFormRegistry = {
  eInvoiceItem: {
    df_key: "eInvoiceItem",
    ITEMS: [
      {
        dfi_field_name: "invi_no",
        dfct_name: "TEXT",
        dfi_field: "invi_no",
        dfi_row: 1,
        dfi_col: 1,
        dfi_seq: 1,
        dfi_is_hidden: true,
      },
      {
        dfi_field_name: "inv_no",
        dfct_name: "TEXT",
        dfi_field: "inv_no",
        dfi_row: 1,
        dfi_col: 2,
        dfi_seq: 2,
        dfi_is_hidden: true,
      },
      {
        dfi_field_name: "Item No",
        dfct_name: "TEXT",
        dfi_field: "it_no",
        dfi_row: 1,
        dfi_col: 1,
        dfi_seq: 3,
        dfi_length: 100,
      },
      {
        dfi_field_name: "Location",
        dfct_name: "TEXT",
        dfi_field: "invi_loc",
        dfi_row: 1,
        dfi_col: 2,
        dfi_seq: 4,
        dfi_length: 100,
      },
      {
        dfi_field_name: "Item Description",
        dfct_name: "TEXT",
        dfi_field: "invi_item_desc",
        dfi_row: 1,
        dfi_col: 3,
        dfi_seq: 5,
        dfi_length: 200,
      },
      {
        dfi_field_name: "Quantity",
        dfct_name: "NUMERIC",
        dfi_field: "invi_num",
        dfi_row: 1,
        dfi_col: 4,
        dfi_seq: 6,
        dfi_output_format: "4",
      },
      {
        dfi_field_name: "Quantity Unit",
        dfct_name: "TEXT",
        dfi_field: "invi_num_desc",
        dfi_row: 1,
        dfi_col: 5,
        dfi_seq: 7,
        dfi_length: 100,
      },
      {
        dfi_field_name: "Work Day",
        dfct_name: "NUMERIC",
        dfi_field: "invi_workday",
        dfi_row: 1,
        dfi_col: 6,
        dfi_seq: 8,
        dfi_output_format: "4",
      },
      {
        dfi_field_name: "Price",
        dfct_name: "NUMERIC",
        dfi_field: "invi_price",
        dfi_row: 1,
        dfi_col: 7,
        dfi_seq: 9,
        dfi_output_format: "4",
      },
      {
        dfi_field_name: "Total Amount",
        dfct_name: "NUMERIC",
        dfi_field: "invi_amount_total",
        dfi_row: 1,
        dfi_col: 8,
        dfi_seq: 10,
        dfi_output_format: "4",
      },
    ],
  },
};

const invoiceDropdownOptionsByField: Record<string, DynamicDropdownOption[]> = {};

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

function toNumber(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function bindInvoiceRecordToFormValues(record: Record<string, unknown>): Record<string, FormScalar> {
  const bound: Record<string, FormScalar> = {
    inv_no: toScalarString(record.inv_no),
    cli_no: toScalarString(record.cli_no),
    inv_date: toDateTimeLocal(record.inv_date),
    inv_crt_date: toDateTimeLocal(record.inv_crt_date),
    inv_upt_date: toDateTimeLocal(record.inv_upt_date),
  };

  const items = Array.isArray(record.eInvoiceItem)
    ? (record.eInvoiceItem as Array<Record<string, unknown>>)
    : [];

  items.forEach((item, index) => {
    bound[`eInvoiceItem[${index}].invi_no`] = toNumber(item.invi_no);
    bound[`eInvoiceItem[${index}].inv_no`] = toScalarString(item.inv_no ?? record.inv_no);
    bound[`eInvoiceItem[${index}].it_no`] = toScalarString(item.it_no);
    bound[`eInvoiceItem[${index}].invi_loc`] = toScalarString(item.invi_loc);
    bound[`eInvoiceItem[${index}].invi_item_desc`] = toScalarString(item.invi_item_desc);
    bound[`eInvoiceItem[${index}].invi_num`] = toNumber(item.invi_num);
    bound[`eInvoiceItem[${index}].invi_num_desc`] = toScalarString(item.invi_num_desc);
    bound[`eInvoiceItem[${index}].invi_workday`] = toNumber(item.invi_workday);
    bound[`eInvoiceItem[${index}].invi_price`] = toNumber(item.invi_price);
    bound[`eInvoiceItem[${index}].invi_amount_total`] = toNumber(item.invi_amount_total);
  });

  return bound;
}

export default function ViewInvoicePage({ onExitTab }: Readonly<ViewInvoicePageProps>) {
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
  const [isImportConfirmOpen, setIsImportConfirmOpen] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string | boolean | number>>({});
  const [dropdownOptionsByField] = useState<Record<string, DynamicDropdownOption[]>>(
    invoiceDropdownOptionsByField
  );

  const invoiceFormDefinition = useMemo(
    () => toDynamicFormDefinition(invoiceFormPayload),
    []
  );

  function toListViewColumns(data: unknown): DynamicFormItemListViewColumn[] {
    if (!Array.isArray(data)) {
      return [];
    }

    const normalizedOrder = new Map<string, number>(invoiceListViewFields.map((field, index) => [field, index]));

    return [...(data as InvoiceListViewColumnResponse[])]
      .filter((item) => normalizedOrder.has(item.SYS_QLC_FIELD.toLowerCase()))
      .sort((a, b) => (a.SYS_QLC_SORT_NO ?? 0) - (b.SYS_QLC_SORT_NO ?? 0))
      .sort((a, b) => {
        const orderA = normalizedOrder.get(a.SYS_QLC_FIELD.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
        const orderB = normalizedOrder.get(b.SYS_QLC_FIELD.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
        return orderA - orderB;
      })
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

  const refreshRows = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "INVOICE",
      FUNC_EXEC: "GET_LIST_DATA",
      FUNC_DATA: "",
      FUNC_USER_ID: "",
      FUNC_LANG: locale,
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

  async function postInvoiceAction(funcExec: string, payload: Record<string, unknown>) {
    const params: ExecuteParams = {
      FUNC_TYPE: "INVOICE",
      FUNC_EXEC: funcExec,
      FUNC_DATA: JSON.stringify(payload),
      FUNC_USER_ID: "",
      FUNC_LANG: locale,
    };

    const result = (await callExecute(params)) as ExecuteResult;
    return result;
  }

  function openNewInvoiceForm() {
    setActionMode("new");
    setFormValues({});
    setIsFormOpen(true);
  }

  async function openEditInvoiceForm() {
    if (!selectedRow) {
      globalThis.alert("Please select an invoice record first.");
      return;
    }

    const invNo = findValue(selectedRow, ["inv_no", "INV_NO", "INVOICE", "INVOICE_NO", "INVOICE_ID"]);
    if (!invNo) {
      globalThis.alert("Selected record does not contain inv_no.");
      return;
    }

    const params: ExecuteParams = {
      FUNC_TYPE: "INVOICE",
      FUNC_EXEC: "LOAD_DATA",
      FUNC_DATA: JSON.stringify({ inv_no: invNo }),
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
    setFormValues(bindInvoiceRecordToFormValues(loadedRecord));
    setIsFormOpen(true);
  }

  function openRemoveConfirm() {
    if (!selectedRow) {
      globalThis.alert("Please select an invoice record first.");
      return;
    }
    setIsDeleteConfirmOpen(true);
  }

  async function openInvoiceReport() {
    if (!selectedRow) {
      globalThis.alert("Please select an invoice record first.");
      return;
    }

    const invNo = findValue(selectedRow, ["inv_no", "INV_NO", "INVOICE", "INVOICE_NO", "INVOICE_ID"]);
    if (!invNo) {
      globalThis.alert("Selected record does not contain inv_no.");
      return;
    }

    try {
      const reportBlob = await callGenerateReport({
        REPORT_NAME: "Invoice",
        PARAMETER: {
          YearMth: null,
          inv_no: invNo,
          Paid: null,
        },
        EXPORT_FORMAT: "WORD",
      });

      const blobUrl = globalThis.URL.createObjectURL(reportBlob);
      const link = globalThis.document.createElement("a");
      link.href = blobUrl;
      link.download = `Invoice_${invNo.replace(/[^A-Za-z0-9._-]/g, "_")}.docx`;
      globalThis.document.body.appendChild(link);
      link.click();
      globalThis.document.body.removeChild(link);
      globalThis.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      globalThis.alert(error instanceof Error ? error.message : "Failed to generate invoice Word report.");
    }
  }

  function openImportConfirm() {
    setIsImportConfirmOpen(true);
  }

  async function handleConfirmImport() {
    setIsImportConfirmOpen(false);
    await refreshRows();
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
        FUNC_DATA: JSON.stringify({ listViewType: "INVOICE" }),
        FUNC_USER_ID: "",
        FUNC_LANG: locale,
      };

      const result = (await callExecuteNonCred(params)) as ExecuteResult;
      setColumns(toListViewColumns(result?.FUNC_DATA));
      setIsColumnsLoaded(true);
    };

    if (!isLoadedRef.current) {
      console.log("Loading columns with locale:", locale);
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
    const funcExec = actionMode === "new" ? "NEW_INVOICE" : "EDIT_INVOICE";
    const payload = {
      mode: actionMode,
      selectedRecord: selectedRow,
      eInvoice: values,
    };

    await postInvoiceAction(funcExec, payload);
    setIsFormOpen(false);
    await refreshRows();
  }

  async function handleConfirmRemove() {
    if (!selectedRow) {
      setIsDeleteConfirmOpen(false);
      return;
    }

    await postInvoiceAction("REMOVE_INVOICE", {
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
          title="Invoice Form"
          subtitle="Manage invoice records, import source data, and update entries."
          tagLabel="INVOICE"
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            actions={[
            {
              key: "import",
              title: "Import Invoice",
              label: "Import",
              onClick: openImportConfirm,
              tone: "emerald",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M12 3v10.17l3.59-3.58L17 11l-5 5-5-5 1.41-1.41L11 13.17V3h1z" />
                  <path d="M5 19h14v2H5z" />
                </svg>
              ),
            },
            {
              key: "new",
              title: "New Invoice",
              label: "New",
              onClick: openNewInvoiceForm,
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
              title: "Edit Invoice",
              label: "Edit",
              onClick: () => {
                void openEditInvoiceForm();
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
              title: "Remove Invoice",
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
              key: "print",
              title: "Print Invoice",
              label: "Print",
              onClick: openInvoiceReport,
              tone: "default",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M6 8V3h12v5h-2V5H8v3H6zm-2 2h16v8h-4v3H8v-3H4v-8zm4 6h8v-4H8v4zm10-1h2v-1h-2v1z" />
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
              title="Invoice List"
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
          title={actionMode === "new" ? "New Invoice" : "Edit Invoice"}
          onClose={() => setIsFormOpen(false)}
          maxWidthClassName="max-w-5xl"
        >
            <DynamicMainForm
              form={invoiceFormDefinition}
              componentFormsByKey={invoiceComponentFormsByKey}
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
            <h3 className="text-lg font-semibold text-slate-900">Remove Invoice</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to remove selected invoice?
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

      {isImportConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Import Invoice</h3>
            <p className="mt-2 text-sm text-slate-600">Do you need update the Invoice List?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                onClick={() => setIsImportConfirmOpen(false)}
              >
                No
              </button>
              <button
                type="button"
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                onClick={() => {
                  void handleConfirmImport();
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

type ViewInvoicePageProps = {
  onExitTab?: () => void;
};
