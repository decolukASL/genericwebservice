"use client";

import { useMemo, useState } from "react";
import { DynamicFormItemListViewColumn } from "./types";

type CellValue = string | number | null;
type RowData = Record<string, CellValue>;
type ListColumnType = "TEXT" | "BUTTON" | "DATE" | "NUMERIC";

type DynamicListViewProps = {
  title: string;
  hidden?: boolean;
  columns: DynamicFormItemListViewColumn[];
  rows: RowData[];
  onRowButtonClick?: (row: RowData) => void;
  onRowClick?: (row: RowData, rowIndex: number) => void;
  selectedRowIndex?: number | null;
};

type SortDirection = "asc" | "desc";

type SortState = {
  field: string;
  direction: SortDirection;
} | null;

type ColumnFilters = Record<string, string>;

export default function DynamicListView({
  title,
  hidden,
  columns,
  rows,
  onRowButtonClick,
  onRowClick,
  selectedRowIndex,
}: Readonly<DynamicListViewProps>) {

  const visibleColumns = columns.filter((column) => !column.dfilc_is_hidden);
  const columnTypeByField = useMemo(() => {
    return Object.fromEntries(
      visibleColumns.map((column) => [
        column.dfilc_field_key ?? column.dfilc_name,
        normalizeListColumnType(column.dfilc_type),
      ])
    );
  }, [visibleColumns]);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortState, setSortState] = useState<SortState>(null);
  const [columnFilters, setColumnFilters] = useState<ColumnFilters>({});
  const [activeFilterField, setActiveFilterField] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const activeEntries = Object.entries(columnFilters).filter(([, value]) => value.trim() !== "");
    if (activeEntries.length === 0) {
      return rows;
    }

    return rows.filter((row) =>
      activeEntries.every(([field, value]) => {
        const rowValue = row[field];
        return String(rowValue ?? "").toLowerCase().includes(value.trim().toLowerCase());
      })
    );
  }, [rows, columnFilters]);

  const sortedRows = useMemo(() => {
    if (!sortState) {
      return filteredRows;
    }

    const fieldType = columnTypeByField[sortState.field] ?? "TEXT";
    const sorted = [...filteredRows].sort((leftRow, rightRow) =>
      compareRowValues(
        leftRow[sortState.field],
        rightRow[sortState.field],
        fieldType,
        sortState.direction
      )
    );

    return sorted;
  }, [filteredRows, sortState, columnTypeByField]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / rowsPerPage));
  const activePage = Math.min(currentPage, totalPages);

  const pagedRows = useMemo(() => {
    const start = (activePage - 1) * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [sortedRows, activePage, rowsPerPage]);

  if (hidden) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 p-3 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)] md:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold tracking-wide text-slate-800">{title}</p>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span>Rows per page</span>
          <select
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 shadow-sm transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-100"
            value={rowsPerPage}
            onChange={(event) => {
              setRowsPerPage(Number(event.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white">
        <table className="w-full table-fixed border-collapse align-middle text-sm text-slate-700">
          <thead>
            <tr className="bg-gradient-to-r from-cyan-700 via-sky-700 to-blue-800">
              {visibleColumns.map((column) => (
                <th
                  key={column.dfilc_code}
                  className="border-b border-white/25 bg-transparent px-3 py-2 text-left align-middle text-xs font-semibold uppercase tracking-[0.08em] text-white"
                  style={{ width: column.dfilc_width ? `${column.dfilc_width}px` : undefined, verticalAlign: "middle" }}
                >
                  <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                    <span className="truncate">{column.dfilc_name}</span>
                    <div className="flex flex-shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        className={`flex h-4 w-4 items-center justify-center rounded-md p-0 transition ${activeFilterField === (column.dfilc_field_key ?? column.dfilc_name) || (columnFilters[column.dfilc_field_key ?? column.dfilc_name] ?? "") !== ""
                          ? "bg-white/25 text-white"
                          : "text-white/75 hover:bg-white/20 hover:text-white"}`}
                        aria-label={`Filter ${column.dfilc_name}`}
                        onClick={() => {
                          const fieldKey = column.dfilc_field_key ?? column.dfilc_name;
                          setActiveFilterField((current) => (current === fieldKey ? null : fieldKey));
                        }}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3 w-3 fill-current">
                          <path d="M10 2a8 8 0 1 0 5.293 14L21 21.707 22.707 20l-5.707-5.707A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className={`flex h-4 w-4 items-center justify-center rounded-md p-0 text-[10px] leading-none transition ${sortState?.field === (column.dfilc_field_key ?? column.dfilc_name) && sortState.direction === "asc"
                          ? "bg-white/25 text-white"
                          : "text-white/75 hover:bg-white/20 hover:text-white"}`}
                        aria-label={`Sort ${column.dfilc_name} ascending`}
                        onClick={() => {
                          setSortState({
                            field: column.dfilc_field_key ?? column.dfilc_name,
                            direction: "asc",
                          });
                          setCurrentPage(1);
                        }}
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        className={`flex h-4 w-4 items-center justify-center rounded-md p-0 text-[10px] leading-none transition ${sortState?.field === (column.dfilc_field_key ?? column.dfilc_name) && sortState.direction === "desc"
                          ? "bg-white/25 text-white"
                          : "text-white/75 hover:bg-white/20 hover:text-white"}`}
                        aria-label={`Sort ${column.dfilc_name} descending`}
                        onClick={() => {
                          setSortState({
                            field: column.dfilc_field_key ?? column.dfilc_name,
                            direction: "desc",
                          });
                          setCurrentPage(1);
                        }}
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
            <tr>
              {visibleColumns.map((column) => {
                const fieldKey = column.dfilc_field_key ?? column.dfilc_name;
                const isVisible = activeFilterField === fieldKey || (columnFilters[fieldKey] ?? "") !== "";

                return (
                  <th
                    key={`${column.dfilc_code}-filter`}
                    className="border-b border-slate-200 bg-white px-3 py-2 align-middle"
                    style={{ width: column.dfilc_width ? `${column.dfilc_width}px` : undefined, verticalAlign: "middle" }}
                  >
                    {isVisible ? (
                      <input
                        type="text"
                        value={columnFilters[fieldKey] ?? ""}
                        onChange={(event) => {
                          const nextValue = event.target.value;
                          setColumnFilters((current) => ({
                            ...current,
                            [fieldKey]: nextValue,
                          }));
                          setCurrentPage(1);
                        }}
                        placeholder={`Filter ${column.dfilc_name}`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-normal text-slate-700 shadow-sm transition placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-100"
                      />
                    ) : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pagedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(visibleColumns.length, 1)}
                  className="px-3 py-8 text-center text-sm text-slate-500"
                >
                  No data.
                </td>
              </tr>
            ) : (
              pagedRows.map((row, rowIndex) => {
                const absoluteRowIndex = (activePage - 1) * rowsPerPage + rowIndex;
                const isSelected = selectedRowIndex === absoluteRowIndex;

                return (
                <tr
                  key={absoluteRowIndex}
                  className={`${onRowClick ? "cursor-pointer" : ""} even:bg-slate-50/55 transition hover:bg-cyan-50/60`}
                  onClick={() => onRowClick?.(row, absoluteRowIndex)}
                >
                  {visibleColumns.map((column) => {
                    const fieldKey = column.dfilc_field_key ?? column.dfilc_name;
                    const value = row[fieldKey];
                    const columnType = normalizeListColumnType(column.dfilc_type);

                    return (
                      <td
                        key={`${absoluteRowIndex}-${column.dfilc_code}`}
                        className={`border-b border-slate-200 px-3 py-2 align-middle ${
                          isSelected ? "bg-cyan-100/80" : ""
                        }${
                          columnType === "NUMERIC" ? "text-right" : "text-left"
                        }`}
                        style={{ width: column.dfilc_width ? `${column.dfilc_width}px` : undefined, verticalAlign: "middle" }}
                      >
                        {renderCellValue(columnType, value, column.dfilc_name, row, onRowButtonClick)}
                      </td>
                    );
                  })}
                </tr>
              )})
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 text-xs font-medium text-slate-600">
        <span>
          {sortedRows.length === 0
            ? "0 items"
            : `${(activePage - 1) * rowsPerPage + 1}-${Math.min(activePage * rowsPerPage, sortedRows.length)} of ${sortedRows.length}`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={activePage <= 1}
          >
            Prev
          </button>
          <span>
            {activePage} / {totalPages}
          </span>
          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40"
            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
            disabled={activePage >= totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function normalizeListColumnType(type: string | undefined): ListColumnType {
  const normalized = String(type ?? "TEXT").toUpperCase();
  if (normalized === "BUTTON" || normalized === "DATE" || normalized === "NUMERIC") {
    return normalized;
  }
  return "TEXT";
}

function formatDateValue(value: CellValue): string {
  if (value == null) {
    return "";
  }

  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}/${month}/${day}`;
}

function renderCellValue(
  columnType: ListColumnType,
  value: CellValue,
  columnName: string,
  row: RowData,
  onRowButtonClick?: (row: RowData) => void
) {
  if (columnType === "BUTTON") {
    return (
      <button
        type="button"
        className="rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
        onClick={() => onRowButtonClick?.(row)}
      >
        {String(value ?? columnName)}
      </button>
    );
  }

  if (columnType === "DATE") {
    return formatDateValue(value);
  }

  return String(value ?? "");
}

function compareRowValues(
  leftValue: CellValue,
  rightValue: CellValue,
  fieldType: ListColumnType,
  direction: SortDirection
): number {
  if (leftValue == null && rightValue == null) {
    return 0;
  }
  if (leftValue == null) {
    return 1;
  }
  if (rightValue == null) {
    return -1;
  }

  const numericCompared = compareAsNumber(leftValue, rightValue, fieldType);
  if (numericCompared !== null) {
    return direction === "asc" ? numericCompared : -numericCompared;
  }

  const textCompared = String(leftValue).localeCompare(String(rightValue), undefined, {
    numeric: true,
    sensitivity: "base",
  });
  return direction === "asc" ? textCompared : -textCompared;
}

function compareAsNumber(
  leftValue: CellValue,
  rightValue: CellValue,
  fieldType: ListColumnType
): number | null {
  if (fieldType === "NUMERIC") {
    const leftNumber = Number(leftValue);
    const rightNumber = Number(rightValue);
    if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)) {
      return leftNumber - rightNumber;
    }
  }

  if (fieldType === "DATE") {
    const leftTime = new Date(String(leftValue)).getTime();
    const rightTime = new Date(String(rightValue)).getTime();
    if (!Number.isNaN(leftTime) && !Number.isNaN(rightTime)) {
      return leftTime - rightTime;
    }
  }

  if (typeof leftValue === "number" && typeof rightValue === "number") {
    return leftValue - rightValue;
  }

  return null;
}
