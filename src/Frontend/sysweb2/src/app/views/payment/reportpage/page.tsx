"use client";

import DynamicMainForm from "@/dynamic_form_components/DynamicMainForm";
import DynamicPopupWindow from "@/dynamic_form_components/DynamicPopupWindow";
import DynamicTopMenubar from "@/dynamic_form_components/DynamicTopMenubar";
import DynamicWindowHeader from "@/dynamic_form_components/DynamicWindowHeader";
import { useMemo, useState } from "react";
import { callGenerateReport } from "@/dal/DataAccessLayer";
import {
  type DynamicFormPayload,
  toDynamicFormDefinition,
} from "@/dynamic_form_components/types";

type ViewReportPageProps = {
  onExitTab?: () => void;
};

type ReportMode = "invoice" | "invoicePaid";

const SSRS_INVOICE_REPORT_URL =
  "http://desktop-5fo5gbf:8088/Reports/report/Report/Invoice";

const invoiceReportFormPayload: DynamicFormPayload = {
  df_key: "eReport",
  ITEMS: [
    {
      dfi_field_name: "YYYMM",
      dfct_name: "TEXT",
      dfi_field: "yyyymm",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
      dfi_length: 10,
    },
    {
      dfi_field_name: "Invoice No",
      dfct_name: "TEXT",
      dfi_field: "invoice_no",
      dfi_row: 2,
      dfi_col: 1,
      dfi_seq: 2,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Is Paid",
      dfct_name: "CHECKBOX",
      dfi_field: "is_paid",
      dfi_row: 3,
      dfi_col: 1,
      dfi_seq: 3,
    },
    {
      dfi_field_name: "Generate Report",
      dfct_name: "BUTTON",
      dfi_field: "submitReport",
      dfi_row: 4,
      dfi_col: 1,
      dfi_seq: 4,
    },
  ],
};

const invoicePaidReportFormPayload: DynamicFormPayload = {
  df_key: "eInvoicePaidReport",
  ITEMS: [
    {
      dfi_field_name: "From Date",
      dfct_name: "DATETIME",
      dfi_field: "from_date",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
    },
    {
      dfi_field_name: "To Date",
      dfct_name: "DATETIME",
      dfi_field: "to_date",
      dfi_row: 2,
      dfi_col: 1,
      dfi_seq: 2,
    },
    {
      dfi_field_name: "Is Paid",
      dfct_name: "CHECKBOX",
      dfi_field: "is_paid",
      dfi_row: 3,
      dfi_col: 1,
      dfi_seq: 3,
    },
    {
      dfi_field_name: "Generate Report",
      dfct_name: "BUTTON",
      dfi_field: "submitInvoicePaidReport",
      dfi_row: 4,
      dfi_col: 1,
      dfi_seq: 4,
    },
  ],
};

function toNullableText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function toNullableDate(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }

  return trimmed.includes("T") ? trimmed.slice(0, 10) : trimmed;
}

export default function ReportPage({ onExitTab }: Readonly<ViewReportPageProps>) {
  const [reportMode, setReportMode] = useState<ReportMode | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string | boolean | number>>({
    yyyymm: "",
    invoice_no: "",
    is_paid: false,
  });

  const invoiceReportFormDefinition = useMemo(
    () => toDynamicFormDefinition(invoiceReportFormPayload),
    []
  );

  const invoicePaidReportFormDefinition = useMemo(
    () => toDynamicFormDefinition(invoicePaidReportFormPayload),
    []
  );

  function openInvoiceReportForm() {
    setFormValues({
      yyyymm: "",
      invoice_no: "",
      is_paid: false,
    });
    setReportMode("invoice");
  }

  function openInvoicePaidReportForm() {
    setFormValues({
      from_date: "",
      to_date: "",
      is_paid: false,
    });
    setReportMode("invoicePaid");
  }

  function handleExit() {
    if (onExitTab) {
      onExitTab();
      return;
    }

    globalThis.history.back();
  }

  async function downloadReport(payload: Record<string, unknown>, downloadPrefix: string) {
    const reportBlob = await callGenerateReport(payload);
    const downloadName = `${downloadPrefix}_${Date.now()}.pdf`;
    const blobUrl = globalThis.URL.createObjectURL(reportBlob);
    const link = globalThis.document.createElement("a");
    link.href = blobUrl;
    link.download = downloadName;
    globalThis.document.body.appendChild(link);
    link.click();
    globalThis.document.body.removeChild(link);
    globalThis.URL.revokeObjectURL(blobUrl);
  }

  async function handleGenerateInvoiceReport(values: Record<string, unknown>) {
    const invoiceNo = toNullableText(values.invoice_no);
    if (!invoiceNo) {
      globalThis.alert("Please enter an invoice number.");
      return;
    }

    const reportUrl = new URL(SSRS_INVOICE_REPORT_URL);
    const yearMth = toNullableText(values.yyyymm);

    if (yearMth === null) {
      reportUrl.searchParams.set("YearMth:isnull", "true");
    } else {
      reportUrl.searchParams.set("YearMth", yearMth);
    }

    reportUrl.searchParams.set("inv_no", invoiceNo);

    if (values.is_paid === true) {
      reportUrl.searchParams.set("Paid", "True");
    } else {
      reportUrl.searchParams.set("Paid:isnull", "true");
    }

    reportUrl.searchParams.set("rs:Command", "Render");
    globalThis.window.open(reportUrl.toString(), "_blank", "noopener,noreferrer");
    setReportMode(null);
  }

  async function handleGenerateInvoicePaidReport(values: Record<string, unknown>) {
    if (isGenerating) {
      return;
    }

    setIsGenerating(true);
    try {
      const payload = {
        FROM_DATE: toNullableDate(values.from_date),
        TO_DATE: toNullableDate(values.to_date),
        IS_PAID: values.is_paid === true ? true : null,
      };

      await downloadReport(payload, "invoice_paid_report");

      setReportMode(null);
    } catch {
      globalThis.alert("Failed to generate report.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <main className="flex h-full w-full flex-col gap-3 bg-slate-100 p-3">
      <div className="flex min-h-0 flex-1 w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <DynamicWindowHeader
          title="Report Form"
          subtitle="Generate invoice and paid-invoice reports in PDF format."
          tagLabel="REPORT"
        />

        <div className="flex min-h-0 flex-1 flex-col p-4">
          <DynamicTopMenubar
            className="mt-0"
            actions={[
            {
              key: "invoice-report",
              title: "Invoice",
              label: "Invoice",
              onClick: openInvoiceReportForm,
              tone: "default",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M6 3h9l5 5v13H6V3zm8 1.5V9h4.5L14 4.5z" />
                  <path d="M8 12h8v1.5H8V12zm0 3h8v1.5H8V15z" />
                </svg>
              ),
            },
            {
              key: "invoice-paid-report",
              title: "Invoice Paid",
              label: "Invoice Paid",
              onClick: openInvoicePaidReportForm,
              tone: "default",
              icon: (
                <svg viewBox="0 0 24 24" className="h-[42px] w-[42px] fill-current" aria-hidden="true">
                  <path d="M5 3h14v18H5V3zm2 2v14h10V5H7z" />
                  <path d="m9.5 12.5 2 2 3.5-4 1.5 1.3-4.5 5.2-3.5-3.5 1-1z" />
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
        </div>
      </div>

      {reportMode !== null && (
        <DynamicPopupWindow
          title={reportMode === "invoice" ? "Generate Invoice Report" : "Generate Invoice Paid Report"}
          onClose={() => setReportMode(null)}
          maxWidthClassName="max-w-3xl"
          closeDisabled={isGenerating}
        >
            <DynamicMainForm
              form={reportMode === "invoice" ? invoiceReportFormDefinition : invoicePaidReportFormDefinition}
              valueStore={formValues}
              setValueStore={setFormValues}
              onSubmit={reportMode === "invoice" ? handleGenerateInvoiceReport : handleGenerateInvoicePaidReport}
            />

            {isGenerating && (
              <p className="mt-3 text-sm text-slate-600">Generating report PDF...</p>
            )}
        </DynamicPopupWindow>
      )}
    </main>
  );
}