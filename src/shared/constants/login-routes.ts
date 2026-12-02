import { stripLocalePrefix } from "./private-routes";

export const ADMIN_LOGIN_PATH = "/admin/login" as const;
export const CANDIDATE_LOGIN_PATH = "/login" as const;

const ADMIN_AREA_PREFIXES = ["/admin", "/hr"];

/** True for /admin, /hr and their sub-pages, with or without a locale prefix. */
export const isAdminAreaPath = (pathname: string): boolean => {
  const path = stripLocalePrefix(pathname.split("?")[0]);

  return ADMIN_AREA_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
};

export const loginPathFor = (pathname: string | null | undefined) =>
  pathname && isAdminAreaPath(pathname)
    ? ADMIN_LOGIN_PATH
    : CANDIDATE_LOGIN_PATH;
