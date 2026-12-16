import {
  DynamicFormPayload,
  DynamicFormRegistry,
  DynamicFormItemListViewColumn,
} from "@/dynamic_form_components/types";

export const sampleDynamicFormPayload: DynamicFormPayload = {
  df_key: "KEY_1",
  ITEMS: [
    {
      dfi_field_name: "User Name",
      dfct_name: "TEXT",
      dfi_field: "FIELD_USER_NAME",
      dfi_row: 1,
      dfi_col: 1,
      dfi_length: 100,
    },
    {
      dfi_field_name: "Department",
      dfct_name: "DROPDOWN",
      dfi_field: "FIELD_DEPARTMENT",
      dfi_row: 1,
      dfi_col: 2,
    },
    {
      dfi_field_name: "Created At",
      dfct_name: "DATETIME",
      dfi_field: "FIELD_CREATED_AT",
      dfi_row: 2,
      dfi_col: 1,
    },
    {
      dfi_field_name: "Address Component",
      dfct_name: "COMPONENT",
      dfi_field: "KEY_2",
      dfi_row: 2,
      dfi_col: 2,
    },
    {
      dfi_field_name: "Items",
      dfct_name: "LISTVIEW",
      dfi_field: "FIELD_ITEMS",
      dfi_row: 3,
      dfi_col: 1,
    },
    {
      dfi_field_name: "Agree Terms",
      dfct_name: "CHECKBOX",
      dfi_field: "FIELD_AGREE_TERMS",
      dfi_row: 4,
      dfi_col: 1,
    },
    {
      dfi_field_name: "Employment Type",
      dfct_name: "RADIOBUTTON",
      dfi_field: "FIELD_EMPLOYMENT_TYPE",
      dfi_row: 4,
      dfi_col: 2,
    },
    {
      dfi_field_name: "Select Tags",
      dfct_name: "CHECKBOXLIST",
      dfi_field: "CONTROL_KEY",
      dfi_row: 5,
      dfi_col: 1,
    },
    {
      dfi_field_name: "Enable Notifications",
      dfct_name: "TOGGLESWITCH",
      dfi_field: "FIELD_ENABLE_NOTIFICATIONS",
      dfi_row: 5,
      dfi_col: 2,
    },
    {
      dfi_field_name: "Profile Completion",
      dfct_name: "PROGRESSBAR",
      dfi_field: "FIELD_PROFILE_PROGRESS",
      dfi_row: 6,
      dfi_col: 1,
    },
    {
      dfi_field_name: "Save",
      dfct_name: "BUTTON",
      dfi_field: "FIELD_SAVE",
      dfi_row: 7,
      dfi_col: 1,
    },
  ],
};

export const sampleListViewColumnsByField: Record<
  string,
  DynamicFormItemListViewColumn[]
> = {
  FIELD_ITEMS: [
    {
      dfilc_code: "C01",
      dfi_code: "ITEMS",
      dfilc_type: "TEXT",
      dfilc_name: "Code",
      dfilc_width: 140,
    },
    {
      dfilc_code: "C02",
      dfi_code: "ITEMS",
      dfilc_type: "TEXT",
      dfilc_name: "Description",
      dfilc_width: 240,
    },
    {
      dfilc_code: "C03",
      dfi_code: "ITEMS",
      dfilc_type: "TEXT",
      dfilc_name: "Quantity",
      dfilc_width: 100,
    },
  ],
};

export const sampleListViewRowsByField: Record<
  string,
  Array<Record<string, string | number | null>>
> = {
  FIELD_ITEMS: [
    { Code: "A001", Description: "First Item", Quantity: 3 },
    { Code: "A002", Description: "Second Item", Quantity: 8 },
  ],
};

export const sampleDropdownOptionsByField = {
  FIELD_DEPARTMENT: [
    { label: "HR", value: "HR" },
    { label: "Finance", value: "FINANCE" },
    { label: "IT", value: "IT" },
  ],
  "KEY_2.FIELD_ADDRESS_TYPE": [
    { label: "HOME", value: "HOME" },
    { label: "OFFICE", value: "OFFICE" },
  ],
};

export const sampleRadioButtonOptionsByField = {
  FIELD_EMPLOYMENT_TYPE: [
    { label: "Full Time", value: "FULL_TIME" },
    { label: "Part Time", value: "PART_TIME" },
    { label: "Contract", value: "CONTRACT" },
  ],
};

export const sampleCheckboxListOptionsByField = {
  CONTROL_KEY: [
    { FIELD_KEY_VALUE: "A1", DISPLAY_TEXT: "TEST1" },
    { FIELD_KEY_VALUE: "A2", DISPLAY_TEXT: "TEST2" },
    { FIELD_KEY_VALUE: "A3", DISPLAY_TEXT: "TEST3" },
  ],
};

export const sampleProgressBarValuesByField = {
  FIELD_PROFILE_PROGRESS: 72,
};

export const sampleComponentFormsByKey: DynamicFormRegistry = {
  KEY_2: {
    df_key: "KEY_2",
    ITEMS: [
      {
        dfi_field_name: "Address Line 1",
        dfct_name: "TEXT",
        dfi_field: "FIELD_ADDRESS_1",
        dfi_row: 1,
        dfi_col: 1,
      },
      {
        dfi_field_name: "Address Type",
        dfct_name: "DROPDOWN",
        dfi_field: "FIELD_ADDRESS_TYPE",
        dfi_row: 1,
        dfi_col: 2,
      },
    ],
  },
};
