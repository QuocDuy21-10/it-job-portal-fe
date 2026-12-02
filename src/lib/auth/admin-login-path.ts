import { safeInternalPath } from "@/lib/security/safe-url";
import {
  ADMIN_LOGIN_PATH_PATTERN,
  ADMIN_LOGIN_ROUTE,
} from "@/shared/constants/admin-login";
import { stripLocalePrefix } from "@/shared/constants/private-routes";

// The bundle never holds the secret: the browser only knows the sign-in URL it was given.
const STORAGE_KEY = "devlink.adminLoginPath";

// The secret path, or /admin/login in development where no secret is set; locale prefix allowed.
const isAdminLoginPath = (pathname: string) => {
  if (safeInternalPath(pathname, "") !== pathname) return false;
  const path = stripLocalePrefix(pathname);
  return path === ADMIN_LOGIN_ROUTE || ADMIN_LOGIN_PATH_PATTERN.test(path);
};

/** Stores the admin sign-in URL this browser just used, so sign-out can come back to it. */
export function rememberAdminLoginPath(
  pathname: string = window.location.pathname
): void {
  if (!isAdminLoginPath(pathname)) return;
  try {
    localStorage.setItem(STORAGE_KEY, pathname);
  } catch {
    // Storage disabled: sign-out falls back to the home page.
  }
}

/** The stored admin sign-in path (raw, with its locale prefix), or null when none or tampered with. */
export function getAdminLoginPath(): string | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && isAdminLoginPath(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Where the admin area goes after sign-out: the remembered sign-in path, else the home page. */
export const adminSignOutPath = (): string => getAdminLoginPath() ?? "/";
