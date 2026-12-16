export const SUPPORTED_LOCALES = ["en", "tc"];

export function normalizeLocale(rawLocale) {
  const locale = (rawLocale || "").toLowerCase();

  if (!locale) {
    return "en";
  }

  if (locale === "tc" || locale.startsWith("zh")) {
    return "tc";
  }

  return "en";
}

export function detectPreferredLocale() {
  if (typeof navigator === "undefined") {
    return "en";
  }

  return normalizeLocale(navigator.language);
}

export function getLocaleFromPath(pathname) {
  const segment = pathname?.split("/").filter(Boolean)[0] ?? "";
  const normalized = normalizeLocale(segment);

  if (SUPPORTED_LOCALES.includes(segment)) {
    return segment;
  }

  if (segment && normalized === "tc" && segment.startsWith("zh")) {
    return "tc";
  }

  return null;
}

export function toLocalePath(locale, routePath) {
  const safePath = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `/${normalizeLocale(locale)}${safePath}`;
}
