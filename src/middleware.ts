import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildCsp } from "@/lib/security/headers";
import { DEV_API_URL } from "@/shared/config/env-defaults";
import { readAdminLoginPath } from "@/shared/config/admin-login-path";
import { ADMIN_LOGIN_ROUTE } from "@/shared/constants/admin-login";
import {
  isPrivatePath,
  stripLocalePrefix,
} from "@/shared/constants/private-routes";

const handleI18nRouting = createMiddleware(routing);

// Revert the commit that set this to go back to report-only.
const CSP_HEADER = "Content-Security-Policy";

// next-intl redirects with 307. With locale detection off, each of its redirects maps an old or
// non-canonical URL to the one canonical URL (/jobs → /viec-lam, /vi/x → /x), so make it permanent.
function permanent(response: NextResponse): NextResponse {
  const location = response.headers.get("location");

  return response.status === 307 && location
    ? NextResponse.redirect(location, 308)
    : response;
}

// Matches no route, so Next renders the normal 404 page with status 404.
const NOT_FOUND_ROUTE = "/__not-found";

/**
 * Internal path for the admin sign-in: the secret path → the sign-in route, the sign-in route
 * itself → the 404 route. Null for every other path, and always null when no secret is set
 * (development keeps /admin/login).
 */
function adminLoginRewrite(pathname: string): string | null {
  const secret = readAdminLoginPath();
  if (!secret) return null;

  const [, firstSegment = ""] = pathname.split("/");
  const prefix = routing.locales.includes(firstSegment as AppLocale)
    ? (firstSegment as AppLocale)
    : undefined;
  const locale = prefix ?? routing.defaultLocale;
  const path = stripLocalePrefix(pathname);

  // "/vi/<secret>" is not canonical: next-intl redirects it to "/<secret>" first.
  if (path === secret && prefix !== routing.defaultLocale) {
    return `/${locale}${ADMIN_LOGIN_ROUTE}`;
  }
  if (path === ADMIN_LOGIN_ROUTE) return `/${locale}${NOT_FOUND_ROUTE}`;
  return null;
}

export default function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  // next.config.ts already validated these through env.ts; importing env.ts here would bundle zod.
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || DEV_API_URL;
  const csp = buildCsp({
    apiUrl,
    mediaUrl: process.env.NEXT_PUBLIC_MEDIA_URL?.trim() || apiUrl,
    uploadOrigin: process.env.NEXT_PUBLIC_UPLOAD_ORIGIN?.trim() || undefined,
    isProduction: process.env.NODE_ENV === "production",
    nonce,
  });

  // Next reads the nonce from the CSP request header and stamps it on its own scripts.
  // Set on request itself: next-intl copies request.headers into the request it forwards.
  request.headers.set("x-nonce", nonce);
  request.headers.set(CSP_HEADER, csp);

  const adminRewrite = adminLoginRewrite(request.nextUrl.pathname);
  if (adminRewrite) {
    const url = request.nextUrl.clone();
    url.pathname = adminRewrite;
    // Rewritten here, not by next-intl: its routing would show or redirect to /admin/login.
    const rewritten = NextResponse.rewrite(url, {
      request: { headers: request.headers },
    });
    rewritten.headers.set(CSP_HEADER, csp);
    rewritten.headers.set("X-Robots-Tag", "noindex, nofollow");
    return rewritten;
  }

  const response = permanent(handleI18nRouting(request));
  response.headers.set(CSP_HEADER, csp);
  if (isPrivatePath(request.nextUrl.pathname)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/", "/((?!api|_next|_vercel|.*\\..*).*)"],
};
