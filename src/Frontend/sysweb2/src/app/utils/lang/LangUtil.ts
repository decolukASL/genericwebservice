import { callExecute, callExecuteNonCred } from "@/dal/DataAccessLayer";
import { LangItem, ExecuteResult } from "@/models/interface/GlobalInterface";
import parse from "html-react-parser";

class LangUtil {
  static fixContrast(str: string): string {
    if (!str) return "";
    return str.replace(/color=["']red["']/gi, 'color="#B60000"');
  }

  // Check for Local Storage
  static getText(key: string, locale: string): string {
    try {
      if (typeof window !== 'undefined' && localStorage.getItem("GLOBAL_LANG_LIST") != null) {
        const storedValue = localStorage.getItem("GLOBAL_LANG_LIST");
        const globalLangList = storedValue ? JSON.parse(storedValue) : {};

        const result = globalLangList.find(
          (item: LangItem) =>
            item.SYS_SQLO_LANG === locale.toUpperCase() &&
            item.SYS_SQLO_KEY.toLowerCase() === key.toLowerCase()
        );

        return result ? this.fixContrast(result.SYS_SQLO_VALUE) : "";
      } else {
        return "";
      }
    } catch (e) {
      console.error("Error occurred:", e);
      return "";
    }
  }

  static getHTMLText(key: string, locale: string): React.ReactNode {
    try {
      if (typeof window === 'undefined') return "";
      const storedValue = localStorage.getItem("GLOBAL_LANG_LIST");
      if (storedValue) {
        const globalLangList = JSON.parse(storedValue);
        const result = globalLangList.find(
          (item: LangItem) =>
            item.SYS_SQLO_LANG === locale.toUpperCase() &&
            item.SYS_SQLO_KEY === key
        );
        let value = result?.SYS_SQLO_VALUE ?? "";
        value = this.fixContrast(value);
        value = value.replace(
          /(https?:\/\/[^\s)]+)/g,
          '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
        );
        value = value.replace(/<br\s*\/?>/gi, "<br>");
        return parse(value);
      } else {
        return "";
      }
    } catch (e) {
      return "";
    }
  }

  static async initLangList<T>(
    isInit: boolean = false,
    funType: string,
    excType: string,
    locale: string,
    setData?: React.Dispatch<React.SetStateAction<T>>
  ) {
    // Define the params object based on CallExecuteParams
    const params = {
      FUNC_TYPE: "SETTING", // Example function type
      FUNC_EXEC: "GET_LANG", // Example execution command
      FUNC_DATA: "", // Example data
      FUNC_USER_ID: "", // Example user ID
      FUNC_LANG: "", // Example system language
    };
    const optionsParams = {
      FUNC_TYPE: funType,
      FUNC_EXEC: excType,
      FUNC_DATA: "",
      FUNC_USER_ID: "",
      FUNC_LANG: locale,
    };
    try {
      if (typeof window === 'undefined') return;
      const globalLangList = localStorage.getItem("GLOBAL_LANG_LIST");
      if (excType && funType && setData) {
        const result = (await callExecuteNonCred(
          optionsParams
        )) as unknown as ExecuteResult;
        if (result.FUNC_RESULT == "SUCCESS") {
          setData(result.FUNC_DATA as T);
          localStorage.setItem(`${excType}`, JSON.stringify(result.FUNC_DATA));
        }
      } else if (globalLangList == undefined || isInit) {
        //const result = await callExecuteNonCred(params); // Call the function and wait for its result
        //const result = await callExecuteNonCred(params  ) as ExecuteResult;
        const result = (await callExecuteNonCred(
          params
        )) as unknown as ExecuteResult;

        if (result.FUNC_RESULT == "SUCCESS") {
          localStorage.setItem(
            "GLOBAL_LANG_LIST",
            JSON.stringify(result.FUNC_DATA)
          );
          if (setData) {
            setData(result.FUNC_DATA as T);
          }
        }
      }
    } catch (error) {
      console.error("Error calling the API:", error); // Handle errors
    }
  }

  static apiStringToHtml(str: string): string {
    const real = str
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t")
      .replace(/\\r/g, "\r");
    return real
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/\t/g, "&nbsp;&nbsp;&nbsp;&nbsp;")
      .replace(/  /g, "&nbsp;&nbsp;")
      .replace(/\n/g, "<br>");
  }
}

export default LangUtil;
