"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { detectPreferredLocale, getLocaleFromPath } from "@/app/i18n/locale";

export default function LocaleProvider({ children }) {
  const pathname = usePathname();
  const locale = useMemo(() => {
    return getLocaleFromPath(pathname) ?? detectPreferredLocale();
  }, [pathname]);

  return <NextIntlClientProvider locale={locale}>{children}</NextIntlClientProvider>;
}
