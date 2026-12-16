import { DynamicFormPayload } from "@/dynamic_form_components/types";

export const userRegistrationFormPayload: DynamicFormPayload = {
  df_key: "USER_REGISTRATION",
  ITEMS: [
    {
      dfi_field_name: "User Name",
      dfct_name: "TEXT",
      dfi_field: "username",
      dfi_row: 1,
      dfi_col: 1,
      dfi_length: 50,
      dfi_seq: 1,
    },
    {
      dfi_field_name: "Email",
      dfct_name: "TEXT",
      dfi_field: "email",
      dfi_row: 2,
      dfi_col: 1,
      dfi_length: 100,
      dfi_seq: 2,
    },
    {
      dfi_field_name: "Password",
      dfct_name: "PASSWORD",
      dfi_field: "password",
      dfi_row: 3,
      dfi_col: 1,
      dfi_length: 100,
      dfi_seq: 3,
    },
    {
      dfi_field_name: "Re-enter Password",
      dfct_name: "PASSWORD",
      dfi_field: "confirmPassword",
      dfi_row: 4,
      dfi_col: 1,
      dfi_length: 100,
      dfi_seq: 4,
    },
    {
      dfi_field_name: "Register",
      dfct_name: "BUTTON",
      dfi_field: "FIELD_REGISTER",
      dfi_row: 5,
      dfi_col: 1,
      dfi_seq: 5,
    },
  ],
};
