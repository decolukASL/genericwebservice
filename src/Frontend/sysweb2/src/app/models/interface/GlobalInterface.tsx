export interface LangItem {
  SYS_SQLO_LANG: string;
  SYS_SQLO_KEY: string;
}

export interface ExecuteResult {
  PROP_ID?: number;
  PROP_PROJ_NO?: string;
  FUNC_RESULT: string;
  FUNC_DATA: any;
  ERROR?: string;
}
export interface ErrorMsgItem {
  ERROR_MSG: string;
}

export interface downLoadResult {
  file: Blob;
  fileName: string;
  FUNC_RESULT?: string;
  FUNC_DATA?: {
    ERROR_MSG?: string;
  };
}
