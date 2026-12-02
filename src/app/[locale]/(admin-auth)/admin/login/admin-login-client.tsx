"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { useAppDispatch } from "@/lib/redux/hooks";
import { setUserLoginInfo } from "@/features/auth/redux/auth.slice";
import { useAdminLoginMutation } from "@/features/auth/redux/auth.api";
import type { LoginFormData } from "@/features/auth/schemas/auth.schema";
import { AuthCard, VerificationAlert } from "@/components/auth";
import { EmailPasswordLoginForm } from "@/components/auth/email-password-login-form";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useI18n } from "@/hooks/use-i18n";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { safeInternalPath } from "@/lib/security/safe-url";
import { getLocalizedDefaultRoute } from "@/shared/constants/roles";
import { isAdminAreaPath } from "@/shared/constants/login-routes";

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
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo href="" subtitle={t("adminLogin.subtitle")} />
        </div>
        <AuthCard
          title={t("adminLogin.title")}
          description={t("adminLogin.description")}
        >
          {error && (
            <div className="mb-5">
              <VerificationAlert type="error" message={error} />
            </div>
          )}
          <EmailPasswordLoginForm onSubmit={onSubmit} isLoading={isLoading} />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("adminLogin.candidatePrompt")}{" "}
            <Link href="/login" className="auth-link">
              {t("adminLogin.candidateLink")}
            </Link>
          </p>
        </AuthCard>
      </div>
    </main>
  );
}
