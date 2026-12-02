import { useCallback, useRef } from "react";
import { getAdminLoginPath } from "@/lib/auth/admin-login-path";

/**
 * Where a guard sends a guest: the admin sign-in URL this browser used, or null (the guard shows
 * a 404). A visitor who arrived signed out gets a way back (returnUrl); a user who signed out on
 * this page does not, so the next sign-in does not land on their page.
 */
export function useAdminLoginHref(isAuthenticated: boolean) {
  const wasSignedIn = useRef(false);
  if (isAuthenticated) wasSignedIn.current = true;

  return useCallback((): string | null => {
    const loginPath = getAdminLoginPath();
    if (!loginPath || wasSignedIn.current) return loginPath;
    // window.location keeps the locale prefix, so the user returns to the same language.
    return `${loginPath}?${new URLSearchParams({
      returnUrl: window.location.pathname,
    })}`;
  }, []);
}
