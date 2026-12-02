"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import {
  Activity,
  ArrowLeft,
  Lock,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { rememberAdminLoginPath } from "@/lib/auth/admin-login-path";
import { useAppDispatch } from "@/lib/redux/hooks";
import { setUserLoginInfo } from "@/features/auth/redux/auth.slice";
import { useAdminLoginMutation } from "@/features/auth/redux/auth.api";
import type { LoginFormData } from "@/features/auth/schemas/auth.schema";
import { AuthCard, VerificationAlert } from "@/components/auth";
import { EmailPasswordLoginForm } from "@/components/auth/email-password-login-form";
import { LanguageMenu } from "@/components/header/language-menu";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useI18n } from "@/hooks/use-i18n";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { safeInternalPath } from "@/lib/security/safe-url";
import { getLocalizedDefaultRoute } from "@/shared/constants/roles";
import { isAdminAreaPath } from "@/shared/constants/login-routes";

interface SecurityHighlight {
  icon: LucideIcon;
  titleKey: string;
  descKey: string;
}

const ADMIN_HIGHLIGHTS: SecurityHighlight[] = [
  {
    icon: ShieldCheck,
    titleKey: "adminLogin.highlight1Title",
    descKey: "adminLogin.highlight1Desc",
  },
  {
    icon: Lock,
    titleKey: "adminLogin.highlight2Title",
    descKey: "adminLogin.highlight2Desc",
  },
  {
    icon: Activity,
    titleKey: "adminLogin.highlight3Title",
    descKey: "adminLogin.highlight3Desc",
  },
];

export function AdminLoginClient() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const { t } = useI18n();
  const [adminLogin, { isLoading }] = useAdminLoginMutation();
  const [error, setError] = useState<string | null>(null);

  // Only an admin-area path on this site is honoured; anything else goes to the role's home.
  const redirectFor = (role?: string) => {
    const fallback = getLocalizedDefaultRoute(role, locale);
    const target = safeInternalPath(searchParams?.get("returnUrl"), fallback);
    return isAdminAreaPath(target) ? target : fallback;
  };

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    try {
      const response = await adminLogin(data).unwrap();
      if (response.statusCode !== 201) return;

      if (response.data?.user) {
        dispatch(
          setUserLoginInfo({
            ...response.data.user,
            avatar: response.data.user.avatar ?? null,
          })
        );
      }
      toast.success(t("authModal.toasts.loginSuccess"));
      rememberAdminLoginPath();

      const target = redirectFor(response.data?.user?.role);
      // Let redux-persist write the session before navigating (same as /login).
      await new Promise((resolve) => setTimeout(resolve, 100));
      router.push(target);
    } catch (err: any) {
      setError(
        err?.data?.message ||
          err?.message ||
          t("authModal.toasts.loginFailedFallback")
      );
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Left Brand & Operations Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-slate-100 lg:flex xl:p-14">
        {/* Subtle grid & radial glow background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl"
        />

        {/* Top: Brand & Portal Badge */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <BrandLogo
            href=""
            subtitle={t("adminLogin.subtitle")}
            className="[&_.text-muted-foreground]:text-slate-300"
          />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur-sm">
            <ShieldCheck
              className="h-3.5 w-3.5 text-primary"
              aria-hidden="true"
            />
            {t("adminLogin.badge")}
          </span>
        </div>

        {/* Center: Headline & Highlights */}
        <div className="relative z-10 my-auto max-w-lg space-y-8 py-10">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-white xl:text-4xl">
              {t("adminLogin.panelTitle")}
            </h1>
            <p className="text-base leading-relaxed text-slate-300">
              {t("adminLogin.panelDescription")}
            </p>
          </div>

          <ul className="space-y-4">
            {ADMIN_HIGHLIGHTS.map(({ icon: Icon, titleKey, descKey }) => (
              <li
                key={titleKey}
                className="flex items-start gap-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-white">
                    {t(titleKey)}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {t(descKey)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom: Copyright */}
        <p className="relative z-10 text-xs text-slate-400">
          {t("adminLogin.copyright")}
        </p>
      </aside>

      {/* Right Form Panel */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-slate-50/80 px-4 py-6 dark:bg-slate-950 sm:px-8 lg:px-12">
        {/* Subtle dot pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)]"
        />

        {/* Top Utility Bar */}
        <header className="relative z-10 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t("adminLogin.backToHome")}</span>
          </Link>
          <LanguageMenu />
        </header>

        {/* Center Login Card */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-md space-y-5 py-8">
          <div className="flex flex-col items-center gap-2 lg:hidden">
            <BrandLogo href="" subtitle={t("adminLogin.subtitle")} />
          </div>

          <AuthCard
            title={t("adminLogin.title")}
            description={t("adminLogin.description")}
            className="rounded-2xl border border-border/60 shadow-xl"
          >
            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t("adminLogin.badge")}
              </span>
            </div>

            {error && (
              <div className="mb-5">
                <VerificationAlert type="error" message={error} />
              </div>
            )}

            <EmailPasswordLoginForm onSubmit={onSubmit} isLoading={isLoading} />
          </AuthCard>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t("adminLogin.securityNotice")}</span>
          </p>
        </div>

        {/* Bottom Balance Spacer */}
        <div className="relative z-10 text-center text-xs text-muted-foreground lg:hidden">
          {t("adminLogin.copyright")}
        </div>
      </section>
    </main>
  );
}
