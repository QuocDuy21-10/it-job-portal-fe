"use client";

import { useLogoutMutation } from "@/features/auth/redux/auth.api";
import { sessionEnded } from "@/features/auth/redux/auth.slice";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useAppDispatch } from "@/lib/redux/hooks";
import { loginPathFor } from "@/shared/constants/login-routes";

export function useLogout() {
  const router = useRouter();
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
      router.push(loginPathFor(pathname));
    }
  };

  return { logout, isLoggingOut };
}
