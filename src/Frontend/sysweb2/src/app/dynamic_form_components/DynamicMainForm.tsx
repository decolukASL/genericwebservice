"use client";

import {
  type ComponentProps,
  type Dispatch,
  type SetStateAction,
  useMemo,
  useState,
} from "react";
import { useLocale } from "next-intl";
import LangUtil from "@/utils/lang/LangUtil";
import DynamicButton from "@/dynamic_form_components/DynamicButton";
import DynamicDropdownList from "@/dynamic_form_components/DynamicDropdownList";
import DynamicListView from "@/dynamic_form_components/DynamicListView";
import DynamicCheckbox from "@/dynamic_form_components/DynamicCheckbox";
import DynamicCheckboxList from "@/dynamic_form_components/DynamicCheckboxList";
import DynamicRadioButton from "@/dynamic_form_components/DynamicRadioButton";
import DynamicComboBox from "@/dynamic_form_components/DynamicComboBox";
import DynamicSlider from "@/dynamic_form_components/DynamicSlider";
import DynamicProgressBar from "@/dynamic_form_components/DynamicProgressBar";
import DynamicToggleSwitch from "@/dynamic_form_components/DynamicToggleSwitch";
import DynamicImage from "@/dynamic_form_components/DynamicImage";
import DynamicHyperlink from "@/dynamic_form_components/DynamicHyperlink";
import DynamicFileUpload from "@/dynamic_form_components/DynamicFileUpload";
import {
  DynamicDropdownOption,
  DynamicCheckboxListOption,
  DynamicFormDefinition,
  DynamicFormItemListViewColumn,
  DynamicFormRegistry,
  normalizeColumnType,
  toDynamicFormDefinition,
} from "@/dynamic_form_components/types";

type DynamicMainFormProps = {
  form: DynamicFormDefinition;
  title?: string;
  listViewColumnsByField?: Record<string, DynamicFormItemListViewColumn[]>;
  listViewRowsByField?: Record<string, Array<Record<string, string | number | null>>>;
  dropdownOptionsByField?: Record<string, DynamicDropdownOption[]>;
  radioButtonOptionsByField?: Record<string, DynamicDropdownOption[]>;
  checkboxListOptionsByField?: Record<string, DynamicCheckboxListOption[]>;
  checkboxOptionsByField?: Record<string, string[]>;
  comboBoxOptionsByField?: Record<string, DynamicDropdownOption[]>;
  sliderConfigByField?: Record<string, { min?: number; max?: number; step?: number }>;
  progressBarValuesByField?: Record<string, number>;
  imageDataByField?: Record<string, { src: string; alt?: string; width?: number; height?: number }>;
  hyperlinkDataByField?: Record<string, { href: string; target?: "_blank" | "_self" }>;
  componentFormsByKey?: DynamicFormRegistry;
  onSubmit?: (values: Record<string, unknown>) => void;
  isEmbedded?: boolean;
  fieldPrefix?: string;
  valueStore?: Record<string, string | boolean | number>;
  setValueStore?: Dispatch<SetStateAction<Record<string, string | boolean | number>>>;
};

type FieldPathToken = string | number;
type NextFieldPathToken = FieldPathToken | undefined;
type NestedContainer = Record<string, unknown> | unknown[];
type FormValue = string | boolean | number;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, (char) => `\\${char}`);
}

function parseFieldPath(path: string): FieldPathToken[] {
  const tokens: FieldPathToken[] = [];
  const segments = path.split(".");

  for (const segment of segments) {
    const fieldNameMatch = /^([^[]+)/.exec(segment);
    if (fieldNameMatch?.[1]) {
      tokens.push(fieldNameMatch[1]);
    }

    const indexMatches = segment.matchAll(/\[(\d+)\]/g);
    for (const match of indexMatches) {
      tokens.push(Number(match[1]));
    }
  }

  return tokens;
}

function nextContainer(nextToken: NextFieldPathToken): NestedContainer {
  return typeof nextToken === "number" ? [] : {};
}

function setObjectToken(
  currentObject: Record<string, unknown>,
  token: string,
  nextToken: NextFieldPathToken,
  isLastToken: boolean,
  value: FormValue
): Record<string, unknown> | unknown[] {
  if (isLastToken) {
    currentObject[token] = value;
    return currentObject;
  }

  if (!(token in currentObject)) {
    currentObject[token] = nextContainer(nextToken);
  }

  return currentObject[token] as NestedContainer;
}

function setArrayToken(
  currentArray: unknown[],
  token: number,
  nextToken: NextFieldPathToken,
  isLastToken: boolean,
  value: FormValue
): Record<string, unknown> | unknown[] {
  if (isLastToken) {
    currentArray[token] = value;
    return currentArray;
  }

  if (currentArray[token] === undefined) {
    currentArray[token] = nextContainer(nextToken);
  }

  return currentArray[token] as NestedContainer;
}

function setNestedValue(
  target: Record<string, unknown>,
  fieldPath: string,
  value: FormValue
) {
  const tokens = parseFieldPath(fieldPath);
  if (tokens.length === 0) {
    return;
  }

  let current: NestedContainer = target;

  for (let idx = 0; idx < tokens.length; idx += 1) {
    const token = tokens[idx];
    const isLastToken = idx === tokens.length - 1;
    const nextToken = isLastToken ? undefined : tokens[idx + 1];

    current =
      typeof token === "string"
        ? setObjectToken(current as Record<string, unknown>, token, nextToken, isLastToken, value)
        : setArrayToken(current as unknown[], token, nextToken, isLastToken, value);
  }
}

export default function DynamicMainForm({
  form,
  title,
  listViewColumnsByField,
  listViewRowsByField,
  dropdownOptionsByField,
  radioButtonOptionsByField,
  checkboxListOptionsByField,
  comboBoxOptionsByField,
  sliderConfigByField,
  progressBarValuesByField,
  imageDataByField,
  hyperlinkDataByField,
  componentFormsByKey,
  onSubmit,
  isEmbedded,
  fieldPrefix,
  valueStore,
  setValueStore,
}: Readonly<DynamicMainFormProps>) {
  const locale = useLocale();
  const [localValues, setLocalValues] = useState<
    Record<string, string | boolean | number>
  >({});
  const values = valueStore ?? localValues;
  const setValues = setValueStore ?? setLocalValues;

  const [componentInstances, setComponentInstances] = useState<
    Record<string, number[]>
  >({});

  const compactEmbeddedColumns = Boolean(isEmbedded);

  const visibleColumnMap = useMemo(() => {
    if (!compactEmbeddedColumns) {
      return new Map<number, number>();
    }

    const orderedVisibleCols = [...new Set(
      form.items
        .filter((item) => !item.dfi_is_hidden)
        .map((item) => Math.max(item.dfi_col ?? 1, 1))
    )].sort((a, b) => a - b);

    return new Map<number, number>(
      orderedVisibleCols.map((originalCol, idx) => [originalCol, idx + 1])
    );
  }, [compactEmbeddedColumns, form.items]);

  function getComponentInstances(componentField: string): number[] {
    if (componentInstances[componentField]) {
      return componentInstances[componentField];
    }

    const regex = new RegExp(String.raw`^${escapeRegExp(componentField)}\[(\d+)\]\.`);
    const indexes = new Set<number>();

    for (const key of Object.keys(values)) {
      const matched = regex.exec(key);
      if (matched?.[1]) {
        indexes.add(Number(matched[1]));
      }
    }

    if (indexes.size === 0) {
      return [0];
    }

    return [...indexes].sort((a, b) => a - b);
  }

  function addComponentInstance(componentField: string) {
    setComponentInstances((prev) => {
      const existing = prev[componentField] ?? getComponentInstances(componentField);
      const nextIndex = existing.length === 0 ? 0 : Math.max(...existing) + 1;
      return { ...prev, [componentField]: [...existing, nextIndex] };
    });
  }

  function removeComponentInstance(componentField: string, instanceIdx: number) {
    setComponentInstances((prev) => {
      const existing = prev[componentField] ?? getComponentInstances(componentField);
      if (existing.length <= 1) {
        return prev;
      }
      return {
        ...prev,
        [componentField]: existing.filter((idx) => idx !== instanceIdx),
      };
    });
  }

  const maxGridColumn = useMemo(
    () => {
      if (compactEmbeddedColumns) {
        return Math.max(1, visibleColumnMap.size);
      }

      return Math.max(1, ...form.items.map((item) => item.dfi_col ?? 1));
    },
    [compactEmbeddedColumns, form.items, visibleColumnMap]
  );

  function resolveComponentForm(key: string): DynamicFormDefinition | undefined {
    const item = componentFormsByKey?.[key];
    if (!item) {
      return undefined;
    }

    if ("ITEMS" in item) {
      return toDynamicFormDefinition(item);
    }

    return item;
  }

  function getFieldMappedValue<T>(
    map: Record<string, T> | undefined,
    fullField: string,
    rawField: string
  ): T | undefined {
    const direct = map?.[fullField] ?? map?.[rawField];
    if (direct !== undefined) return direct;
    // Strip instance indices like [0], [1], ... and retry (supports multi-instance COMPONENT)
    const strippedField = fullField.replaceAll(/\[\d+\]/g, "");
    if (strippedField === fullField) return undefined;
    return map?.[strippedField];
  }

  function setFieldValue(field: string, value: string | boolean | number) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(
    event: Parameters<NonNullable<ComponentProps<"form">["onSubmit"]>>[0]
  ) {
    event.preventDefault();
    const nestedValues = Object.entries(values).reduce((acc, [key, val]) => {
      setNestedValue(acc, key, val);
      return acc;
    }, {} as Record<string, unknown>);
    onSubmit?.(nestedValues);
  }

  const content = (
    <>
      {!isEmbedded && (
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">{title ?? "Dynamic Form"}</h2>
          <p className="text-xs text-zinc-500">Form key: {form.df_key}</p>
        </div>
      )}

      <div
        className="grid gap-3"
        style={{
          gridTemplateColumns: `repeat(${maxGridColumn}, minmax(0, 1fr))`,
        }}
      >
        {form.items.map((item, index) => {
          const type = normalizeColumnType(item.dfct_name);
          const rawField = item.dfi_field || `field_${index}`;
          const field = fieldPrefix ? `${fieldPrefix}${rawField}` : rawField;
          const fieldDisplayLookupKey = item.dfi_field_display_name ?? item.dfi_field_name;
          const fieldDisplayName =
            LangUtil.getText(fieldDisplayLookupKey, locale) || fieldDisplayLookupKey;
          const isHidden = item.dfi_is_hidden;
          const componentForm =
            type === "COMPONENT" ? resolveComponentForm(rawField) : undefined;

          if (isHidden) {
            return null;
          }

          return (
            <div
              key={`${field}_${index}`}
              style={{
                gridColumnStart: compactEmbeddedColumns
                  ? (visibleColumnMap.get(Math.max(item.dfi_col ?? 1, 1)) ?? 1)
                  : Math.max(item.dfi_col ?? 1, 1),
                gridColumnEnd:
                  item.dfi_width && item.dfi_width > 1
                    ? `span ${item.dfi_width}`
                    : undefined,
                gridRowStart: Math.max(item.dfi_row, 1),
                minHeight: item.dfi_height ? `${item.dfi_height}px` : undefined,
              }}
            >
              {type === "TEXT" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium">{fieldDisplayName}</span>
                  <input
                    type="text"
                    name={field}
                    maxLength={item.dfi_length}
                    value={(values[field] as string) ?? ""}
                    onChange={(event) => setFieldValue(field, event.target.value)}
                    className="h-10 rounded-md border border-zinc-300 bg-transparent px-3 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
                  />
                </label>
              )}

              {type === "TEXTBOX" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium">{fieldDisplayName}</span>
                  <textarea
                    name={field}
                    maxLength={item.dfi_length}
                    rows={Math.max(4, Math.ceil((item.dfi_height ?? 120) / 24))}
                    value={(values[field] as string) ?? ""}
                    onChange={(event) => setFieldValue(field, event.target.value)}
                    className="rounded-md border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
                    style={{ minHeight: item.dfi_height ? `${item.dfi_height}px` : undefined }}
                  />
                </label>
              )}

              {type === "NUMERIC" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium">{fieldDisplayName}</span>
                  <input
                    type="number"
                    name={field}
                    step={
                      item.dfi_output_format && Number(item.dfi_output_format) >= 0
                        ? (1 / Math.pow(10, Number(item.dfi_output_format))).toFixed(
                            Number(item.dfi_output_format)
                          )
                        : "0.0001"
                    }
                    value={values[field] as string | number | undefined ?? ""}
                    onChange={(event) => {
                      const rawValue = event.target.value;
                      if (rawValue === "") {
                        setFieldValue(field, "");
                        return;
                      }

                      const decimalLimit = item.dfi_output_format
                        ? Number(item.dfi_output_format)
                        : null;

                      if (decimalLimit !== null && Number.isFinite(decimalLimit) && decimalLimit >= 0) {
                        const [, decimalPart = ""] = rawValue.split(".");
                        if (decimalPart.length > decimalLimit) {
                          return;
                        }
                      }

                      setFieldValue(field, rawValue);
                    }}
                    className="h-10 rounded-md border border-zinc-300 bg-transparent px-3 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
                  />
                </label>
              )}

              {type === "PASSWORD" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium">{fieldDisplayName}</span>
                  <input
                    type="password"
                    name={field}
                    maxLength={item.dfi_length}
                    value={(values[field] as string) ?? ""}
                    onChange={(event) => setFieldValue(field, event.target.value)}
                    className="h-10 rounded-md border border-zinc-300 bg-transparent px-3 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
                  />
                </label>
              )}

              {type === "DATETIME" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium">{fieldDisplayName}</span>
                  <input
                    type="datetime-local"
                    name={field}
                    value={(values[field] as string) ?? ""}
                    onChange={(event) => setFieldValue(field, event.target.value)}
                    className="h-10 rounded-md border border-zinc-300 bg-transparent px-3 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600"
                  />
                </label>
              )}

              {type === "LABEL" && (
                <p className="pt-2 text-sm font-medium">{fieldDisplayName}</p>
              )}

              {type === "DROPDOWN" && (
                <DynamicDropdownList
                  name={field}
                  label={fieldDisplayName}
                  value={values[field] as string}
                  options={
                    getFieldMappedValue(dropdownOptionsByField, field, rawField) ?? []
                  }
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "LISTVIEW" && (
                <DynamicListView
                  title={fieldDisplayName}
                  columns={
                    getFieldMappedValue(listViewColumnsByField, field, rawField) ?? []
                  }
                  rows={
                    getFieldMappedValue(listViewRowsByField, field, rawField) ?? []
                  }
                />
              )}

              {type === "BUTTON" && (
                <DynamicButton
                  type="submit"
                  label={fieldDisplayName || "Submit"}
                />
              )}

              {type === "CHECKBOX" && (
                <DynamicCheckbox
                  name={field}
                  label={fieldDisplayName}
                  value={(values[field] as boolean) ?? false}
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "CHECKBOXLIST" && (
                <DynamicCheckboxList
                  name={field}
                  label={fieldDisplayName}
                  value={(values[field] as string) ?? ""}
                  optionListSource={
                    getFieldMappedValue(checkboxListOptionsByField, field, rawField) ??
                    []
                  }
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "RADIOBUTTON" && (
                <DynamicRadioButton
                  name={field}
                  label={fieldDisplayName}
                  value={values[field] as string}
                  options={
                    getFieldMappedValue(radioButtonOptionsByField, field, rawField) ?? []
                  }
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "COMBOBOX" && (
                <DynamicComboBox
                  name={field}
                  label={fieldDisplayName}
                  value={values[field] as string}
                  options={
                    getFieldMappedValue(comboBoxOptionsByField, field, rawField) ?? []
                  }
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "SLIDER" && (
                <DynamicSlider
                  name={field}
                  label={fieldDisplayName}
                  value={(values[field] as number) ?? 0}
                  min={getFieldMappedValue(sliderConfigByField, field, rawField)?.min}
                  max={getFieldMappedValue(sliderConfigByField, field, rawField)?.max}
                  step={getFieldMappedValue(sliderConfigByField, field, rawField)?.step}
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "PROGRESSBAR" && (
                <DynamicProgressBar
                  label={fieldDisplayName}
                  value={
                    getFieldMappedValue(progressBarValuesByField, field, rawField) ?? 0
                  }
                  showLabel={true}
                />
              )}

              {type === "TOGGLESWITCH" && (
                <DynamicToggleSwitch
                  name={field}
                  label={fieldDisplayName}
                  value={(values[field] as boolean) ?? false}
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "IMAGE" &&
                getFieldMappedValue(imageDataByField, field, rawField) && (
                <DynamicImage
                  src={
                    getFieldMappedValue(imageDataByField, field, rawField)?.src ?? ""
                  }
                  alt={getFieldMappedValue(imageDataByField, field, rawField)?.alt}
                  width={getFieldMappedValue(imageDataByField, field, rawField)?.width}
                  height={
                    getFieldMappedValue(imageDataByField, field, rawField)?.height
                  }
                />
              )}

              {type === "HYPERLINK" &&
                getFieldMappedValue(hyperlinkDataByField, field, rawField) && (
                <DynamicHyperlink
                  href={
                    getFieldMappedValue(hyperlinkDataByField, field, rawField)?.href ?? "#"
                  }
                  label={fieldDisplayName}
                  target={
                    getFieldMappedValue(hyperlinkDataByField, field, rawField)?.target
                  }
                />
              )}

              {type === "FILEUPLOAD" && (
                <DynamicFileUpload
                  name={field}
                  label={fieldDisplayName}
                  value={values[field] as string}
                  onChange={(value) => setFieldValue(field, value)}
                />
              )}

              {type === "COMPONENT" && (
                <div className="space-y-2 rounded-md border border-zinc-200 p-3 dark:border-zinc-700">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{fieldDisplayName}</p>
                    <button
                      type="button"
                      onClick={() => addComponentInstance(field)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-300 bg-white text-lg font-bold leading-none text-zinc-600 transition hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-700 dark:hover:text-white"
                      title={`Add another ${fieldDisplayName}`}
                    >
                      +
                    </button>
                  </div>
                  {componentForm ? (
                    getComponentInstances(field).map((instanceIdx) => (
                      <div
                        key={instanceIdx}
                        className="rounded-md border border-zinc-100 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-950/30"
                      >
                        {getComponentInstances(field).length > 1 && (
                          <div className="mb-2 flex items-center justify-between">
                            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                              # {instanceIdx + 1}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeComponentInstance(field, instanceIdx)}
                              className="rounded border border-rose-300 px-2 py-0.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-700 dark:text-rose-300 dark:hover:bg-rose-900/20"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                        <DynamicMainForm
                          form={componentForm}
                          listViewColumnsByField={listViewColumnsByField}
                          listViewRowsByField={listViewRowsByField}
                          dropdownOptionsByField={dropdownOptionsByField}
                          radioButtonOptionsByField={radioButtonOptionsByField}
                          comboBoxOptionsByField={comboBoxOptionsByField}
                          sliderConfigByField={sliderConfigByField}
                          progressBarValuesByField={progressBarValuesByField}
                          imageDataByField={imageDataByField}
                          hyperlinkDataByField={hyperlinkDataByField}
                          componentFormsByKey={componentFormsByKey}
                          isEmbedded={true}
                          fieldPrefix={`${field}[${instanceIdx}].`}
                          valueStore={values}
                          setValueStore={setValues}
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      Component form key not found: {rawField}
                    </p>
                  )}
                </div>
              )}

              {type === "SCROLLBAR" && (
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {fieldDisplayName} (Scrollbar not rendered in form context)
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );

  if (isEmbedded) {
    return <div className="space-y-3">{content}</div>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-zinc-200 bg-white/90 p-4 backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/80"
    >
      {content}
    </form>
  );
}
