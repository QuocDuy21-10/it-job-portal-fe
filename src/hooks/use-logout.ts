"use client";

import { useRouter as useRawRouter } from "next/navigation";
import { useLogoutMutation } from "@/features/auth/redux/auth.api";
import { sessionEnded } from "@/features/auth/redux/auth.slice";
import { usePathname, useRouter } from "@/i18n/navigation";
import { adminSignOutPath } from "@/lib/auth/admin-login-path";
import { useAppDispatch } from "@/lib/redux/hooks";
import {
  CANDIDATE_LOGIN_PATH,
  isAdminAreaPath,
} from "@/shared/constants/login-routes";

export function useLogout() {
  const router = useRouter();
  // The admin sign-in URL is raw (secret, locale prefix included): next-intl must not localize it.
  const rawRouter = useRawRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const [logoutMutation, { isLoading: isLoggingOut }] = useLogoutMutation();

  const logout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      // Always end the local session, even if the server call failed.
      dispatch(sessionEnded());
      if (isAdminAreaPath(pathname)) rawRouter.push(adminSignOutPath());
      else router.push(CANDIDATE_LOGIN_PATH);
    }
  };

  return { logout, isLoggingOut };
}
