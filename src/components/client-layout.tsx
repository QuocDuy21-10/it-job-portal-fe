"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import {
  selectIsRefreshToken,
  selectErrorRefreshToken,
  setRefreshTokenAction,
} from "@/features/auth/redux/auth.slice";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  CANDIDATE_LOGIN_PATH,
  isAdminAreaPath,
} from "@/shared/constants/login-routes";

export function ClientLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const { t } = useI18n();
  const dispatch = useAppDispatch();

  const isRefreshToken = useAppSelector(selectIsRefreshToken);
  const errorRefreshToken = useAppSelector(selectErrorRefreshToken);

  useEffect(() => {
    // Khi refresh token thất bại
    if (isRefreshToken && errorRefreshToken) {
      toast.error(errorRefreshToken || t("common.sessionExpired"));

      // Reset trạng thái refresh token trong Redux
      dispatch(
        setRefreshTokenAction({
          status: false,
          message: "",
        })
      );

      // Chuyển hướng về trang login (nếu chưa ở trang login)
      // In the admin area the guards take over (remembered sign-in URL or a 404).
      if (!pathname?.includes("/login") && !isAdminAreaPath(pathname ?? "")) {
        // Thêm returnUrl để redirect về trang cũ sau khi login
        const returnUrl = pathname || "/";
        router.push(
          getPathname({
            locale,
            href: {
              pathname: CANDIDATE_LOGIN_PATH,
              query: { returnUrl },
            },
          })
        );
      }
    }
  }, [
    dispatch,
    errorRefreshToken,
    isRefreshToken,
    locale,
    pathname,
    router,
    t,
  ]);

  // Component này không render gì (chỉ xử lý side effect)
  return null;
}
