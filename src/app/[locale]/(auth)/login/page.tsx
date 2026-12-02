"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useLocale } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/lib/redux/hooks";
import { setUserLoginInfo } from "@/features/auth/redux/auth.slice";
import { getLocalizedDefaultRoute } from "@/shared/constants/roles";
import { safeInternalPath } from "@/lib/security/safe-url";
import type { LoginFormData } from "@/features/auth/schemas/auth.schema";
import {
  useGoogleLoginMutation,
  useLoginMutation,
} from "@/features/auth/redux/auth.api";
import {
  AuthLayout,
  AuthHeader,
  AuthCard,
  SocialAuthButtons,
  AuthFooter,
  VerificationAlert,
} from "@/components/auth";
import { EmailPasswordLoginForm } from "@/components/auth/email-password-login-form";
import { useI18n } from "@/hooks/use-i18n";
import { Link } from "@/i18n/navigation";
import { ADMIN_LOGIN_PATH } from "@/shared/constants/login-routes";
import type { AppLocale } from "@/i18n/routing";

function LoginContent() {
  const [socialLoading, setSocialLoading] = useState<
    "google" | "facebook" | null
  >(null);
  const [showVerifiedMessage, setShowVerifiedMessage] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);
  const hasShownToast = useRef(false);

  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const { t } = useI18n();

  // Check if user just verified their email (chỉ hiện toast 1 lần)
  useEffect(() => {
    if (searchParams?.get("verified") === "true" && !hasShownToast.current) {
      setShowVerifiedMessage(true);
      toast.success(t("authModal.login.toasts.verifiedSuccess"));
      hasShownToast.current = true;
    }
  }, [searchParams, t]);

  // returnUrl comes from the query string: only a path on this site is honoured,
  // anything else falls back to the default route of the role.
  const getRedirectUrl = (userRole?: string): string =>
    safeInternalPath(
      searchParams?.get("returnUrl"),
      getLocalizedDefaultRoute(userRole, locale)
    );

  const [login, { isLoading }] = useLoginMutation();
  const [googleLogin, { isLoading: isGoogleLoading }] =
    useGoogleLoginMutation();

  const onSubmit = async (data: LoginFormData) => {
    setPortalError(null);
    try {
      const response = await login(data).unwrap();

      if (response.statusCode === 201) {
        if (response.data?.user) {
          dispatch(
            setUserLoginInfo({
              ...response.data.user,
              avatar: response.data.user.avatar ?? null,
            })
          );
        }

        toast.success(t("authModal.toasts.loginSuccess"));

        const userRole = response.data?.user?.role;
        const redirectUrl = getRedirectUrl(userRole);

        // Đợi redux-persist lưu state vào localStorage trước khi redirect
        await new Promise((resolve) => setTimeout(resolve, 100));

        router.push(redirectUrl);
      }
    } catch (error: any) {
      console.error("Login error:", error);
      // 403 = an admin account on the candidate sign-in; the admin page is the way in.
      if (error?.status === 403) {
        setPortalError(
          error?.data?.message ?? t("authModal.login.adminPortalLink")
        );
        return;
      }
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        t("authModal.toasts.loginFailedFallback");
      toast.error(errorMessage);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setPortalError(null);
    try {
      setSocialLoading("google");

      if (!credentialResponse.credential) {
        toast.error(t("authModal.toasts.googleCredentialMissing"));
        setSocialLoading(null);
        return;
      }

      const response = await googleLogin({
        idToken: credentialResponse.credential,
      }).unwrap();

      if (response.statusCode === 201) {
        if (response.data?.user) {
          dispatch(
            setUserLoginInfo({
              ...response.data.user,
              avatar: response.data.user.avatar ?? null,
            })
          );
        }

        toast.success(t("authModal.toasts.googleLoginSuccess"));

        const userRole = response.data?.user?.role;
        const redirectUrl = getRedirectUrl(userRole);

        // Đợi redux-persist lưu state vào localStorage trước khi redirect
        await new Promise((resolve) => setTimeout(resolve, 100));

        router.push(redirectUrl);
      }
    } catch (error: any) {
      console.error("Google login error:", error);
      // 403 = an admin account on the candidate sign-in; the admin page is the way in.
      if (error?.status === 403) {
        setPortalError(
          error?.data?.message ?? t("authModal.login.adminPortalLink")
        );
        return;
      }
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        t("authModal.toasts.googleLoginFailed");
      toast.error(errorMessage);
    } finally {
      setSocialLoading(null);
    }
  };

  const handleGoogleError = () => {
    toast.error(t("authModal.toasts.googleLoginFailed"));
    setSocialLoading(null);
  };

  const handleFacebookLogin = () => {
    setSocialLoading("facebook");
    toast.warning(t("authModal.login.toasts.facebookLoginComingSoon"));
    setSocialLoading(null);
  };

  return (
    <AuthLayout
      title={t("authModal.login.titlePage")}
      description={t("authModal.login.descriptionPage")}
    >
      <AuthHeader />

      <AuthCard
        title={t("authModal.tabs.signin")}
        description={t("authModal.description.signin")}
      >
        {/* Success message after email verification */}
        {showVerifiedMessage && (
          <div className="mb-5">
            <VerificationAlert
              type="success"
              title={t("authModal.login.verificationAlert.title")}
              message={t("authModal.login.verificationAlert.message")}
            />
          </div>
        )}

        {portalError && (
          <div className="mb-5 space-y-2">
            <VerificationAlert type="warning" message={portalError} />
            <Link href={ADMIN_LOGIN_PATH} className="auth-link text-sm">
              {t("authModal.login.adminPortalLink")}
            </Link>
          </div>
        )}

        <EmailPasswordLoginForm onSubmit={onSubmit} isLoading={isLoading} />

        {/* Social Auth */}
        <SocialAuthButtons
          onGoogleSuccess={handleGoogleSuccess}
          onGoogleError={handleGoogleError}
          onFacebookClick={handleFacebookLogin}
          isGoogleLoading={isGoogleLoading || socialLoading === "google"}
          isFacebookLoading={socialLoading === "facebook"}
          isDisabled={isLoading || socialLoading !== null}
        />
      </AuthCard>

      {/* Footer */}
      <AuthFooter
        message={t("authModal.login.footer.noAccount")}
        link={{ text: t("authModal.tabs.signup"), href: "/register" }}
      />
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
