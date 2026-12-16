export type DynamicColumnTypeName = 
  | "TEXT"
  | "NUMERIC"
  | "TEXTBOX"
  | "PASSWORD"
  | "LABEL"
  | "DATETIME"
  | "BUTTON"
  | "LISTVIEW"
  | "DROPDOWN"
  | "COMBOBOX"
  | "CHECKBOX"
  | "CHECKBOXLIST"
  | "RADIOBUTTON"
  | "SCROLLBAR"
  | "SLIDER"
  | "PROGRESSBAR"
  | "TOGGLESWITCH"
  | "IMAGE"
  | "HYPERLINK"
  | "FILEUPLOAD"
  | "COMPONENT";

export type DynamicColumnType = {
  dfct_code: string;
  dfct_name: DynamicColumnTypeName;
};

export type DynamicForm = {
  df_code: string;
  df_key: string;
  df_name: string;
  df_desc: string;
};

export type DynamicFormItem = {
  dfi_code?: string;
  df_code?: string;
  dfct_code?: string;
  dfi_length?: number;
  dfi_seq?: number;
  dfi_width?: number;
  dfi_height?: number;
  dfi_is_hidden?: boolean;
  dfi_is_Listview?: boolean;
  dfi_row: number;
  dfi_col: number;
  dfi_field: string;
  dfi_field_name: string;
  dfi_field_display_name?: string;
  dfi_output_format?: string;
  dfct_name: DynamicColumnTypeName;
};

export type DynamicFormItemListViewColumn = {
  dfilc_code: string;
  dfi_code: string;
  dfct_code?: string;
  dfilc_name: string;
  dfilc_type: string;
  dfilc_field_key?: string;
  dfilc_width?: number;
  dfilc_height?: number;
  dfilc_is_hidden?: boolean;
};

export type DynamicFormPayload = {
  df_key: string;
  ITEMS: DynamicFormItem[];
};

export type DynamicDropdownOption = {
  label: string;
  value: string;
};

export type DynamicCheckboxListOption = {
  FIELD_KEY_VALUE: string;
  DISPLAY_TEXT: string;
};

export type DynamicFormDefinition = {
  df_key: string;
  items: DynamicFormItem[];
};

export type DynamicFormRegistry = Record<
  string,
  DynamicFormDefinition | DynamicFormPayload
>;

export function toDynamicFormDefinition(
  payload: DynamicFormPayload
): DynamicFormDefinition {
  return {
    df_key: payload.df_key,
    items: [...payload.ITEMS].sort((a, b) => {
      const seqA = a.dfi_seq ?? 0;
      const seqB = b.dfi_seq ?? 0;
      if (seqA !== seqB) {
        return seqA - seqB;
      }

      if (a.dfi_row !== b.dfi_row) {
        return a.dfi_row - b.dfi_row;
      }

      return a.dfi_col - b.dfi_col;
    }),
  };
}

export function normalizeColumnType(typeName: DynamicColumnTypeName): string {
  return typeName.replaceAll(" ", "").toUpperCase();
}
