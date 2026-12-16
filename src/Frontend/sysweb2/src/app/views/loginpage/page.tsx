"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { markLoggedIn } from "@/app/views/auth-client";
import { getLocaleFromPath, toLocalePath } from "@/app/i18n/locale";
import LangUtil from "@/utils/lang/LangUtil";
import { CONFIG } from "@/app/config";
import StorageManager from "@/utils/storage/StorageManager";

const Icon = {
  User: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Lock: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Shield: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Bolt: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Globe: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  Chart: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 3v18h18" />
      <path d="M7 14l4-4 4 4 5-5" />
    </svg>
  ),
  ArrowRight: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Alert: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  Check: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Lang: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M5 8l6 6" />
      <path d="M4 14l6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="M22 22l-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  ),
  Spinner: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...p}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  ),
};

export default function LoginPage() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  useEffect(() => {
    if (!getLocaleFromPath(pathname)) {
      router.replace(toLocalePath(locale, "/views/loginpage"));
    }
  }, [locale, pathname, router]);

  useEffect(() => {
    LangUtil.initLangList(true, "", "", locale);
  }, [locale]);

  const t = (key: string, fallback?: string) => LangUtil.getText(key, locale) || fallback || key;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!userName.trim() || !password.trim()) {
      setErrorMessage(t("Please input username and password.", "請輸入帳號與密碼。"));
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: userName.trim(),
          password,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        token?: string;
      } | null;

      if (!response.ok || !data?.token) {
        setErrorMessage(
          t("Login failed", "登入失敗") + (response.ok ? "" : ` (HTTP ${response.status})`) + "。"
        );
        return;
      }

      StorageManager.setLocalStorage(CONFIG.storage.local.ACCESS_TOKEN, data.token);
      StorageManager.setSessionStorage(CONFIG.storage.session.USER_INFO, {
        username: userName.trim(),
        token: data.token,
      });

      markLoggedIn();
      router.push(toLocalePath(locale, "/views/mainpage"));
    } catch {
      setErrorMessage(t("Login request failed.", "登入請求失敗，請稍後再試。"));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleLanguageSwitch() {
    const nextLocale = locale === "tc" ? "en" : "tc";
    router.push(toLocalePath(nextLocale, "/views/loginpage"));
  }

  if (!getLocaleFromPath(pathname)) {
    return null;
  }

  const features = [
    {
      icon: <Icon.Shield width="22" height="22" />,
      title: t("Secure Authentication", "安全認證"),
      desc: t("JWT-based protection with encrypted database connections.", "JWT 加密認證，資料庫連線全程受保護。"),
    },
    {
      icon: <Icon.Bolt width="22" height="22" />,
      title: t("Real-time Workflows", "即時工作流程"),
      desc: t("Invoices, payments, payroll instantly synced.", "發票、收付款、薪資一次同步，作業零延遲。"),
    },
    {
      icon: <Icon.Chart width="22" height="22" />,
      title: t("Business Intelligence", "商業智慧報表"),
      desc: t("Aged receivables, analytics and reports.", "應收帳齡、多維度分析與報表一目了然。"),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50">
      {/* Decorative gradient blobs */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-indigo-300/40 via-blue-300/30 to-sky-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[480px] w-[480px] rounded-full bg-gradient-to-br from-purple-200/40 via-pink-200/30 to-rose-100/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gradient-to-br from-cyan-200/25 to-violet-200/25 blur-3xl" />

      {/* Top brand bar (minimal, responsive) */}
      <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
            <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.2L19.5 8 12 11.8 4.5 8 12 4.2zM4 9.5l7 3.5v7l-7-3.5v-7zm9 10.5v-7l7-3.5v7l-7 3.5z" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-extrabold tracking-tight text-slate-900">Wai Tong Co</div>
            <div className="text-[11.5px] font-semibold text-slate-500">SysWeb · Premium Accounting</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLanguageSwitch}
            className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white/80 px-3.5 h-10 text-[12.5px] font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:shadow-md"
          >
            <Icon.Lang width="15" height="15" />
            {locale === "tc" ? "繁體中文" : "English"}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="grid w-full overflow-hidden rounded-3xl border border-white/60 bg-white/70 shadow-[0_30px_80px_-20px_rgba(79,70,229,0.25)] backdrop-blur-xl sm:shadow-2xl lg:grid-cols-5">
          {/* Left: Branding panel - hide on small screens */}
          <div className="relative hidden overflow-hidden lg:col-span-2 lg:block">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-blue-600 to-sky-500" />
            <div className="absolute inset-0 opacity-30" style={{
              backgroundImage:
                "radial-gradient(circle at 15% 20%, rgba(255,255,255,0.35) 0, transparent 45%), radial-gradient(circle at 85% 85%, rgba(255,255,255,0.25) 0, transparent 50%)",
            }} />
            <div className="absolute inset-0 opacity-[0.08]" style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }} />
            <div className="relative flex h-full flex-col justify-between p-10 text-white">
              <div>
                <h2 className="text-3xl font-black leading-[1.15] tracking-tight sm:text-4xl">
                  {t("Run your business,", "管理您的生意")}
                  <br />
                  <span className="bg-gradient-to-r from-white to-sky-200 bg-clip-text text-transparent">
                    {t("smarter than ever.", "比以往更輕鬆。")}
                  </span>
                </h2>
                <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-white/85">
                  {t(
                    "A unified modern web platform for customers, vendors, payroll, banking, and reports.",
                    "一站式現代化 Web 平台，整合客戶、供應商、薪資、銀行與報表功能。"
                  )}
                </p>
              </div>

              <div className="space-y-5">
                {features.map((f, i) => (
                  <div key={i} className="flex items-start gap-4 rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-sm">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                      {f.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-bold leading-tight">{f.title}</div>
                      <div className="mt-1 text-[12.5px] leading-relaxed text-white/80">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 border-t border-white/15 pt-6 text-[12px] text-white/75">
                <Icon.Globe width="14" height="14" />
                <span>v2.0.0 · © {new Date().getFullYear()} Wai Tong Co., Ltd.</span>
              </div>
            </div>
          </div>

          {/* Right: Login form */}
          <div className="relative flex flex-col justify-center p-6 sm:p-10 lg:col-span-3 lg:p-12 xl:p-14">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-50 to-blue-50 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-indigo-700 ring-1 ring-indigo-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.2)]" />
                  {t("Secure Sign-in", "安全登入")}
                </span>
                <h1 className="mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  {t("Sign in to your account", "登入您的帳戶")}
                </h1>
                <p className="mt-2 text-[14px] text-slate-500">
                  {t(
                    "Use your credentials to access the management portal.",
                    "輸入您的帳號密碼以進入管理後台。"
                  )}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Username */}
                <div>
                  <label className="app-label">{t("User Name", "帳號")}</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon.User width="17" height="17" />
                    </span>
                    <input
                      className="app-input pl-11"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder={t("e.g. admin", "例如：admin")}
                      autoComplete="username"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="app-label !mb-0">{t("Password", "密碼")}</label>
                    <a className="cursor-pointer text-[12.5px] font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline underline-offset-2">
                      {t("Forgot password?", "忘記密碼？")}
                    </a>
                  </div>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon.Lock width="17" height="17" />
                    </span>
                    <input
                      type="password"
                      className="app-input pl-11"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("Enter your password", "請輸入密碼")}
                      autoComplete="current-password"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSubmit(e as any);
                      }}
                    />
                  </div>
                </div>

                {/* Error message */}
                {errorMessage && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-[13px] text-rose-700 shadow-sm">
                    <Icon.Alert width="18" height="18" className="mt-0.5 shrink-0 text-rose-500" />
                    <span className="flex-1 font-medium leading-snug">{errorMessage}</span>
                  </div>
                )}

                {/* Remember me */}
                <label className="flex cursor-pointer select-none items-center gap-2.5 text-[13.5px] font-medium text-slate-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 cursor-pointer rounded-md border-2 border-slate-300 text-indigo-600 accent-indigo-600 focus:ring-2 focus:ring-indigo-500/30"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  {t("Remember me", "記住我")}
                </label>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex w-full h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 px-6 text-[14.5px] font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/40 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? (
                    <>
                      <Icon.Spinner width="17" height="17" className="animate-spin" />
                      {t("Signing in...", "登入中...")}
                    </>
                  ) : (
                    <>
                      {t("Sign In", "登入")}
                      <Icon.ArrowRight width="17" height="17" className="transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>

                {/* Demo hint */}
                <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-blue-50/60 to-sky-50/50 px-4 py-3">
                  <div className="flex items-center gap-2.5 text-[12.5px] text-slate-700">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-500 shadow-sm ring-1 ring-emerald-100">
                      <Icon.Check width="15" height="15" />
                    </div>
                    <div className="flex-1 font-medium leading-snug">
                      {t("Demo credentials", "測試帳號密碼")}：
                      <span className="mx-1 rounded-md bg-white px-2 py-0.5 font-mono text-[12.5px] font-bold text-indigo-700 shadow-sm ring-1 ring-slate-200">
                        admin
                      </span>
                      <span className="text-slate-400">/</span>
                      <span className="mx-1 rounded-md bg-white px-2 py-0.5 font-mono text-[12.5px] font-bold text-indigo-700 shadow-sm ring-1 ring-slate-200">
                        password
                      </span>
                    </div>
                  </div>
                </div>
              </form>

              {/* Trust strip */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6">
                {[
                  { icon: <Icon.Shield width="18" height="18" />, label: t("SSL Secure", "SSL 加密") },
                  { icon: <Icon.Bolt width="18" height="18" />, label: t("Fast API", "快速 API") },
                  { icon: <Icon.Chart width="18" height="18" />, label: t("Reports", "報表分析") },
                ].map((x, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 text-center text-[11.5px] font-semibold text-slate-500">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-indigo-500 ring-1 ring-slate-100">
                      {x.icon}
                    </div>
                    {x.label}
                  </div>
                ))}
              </div>

              {/* Locale pill (mobile fallback) */}
              <div className="mt-6 flex items-center justify-center gap-1.5 text-[12px] text-slate-400 lg:hidden">
                <span>
                  {t("Current language:", "目前語言：")}
                  <button
                    onClick={handleLanguageSwitch}
                    className="ml-1 font-bold text-indigo-600 hover:underline underline-offset-2"
                  >
                    {locale === "tc" ? "繁體中文" : "English"}
                  </button>
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
