# Dynamic Form Components - Complete Reference

## Components Overview

The dynamic form builder includes 17 different component types that can be used to create flexible, data-driven forms.

### Basic Input Components

#### 1. **TEXT / TEXTBOX**
- **Type**: `"TEXT"` or `"TEXTBOX"`
- **Description**: Standard single-line text input field
- **Properties**: 
  - `dfi_length`: Max character length
  - `dfi_row`, `dfi_col`: Grid position
- **Example**:
```json
{
  "dfi_field_name": "User Name",
  "dfct_name": "TEXT",
  "dfi_field": "username",
  "dfi_row": 1,
  "dfi_col": 1,
  "dfi_length": 50
}
```

#### 2. **PASSWORD**
- **Type**: `"PASSWORD"`
- **Description**: Masked password input field
- **Properties**: Same as TEXT
- **Example**:
```json
{
  "dfi_field_name": "Password",
  "dfct_name": "PASSWORD",
  "dfi_field": "password",
  "dfi_row": 2,
  "dfi_col": 1,
  "dfi_length": 100
}
```

#### 3. **LABEL**
- **Type**: `"LABEL"`
- **Description**: Display-only text label
- **Example**:
```json
{
  "dfi_field_name": "Form Instructions",
  "dfct_name": "LABEL",
  "dfi_field": "instructions",
  "dfi_row": 1,
  "dfi_col": 1
}
```

### Selection Components

#### 4. **DROPDOWN**
- **Type**: `"DROPDOWN"`
- **Description**: Standard select dropdown list
- **Required Data**: Pass `dropdownOptionsByField[field]` with array of `{ label, value }`
- **Example**:
```json
{
  "dfi_field_name": "Department",
  "dfct_name": "DROPDOWN",
  "dfi_field": "department",
  "dfi_row": 3,
  "dfi_col": 1
}
```

#### 5. **COMBOBOX**
- **Type**: `"COMBOBOX"`
- **Description**: Searchable dropdown with ability to type custom values
- **Required Data**: Pass `comboBoxOptionsByField[field]` with array of options
- **Example**:
```json
{
  "dfi_field_name": "Country",
  "dfct_name": "COMBOBOX",
  "dfi_field": "country",
  "dfi_row": 3,
  "dfi_col": 2
}
```

#### 6. **RADIOBUTTON**
- **Type**: `"RADIOBUTTON"`
- **Description**: Single selection from multiple options
- **Required Data**: Pass `radioButtonOptionsByField[field]` with array of options
- **Example**:
```json
{
  "dfi_field_name": "Gender",
  "dfct_name": "RADIOBUTTON",
  "dfi_field": "gender",
  "dfi_row": 4,
  "dfi_col": 1
}
```

#### 7. **CHECKBOX**
- **Type**: `"CHECKBOX"`
- **Description**: Boolean toggle for accepting terms/options
- **Example**:
```json
{
  "dfi_field_name": "I agree to terms",
  "dfct_name": "CHECKBOX",
  "dfi_field": "agreeTerms",
  "dfi_row": 5,
  "dfi_col": 1
}
```

#### 8. **LISTVIEW**
- **Type**: `"LISTVIEW"`
- **Description**: Display data in table/list format
- **Required Data**: Pass `listViewColumnsByField[field]` and `listViewRowsByField[field]`
- **Example**:
```json
{
  "dfi_field_name": "Items",
  "dfct_name": "LISTVIEW",
  "dfi_field": "items",
  "dfi_row": 6,
  "dfi_col": 1
}
```

### Range & Numeric Components

#### 9. **SLIDER**
- **Type**: `"SLIDER"`
- **Description**: Numeric value selector with drag handle (0-100 by default)
- **Required Data**: Pass `sliderConfigByField[field]` with `{ min, max, step }`
- **Example**:
```json
{
  "dfi_field_name": "Rating",
  "dfct_name": "SLIDER",
  "dfi_field": "rating",
  "dfi_row": 7,
  "dfi_col": 1
}
```

#### 10. **PROGRESSBAR**
- **Type**: `"PROGRESSBAR"`
- **Description**: Visual progress indicator (read-only)
- **Required Data**: Pass `progressBarValuesByField[field]` with numeric value (0-100)
- **Example**:
```json
{
  "dfi_field_name": "Upload Progress",
  "dfct_name": "PROGRESSBAR",
  "dfi_field": "progress",
  "dfi_row": 8,
  "dfi_col": 1
}
```

#### 11. **SCROLLBAR**
- **Type**: `"SCROLLBAR"`
- **Description**: Placeholder for scrollable content (renders as note in form)
- **Note**: Not typically used in form context

### Date & Time

#### 12. **DATETIME**
- **Type**: `"DATETIME"`
- **Description**: Date and time picker
- **Example**:
```json
{
  "dfi_field_name": "Created At",
  "dfct_name": "DATETIME",
  "dfi_field": "createdAt",
  "dfi_row": 9,
  "dfi_col": 1
}
```

### Toggle & Switch

#### 13. **TOGGLESWITCH**
- **Type**: `"TOGGLESWITCH"`
- **Description**: Modern on/off toggle switch
- **Example**:
```json
{
  "dfi_field_name": "Enable Notifications",
  "dfct_name": "TOGGLESWITCH",
  "dfi_field": "notificationsEnabled",
  "dfi_row": 10,
  "dfi_col": 1
}
```

### Media & Navigation

#### 14. **IMAGE**
- **Type**: `"IMAGE"`
- **Description**: Display images (read-only)
- **Required Data**: Pass `imageDataByField[field]` with `{ src, alt, width, height }`
- **Example**:
```json
{
  "dfi_field_name": "Logo",
  "dfct_name": "IMAGE",
  "dfi_field": "logo",
  "dfi_row": 11,
  "dfi_col": 1
}
```

#### 15. **HYPERLINK**
- **Type**: `"HYPERLINK"`
- **Description**: Clickable link
- **Required Data**: Pass `hyperlinkDataByField[field]` with `{ href, target }`
- **Example**:
```json
{
  "dfi_field_name": "Privacy Policy",
  "dfct_name": "HYPERLINK",
  "dfi_field": "privacyPolicy",
  "dfi_row": 12,
  "dfi_col": 1
}
```

### Action Components

#### 16. **BUTTON**
- **Type**: `"BUTTON"`
- **Description**: Form submission button
- **Example**:
```json
{
  "dfi_field_name": "Submit",
  "dfct_name": "BUTTON",
  "dfi_field": "submit",
  "dfi_row": 13,
  "dfi_col": 1
}
```

## DynamicMainForm Props

```typescript
type DynamicMainFormProps = {
  form: DynamicFormDefinition;
  title?: string;
  
  // Data for components
  listViewColumnsByField?: Record<string, DynamicFormItemListViewColumn[]>;
  listViewRowsByField?: Record<string, Array<Record<string, string | number | null>>>;
  dropdownOptionsByField?: Record<string, DynamicDropdownOption[]>;
  radioButtonOptionsByField?: Record<string, DynamicDropdownOption[]>;
  comboBoxOptionsByField?: Record<string, DynamicDropdownOption[]>;
  sliderConfigByField?: Record<string, { min?: number; max?: number; step?: number }>;
  progressBarValuesByField?: Record<string, number>;
  imageDataByField?: Record<string, { src: string; alt?: string; width?: number; height?: number }>;
  hyperlinkDataByField?: Record<string, { href: string; target?: "_blank" | "_self" }>;
  
  onSubmit?: (values: Record<string, string>) => void;
};
```

## Usage Example

```tsx
<DynamicMainForm
  title="User Profile Form"
  form={dynamicFormDefinition}
  dropdownOptionsByField={{
    country: [
      { label: "USA", value: "us" },
      { label: "Canada", value: "ca" },
    ],
  }}
  sliderConfigByField={{
    age: { min: 0, max: 100, step: 1 },
  }}
  imageDataByField={{
    avatar: {
      src: "/images/avatar.jpg",
      width: 100,
      height: 100,
    },
  }}
  onSubmit={(values) => {
    console.log("Form submitted:", values);
  }}
/>
```

## Form Definition JSON Structure

```typescript
{
  "df_key": "FORM_KEY",
  "ITEMS": [
    {
      "dfi_field_name": "Field Label",
      "dfct_name": "TEXT|PASSWORD|LABEL|DROPDOWN|...",
      "dfi_field": "fieldName",
      "dfi_row": 1,                    // Grid row position
      "dfi_col": 1,                    // Grid column position
      "dfi_seq": 1,                    // Sort sequence
      "dfi_length": 50,                // Max length (for text inputs)
      "dfi_width": 100,                // Component width
      "dfi_height": 30,                // Component height
      "dfi_is_hidden": false           // Hide component
    }
  ]
}
```

## Common Patterns

### Grid Layout
- `dfi_row` and `dfi_col` control positioning in CSS Grid
- Use `maxGridColumn` to define column count
- Components span one cell by default

### Data Binding
- Form values are stored as `Record<string, string>`
- Boolean and numeric values are converted to strings on submit
- Use field names matching your backend API

### Validation
- Client-side validation should be handled in parent component
- Display errors above form and highlight field if needed
- Implement custom validation logic as needed

## Component Availability

All components are exported from `@/dynamic_form_components`:

```tsx
import {
  DynamicMainForm,
  DynamicCheckbox,
  DynamicRadioButton,
  DynamicSlider,
  // ... other components
} from "@/dynamic_form_components";
```
