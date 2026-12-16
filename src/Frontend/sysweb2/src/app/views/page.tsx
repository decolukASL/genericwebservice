"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { detectPreferredLocale, toLocalePath } from "@/app/i18n/locale";

export default function ViewsHomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(toLocalePath(detectPreferredLocale(), "/views/loginpage"));
  }, [router]);

  return null;
}
