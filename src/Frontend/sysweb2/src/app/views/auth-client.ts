"use client";

import { CONFIG } from "@/app/config";
import StorageManager from "@/utils/storage/StorageManager";
import { getLocaleFromPath, normalizeLocale } from "@/app/i18n/locale";

const LOGIN_FLAG = "sysweb:isLoggedIn";

export function isLoggedIn() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.sessionStorage.getItem(LOGIN_FLAG) === "true";
}

export function markLoggedIn() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(LOGIN_FLAG, "true");
}

export function clearLogin() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(LOGIN_FLAG);
  window.localStorage.removeItem(CONFIG.storage.local.ACCESS_TOKEN);
  window.sessionStorage.removeItem(CONFIG.storage.session.USER_INFO);
  StorageManager.removeLocalStorage(CONFIG.storage.local.ACCESS_TOKEN);
  StorageManager.removeSessionStorage(CONFIG.storage.session.USER_INFO);
}

export function forceLogoutAndRedirect() {
  if (typeof window === "undefined") {
    return;
  }

  clearLogin();

  const currentPath = window.location.pathname;
  const locale = getLocaleFromPath(currentPath) ?? normalizeLocale(window.navigator?.language ?? "en");
  const targetPath = `/${locale}/views/loginpage`;

  if (window.location.pathname !== targetPath) {
    window.location.replace(targetPath);
  }
}
