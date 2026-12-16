"use client";

import ViewPaymentPanel from "@/app/views/_components/ViewPaymentPanel";
import DynamicMainForm from "@/dynamic_form_components/DynamicMainForm";
import DynamicPopupWindow from "@/dynamic_form_components/DynamicPopupWindow";
import DynamicTopMenubar from "@/dynamic_form_components/DynamicTopMenubar";
import DynamicWindowHeader from "@/dynamic_form_components/DynamicWindowHeader";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { callExecute, callExecuteNonCred } from "@/dal/DataAccessLayer";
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

type PaymentListViewColumnResponse = {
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

type ViewPaymentPageProps = {
  onExitTab?: () => void;
};

const paymentFormPayload: DynamicFormPayload = {
  df_key: "ePayment",
  ITEMS: [
    {
      dfi_field_name: "Payment No",
      dfct_name: "TEXT",
      dfi_field: "pay_no",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Client No",
      dfct_name: "DROPDOWN",
      dfi_field: "cli_no",
      dfi_row: 1,
      dfi_col: 2,
      dfi_seq: 2,
    },
    {
      dfi_field_name: "Bank No",
      dfct_name: "DROPDOWN",
      dfi_field: "bk_no",
      dfi_row: 2,
      dfi_col: 1,
      dfi_seq: 3,
    },
    {
      dfi_field_name: "Cheque No",
      dfct_name: "TEXT",
      dfi_field: "pay_cheque_no",
      dfi_row: 2,
      dfi_col: 2,
      dfi_seq: 4,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Cheque Receive Date",
      dfct_name: "DATETIME",
      dfi_field: "pay_cheque_receive_date",
      dfi_row: 3,
      dfi_col: 1,
      dfi_seq: 5,
    },
    {
      dfi_field_name: "Cheque Deposit Date",
      dfct_name: "DATETIME",
      dfi_field: "pay_cheque_deposit_date",
      dfi_row: 3,
      dfi_col: 2,
      dfi_seq: 6,
    },
    {
      dfi_field_name: "Cheque Create Date",
      dfct_name: "DATETIME",
      dfi_field: "pay_cheque_create_date",
      dfi_row: 4,
      dfi_col: 1,
      dfi_seq: 7,
    },
    {
      dfi_field_name: "Payment Image",
      dfct_name: "FILEUPLOAD",
      dfi_field: "pay_image",
      dfi_row: 4,
      dfi_col: 2,
      dfi_seq: 8,
    },
    {
      dfi_field_name: "Require Return",
      dfct_name: "CHECKBOX",
      dfi_field: "pay_is_require_return",
      dfi_row: 5,
      dfi_col: 1,
      dfi_seq: 9,
    },
    {
      dfi_field_name: "ePaymentItem",
      dfct_name: "COMPONENT",
      dfi_field: "ePaymentItem",
      dfi_row: 6,
      dfi_col: 1,
      dfi_width: 2,
      dfi_seq: 10,
    },
    {
      dfi_field_name: "Submit",
      dfct_name: "BUTTON",
      dfi_field: "submitPayment",
      dfi_row: 7,
      dfi_col: 1,
      dfi_seq: 11,
    },
    {
      dfi_field_name: "pay_crt_date",
      dfct_name: "DATETIME",
      dfi_field: "pay_crt_date",
      dfi_row: 8,
      dfi_col: 1,
      dfi_seq: 12,
      dfi_is_hidden: true,
    },
    {
      dfi_field_name: "pay_upd_date",
      dfct_name: "DATETIME",
      dfi_field: "pay_upd_date",
      dfi_row: 8,
      dfi_col: 2,
      dfi_seq: 13,
      dfi_is_hidden: true,
    },
  ],
};

const paymentComponentFormsByKey: DynamicFormRegistry = {
  ePaymentItem: {
    df_key: "ePaymentItem",
    ITEMS: [
      {
        dfi_field_name: "payi_no",
        dfct_name: "TEXT",
        dfi_field: "payi_no",
        dfi_row: 1,
        dfi_col: 1,
        dfi_seq: 1,
        dfi_is_hidden: true,
      },
      {
        dfi_field_name: "pay_no",
        dfct_name: "TEXT",
        dfi_field: "pay_no",
        dfi_row: 1,
        dfi_col: 2,
        dfi_seq: 2,
        dfi_is_hidden: true,
      },
      {
        dfi_field_name: "Invoice No",
        dfct_name: "DROPDOWN",
        dfi_field: "inv_no",
        dfi_row: 2,
        dfi_col: 1,
        dfi_seq: 3,
      },
      {
        dfi_field_name: "Total Amount",
        dfct_name: "NUMERIC",
        dfi_field: "payi_amount_total",
        dfi_row: 2,
        dfi_col: 2,
        dfi_seq: 4,
        dfi_output_format: "2",
      },
    ],
  },
};

const paymentDropdownOptionsByField: Record<string, DynamicDropdownOption[]> = {
  cli_no: [],
  bk_no: [],
  "ePaymentItem.inv_no": [],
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

function bindPaymentRecordToFormValues(record: Record<string, unknown>): Record<string, FormScalar> {
  const bound: Record<string, FormScalar> = {
    pay_no: toScalarString(record.pay_no),
    cli_no: toScalarString(record.cli_no),
    bk_no: toScalarString(record.bk_no),
    pay_cheque_no: toScalarString(record.pay_cheque_no),
    pay_cheque_receive_date: toDateTimeLocal(record.pay_cheque_receive_date),
    pay_cheque_deposit_date: toDateTimeLocal(record.pay_cheque_deposit_date),
    pay_cheque_create_date: toDateTimeLocal(record.pay_cheque_create_date),
    pay_crt_date: toDateTimeLocal(record.pay_crt_date),
    pay_upd_date: toDateTimeLocal(record.pay_upd_date),
    pay_image: toScalarString(record.pay_image),
    pay_is_require_return: Boolean(record.pay_is_require_return),
  };

  const items = Array.isArray(record.ePaymentItem)
    ? (record.ePaymentItem as Array<Record<string, unknown>>)
    : [];

  items.forEach((item, index) => {
    bound[`ePaymentItem[${index}].payi_no`] = Number(item.payi_no ?? 0);
    bound[`ePaymentItem[${index}].pay_no`] = toScalarString(item.pay_no ?? record.pay_no);
    bound[`ePaymentItem[${index}].inv_no`] = toScalarString(item.inv_no);
    bound[`ePaymentItem[${index}].payi_amount_total`] = Number(item.payi_amount_total ?? 0);
  });

  return bound;
}

export default function ViewPaymentPage({ onExitTab }: Readonly<ViewPaymentPageProps>) {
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
  const [dropdownOptionsByField, setDropdownOptionsByField] = useState<Record<string, DynamicDropdownOption[]>>(
    paymentDropdownOptionsByField
  );

  const paymentFormDefinition = useMemo(
    () => toDynamicFormDefinition(paymentFormPayload),
    []
  );

  function toListViewColumns(data: unknown): DynamicFormItemListViewColumn[] {
    if (!Array.isArray(data)) {
      return [];
    }

    return [...(data as PaymentListViewColumnResponse[])]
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

  const refreshRows = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "PAYMENT",
      FUNC_EXEC: "GET_LIST_DATA",
      FUNC_DATA: "",
      FUNC_USER_ID: "",
      FUNC_LANG: locale,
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

  async function postPaymentAction(funcExec: string, payload: Record<string, unknown>) {
    const params: ExecuteParams = {
      FUNC_TYPE: "PAYMENT",
      FUNC_EXEC: funcExec,
      FUNC_DATA: JSON.stringify(payload),
      FUNC_USER_ID: "",
      FUNC_LANG: locale,
    };

    const result = (await callExecute(params)) as ExecuteResult;
    setLastResult(result);
    return result;
  }

  const loadInvoiceDropdownOptions = useCallback(async () => {
    const params: ExecuteParams = {
      FUNC_TYPE: "INVOICE",
      FUNC_EXEC: "GET_LIST_DATA",
      FUNC_DATA: "",
      FUNC_USER_ID: "",
      FUNC_LANG: String(locale).toUpperCase(),
    };

    const result = (await callExecute(params)) as ExecuteResult;
    const invoiceRows = normalizeRows(result?.FUNC_DATA);
    const invoiceOptions: DynamicDropdownOption[] = invoiceRows
      .map((row) => toScalarString(row.inv_no))
      .filter((invNo) => invNo !== "")
      .map((invNo) => ({ label: invNo, value: invNo }));

    setDropdownOptionsByField((previous) => ({
      ...previous,
      "ePaymentItem.inv_no": invoiceOptions,
    }));
  }, [locale]);

  function openNewPaymentForm() {
    setActionMode("new");
    setFormValues({});
    setIsFormOpen(true);
  }

  async function openEditPaymentForm() {
    if (!selectedRow) {
      globalThis.alert("Please select a payment record first.");
      return;
    }

    const payNo = findValue(selectedRow, ["pay_no", "PAY_NO", "PAYMENT", "PAYMENT_NO", "PAYMENT_ID"]);
    if (!payNo) {
      globalThis.alert("Selected record does not contain pay_no.");
      return;
    }

    await loadInvoiceDropdownOptions();

    const params: ExecuteParams = {
      FUNC_TYPE: "PAYMENT",
      FUNC_EXEC: "LOAD_DATA",
      FUNC_DATA:  JSON.stringify({ pay_no: payNo }),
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
    setFormValues(bindPaymentRecordToFormValues(loadedRecord));
    setIsFormOpen(true);
  }

  function openRemoveConfirm() {
    if (!selectedRow) {
      globalThis.alert("Please select a payment record first.");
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
        FUNC_DATA: JSON.stringify({ listViewType: "PAYMENT" }),
        FUNC_USER_ID: "",
        FUNC_LANG: locale,
      };

      const result = (await callExecuteNonCred(params)) as ExecuteResult;
      setLastResult(result);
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
    const funcExec = actionMode === "new" ? "NEW_PAYMENT" : "EDIT_PAYMENT";
    const payload = {
      mode: actionMode,
      selectedRecord: selectedRow,
      ePayment: values,
    };

    await postPaymentAction(funcExec, payload);
    setIsFormOpen(false);
    await refreshRows();
  }

  async function handleConfirmRemove() {
    if (!selectedRow) {
      setIsDeleteConfirmOpen(false);
      return;
    }

    await postPaymentAction("REMOVE_PAYMENT", {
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
          title="Payment Form"
          subtitle="Maintain payment records and update transaction details."
          tagLabel="PAYMENT"
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            onNew={openNewPaymentForm}
            onEdit={() => {
              void openEditPaymentForm();
            }}
            onRemove={openRemoveConfirm}
            onExit={handleExit}
          />

          <div className="mt-4 min-h-0 flex-1">
            <DynamicListView
              title="Payment List"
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
          title={actionMode === "new" ? "New Payment" : "Edit Payment"}
          onClose={() => setIsFormOpen(false)}
          maxWidthClassName="max-w-5xl"
        >
            <DynamicMainForm
              form={paymentFormDefinition}
              componentFormsByKey={paymentComponentFormsByKey}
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
            <h3 className="text-lg font-semibold text-slate-900">Remove Payment</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to remove selected payment?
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