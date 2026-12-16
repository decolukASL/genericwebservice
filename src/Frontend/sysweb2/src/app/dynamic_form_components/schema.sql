create table m_dyn_form
(
    df_code nvarchar(30) primary key not null,
    df_key nvarchar(50) not null,
    df_name nvarchar(100) not null,
    df_desc nvarchar(max) not null
);

create table m_dyn_column_type
(
    dfct_code nvarchar(30) primary key not null,
    dfct_name nvarchar(30) -- TEXT BOX, LISTVIEW, LABEL, DATETIME
);

create table m_dyn_form_item
(
    dfi_code nvarchar(30) primary key not null,
    df_code nvarchar(30) not null,
    dfct_code nvarchar(30) not null,
    dfi_length int,
    dfi_seq int,
    dfi_width int,
    dfi_height int,
    dfi_is_hidden bit,
    dfi_is_listview bit,
    dfi_row int,
    dfi_col int,
    dfi_field nvarchar(50),
    dfi_field_name nvarchar(50),
    dfi_output_format nvarchar(50)
);

create table m_dyn_form_item_listview_column
(
    dfilc_code nvarchar(30) primary key not null,
    dfi_code nvarchar(30),
    dfct_code nvarchar(30),
    dfilc_name nvarchar(200),
    dfilc_width int,
    dfilc_height int,
    dfilc_is_hidden bit
);
