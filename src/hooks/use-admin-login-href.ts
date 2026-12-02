import { useCallback, useRef } from "react";
import { useLocale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

/**
 * Where a guard sends a guest. A visitor who arrived signed out gets a way back (returnUrl);
 * a user who signed out on this page does not, so the next sign-in does not land on their page.
 */
export function useAdminLoginHref(isAuthenticated: boolean) {
  const locale = useLocale() as AppLocale;
  const wasSignedIn = useRef(false);
  if (isAuthenticated) wasSignedIn.current = true;

  return useCallback(
    () =>
      getPathname({
        locale,
        href: wasSignedIn.current
          ? "/admin/login"
          : {
              pathname: "/admin/login",
              // window.location keeps the locale prefix, so the user returns to the same language.
              query: { returnUrl: window.location.pathname },
            },
      }),
    [locale]
  );
}
