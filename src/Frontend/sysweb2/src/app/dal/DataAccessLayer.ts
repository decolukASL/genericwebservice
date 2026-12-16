import axios from "@/app/utils/axios";
import { getEndpoints } from "@/app/endpoints";
import { CONFIG } from '@/config';
import StorageManager from "@/utils/storage/StorageManager";
import { forceLogoutAndRedirect } from "@/app/views/auth-client";

type CallExecuteParams = {
  FUNC_TYPE: string;
  FUNC_EXEC: string;
  FUNC_DATA: unknown;
  FUNC_USER_ID: string;
  FUNC_LANG: string;
  FUNC_TOKEN?: string;
};

export async function errHandle(error: any) {
  try {
    const responseStatus = error?.response?.status ?? error?.status ?? null;
    const responseMessage = error?.response?.data?.message ?? error?.message ?? "";
    const payloadText = typeof error === "string" ? error : JSON.stringify(error ?? {});
    const isExpiredToken =
      responseStatus === 401 ||
      responseMessage.toLowerCase().includes("invalid or expired token") ||
      payloadText.toLowerCase().includes("invalid or expired token") ||
      payloadText.toLowerCase().includes('"status":401');

    if (isExpiredToken) {
      forceLogoutAndRedirect();
      return;
    }
  } catch {
    // Keep data layer resilient when error payload shape is unexpected.
  }
}

export async function callExecute(params: CallExecuteParams): Promise<object> {
  try {
    const token = params.FUNC_TOKEN ?? getAuthTokenFromStorage();
    const endpoints = getEndpoints("all");
    const postsData = {
      ...params,
      FUNC_TYPE: params.FUNC_TYPE,
      FUNC_EXEC: params.FUNC_EXEC,
      FUNC_DATA: params.FUNC_DATA,
      FUNC_USER_ID: params.FUNC_USER_ID,
      FUNC_LANG: params.FUNC_LANG,
      FUNC_TOKEN: token ?? "",
    };
    const url = resolveApiUrl(endpoints.system.cred);
    const res = await axios.post(url, postsData, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        : {
            "Content-Type": "application/json",
          },
    });
    return res.data;
  } catch (error) {
    await errHandle(error);
    // Throw an error or return a meaningful message
    throw new Error("Failed to execute API call: ");
  }
}

//Non Credential Call
export async function callExecuteNonCred(
  params: CallExecuteParams,
): Promise<object> {
  try {
    const endpoints = getEndpoints("all");
    const postsData = {
      FUNC_TYPE: params.FUNC_TYPE,
      FUNC_EXEC: params.FUNC_EXEC,
      FUNC_DATA: params.FUNC_DATA,
      FUNC_USER_ID: "",
      FUNC_LANG: params.FUNC_LANG,
      FUNC_TOKEN: "",
    };
    const url = resolveApiUrl(endpoints.system.noncred);
    const res = await axios.post(url, postsData);
    return res.data;
  } catch (error) {
    await errHandle(error);
    // Throw an error or return a meaningful message
    throw new Error("Failed to execute API call: ");
  }
}

export async function callGenerateReport(payload: Record<string, unknown>): Promise<Blob> {
  try {
    const token = getAuthTokenFromStorage();
    const url = resolveApiUrl("/api/ssrs/export");
    const res = await axios.post(url, payload, {
      responseType: "blob",
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        : {
            "Content-Type": "application/json",
          },
    });
    return res.data as Blob;
  } catch (error) {
    await errHandle(error);
    const response = (error as { response?: { status?: number; data?: unknown } })?.response;
    const errorBody = error instanceof Blob ? error : response?.data;
    if (errorBody instanceof Blob) {
      const text = await errorBody.text();
      try {
        const body = JSON.parse(text) as { message?: string; detail?: string; error?: string };
        throw new Error(body.message || body.detail || body.error || `Report service returned HTTP ${response?.status ?? "error"}.`);
      } catch (parseError) {
        if (parseError instanceof SyntaxError) {
          const fallback = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
          if (fallback) throw new Error(fallback.slice(0, 300));
        } else {
          throw parseError;
        }
      }
    }
    throw error instanceof Error ? error : new Error("Failed to generate report.");
  }
}

function resolveApiUrl(path) {
  console.log("Resolving API URL for path:", path);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    return `${process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "")}${normalizedPath}`;
  }

  const backendContext = process.env.NEXT_PUBLIC_BACKEND_CONTEXT || "";
  const normalizedContext = backendContext.startsWith("/")
    ? backendContext.replace(/\/$/, "")
    : `/${backendContext.replace(/\/$/, "")}`;


  return `${globalThis.window.location.origin}${normalizedPath}`;
  
}

function getAuthTokenFromStorage(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const accessTokenKey = CONFIG.storage.local.ACCESS_TOKEN;
  const userInfoKey = CONFIG.storage.session.USER_INFO;

  const decryptedAccessToken = StorageManager.getLocalStorage<string>(accessTokenKey);
  if (typeof decryptedAccessToken === "string" && decryptedAccessToken.trim()) {
    return decryptedAccessToken;
  }

  const accessToken = window.localStorage.getItem(accessTokenKey);
  if (accessToken) {
    return accessToken;
  }

  const decryptedUserInfo = StorageManager.getSessionStorage<{
    token?: string;
    accessToken?: string;
  }>(userInfoKey);
  if (decryptedUserInfo?.token || decryptedUserInfo?.accessToken) {
    return decryptedUserInfo.token ?? decryptedUserInfo.accessToken ?? null;
  }

  const userInfoRaw = window.sessionStorage.getItem(userInfoKey);
  if (!userInfoRaw) {
    return null;
  }

  try {
    const userInfo = JSON.parse(userInfoRaw) as {
      token?: string;
      accessToken?: string;
    };
    return userInfo.token ?? userInfo.accessToken ?? null;
  } catch {
    return null;
  }
}
