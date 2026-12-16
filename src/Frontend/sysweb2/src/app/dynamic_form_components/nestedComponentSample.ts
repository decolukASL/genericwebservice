import {
  DynamicFormPayload,
  DynamicFormRegistry,
  DynamicDropdownOption,
} from "@/dynamic_form_components/types";

export const nestedParentFormPayload: DynamicFormPayload = {
  df_key: "KEY_1",
  ITEMS: [
    {
      dfi_field_name: "Main Title",
      dfct_name: "TEXT",
      dfi_field: "FIELD_TITLE",
      dfi_row: 1,
      dfi_col: 1,
      dfi_seq: 1,
    },
    {
      dfi_field_name: "Nested Form Component",
      dfct_name: "COMPONENT",
      dfi_field: "KEY_2",
      dfi_row: 2,
      dfi_col: 1,
      dfi_seq: 2,
    },
    {
      dfi_field_name: "Submit Parent",
      dfct_name: "BUTTON",
      dfi_field: "FIELD_SUBMIT",
      dfi_row: 3,
      dfi_col: 1,
      dfi_seq: 3,
    },
  ],
};

export const nestedComponentFormsByKey: DynamicFormRegistry = {
  KEY_2: {
    df_key: "KEY_2",
    ITEMS: [
      {
        dfi_field_name: "Sub Name",
        dfct_name: "TEXT",
        dfi_field: "FIELD_SUB_NAME",
        dfi_row: 1,
        dfi_col: 1,
        dfi_seq: 1,
      },
      {
        dfi_field_name: "Sub Type",
        dfct_name: "DROPDOWN",
        dfi_field: "FIELD_SUB_TYPE",
        dfi_row: 1,
        dfi_col: 2,
        dfi_seq: 2,
      },
      {
        dfi_field_name: "Attachment",
        dfct_name: "FILEUPLOAD",
        dfi_field: "FIELD_SUB_ATTACHMENT",
        dfi_row: 2,
        dfi_col: 1,
        dfi_seq: 3,
      },
    ],
  },
};

export const nestedDropdownOptionsByField: Record<string, DynamicDropdownOption[]> =
  {
    "KEY_2.FIELD_SUB_TYPE": [
      { label: "Alpha", value: "ALPHA" },
      { label: "Beta", value: "BETA" },
      { label: "Gamma", value: "GAMMA" },
    ],
  };
